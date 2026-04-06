const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  // Admin account
  const adminExists = await prisma.user.findUnique({ where: { email: 'admin@msysh.al' } });
  if (!adminExists) {
    await prisma.user.create({
      data: {
        name: 'Haxhi Sykeqi',
        email: 'admin@msysh.al',
        password: await bcrypt.hash('MsyshAdmin2026!', 10),
        role: 'ADMIN',
        city: 'Tiranë',
      },
    });
    console.log('Admin created: admin@msysh.al');
  }

  // Seed the existing hardcoded reviews as approved
  const reviewCount = await prisma.review.count();
  if (reviewCount === 0) {
    // Create dummy users for existing reviews
    const reviews = [
      { name: 'Agron B.', city: 'Tiranë', text: 'E porosita për komshiun qe me vidhte WiFi-n. Tani ska as WiFi as dritë. 10/10.', rating: 5, service: 'Mësysh Bazik' },
      { name: 'Mimoza K.', city: 'Durrës', text: 'Profesionalizëm i lartë! Mallkimi erdhi me faturë, me vulë, me letër garancie. Shumë korrekt.', rating: 5, service: 'Mësysh Premium' },
      { name: 'Besnik M.', city: 'Vlorë', text: 'Fillimisht isha skeptik, por pas 3 ditëve kunati im ra nga shkallët. Rastësi? Nuk mendoj.', rating: 5, service: 'Mësysh Bazik' },
      { name: 'Drita L.', city: 'Shkodër', text: 'Porosita mësysh grupi për dasmën e ish-it. Dasma u anullua. Paratë më të mira që kam shpenzuar.', rating: 5, service: 'Mësysh Grupi' },
      { name: 'Fatmir Q.', city: 'Korçë', text: 'Shërbim i shpejtë, mallkim i fortë, çmime të arsyeshme. Çfarë tjetër mund të kërkosh?', rating: 4, service: 'Mësysh Bazik' },
      { name: 'Teuta R.', city: 'Elbasan', text: 'Provova Premium-in për shefin tim. U pushua pas 1 jave. A ka lidhje? Kush e di...', rating: 5, service: 'Mësysh Premium' },
    ];

    for (const r of reviews) {
      const email = r.name.toLowerCase().replace(/[^a-z]/g, '') + '@fake.al';
      const user = await prisma.user.upsert({
        where: { email },
        update: {},
        create: {
          name: r.name,
          email,
          password: await bcrypt.hash('fake1234', 10),
          city: r.city,
        },
      });
      await prisma.review.create({
        data: {
          text: r.text,
          rating: r.rating,
          service: r.service,
          status: 'APPROVED',
          userId: user.id,
        },
      });
    }
    console.log('Seeded 6 reviews');
  }
}

main()
  .then(() => require('./seed-posts.js'))
  .catch(console.error)
  .finally(() => prisma.$disconnect());
