// prisma/seed.ts
/**
 * Seeds Provider (CSA studio) + Game rows with LOCAL fake data shaped like
 * CSA GET /v1/studios + GET /v1/games — no CSA API calls, no network except
 * the image URLs the browser fetches. For the real catalogue use the admin
 * panel "Sync from CSA" button (needs CSA_KEY_ID / CSA_SECRET).
 *
 * Run with: npx tsx prisma/seed.ts
 */

import "dotenv/config";
import { PrismaClient, GameCategory } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

const IMAGE_BASE = process.env.GAME_IMAGE_BASE;

function imageUrl(slug: string, variant: "portrait" | "landscape" | "square"): string {
  const folder = (slug || "default").toLowerCase();
  if (IMAGE_BASE) return `${IMAGE_BASE.replace(/\/+$/, "")}/${folder}/${variant}.jpg`;
  const dims = { portrait: [400, 600], landscape: [800, 400], square: [500, 500] }[variant];
  return `https://picsum.photos/seed/${folder}-${variant}/${dims[0]}/${dims[1]}`;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/** Fake CSA game_id like "x6046f4988155b46" (x + 15 hex). */
function fakeCsaGameId(i: number): string {
  const hex = Math.floor(Math.random() * 0xfffffffffffff).toString(16).padStart(15, "0");
  return `x${hex}`.slice(0, 16) || `xseed${i}`;
}

const PROVIDERS: { code: string; name: string; category: GameCategory }[] = [
  { code: "pragmaticplay", name: "Pragmatic Play", category: GameCategory.SLOTS },
  { code: "pgsoft", name: "PG Soft", category: GameCategory.SLOTS },
  { code: "spribe", name: "Spribe", category: GameCategory.CRASH },
  { code: "evolution", name: "Evolution", category: GameCategory.LIVE },
  { code: "jili", name: "JILI", category: GameCategory.FISHING },
  { code: "saba", name: "SABA Sports", category: GameCategory.SPORTSBOOK },
];

const NAMES: Record<string, string[]> = {
  slots: ["Gates of Olympus 1000", "Sweet Bonanza", "Starlight Princess", "Zeus Rising", "Great Rhino Deluxe", "Wild West Gold", "Book of Tut", "Big Bass Bonanza", "Lucky Lotus", "Samurai Strike"],
  crash: ["Aviator", "JetX", "Crash Rocket", "Mines", "Plinko", "Limbo", "Dice Duel", "Spaceman", "Cash or Crash", "Balloon Rise"],
  live: ["Lightning Roulette", "Blackjack VIP", "Speed Baccarat", "Crazy Time", "Mega Wheel", "Dragon Tiger", "Sic Bo Live", "Teen Patti Live"],
  fishing: ["Ocean King Deluxe", "Dragon Fury Fish", "Fish Hunter Legend", "Mega Fishing", "Royal Fishing"],
  sportsbook: ["SABA Sportsbook"],
  instant: ["Keno Blast", "Coin Flip", "Hi-Lo", "Wheel of Fortune"],
};

async function main() {
  console.log("Seeding CSA-shaped studios + games (local fake data)...");
  const providerIdByCode = new Map<string, string>();
  for (const p of PROVIDERS) {
    const row = await prisma.provider.upsert({
      where: { code: p.code },
      update: { name: p.name },
      create: { code: p.code, name: p.name, isOnline: true },
    });
    providerIdByCode.set(p.code, row.id);
  }

  const plan: { studio: string; category: GameCategory; count: number }[] = [
    { studio: "pragmaticplay", category: GameCategory.SLOTS, count: 12 },
    { studio: "pgsoft", category: GameCategory.SLOTS, count: 6 },
    { studio: "spribe", category: GameCategory.CRASH, count: 10 },
    { studio: "evolution", category: GameCategory.LIVE, count: 8 },
    { studio: "jili", category: GameCategory.FISHING, count: 5 },
    { studio: "saba", category: GameCategory.SPORTSBOOK, count: 1 },
    { studio: "spribe", category: GameCategory.INSTANT, count: 4 },
  ];

  let created = 0;
  let i = 0;
  for (const p of plan) {
    const providerId = providerIdByCode.get(p.studio);
    if (!providerId) continue;
    const catKey = p.category.toLowerCase() === "fishing" ? "fishing" : p.category.toLowerCase();
    const bank = NAMES[catKey] ?? NAMES.slots;
    for (let n = 0; n < p.count; n++) {
      i++;
      const name = pick(bank);
      const csaGameId = fakeCsaGameId(i);
      const slug = csaGameId;
      await prisma.game.upsert({
        where: { csaGameId },
        update: {
          providerId, name, category: p.category,
          banner: imageUrl(slug, "portrait"),
          bannerLandscape: imageUrl(slug, "landscape"),
          bannerSquare: imageUrl(slug, "square"),
          mobile: true, demo: n % 3 === 0, isNew: n % 5 === 0, featured: n % 7 === 0,
        },
        create: {
          providerId, csaGameId, name, category: p.category,
          banner: imageUrl(slug, "portrait"),
          bannerLandscape: imageUrl(slug, "landscape"),
          bannerSquare: imageUrl(slug, "square"),
          mobile: true, demo: n % 3 === 0, isNew: n % 5 === 0, featured: n % 7 === 0,
          isOnline: true,
        },
      });
      created++;
    }
    const count = await prisma.game.count({ where: { providerId } });
    await prisma.provider.update({ where: { id: providerId }, data: { gameCount: count } });
  }
  console.log(`Done. Upserted ${created} games across ${PROVIDERS.length} studios.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
