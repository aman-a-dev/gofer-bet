// prisma/seed.ts
/**
 * Seeds Provider + Game rows with LOCAL fake data — no NexusGGR API calls,
 * no network (except image URLs the browser fetches), no IP whitelist needed.
 *
 * Distribution across the 100 games (MINI prioritized):
 *   MINI        50
 *   SLOT        25
 *   LIVE        13
 *   FISH        10
 *   SPORTSBOOK   1   (single row, gameCode "" — whole product per schema note)
 *   LOTTERY      1   (single row, gameCode "" — whole product per schema note)
 *   -------------------
 *   TOTAL      100
 *
 * Images:
 *   By default uses https://picsum.photos/seed/<slug>/<w>/<h> — real photos,
 *   deterministic per game code (re-running the seed will NOT shuffle images).
 *
 *   To point at your own CDN instead, set GAME_IMAGE_BASE, e.g.:
 *     GAME_IMAGE_BASE=https://cdn.yourdomain.com/games npx tsx prisma/seed.ts
 *   URLs become: <GAME_IMAGE_BASE>/<gamecode lower>/portrait.jpg
 *
 * Run with: npx tsx prisma/seed.ts
 */

import "dotenv/config";
import { PrismaClient, ProviderType } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const globalForPrisma = global as unknown as {
  prisma: PrismaClient;
};

const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    adapter,
  });

// ---------------------------------------------------------------------------
// Image URL helper
// ---------------------------------------------------------------------------
// If GAME_IMAGE_BASE is set, use it as a CDN root:
//   https://cdn.yourdomain.com/games/<slug>/portrait.jpg
// Otherwise fall back to picsum.photos — deterministic per slug so the same
// game always gets the same photo across re-seeds.
//
// picsum.photos supports /seed/<anything> for stable output:
//   https://picsum.photos/seed/aviator_001-portrait/400/600
// ---------------------------------------------------------------------------

const IMAGE_BASE = process.env.GAME_IMAGE_BASE;

function imageUrl(
  slug: string,
  variant: "portrait" | "landscape",
): string {
  const folder = (slug || "default").toLowerCase();

  if (IMAGE_BASE) {
    return `${IMAGE_BASE.replace(/\/+$/, "")}/${folder}/${variant}.jpg`;
  }

  const [w, h] = variant === "portrait" ? [400, 600] : [800, 400];
  return `https://picsum.photos/seed/${folder}-${variant}/${w}/${h}`;
}

// ---------------------------------------------------------------------------
// RNG helpers
// ---------------------------------------------------------------------------

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function slugify(name: string, suffix: number): string {
  return (
    name
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "") +
    "_" +
    String(suffix).padStart(3, "0")
  );
}

// ---------------------------------------------------------------------------
// Providers — a handful per type, matching Provider.code/name/type
// ---------------------------------------------------------------------------

const PROVIDERS: { code: string; name: string; type: ProviderType }[] = [
  { code: "SPRIBE", name: "Spribe", type: ProviderType.MINI },
  { code: "JILI_MINI", name: "JILI Mini Games", type: ProviderType.MINI },
  { code: "KINGMAKER", name: "KingMaker", type: ProviderType.MINI },
  { code: "PRAGMATIC", name: "Pragmatic Play", type: ProviderType.SLOT },
  { code: "PGSOFT", name: "PG Soft", type: ProviderType.SLOT },
  { code: "JILI_SLOT", name: "JILI Slots", type: ProviderType.SLOT },
  { code: "EVOLUTION", name: "Evolution Gaming", type: ProviderType.LIVE },
  { code: "SEXYBCRT", name: "SexyBaccarat", type: ProviderType.LIVE },
  { code: "JILI_FISH", name: "JILI Fish", type: ProviderType.FISH },
  { code: "CQ9_FISH", name: "CQ9 Fish", type: ProviderType.FISH },
  { code: "SABA_SPORTS", name: "SABA Sports", type: ProviderType.SPORTSBOOK },
  { code: "KENO_LOTTO", name: "Keno Lottery", type: ProviderType.LOTTERY },
];

// ---------------------------------------------------------------------------
// Name banks per game type
// ---------------------------------------------------------------------------

const MINI_NAMES = [
  "Aviator",
  "Mines",
  "Plinko",
  "Dice Duel",
  "Crash Rocket",
  "Keno Blast",
  "Coin Flip",
  "Hi-Lo",
  "Limbo",
  "Wheel of Fortune",
  "Goal",
  "Penalty Shootout",
  "Balloon Rise",
  "Cricket War",
  "Hotline",
  "Mini Roulette",
  "Tower Climb",
  "Rocket Dash",
  "Lucky Jet",
  "Spaceman",
  "Big Bass Bonanza Mini",
  "Cash or Crash",
  "Diamond Drop",
  "Zeppelin",
  "Chicken Road",
  "Fortune Wheel",
  "Jet X",
  "Rocketman",
  "Dragon Tower",
  "Treasure Mine",
];

