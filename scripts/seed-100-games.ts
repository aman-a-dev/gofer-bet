/**
 * Seed 100 RANDOM games from the REAL HZURA Casino API (no demo/fake data).
 *
 * Fetches the live catalogue with the Hzura client
 * (GET /api/v1/casino/providers + paginated GET /api/v1/casino/games — same
 * calls as Admin -> Sync from HZURA), shuffles it, picks N games at random,
 * and upserts exactly those rows: real game id, name, provider, category,
 * images and mobile/demo flags — straight from the API response.
 *
 * Usage (from project root):
 *   npx tsx scripts/seed-100-games.ts                  # seed 100 random real games
 *   npx tsx scripts/seed-100-games.ts --count=50       # seed N random real games
 *   npx tsx scripts/seed-100-games.ts --dry-run        # fetch + preview only, no DB writes
 *   npx tsx scripts/seed-100-games.ts --clean          # delete existing games first
 *   npx tsx scripts/seed-100-games.ts --provider=<id>  # only games from one provider id
 *   npx tsx scripts/seed-100-games.ts --category=SLOT  # only games from one category id
 *
 * Env (from .env — see .env.example):
 *   DATABASE_URL     required to write
 *   HZURA_API_KEY    required — your real HZURA key (sandbox keys start hz_int_)
 *   HZURA_BASE_URL   optional (sandbox https://api-int.hzura.com/api/v1)
 *
 * Safe to re-run: games are upserted by hzuraGameId. --clean wipes the old
 * catalogue first (after a successful API fetch, never before).
 */

import "dotenv/config";
import { PrismaClient, GameCategory } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { HzuraClient } from "../src/lib/hzura/client";
import { HzuraApiError, type HzuraGame } from "../src/lib/hzura/types";

const args = process.argv.slice(2);
const COUNT = Math.max(1, parseInt(args.find((a) => a.startsWith("--count="))?.split("=")[1] ?? "100", 10) || 100);
const DRY_RUN = args.includes("--dry-run");
const CLEAN = args.includes("--clean");
const PROVIDER = args.find((a) => a.startsWith("--provider="))?.split("=")[1]?.trim() || undefined;
const CATEGORY = args.find((a) => a.startsWith("--category="))?.split("=")[1]?.trim() || undefined;

function hzuraCategoryOf(g: HzuraGame): GameCategory {
  const hay = `${g.category ?? ""} ${(g.categories ?? []).map((c) => `${c.id} ${c.name ?? ""}`).join(" ")}`.toLowerCase();
  if (hay.includes("live")) return GameCategory.LIVE;
  if (hay.includes("crash")) return GameCategory.CRASH;
  if (hay.includes("slot")) return GameCategory.SLOTS;
  if (hay.includes("table") || hay.includes("roulette") || hay.includes("blackjack") || hay.includes("baccarat") || hay.includes("poker")) return GameCategory.TABLE;
  if (hay.includes("bingo")) return GameCategory.BINGO;
  if (hay.includes("keno")) return GameCategory.KENO;
  if (hay.includes("fish")) return GameCategory.FISHING;
  if (hay.includes("virtual")) return GameCategory.VIRTUAL;
  if (hay.includes("instant")) return GameCategory.INSTANT;
  if (hay.includes("sport")) return GameCategory.SPORTSBOOK;
  return GameCategory.OTHER;
}

