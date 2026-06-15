/**
 * Seed: an ADMIN account, Marina Costa with the full "família Costa" dataset
 * (+ 6 months of history), and ~32 generated users so the admin dashboard has
 * real metrics. Idempotent: wipes and recreates.
 *
 * Run: npx prisma db seed   (or: npx tsx prisma/seed.ts)
 */
import { PrismaClient, type CategoryKind, type GoalType, type Plan, type TxType, type UserStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

/* ----------------------------- família Costa ---------------------------- */
const expenseCats = [
  { id: 'moradia', name: 'Moradia', icon: 'home', color: '#6C7CFF' },
  { id: 'mercado', name: 'Mercado', icon: 'cart', color: '#2EE6A6' },
  { id: 'contas', name: 'Contas & Luz', icon: 'bolt', color: '#FFB020' },
  { id: 'transporte', name: 'Transporte', icon: 'car', color: '#4DA3FF' },
  { id: 'saude', name: 'Saúde', icon: 'heart', color: '#FF7AA8' },
  { id: 'educacao', name: 'Educação', icon: 'book', color: '#B98CFF' },
  { id: 'lazer', name: 'Lazer', icon: 'film', color: '#FF9F45' },
  { id: 'assinatura', name: 'Assinaturas', icon: 'repeat', color: '#5BD1E6' },
  { id: 'restaurante', name: 'Restaurantes', icon: 'food', color: '#FF5C5C' },
];
const incomeCats = [
  { id: 'salario', name: 'Salário', icon: 'wallet', color: '#2EE6A6' },
  { id: 'freelance', name: 'Freelance', icon: 'laptop', color: '#4DA3FF' },
  { id: 'investimento', name: 'Investimentos', icon: 'trend', color: '#B98CFF' },
  { id: 'reembolso', name: 'Reembolsos', icon: 'refund', color: '#FFB020' },
  { id: 'extra', name: 'Renda extra', icon: 'gift', color: '#FF9F45' },
];
const expenses = [
  { cat: 'moradia', desc: 'Aluguel', amount: 2400, date: '2026-06-05', recurring: true, freq: 'Mensal', day: 5, note: 'Apto 142 — Imobiliária Lar' },
  { cat: 'contas', desc: 'Conta de luz', amount: 318.4, date: '2026-06-10', recurring: true, freq: 'Mensal', day: 10 },
  { cat: 'contas', desc: 'Internet + TV', amount: 139.9, date: '2026-06-08', recurring: true, freq: 'Mensal', day: 8 },
  { cat: 'contas', desc: 'Água', amount: 96.2, date: '2026-06-12', recurring: true, freq: 'Mensal', day: 12 },
  { cat: 'mercado', desc: 'Mercado da semana', amount: 642.75, date: '2026-06-09', recurring: false },
  { cat: 'mercado', desc: 'Hortifruti', amount: 88.3, date: '2026-06-09', recurring: false },
  { cat: 'assinatura', desc: 'Netflix', amount: 44.9, date: '2026-06-07', recurring: true, freq: 'Mensal', day: 7 },
  { cat: 'assinatura', desc: 'Spotify Família', amount: 34.9, date: '2026-06-15', recurring: true, freq: 'Mensal', day: 15 },
  { cat: 'educacao', desc: 'Escola — Helena', amount: 980, date: '2026-06-05', recurring: true, freq: 'Mensal', day: 5, note: 'Mensalidade 6º ano' },
  { cat: 'transporte', desc: 'Combustível', amount: 280, date: '2026-06-06', recurring: false },
  { cat: 'transporte', desc: 'Pedágio + estacionamento', amount: 64.5, date: '2026-06-11', recurring: false },
  { cat: 'saude', desc: 'Plano de saúde', amount: 760, date: '2026-06-15', recurring: true, freq: 'Mensal', day: 15 },
  { cat: 'saude', desc: 'Farmácia', amount: 112.4, date: '2026-06-08', recurring: false },
  { cat: 'restaurante', desc: 'Almoço em família', amount: 186, date: '2026-06-07', recurring: false },
  { cat: 'lazer', desc: 'Cinema + pipoca', amount: 98, date: '2026-06-08', recurring: false },
  { cat: 'mercado', desc: 'Mercado da semana', amount: 528.1, date: '2026-06-02', recurring: false },
  { cat: 'restaurante', desc: 'Pizza sexta', amount: 119.9, date: '2026-06-05', recurring: false },
];
const incomes = [
  { cat: 'salario', desc: 'Salário — Marina', amount: 6800, date: '2026-06-05', recurring: true, freq: 'Mensal', day: 5 },
  { cat: 'salario', desc: 'Salário — Rafael', amount: 5200, date: '2026-06-05', recurring: true, freq: 'Mensal', day: 5 },
  { cat: 'freelance', desc: 'Projeto design', amount: 1850, date: '2026-06-09', recurring: false },
  { cat: 'investimento', desc: 'Dividendos', amount: 214.3, date: '2026-06-10', recurring: true, freq: 'Mensal', day: 10 },
  { cat: 'reembolso', desc: 'Reembolso plano', amount: 180, date: '2026-06-11', recurring: false },
];
const goals = [
  { type: 'SAVE', name: 'Viagem de fim de ano', icon: 'plane', color: '#4DA3FF', target: 9000, current: 5400, deadline: '2026-12-20', monthly: 600,
    contributions: [ { date: '2026-03-05', amount: 1200 }, { date: '2026-04-05', amount: 1400 }, { date: '2026-05-05', amount: 1600 }, { date: '2026-06-05', amount: 1200 } ] },
  { type: 'SAVE', name: 'Reserva de emergência', icon: 'shield', color: '#2EE6A6', target: 30000, current: 18600, deadline: null, monthly: 800,
    contributions: [ { date: '2026-05-05', amount: 800 }, { date: '2026-06-05', amount: 800 } ] },
  { type: 'CAPCAT', name: 'Teto Restaurantes', icon: 'food', color: '#FF5C5C', cap: 400, cat: 'restaurante', alertPct: 80 },
  { type: 'CAPTOTAL', name: 'Teto do mês', icon: 'gauge', color: '#FFB020', cap: 7500, alertPct: 90 },
  { type: 'LESS', name: 'Gastar menos em delivery', icon: 'down', color: '#B98CFF', reference: 720, refLabel: 'Média 3 meses', reduceTo: 450, current: 305.9 },
] as const;

/* ------------------------------- generated ------------------------------ */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(0x5eed1234);
const ri = (min: number, max: number) => Math.floor(rand() * (max - min + 1)) + min;
const pick = <T,>(a: readonly T[]): T => a[Math.floor(rand() * a.length)];
const FIRST = ['Ana', 'Bruno', 'Carla', 'Diego', 'Eduarda', 'Felipe', 'Gabriela', 'Henrique', 'Isabela', 'João', 'Karina', 'Lucas', 'Mariana', 'Nicolas', 'Olívia', 'Pedro', 'Rafaela', 'Sofia', 'Thiago', 'Valentina', 'Beatriz', 'Caio', 'Daniela', 'Enzo', 'Fernanda', 'Gustavo', 'Helena', 'Igor', 'Júlia', 'Leandro', 'Otávio', 'Patrícia'];
const LAST = ['Silva', 'Santos', 'Oliveira', 'Souza', 'Lima', 'Pereira', 'Costa', 'Rodrigues', 'Almeida', 'Carvalho', 'Araújo', 'Ribeiro', 'Gomes', 'Martins', 'Rocha', 'Alves'];
const CITIES: [string, string][] = [['São Paulo', 'SP'], ['Rio de Janeiro', 'RJ'], ['Belo Horizonte', 'MG'], ['Curitiba', 'PR'], ['Porto Alegre', 'RS'], ['Salvador', 'BA'], ['Recife', 'PE'], ['Fortaleza', 'CE'], ['Brasília', 'DF'], ['Florianópolis', 'SC']];
const GEN_EXP = [ { name: 'Mercado', icon: 'cart', color: '#2EE6A6' }, { name: 'Transporte', icon: 'car', color: '#4DA3FF' }, { name: 'Moradia', icon: 'home', color: '#6C7CFF' }, { name: 'Lazer', icon: 'film', color: '#FF9F45' }, { name: 'Restaurantes', icon: 'food', color: '#FF5C5C' } ];

const NOW = new Date('2026-06-15T12:00:00Z');
const initialsOf = (n: string) => { const p = n.split(' '); return (p[0][0] + p[p.length - 1][0]).toUpperCase(); };
const slug = (n: string, i: number) => n.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, '.') + i + '@email.com';
const d = (iso: string) => new Date(iso + 'T12:00:00Z');
const monthsAgo = (m: number, day: number) => new Date(Date.UTC(2026, 5 - m, day, 12, 0, 0));

