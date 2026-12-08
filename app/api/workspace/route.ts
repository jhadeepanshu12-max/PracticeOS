import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { readSession } from "@/lib/session";

async function context(req: NextRequest) {
  const session = await readSession(req.cookies.get("practiceos_session")?.value);
  if (!session) return null;
  const user = await db.user.findUnique({ where: { id: session.userId }, select: { id:true, firmId:true, active:true, sessionVersion:true, role:true } });
  if (!user || !user.active || user.sessionVersion !== session.sessionVersion || user.firmId !== session.firmId) return null;
  return user;
}
const fail = (message:string,status=400) => NextResponse.json({error:message},{status});
const kindSchema = z.enum(["tasks","rules","documents","reminders"]);
const date = z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/));
const createSchema = z.discriminatedUnion("kind",[
 z.object({kind:z.literal("tasks"),clientId:z.string().min(1),title:z.string().min(2).max(180),periodLabel:z.string().max(80).default(""),service:z.enum(["GST_RETURNS","TDS","ITR","AUDIT","ROC","ACCOUNTING"]),dueDate:date,assignedToId:z.string().optional().nullable()}),
 z.object({kind:z.literal("rules"),service:z.enum(["GST_RETURNS","TDS","ITR","AUDIT","ROC","ACCOUNTING"]),formName:z.string().min(2).max(120),frequency:z.enum(["MONTHLY","QUARTERLY","YEARLY"]),dueMonth:z.coerce.number().int().min(1).max(12),dueDay:z.coerce.number().int().min(1).max(31),financialYear:z.string().min(4).max(12),notes:z.string().max(500).optional()}),
 z.object({kind:z.literal("documents"),clientId:z.string().min(1),title:z.string().min(2).max(180),dueDate:date.optional().nullable()}),
 z.object({kind:z.literal("reminders"),clientId:z.string().min(1),channel:z.enum(["EMAIL","WHATSAPP","CALL"]),message:z.string().min(2).max(2000)})
]);
export async function GET(req:NextRequest){
 const user=await context(req); if(!user)return fail("Unauthenticated",401);
 const kind=kindSchema.safeParse(req.nextUrl.searchParams.get("kind")); if(!kind.success)return fail("Invalid workspace resource.");
 try{
  if(kind.data==="tasks"){const rows=await db.task.findMany({where:{firmId:user.firmId},include:{client:{select:{name:true}},assignedTo:{select:{name:true}}},orderBy:{dueDate:"asc"},take:500});return NextResponse.json({rows});}
  if(kind.data==="rules"){const rows=await db.dueDateRule.findMany({where:{firmId:user.firmId},orderBy:[{financialYear:"desc"},{dueMonth:"asc"},{dueDay:"asc"}]});return NextResponse.json({rows});}
  if(kind.data==="documents"){const rows=await db.documentRequest.findMany({where:{client:{firmId:user.firmId}},include:{client:{select:{name:true}},uploads:true},orderBy:{createdAt:"desc"},take:500});return NextResponse.json({rows});}
  const clients=await db.client.findMany({where:{firmId:user.firmId},select:{id:true,name:true}});
  const names=new Map(clients.map(c=>[c.id,c.name]));
  const logs=await db.reminderLog.findMany({where:{clientId:{in:clients.map(c=>c.id)}},orderBy:{sentAt:"desc"},take:500});
  return NextResponse.json({rows:logs.map(r=>({...r,client:{name:names.get(r.clientId)||"Client"}}))});
 }catch(e){console.error("workspace.list",e);return fail("Could not load records.",503)}
}
export async function POST(req:NextRequest){
 const user=await context(req); if(!user)return fail("Unauthenticated",401);
 const parsed=createSchema.safeParse(await req.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:"Please check the required fields.",issues:parsed.error.flatten()},{status:400});
 try{
  const d=parsed.data;
  if(d.kind==="tasks"){
   const client=await db.client.findFirst({where:{id:d.clientId,firmId:user.firmId},select:{id:true,name:true}});if(!client)return fail("Client not found in this firm.",404);
   if(d.assignedToId){const assignee=await db.user.findFirst({where:{id:d.assignedToId,firmId:user.firmId,active:true},select:{id:true}});if(!assignee)return fail("Assignee not found.",404)}
   const row=await db.task.create({data:{firmId:user.firmId,clientId:d.clientId,title:d.title,periodLabel:d.periodLabel,service:d.service,dueDate:new Date(d.dueDate),assignedToId:d.assignedToId||null},include:{client:{select:{name:true}},assignedTo:{select:{name:true}}}});
   return NextResponse.json({row}, {status:201});
  }
  if(d.kind==="rules"){const row=await db.dueDateRule.create({data:{firmId:user.firmId,service:d.service,formName:d.formName,frequency:d.frequency,dueMonth:d.dueMonth,dueDay:d.dueDay,financialYear:d.financialYear,notes:d.notes||null}});return NextResponse.json({row},{status:201})}
  const client=await db.client.findFirst({where:{id:d.clientId,firmId:user.firmId},select:{id:true,name:true}});if(!client)return fail("Client not found in this firm.",404);
  if(d.kind==="documents"){const row=await db.documentRequest.create({data:{clientId:d.clientId,title:d.title,dueDate:d.dueDate?new Date(d.dueDate):null},include:{client:{select:{name:true}}}});return NextResponse.json({row},{status:201})}
  const row=await db.reminderLog.create({data:{clientId:d.clientId,channel:d.channel,message:d.message,sentById:user.id}});
  await db.auditLog.create({data:{firmId:user.firmId,userId:user.id,action:"REMINDER_PREPARED",entity:"ReminderLog",entityId:row.id}});
  return NextResponse.json({row:{...row,client:{name:client.name}},note:"Reminder saved as a draft log. No email or WhatsApp message was sent."},{status:201});
 }catch(e){console.error("workspace.create",e);return fail("Could not create this record.",503)}
}
const patchSchema=z.object({kind:kindSchema,id:z.string().min(1),status:z.string().min(1).optional(),active:z.boolean().optional()});
export async function PATCH(req:NextRequest){
 const user=await context(req);if(!user)return fail("Unauthenticated",401);
 const p=patchSchema.safeParse(await req.json().catch(()=>null));if(!p.success)return fail("Invalid update.");
 try{const d=p.data;
  if(d.kind==="tasks"&&d.status){const allowed=["NOT_STARTED","WAITING_ON_CLIENT","IN_PROGRESS","REVIEW","FILED"];if(!allowed.includes(d.status))return fail("Invalid task status.");const row=await db.task.updateMany({where:{id:d.id,firmId:user.firmId},data:{status:d.status as any,filedAt:d.status==="FILED"?new Date():undefined}});if(!row.count)return fail("Task not found.",404);return NextResponse.json({ok:true})}
  if(d.kind==="rules"&&typeof d.active==="boolean"){const row=await db.dueDateRule.updateMany({where:{id:d.id,firmId:user.firmId},data:{active:d.active}});if(!row.count)return fail("Rule not found.",404);return NextResponse.json({ok:true})}
  if(d.kind==="documents"&&d.status){if(!["REQUESTED","RECEIVED","VERIFIED"].includes(d.status))return fail("Invalid document status.");const row=await db.documentRequest.updateMany({where:{id:d.id,client:{firmId:user.firmId}},data:{status:d.status as any}});if(!row.count)return fail("Request not found.",404);return NextResponse.json({ok:true})}
  return fail("Unsupported update.");
 }catch(e){console.error("workspace.update",e);return fail("Could not update this record.",503)}
}