const SLOT_NAMES = [
  "Dragon's Fortune",
  "Golden Egypt",
  "Wild Safari",
  "Book of Myth",
  "Fire Phoenix",
  "Panda Gold",
  "Buffalo Thunder",
  "Pirate Treasure",
  "Mystic Forest",
  "Aztec Gems Deluxe",
  "Lucky Lotus",
  "Zeus Rising",
  "Samurai Strike",
  "Candy Rush Megaways",
  "Jungle King",
  "Starlight Princess",
  "Money Train Express",
  "Great Rhino Deluxe",
  "Sweet Bonanza",
  "Wolf Gold",
  "Fortune Tiger",
  "Fortune Ox",
  "Ganesha Fortune",
  "Phoenix Rises",
];

const LIVE_NAMES = [
  "Lightning Roulette",
  "Blackjack VIP",
  "Baccarat Squeeze",
  "Dragon Tiger",
  "Andar Bahar",
  "Teen Patti Live",
  "Speed Baccarat",
  "Crazy Time",
  "Monopoly Live",
  "Sic Bo Live",
  "Mega Wheel",
  "Dream Catcher",
  "Lightning Dice",
];

const FISH_NAMES = [
  "Ocean King Deluxe",
  "Dragon Fury Fish",
  "Fish Hunter Legend",
  "Royal Fishing",
  "Mega Fishing",
  "Bombing Fishing",
  "Jackpot Fishing",
  "Golden Fishing",
  "Dinosaur Fish Hunter",
  "Happy Fishing",
];

// ---------------------------------------------------------------------------
// Build the 100 games
// ---------------------------------------------------------------------------

interface SeedGame {
  providerCode: string;
  gameCode: string;
  name: string;
  banner: string;
  bannerLandscape: string;
  betLevels: Record<string, number> | null;
}

function buildGames(
  names: string[],
  count: number,
  providerCodes: string[],
  withBetLevels: boolean,
): SeedGame[] {
  const games: SeedGame[] = [];
  for (let i = 0; i < count; i++) {
    const name = pick(names);
    const providerCode = pick(providerCodes);
    const gameCode = slugify(name, i + 1);
    games.push({
      providerCode,
      gameCode,
      name,
      banner: imageUrl(gameCode, "portrait"),
      bannerLandscape: imageUrl(gameCode, "landscape"),
      betLevels: withBetLevels
        ? { "1": 0.1, "2": 0.25, "3": 0.5, "4": 1, "5": 2, "6": 5, "7": 10 }
        : null,
    });
  }
  return games;
}

async function main() {
  console.log("Seeding providers (local fake data, no API calls)...");

  const providerIdByCode = new Map<string, string>();

  for (const p of PROVIDERS) {
    const row = await prisma.provider.upsert({
      where: { code: p.code },
      update: { name: p.name, type: p.type },
      create: {
        code: p.code,
        name: p.name,
        type: p.type,
        isOnline: true,
      },
    });
    providerIdByCode.set(p.code, row.id);
  }

  console.log("Building game list (MINI prioritized)...");

  const allGames: SeedGame[] = [
    ...buildGames(MINI_NAMES, 50, ["SPRIBE", "JILI_MINI", "KINGMAKER"], false),
    ...buildGames(SLOT_NAMES, 25, ["PRAGMATIC", "PGSOFT", "JILI_SLOT"], true),
    ...buildGames(LIVE_NAMES, 13, ["EVOLUTION", "SEXYBCRT"], false),
    ...buildGames(FISH_NAMES, 10, ["JILI_FISH", "CQ9_FISH"], false),
    // SPORTSBOOK / LOTTERY: one row each, empty gameCode stands in for the
    // whole product (per the schema's comment on Game).
    {
      providerCode: "SABA_SPORTS",
      gameCode: "",
      name: "SABA Sportsbook",
      banner: imageUrl("saba_sports", "portrait"),
      bannerLandscape: imageUrl("saba_sports", "landscape"),
      betLevels: null,
    },
    {
      providerCode: "KENO_LOTTO",
      gameCode: "",
      name: "Keno Lottery",
      banner: imageUrl("keno_lotto", "portrait"),
      bannerLandscape: imageUrl("keno_lotto", "landscape"),
      betLevels: null,
    },
  ];

  console.log(`Seeding ${allGames.length} games...`);

  let created = 0;
  for (const g of allGames) {
    const providerId = providerIdByCode.get(g.providerCode);
    if (!providerId) {
      console.warn(`Skipping ${g.name} — unknown provider ${g.providerCode}`);
      continue;
    }

    await prisma.game.upsert({
      where: {
        providerId_gameCode: {
          providerId,
          gameCode: g.gameCode,
        },
      },
      update: {
        name: g.name,
        banner: g.banner,
        bannerLandscape: g.bannerLandscape,
        betLevels: g.betLevels ?? undefined,
        // isOnline intentionally NOT updated on re-seed — preserves current state
      },
      create: {
        providerId,
        gameCode: g.gameCode,
        name: g.name,
        banner: g.banner,
        bannerLandscape: g.bannerLandscape,
        betLevels: g.betLevels ?? undefined,
        isOnline: Math.random() > 0.05, // ~95% online on first insert
      },
    });
    created++;
  }

  console.log(
    `Done. Upserted ${created} games across ${PROVIDERS.length} providers.`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });