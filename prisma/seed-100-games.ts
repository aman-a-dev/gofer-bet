/**
 * Seed 100 random games (CSA-shaped fake data) — no CSA API calls.
 *
 * Usage (from project root):
 *   npx tsx scripts/seed-100-games.ts                  # seed 100 games
 *   npx tsx scripts/seed-100-games.ts --count=50       # seed N games
 *   npx tsx scripts/seed-100-games.ts --dry-run        # preview only, no DB writes
 *   npx tsx scripts/seed-100-games.ts --clean          # delete existing games first
 *
 * Env: DATABASE_URL (required, from .env), GAME_IMAGE_BASE (optional CDN root)
 *
 * Games are spread across CSA-style studios and categories, with random
 * names, images, and flags (mobile/demo/new/featured). csaGameId values
 * look like real CSA ids ("x" + 15 hex chars). Safe to re-run: each run
 * generates fresh ids; --clean wipes the old catalogue first.
 * For the REAL catalogue use Admin -> Games -> "Sync from CSA" instead.
 */

import "dotenv/config";
import { randomBytes } from "node:crypto";
import { PrismaClient, GameCategory } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

// ---------------------------------------------------------------------------
// Args
// ---------------------------------------------------------------------------

const args = process.argv.slice(2);
const COUNT = Math.max(1, parseInt(args.find((a) => a.startsWith("--count="))?.split("=")[1] ?? "100", 10) || 100);
const DRY_RUN = args.includes("--dry-run");
const CLEAN = args.includes("--clean");

// ---------------------------------------------------------------------------
// Random helpers
// ---------------------------------------------------------------------------

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function chance(p: number): boolean {
  return Math.random() < p;
}

/** CSA-style game_id: "x" + 15 hex chars, e.g. "x6046f4988155b46" */
function fakeCsaGameId(): string {
  return "x" + randomBytes(8).toString("hex").slice(0, 15);
}

const IMAGE_BASE = process.env.GAME_IMAGE_BASE;

function imageUrl(slug: string, variant: "portrait" | "landscape" | "square"): string {
  if (IMAGE_BASE) return `${IMAGE_BASE.replace(/\/+$/, "")}/${slug}/${variant}.jpg`;
  const dims = { portrait: [400, 600], landscape: [800, 400], square: [500, 500] }[variant];
  return `https://picsum.photos/seed/${slug}-${variant}/${dims[0]}/${dims[1]}`;
}

// ---------------------------------------------------------------------------
// Studios + name banks (CSA studio codes / normalised categories)
// ---------------------------------------------------------------------------

const STUDIOS: { code: string; name: string }[] = [
  { code: "pragmaticplay", name: "Pragmatic Play" },
  { code: "pgsoft", name: "PG Soft" },
  { code: "spribe", name: "Spribe" },
  { code: "evolution", name: "Evolution" },
  { code: "jili", name: "JILI" },
  { code: "habanero", name: "Habanero" },
  { code: "nolimitcity", name: "Nolimit City" },
  { code: "playson", name: "Playson" },
  { code: "saba", name: "SABA Sports" },
  { code: "bgaming", name: "BGaming" },
];

const CATEGORIES: { category: GameCategory; weight: number; names: string[] }[] = [
  {
    category: GameCategory.SLOTS, weight: 45,
    names: ["Gates of Olympus 1000", "Sweet Bonanza", "Starlight Princess", "Zeus Rising", "Great Rhino Deluxe", "Wild West Gold", "Book of Tut", "Big Bass Bonanza", "Lucky Lotus", "Samurai Strike", "Buffalo King", "Sugar Rush", "Fruit Party", "The Dog House", "Wolf Gold", "Aztec Gems Deluxe", "Pirate Gold", "Jungle King", "Candy Stars", "Fire Strike"],
  },
  {
    category: GameCategory.CRASH, weight: 15,
    names: ["Aviator", "JetX", "Crash Rocket", "Mines", "Plinko", "Limbo", "Dice Duel", "Spaceman", "Cash or Crash", "Balloon Rise", "Rocket Dash", "Lucky Jet", "Zeppelin", "Chicken Road", "Diamond Drop"],
  },
  {
    category: GameCategory.LIVE, weight: 12,
    names: ["Lightning Roulette", "Blackjack VIP", "Speed Baccarat", "Crazy Time", "Mega Wheel", "Dragon Tiger", "Sic Bo Live", "Teen Patti Live", "Monopoly Live", "Dream Catcher", "Lightning Dice", "Immersive Roulette"],
  },
  {
    category: GameCategory.TABLE, weight: 8,
    names: ["Classic Blackjack", "European Roulette", "Baccarat Pro", "Poker 3 Cards", "Blackjack Classic", "Roulette Royale", "Texas Hold'em Bonus", "Three Card Poker"],
  },
  {
    category: GameCategory.FISHING, weight: 6,
    names: ["Ocean King Deluxe", "Dragon Fury Fish", "Fish Hunter Legend", "Mega Fishing", "Royal Fishing", "Happy Fishing"],
  },
  {
    category: GameCategory.INSTANT, weight: 6,
    names: ["Keno Blast", "Coin Flip", "Hi-Lo", "Wheel of Fortune", "Instant Dice", "Lucky Wheel"],
  },
  {
    category: GameCategory.BINGO, weight: 3,
    names: ["Bingo Bonanza", "Lucky Bingo", "Turbo Bingo"],
  },
  {
    category: GameCategory.KENO, weight: 2,
    names: ["Keno Rush", "Rapid Keno"],
  },
  {
    category: GameCategory.SPORTSBOOK, weight: 2,
    names: ["SABA Sportsbook", "Virtual Sports Arena"],
  },
  {
    category: GameCategory.VIRTUAL, weight: 1,
    names: ["Virtual Horse Racing"],
  },
];

