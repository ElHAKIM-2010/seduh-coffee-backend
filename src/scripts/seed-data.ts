import { db } from "../config/database";

type MenuSeed = {
  name: string;
  description: string | null;
  price: number;
  category: string;
  isAvailable: boolean;
};

const MENUS: MenuSeed[] = [
  {
    name: "Es Kopi Seduh",
    description: "Kopi hitam dengan es, rasa klasik yang segar.",
    price: 18000,
    category: "Kopi",
    isAvailable: true,
  },
  {
    name: "Kopi Susu",
    description: "Espresso campur susu segar, manis pas.",
    price: 22000,
    category: "Kopi",
    isAvailable: true,
  },
  {
    name: "Latte",
    description: "Espresso dengan susu stewed dan busa halus.",
    price: 25000,
    category: "Kopi",
    isAvailable: true,
  },
  {
    name: "Cappuccino",
    description: "Espresso, susu stewed, dan taburan bubuk cokelat.",
    price: 26000,
    category: "Kopi",
    isAvailable: true,
  },
  {
    name: "Matcha Latte",
    description: "Teh hijau Jepang dengan susu, rasa lembut.",
    price: 24000,
    category: "Non Coffee",
    isAvailable: true,
  },
  {
    name: "Cokelat Panas",
    description: "Cokelat leleh hangat, cocok buat santai sore.",
    price: 20000,
    category: "Non Coffee",
    isAvailable: true,
  },
  {
    name: "Roti Bakar Keju",
    description: "Roti panggang dengan keju leleh dan mentega.",
    price: 15000,
    category: "Makanan",
    isAvailable: true,
  },
  {
    name: "Croissant Almond",
    description: "Croissant renyah dengan isian krim almond.",
    price: 22000,
    category: "Makanan",
    isAvailable: false,
  },
];

const TABLES: Array<{ number: string; capacity: number }> = [
  { number: "A1", capacity: 2 },
  { number: "A2", capacity: 2 },
  { number: "A3", capacity: 4 },
  { number: "B1", capacity: 4 },
  { number: "B2", capacity: 4 },
  { number: "B3", capacity: 6 },
  { number: "C1", capacity: 2 },
  { number: "C2", capacity: 2 },
  { number: "VIP 1", capacity: 6 },
];

async function seedMenus() {
  let inserted = 0;
  for (const m of MENUS) {
    const [exists] = await db.query(
      `SELECT id FROM menus WHERE name = ? LIMIT 1`,
      [m.name],
    );
    if (Array.isArray(exists) && exists.length > 0) continue;

    await db.query(
      `INSERT INTO menus (name, description, price, category, is_available)
       VALUES (?, ?, ?, ?, ?)`,
      [m.name, m.description, m.price, m.category, m.isAvailable ? 1 : 0],
    );
    inserted++;
  }
  console.log(`Menu tersimpan: ${inserted} baru, ${MENUS.length - inserted} sudah ada.`);
}

async function seedTables() {
  let inserted = 0;
  for (const t of TABLES) {
    const [exists] = await db.query(
      `SELECT id FROM tables WHERE number = ? LIMIT 1`,
      [t.number],
    );
    if (Array.isArray(exists) && exists.length > 0) continue;

    await db.query(
      `INSERT INTO tables (number, capacity, status)
       VALUES (?, ?, 'available')`,
      [t.number, t.capacity],
    );
    inserted++;
  }
  console.log(`Meja tersimpan: ${inserted} baru, ${TABLES.length - inserted} sudah ada.`);
}

async function main() {
  await seedMenus();
  await seedTables();
  await db.end();
  console.log("Seed data selesai.");
}

main().catch((error) => {
  console.error("Seed gagal:", error);
  process.exit(1);
});
