export type DueRule = { service:string; formName:string; frequency:"MONTHLY"|"QUARTERLY"|"YEARLY"; dueMonth:number; dueDay:number; periodMonth?:number|null; periodQuarter?:number|null; financialYear:string };
export function dueDateForFinancialYear(rule: DueRule, fyStartYear:number) { const year = rule.dueMonth >= 4 ? fyStartYear : fyStartYear+1; return new Date(Date.UTC(year, rule.dueMonth-1, rule.dueDay, 12)); }
export function generateDueDates(rules:DueRule[], fyStartYear:number) { return rules.map(rule=>({ ...rule, dueDate: dueDateForFinancialYear(rule,fyStartYear) })); }
