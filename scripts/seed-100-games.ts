/**
 * Seed 100 RANDOM games from the REAL CSA API (no demo/fake data).
 *
 * Fetches the live catalogue with the signed CSA client
 * (GET /v1/studios + GET /v1/games — same calls as Admin -> Sync from CSA),
 * shuffles it, picks N games at random, and upserts exactly those rows:
 * real game_id (csaGameId), name, studio, category, images and
 * mobile/demo/new/featured flags — straight from the API response.
 *
 * Usage (from project root):
 *   npx tsx scripts/seed-100-games.ts                  # seed 100 random real games
 *   npx tsx scripts/seed-100-games.ts --count=50       # seed N random real games
 *   npx tsx scripts/seed-100-games.ts --dry-run        # fetch + preview only, no DB writes
 *   npx tsx scripts/seed-100-games.ts --clean          # delete existing games first
 *   npx tsx scripts/seed-100-games.ts --studio=spribe  # only games from one studio
 *   npx tsx scripts/seed-100-games.ts --category=crash # only games from one category
 *
 * Env (from .env — see .env.example):
 *   DATABASE_URL                      required to write
 *   CSA_KEY_ID, CSA_SECRET            required — your real CSA portal credentials
 *   CSA_BASE_URL                      optional (default https://api.casinosoftwareaggregator.com)
 *
 * Safe to re-run: games are upserted by csaGameId. --clean wipes the old
 * catalogue first (after a successful API fetch, never before).
 */

import "dotenv/config";
import { PrismaClient, GameCategory } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { CsaClient } from "../src/lib/csa/client";
import { CsaApiError, type CsaGame, type CsaStudio } from "../src/lib/csa/types";

// ---------------------------------------------------------------------------
// Args
// ---------------------------------------------------------------------------

const args = process.argv.slice(2);
const COUNT = Math.max(1, parseInt(args.find((a) => a.startsWith("--count="))?.split("=")[1] ?? "100", 10) || 100);
const DRY_RUN = args.includes("--dry-run");
const CLEAN = args.includes("--clean");
const STUDIO = args.find((a) => a.startsWith("--studio="))?.split("=")[1]?.trim().toLowerCase() || undefined;
const CATEGORY = args.find((a) => a.startsWith("--category="))?.split("=")[1]?.trim().toLowerCase() || undefined;

// ---------------------------------------------------------------------------
// CSA category -> Prisma enum (same map as Admin -> Sync from CSA)
// ---------------------------------------------------------------------------

const CSA_CATEGORY_MAP: Record<string, GameCategory> = {
  slots: GameCategory.SLOTS,
  live: GameCategory.LIVE,
  crash: GameCategory.CRASH,
  table: GameCategory.TABLE,
  instant: GameCategory.INSTANT,
  bingo: GameCategory.BINGO,
  keno: GameCategory.KENO,
  fishing: GameCategory.FISHING,
  virtual: GameCategory.VIRTUAL,
  sportsbook: GameCategory.SPORTSBOOK,
  other: GameCategory.OTHER,
};

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  const keyId = process.env.CSA_KEY_ID ?? "";
  const secret = process.env.CSA_SECRET ?? "";
  if (!keyId || !secret) {
    console.error(
      "\nCSA_KEY_ID / CSA_SECRET are not set. This script seeds from the REAL CSA API,\n" +
        "so it needs your portal credentials in .env (see .env.example).",
    );
    process.exit(1);
  }
  if (!DRY_RUN && !process.env.DATABASE_URL) {
    console.error("\nDATABASE_URL is not set. Copy .env.example to .env and set your Neon URL first.");
    process.exit(1);
  }

  const csa = new CsaClient({ keyId, secret, baseUrl: process.env.CSA_BASE_URL || undefined });

  // 1) Fetch the REAL catalogue from CSA (nothing is written before this succeeds).
  console.log("Fetching live catalogue from CSA API (GET /v1/studios + GET /v1/games)...");
  let studios: CsaStudio[];
  let catalogue: CsaGame[];
  try {
    const [studiosRes, gamesRes] = await Promise.all([
      csa.studios(),
      csa.games(
        STUDIO || CATEGORY
          ? { ...(STUDIO ? { studio: STUDIO } : {}), ...(CATEGORY ? { category: CATEGORY } : {}) }
          : undefined,
      ),
    ]);
    studios = studiosRes.studios ?? [];
    catalogue = gamesRes.games ?? [];
  } catch (e) {
    if (e instanceof CsaApiError) {
      console.error(`\nCSA API call failed [${e.code}] HTTP ${e.httpStatus}: ${e.message}`);
      console.error("Check CSA_KEY_ID / CSA_SECRET / CSA_BASE_URL in .env. No database writes were made.");
    } else {
      console.error("\nCSA API call failed:", e);
    }
    process.exit(1);
  }

  if (!catalogue.length) {
    console.error("\nCSA returned 0 games for this filter. Nothing seeded.");
    process.exit(1);
  }

  // 2) Pick COUNT random games from the real catalogue.
  const picked = shuffle(catalogue).slice(0, COUNT);
  const byCategory = new Map<string, number>();
  for (const g of picked) {
    const cat = CSA_CATEGORY_MAP[(g.category ?? "").toLowerCase()] ?? GameCategory.OTHER;
    byCategory.set(cat, (byCategory.get(cat) ?? 0) + 1);
  }
  console.log(`\nCSA catalogue: ${catalogue.length} games / ${studios.length} studios. Seeding ${picked.length} random real games:`);
  for (const [k, v] of [...byCategory.entries()].sort((a, b) => b[1] - a[1])) {
    console.log(`  ${k.padEnd(12)} ${v}`);
  }
  console.log("Sample:", picked.slice(0, 3).map((g) => `${g.name} (${g.studio}/${g.game_id})`).join(" | "));

  if (DRY_RUN) {
    console.log("\n--dry-run: no database writes made.");
    return;
  }

  // 3) Upsert providers (studios) + picked games — real API data only.
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
  const prisma = new PrismaClient({ adapter });

  try {
    if (CLEAN) {
      const deleted = await prisma.game.deleteMany({});
      console.log(`\n--clean: deleted ${deleted.count} existing games.`);
    }

    const providerIdByCode = new Map<string, string>();
    const ensureProvider = async (code: string, name: string, logo?: string) => {
      const hit = providerIdByCode.get(code);
      if (hit) return hit;
      const row = await prisma.provider.upsert({
        where: { code },
        update: { name, logo: logo ?? null },
        create: { code, name, logo: logo ?? null, isOnline: true },
      });
      providerIdByCode.set(code, row.id);
      return row.id;
    };

    for (const st of studios) {
      await ensureProvider(st.studio, st.name, st.logo);
    }

    let created = 0;
    for (const g of picked) {
      const providerId = await ensureProvider(g.studio, g.studio_name || g.studio, g.studio_logo);
      const data = {
        providerId,
        name: g.name,
        category: CSA_CATEGORY_MAP[(g.category ?? "").toLowerCase()] ?? GameCategory.OTHER,
        banner: g.images?.portrait ?? g.images?.landscape ?? null,
        bannerLandscape: g.images?.landscape ?? null,
        bannerSquare: g.images?.square ?? null,
        mobile: !!g.mobile,
        demo: !!g.demo,
        isNew: !!g.new,
        featured: !!g.featured,
      };
      await prisma.game.upsert({
        where: { csaGameId: g.game_id },
        update: data,
        create: { csaGameId: g.game_id, ...data },
      });
      created++;
    }

    // Refresh each touched studio's cached game count from the DB.
    for (const id of providerIdByCode.values()) {
      const count = await prisma.game.count({ where: { providerId: id } });
      await prisma.provider.update({ where: { id }, data: { gameCount: count } });
    }

    const total = await prisma.game.count({});
    console.log(`\nDone. Seeded ${created} real CSA games (${total} total in DB). Open the home page or Admin -> Games to see them.`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