async function main() {
  console.log('Cleaning…');
  await prisma.goalContribution.deleteMany();
  await prisma.goal.deleteMany();
  await prisma.transaction.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  const userPass = await bcrypt.hash('senha123', 10);
  const adminPass = await bcrypt.hash('admin123', 10);

  // ── Admin ──
  await prisma.user.create({
    data: { email: 'admin@financas.app', passwordHash: adminPass, name: 'Admin Finanças', initials: 'AF', role: 'ADMIN', plan: 'PREMIUM', status: 'ACTIVE', city: 'São Paulo', state: 'SP', createdAt: new Date('2024-01-10T09:00:00Z') },
  });

  // ── Marina Costa (full dataset) ──
  const marina = await prisma.user.create({
    data: { email: 'marina.costa@email.com', passwordHash: userPass, name: 'Marina Costa', household: 'Família Costa', initials: 'MC', role: 'USER', plan: 'PREMIUM', status: 'ACTIVE', city: 'Campinas', state: 'SP', createdAt: new Date('2024-02-14T09:00:00Z'), lastActiveAt: NOW },
  });

  const catMap: Record<string, string> = {};
  for (const c of expenseCats) {
    const row = await prisma.category.create({ data: { userId: marina.id, name: c.name, kind: 'EXPENSE' as CategoryKind, icon: c.icon, color: c.color } });
    catMap[c.id] = row.id;
  }
  for (const c of incomeCats) {
    const row = await prisma.category.create({ data: { userId: marina.id, name: c.name, kind: 'INCOME' as CategoryKind, icon: c.icon, color: c.color } });
    catMap[c.id] = row.id;
  }

  const tx: { userId: string; categoryId: string; type: TxType; desc: string; amount: number; date: Date; recurring: boolean; freq?: string; day?: number; note?: string }[] = [];
  // current month (exact)
  for (const e of expenses) tx.push({ userId: marina.id, categoryId: catMap[e.cat], type: 'EXPENSE', desc: e.desc, amount: e.amount, date: d(e.date), recurring: e.recurring, freq: e.freq, day: e.day, note: e.note });
  for (const i of incomes) tx.push({ userId: marina.id, categoryId: catMap[i.cat], type: 'INCOME', desc: i.desc, amount: i.amount, date: d(i.date), recurring: i.recurring, freq: i.freq, day: i.day });
  // 5 months of history (recurring + a couple of variable items) so trends are populated
  const recurringExp = expenses.filter((e) => e.recurring);
  const recurringInc = incomes.filter((i) => i.recurring);
  for (let m = 1; m <= 5; m++) {
    for (const e of recurringExp) tx.push({ userId: marina.id, categoryId: catMap[e.cat], type: 'EXPENSE', desc: e.desc, amount: e.amount, date: monthsAgo(m, e.day || 5), recurring: true, freq: 'Mensal', day: e.day });
    for (const i of recurringInc) tx.push({ userId: marina.id, categoryId: catMap[i.cat], type: 'INCOME', desc: i.desc, amount: i.amount, date: monthsAgo(m, i.day || 5), recurring: true, freq: 'Mensal', day: i.day });
    // variable groceries + dining
    tx.push({ userId: marina.id, categoryId: catMap['mercado'], type: 'EXPENSE', desc: 'Mercado da semana', amount: 400 + ri(0, 350), date: monthsAgo(m, ri(8, 24)), recurring: false });
    tx.push({ userId: marina.id, categoryId: catMap['restaurante'], type: 'EXPENSE', desc: 'Jantar', amount: 90 + ri(0, 160), date: monthsAgo(m, ri(8, 24)), recurring: false });
    tx.push({ userId: marina.id, categoryId: catMap['transporte'], type: 'EXPENSE', desc: 'Combustível', amount: 200 + ri(0, 140), date: monthsAgo(m, ri(8, 24)), recurring: false });
  }
  await prisma.transaction.createMany({ data: tx });

  for (const g of goals) {
    const goal = await prisma.goal.create({
      data: {
        userId: marina.id, type: g.type as GoalType, name: g.name, icon: g.icon, color: g.color,
        target: 'target' in g ? g.target : null, current: 'current' in g ? g.current : null,
        deadline: 'deadline' in g && g.deadline ? d(g.deadline) : null, monthly: 'monthly' in g ? g.monthly : null,
        cap: 'cap' in g ? g.cap : null, categoryId: 'cat' in g && g.cat ? catMap[g.cat] : null,
        alertPct: 'alertPct' in g ? g.alertPct : null, reference: 'reference' in g ? g.reference : null,
        refLabel: 'refLabel' in g ? g.refLabel : null, reduceTo: 'reduceTo' in g ? g.reduceTo : null,
      },
    });
    if ('contributions' in g && g.contributions) {
      await prisma.goalContribution.createMany({ data: g.contributions.map((c) => ({ goalId: goal.id, date: d(c.date), amount: c.amount })) });
    }
  }
  console.log('Seeded Marina + admin.');

  // ── Generated users for the admin dashboard ──
  const COUNT = 32;
  for (let u = 0; u < COUNT; u++) {
    const name = `${pick(FIRST)} ${pick(LAST)}`;
    const [city, state] = pick(CITIES);
    const signupDaysAgo = Math.floor(Math.pow(rand(), 1.6) * 420);
    const plan: Plan = rand() > 0.62 ? 'PREMIUM' : 'FREE';
    const r = rand();
    const status: UserStatus = r > 0.18 ? 'ACTIVE' : r > 0.06 ? 'INACTIVE' : 'SUSPENDED';
    const lastActiveDaysAgo = Math.min(status === 'ACTIVE' ? ri(0, 25) : ri(40, 150), signupDaysAgo);
    const created = new Date(NOW.getTime() - signupDaysAgo * 86400000);

    const usr = await prisma.user.create({
      data: {
        email: slug(name, u + 1), passwordHash: userPass, name, initials: initialsOf(name), role: 'USER', plan, status, city, state,
        createdAt: created, lastActiveAt: new Date(NOW.getTime() - lastActiveDaysAgo * 86400000),
      },
    });
    // categories
    const cmap: string[] = [];
    const salary = await prisma.category.create({ data: { userId: usr.id, name: 'Salário', kind: 'INCOME', icon: 'wallet', color: '#2EE6A6' } });
    for (const c of GEN_EXP) {
      const row = await prisma.category.create({ data: { userId: usr.id, name: c.name, kind: 'EXPENSE', icon: c.icon, color: c.color } });
      cmap.push(row.id);
    }
    // transactions: salary last 3 months + scattered expenses last 2 months
    const utx: { userId: string; categoryId: string; type: TxType; desc: string; amount: number; date: Date; recurring: boolean }[] = [];
    for (let m = 0; m < 3; m++) utx.push({ userId: usr.id, categoryId: salary.id, type: 'INCOME', desc: 'Salário', amount: 2500 + ri(0, 9000), date: monthsAgo(m, 5), recurring: true });
    const n = ri(8, 22);
    for (let k = 0; k < n; k++) utx.push({ userId: usr.id, categoryId: pick(cmap), type: 'EXPENSE', desc: 'Compra', amount: 20 + ri(0, 900), date: monthsAgo(ri(0, 1), ri(1, 27)), recurring: false });
    await prisma.transaction.createMany({ data: utx });
  }
  console.log(`Seeded ${COUNT} generated users.`);

  const totals = await prisma.user.count();
  console.log(`Done. ${totals} users total.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