function pickImage(g: HzuraGame, wanted: string[]): string | null {
  const imgs = g.images ?? [];
  for (const w of wanted) {
    const hit = imgs.find((i) => (i.type ?? "").toLowerCase().includes(w));
    if (hit?.url) return hit.url;
  }
  return imgs[0]?.url ?? null;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

async function main() {
  const apiKey = process.env.HZURA_API_KEY ?? "";
  if (!apiKey) {
    console.error(
      "\nHZURA_API_KEY is not set. This script seeds from the REAL HZURA API,\n" +
        "so it needs your key in .env (see .env.example).",
    );
    process.exit(1);
  }
  if (!DRY_RUN && !process.env.DATABASE_URL) {
    console.error("\nDATABASE_URL is not set. Copy .env.example to .env and set your Neon URL first.");
    process.exit(1);
  }

  const hzura = new HzuraClient({ apiKey, baseUrl: process.env.HZURA_BASE_URL || undefined });

  console.log("Fetching live catalogue from HZURA API (providers + games)...");
  const catalogue: HzuraGame[] = [];
  let providers: { id: string; name: string; image?: string }[] = [];
  try {
    providers = (await hzura.providers()).data ?? [];
    let page = 1;
    for (;;) {
      const res = await hzura.games({
        page, limit: 100,
        ...(PROVIDER ? { provider: PROVIDER } : {}),
        ...(CATEGORY ? { category: CATEGORY } : {}),
      });
      catalogue.push(...(res.data ?? []));
      const totalPages = res.pagination?.total_pages ?? 1;
      if (page >= totalPages || !(res.data ?? []).length) break;
      page++;
    }
  } catch (e) {
    if (e instanceof HzuraApiError) {
      console.error(`\nHZURA API call failed [${e.code}] HTTP ${e.httpStatus}: ${e.message}`);
      console.error("Check HZURA_API_KEY / HZURA_BASE_URL in .env and that this server IP is allow-listed. No database writes were made.");
    } else {
      console.error("\nHZURA API call failed:", e);
    }
    process.exit(1);
  }

  if (!catalogue.length) {
    console.error("\nHZURA returned 0 games for this filter. Nothing seeded.");
    process.exit(1);
  }

  const picked = shuffle(catalogue).slice(0, COUNT);
  const byCategory = new Map<string, number>();
  for (const g of picked) {
    const cat = hzuraCategoryOf(g);
    byCategory.set(cat, (byCategory.get(cat) ?? 0) + 1);
  }
  console.log(`\nHZURA catalogue: ${catalogue.length} games / ${providers.length} providers. Seeding ${picked.length} random real games:`);
  for (const [k, v] of [...byCategory.entries()].sort((a, b) => b[1] - a[1])) {
    console.log(`  ${k.padEnd(12)} ${v}`);
  }
  console.log("Sample:", picked.slice(0, 3).map((g) => `${g.name} (${g.provider_id}/${g.id})`).join(" | "));

  if (DRY_RUN) {
    console.log("\n--dry-run: no database writes made.");
    return;
  }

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
    for (const pr of providers) await ensureProvider(pr.id, pr.name, pr.image);

    let created = 0;
    for (const g of picked) {
      const providerId = await ensureProvider(g.provider_id, g.provider_name || g.provider_id);
      const devices = (g.supported_devices ?? []).map((d) => d.toLowerCase());
      const data = {
        providerId,
        name: g.name,
        category: hzuraCategoryOf(g),
        banner: pickImage(g, ["portrait", "vertical"]) ?? pickImage(g, ["landscape", "thumbnail", "main"]),
        bannerLandscape: pickImage(g, ["landscape", "wide", "main"]),
        bannerSquare: pickImage(g, ["square", "icon"]),
        mobile: devices.length === 0 || devices.includes("mobile"),
        demo: !!g.demo_support,
        isNew: (g.popularity_rank ?? 999) < 50,
        featured: (g.popularity_rank ?? 999) < 10,
        rtp: g.rtp != null ? String(g.rtp) : null,
        volatility: g.volatility ?? null,
        popularityRank: g.popularity_rank ?? null,
      };
      await prisma.game.upsert({
        where: { hzuraGameId: g.id },
        update: data,
        create: { hzuraGameId: g.id, ...data },
      });
      created++;
    }
    for (const id of providerIdByCode.values()) {
      const count = await prisma.game.count({ where: { providerId: id } });
      await prisma.provider.update({ where: { id }, data: { gameCount: count } });
    }
    const total = await prisma.game.count({});
    console.log(`\nDone. Seeded ${created} real HZURA games (${total} total in DB). Open the home page or Admin -> Games to see them.`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
