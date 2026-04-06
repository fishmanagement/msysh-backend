const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

const POSTS = [
  { name: 'Arben T.', city: 'Tiranë', category: 'STORY', text: 'Porosita mësysh bazik për komshiun. Tani çdo herë që hap derën, qeni i tij leh vetëm atë. Kam 2 javë që qesh pa pushim.' },
  { name: 'Elira M.', city: 'Durrës', category: 'CONFESSION', text: 'Dua të rrëfej: E mallkova ish-in me mësysh premium. Tani ai ka humbur parrullën e makinës dhe ka 3 muaj që e kërkon. Ndihem pak keq... por jo shumë.', anonymous: true },
  { name: 'Genti K.', city: 'Vlorë', category: 'COMPLAINT', text: 'E porosita mallkimin e korporativit për kompaninë rivale. Ata falimentuan, por tashmë nuk kam me kë konkurroj. Nuk e kisha menduar këtë pjesë...' },
  { name: 'Ornela P.', city: 'Shkodër', category: 'CURSE_REQUEST', text: 'Kërkoj mallkim specifik: Dua që komshiu im çdo herë që parkojë, dikush tjetër ta marrë vendin 2 sekonda para. Çdo. Herë. Buxheti: 10€.' },
  { name: 'Dritan B.', city: 'Korçë', category: 'MEME', text: 'Nëna ime më tha "pse shpenzon para për mallkime online?" ndërsa ajo ka shpenzuar 500€ tek fallxhoresha e lagjes. Brezi i ri vs brezi i vjetër.' },
  { name: 'Valbona S.', city: 'Elbasan', category: 'STORY', text: 'Mallkova dikë aksidentalisht. Doja të mallkoja Besnikun por shkrova Besianin. Tani Besiani ka humbur çelësat e shtëpisë 4 herë këtë javë. Besnik, je ende në radhë.' },
  { name: 'Alban R.', city: 'Fier', category: 'CONFESSION', text: 'E mallkova veten aksidentalisht duke testuar shërbimin. Tani WiFi-ja ime bie çdo ditë në orën 8:47. Saktësisht 8:47. Ndihmë.' },
  { name: 'Fjolla D.', city: 'Prishtinë', category: 'COMPLAINT', text: 'Mora mallkim grupi për 5 persona por njëri nuk ishte dakord. Tani ai 1 person që nuk u mallkua ka filluar të pasurohet. Drejtësia nuk ekziston.' },
  { name: 'Ilir H.', city: 'Tiranë', category: 'CURSE_REQUEST', text: 'A mundeni ta mallkoni Instagram-in e dikujt? Dua që çdo foto që nxjerr, njëri sy të jetë gjysmë i mbyllur. Paguj ekstra nëse duhet.' },
  { name: 'Dorina Q.', city: 'Pogradec', category: 'MEME', text: 'Shefi im: "Pse je vonë?" Unë: "Komshiu më mallkoi me mësysh bazik, nuk gjej çelësat" Shefi: "Edhe mua më ka ndodhur, hyr se skemi punë sot"' },
  { name: 'Sokol V.', city: 'Berat', category: 'STORY', text: 'Porosita mësysh për kunatin. Nuk ndodhi asgjë për 2 javë. Javën e tretë, ai fitoi lotarinë. FITOI. LOTARINË. Dua paratë mbrapa.' },
  { name: 'Mimoza L.', city: 'Gjirokastër', category: 'OTHER', text: 'A ka dikush numrin e departamentit të ankesave? Ah po, nuk ekziston. Natyrisht.' },
];

async function main() {
  const count = await prisma.post.count();
  if (count > 0) return console.log('Posts already seeded');

  for (const p of POSTS) {
    const email = p.name.toLowerCase().replace(/[^a-z]/g, '') + '@community.al';
    const user = await prisma.user.upsert({
      where: { email },
      update: {},
      create: {
        name: p.name,
        email,
        password: await bcrypt.hash('community1234', 10),
        city: p.city,
      },
    });
    await prisma.post.create({
      data: {
        text: p.text,
        category: p.category,
        anonymous: p.anonymous || false,
        likes: Math.floor(Math.random() * 30) + 5,
        userId: user.id,
      },
    });
  }
  console.log('Seeded 12 community posts');
}

main().catch(console.error).finally(() => prisma.$disconnect());
