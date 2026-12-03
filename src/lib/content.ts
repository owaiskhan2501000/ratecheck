/** SEO FAQs. Rendered as an accordion and as FAQPage JSON-LD. Plain text only. */

export interface Faq {
  question: string;
  answer: string;
}

export const FAQS: Faq[] = [
  {
    question: "How do I calculate my freelance hourly rate?",
    answer:
      "Start with the take-home income you want, gross it up for taxes (divide by 1 minus your tax rate), add your annual business expenses, then divide by the hours you can realistically bill, not the hours you work. For example: $80,000 take-home at a 25% tax rate needs about $106,700 of profit, plus $3,600 of yearly expenses gives about $110,300 of revenue. At 48 working weeks, 40 hours a week and 60% billable utilization you bill roughly 1,152 hours, so your true minimum rate is about $96 per hour. Add a 20% buffer for scope creep and slow months and your recommended rate is about $115 per hour.",
  },
  {
    question: "Why shouldn't I divide my desired salary by 2,080 hours?",
    answer:
      "2,080 is 52 weeks times 40 hours, and it assumes you are paid for every hour of every week. Freelancers are not. You pay both halves of self-employment tax, you fund your own vacation, sick days and holidays, you buy your own software and equipment, and a large part of your week goes to sales, email, invoicing and learning that no client pays for. On $80,000 the 2,080-hour shortcut gives about $38 per hour, while a realistic calculation lands at roughly $96 per hour. That gap is exactly how freelancers end up earning less than an employee doing the same work.",
  },
  {
    question: "What is a good billable utilization rate for freelancers?",
    answer:
      "Billable utilization is the share of your working hours that you can invoice to clients. Most solo freelancers land between 50% and 70%. New freelancers, or anyone who does a lot of prospecting, are often closer to 40% to 50%, while established specialists with steady retainers can reach 70% to 75%. Hitting 100% is not realistic because proposals, client calls, bookkeeping, marketing and skill development all take time. If you are unsure, 60% is a sensible starting assumption; track your time for a month to find your real number.",
  },
  {
    question: "How much should I set aside for taxes as a freelancer?",
    answer:
      "It depends on your country and income. In the United States, self-employed people pay roughly 15.3% self-employment tax (Social Security and Medicare) on top of federal income tax and any state tax, so many freelancers set aside 25% to 35% of profit. In the UK, Canada, Australia and the EU, rules differ but a 20% to 30% reserve is a common starting point. Taxes apply to profit after business expenses, which is how RateCheck models them. This calculator gives estimates only and is not tax advice, so confirm your numbers with a qualified accountant.",
  },
  {
    question: "How do I turn an hourly rate into a fixed project price?",
    answer:
      "Estimate the hours honestly, add a scope-creep buffer, then multiply by your recommended hourly rate. A common buffer is 20%, so a 40-hour job is quoted as 48 hours. Fixed prices reward you for working efficiently, and the buffer protects you when a client adds revisions or requests. For ongoing work, a monthly retainer is usually priced from your hourly rate with a small loyalty discount, typically 5% to 15%, in exchange for predictable income. RateCheck generates day rate, one-week sprint, fixed project and retainer quotes automatically.",
  },
  {
    question: "How much higher should a freelance rate be than an employee's hourly wage?",
    answer:
      "A common rule of thumb is two to three times the hourly equivalent of a comparable salary. An employer pays for holidays, sick days, health insurance, retirement contributions, equipment and half of payroll taxes, and an employee is paid for admin time. A freelancer carries all of those costs and can only invoice part of the week. Your exact multiple depends on your tax rate, expenses, time off and billable utilization, which is why RateCheck calculates a personal minimum rate instead of using a flat multiplier.",
  },
];