function pickCategory(): (typeof CATEGORIES)[number] {
  const total = CATEGORIES.reduce((s, c) => s + c.weight, 0);
  let r = Math.random() * total;
  for (const c of CATEGORIES) {
    r -= c.weight;
    if (r <= 0) return c;
  }
  return CATEGORIES[0];
}

// ---------------------------------------------------------------------------
// Build the games
// ---------------------------------------------------------------------------

interface SeedGame {
  csaGameId: string;
  name: string;
  studioCode: string;
  studioName: string;
  category: GameCategory;
  banner: string;
  bannerLandscape: string;
  bannerSquare: string;
  mobile: boolean;
  demo: boolean;
  isNew: boolean;
  featured: boolean;
}

function buildGames(count: number): SeedGame[] {
  const usedIds = new Set<string>();
  const games: SeedGame[] = [];
  while (games.length < count) {
    const csaGameId = fakeCsaGameId();
    if (usedIds.has(csaGameId)) continue;
    usedIds.add(csaGameId);
    const cat = pickCategory();
    const studio = pick(STUDIOS);
    games.push({
      csaGameId,
      name: pick(cat.names),
      studioCode: studio.code,
      studioName: studio.name,
      category: cat.category,
      banner: imageUrl(csaGameId, "portrait"),
      bannerLandscape: imageUrl(csaGameId, "landscape"),
      bannerSquare: imageUrl(csaGameId, "square"),
      mobile: chance(0.92),
      demo: chance(0.35),
      isNew: chance(0.15),
      featured: chance(0.12),
    });
  }
  return games;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  const games = buildGames(COUNT);

  const byCategory = new Map<string, number>();
  for (const g of games) byCategory.set(g.category, (byCategory.get(g.category) ?? 0) + 1);
  console.log(`\nWill seed ${games.length} random games:`);
  for (const [k, v] of [...byCategory.entries()].sort((a, b) => b[1] - a[1])) {
    console.log(`  ${k.padEnd(12)} ${v}`);
  }
  console.log("Sample:", games.slice(0, 3).map((g) => `${g.name} (${g.studioCode}/${g.csaGameId})`).join(" | "));

  if (DRY_RUN) {
    console.log("\n--dry-run: no database writes made.");
    return;
  }

  if (!process.env.DATABASE_URL) {
    console.error("\nDATABASE_URL is not set. Copy .env.example to .env and set your Neon URL first.");
    process.exit(1);
  }

  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
  const prisma = new PrismaClient({ adapter });

  try {
    if (CLEAN) {
      const deleted = await prisma.game.deleteMany({});
      console.log(`\n--clean: deleted ${deleted.count} existing games.`);
    }

    const providerIdByCode = new Map<string, string>();
    for (const s of STUDIOS) {
      const row = await prisma.provider.upsert({
        where: { code: s.code },
        update: { name: s.name },
        create: { code: s.code, name: s.name, isOnline: true },
      });
      providerIdByCode.set(s.code, row.id);
    }

    let created = 0;
    for (const g of games) {
      const providerId = providerIdByCode.get(g.studioCode);
      if (!providerId) continue;
      await prisma.game.upsert({
        where: { csaGameId: g.csaGameId },
        update: {
          providerId, name: g.name, category: g.category,
          banner: g.banner, bannerLandscape: g.bannerLandscape, bannerSquare: g.bannerSquare,
          mobile: g.mobile, demo: g.demo, isNew: g.isNew, featured: g.featured,
        },
        create: {
          providerId, csaGameId: g.csaGameId, name: g.name, category: g.category,
          banner: g.banner, bannerLandscape: g.bannerLandscape, bannerSquare: g.bannerSquare,
          mobile: g.mobile, demo: g.demo, isNew: g.isNew, featured: g.featured,
          isOnline: true,
        },
      });
      created++;
    }

    // Refresh each studio's cached game count (matches Provider.gameCount).
    for (const s of STUDIOS) {
      const id = providerIdByCode.get(s.code);
      if (!id) continue;
      const count = await prisma.game.count({ where: { providerId: id } });
      await prisma.provider.update({ where: { id }, data: { gameCount: count } });
    }

    const total = await prisma.game.count({});
    console.log(`\nDone. Seeded ${created} games (${total} total in DB). Open the home page or Admin -> Games to see them.`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
