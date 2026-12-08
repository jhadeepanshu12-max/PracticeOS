import { PrismaClient, Role } from "@prisma/client"; import bcrypt from "bcryptjs";
const db=new PrismaClient();
async function main(){const firm=await db.firm.upsert({where:{id:"demo-firm"},update:{},create:{id:"demo-firm",name:"Agarwal & Associates, Chartered Accountants",address:"Pune, Maharashtra",state:"Maharashtra",email:"office@demo.practiceos.in",phone:"9000000000"}});const hash=await bcrypt.hash("Demo@12345",12);await db.user.upsert({where:{email:"partner@demo.practiceos.in"},update:{},create:{firmId:firm.id,name:"Demo Partner",email:"partner@demo.practiceos.in",passwordHash:hash,role:Role.PARTNER}});}
main().finally(()=>db.$disconnect());
