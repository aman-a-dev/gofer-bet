// prisma/seed.ts
/**
 * Seeds Provider + Game rows from the REAL NexusGGR Seamless API —
 * no fake data. Pulls `provider_list`, then `game_list` per provider,
 * and writes the actual catalogue into your DB.
 *
 * Selection: MINI games get priority. All MINI games found are kept,
 * then the rest of the 100-game budget is filled from SLOT, LIVE,
 * FISH, SPORTSBOOK, LOTTERY (in that order) until TARGET_TOTAL is hit
 * or the catalogue runs out.
 *
 * NOTE: adjust the `getNexusGGR` import path below to wherever your
 * nexusggr.ts singleton actually lives in this project (it sits next
 * to client.ts/env.ts/index.ts in your uploaded files — e.g.
 * "@/lib/nexusggr/nexusggr" or wherever that folder is).
 *
 * Run with: npx tsx prisma/seed.ts
 */

import "dotenv/config";
import { PrismaClient, ProviderType } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { getNexusGGR } from "@/lib/nexusggr/nexusggr"; // <-- adjust path if different
import type { GameV1, Provider as NexusProvider } from "@/lib/nexusggr/types"; // <-- same here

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

const nexus = getNexusGGR();

const TARGET_TOTAL = 100;
// Order in which non-MINI types are drawn once MINI is exhausted.
const FILL_ORDER: ProviderType[] = [
  ProviderType.SLOT,
  ProviderType.LIVE,
  ProviderType.FISH,
  ProviderType.SPORTSBOOK,
  ProviderType.LOTTERY,
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Maps the Nexus provider "type" string onto your Provider.type enum. */
function mapProviderType(type: string): ProviderType | null {
  switch (type) {
    case "slot":
      return ProviderType.SLOT;
    case "live":
      return ProviderType.LIVE;
    case "SB":
      return ProviderType.SPORTSBOOK;
    case "MN":
      return ProviderType.MINI;
    case "FH":
      return ProviderType.FISH;
    case "lottery":
    case "LOTTERY":
      return ProviderType.LOTTERY;
    default: {
      // Fallback: accept an already-uppercased enum value, e.g. "SLOT"/"LIVE".
      const upper = type.toUpperCase();
      if ((Object.values(ProviderType) as string[]).includes(upper)) {
        return upper as ProviderType;
      }
      return null;
    }
  }
}

interface PooledGame {
  providerCode: string;
  providerType: ProviderType;
  gameCode: string;
  name: string;
  banner: string | null;
  bannerLandscape: string | null;
  betLevels: Record<string, number> | null;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  console.log("Fetching provider_list from NexusGGR...");
  const providerRes = await nexus.providerList();
  const providers = providerRes.providers ?? [];

  if (providers.length === 0) {
    console.warn("provider_list returned no providers — nothing to seed.");
    return;
  }

  console.log(`Got ${providers.length} providers. Upserting Provider rows...`);

  const providerIdByCode = new Map<string, string>();
  const providerTypeByCode = new Map<string, ProviderType>();

  for (const p of providers as NexusProvider[]) {
    const mappedType = mapProviderType(p.type);
    if (!mappedType) {
      console.warn(`Skipping provider ${p.code} — unrecognized type "${p.type}"`);
      continue;
    }

    const row = await prisma.provider.upsert({
      where: { code: p.code },
      update: {
        name: p.name,
        type: mappedType,
        isOnline: p.status === 1,
      },
      create: {
        code: p.code,
        name: p.name,
        type: mappedType,
        isOnline: p.status === 1,
      },
    });

    providerIdByCode.set(p.code, row.id);
    providerTypeByCode.set(p.code, mappedType);
  }

  console.log("Fetching game_list per provider (1 req/sec, sequential)...");

  const pool: PooledGame[] = [];

  for (const code of providerIdByCode.keys()) {
    const providerType = providerTypeByCode.get(code)!;
    try {
      const res = await nexus.gameList(code);
      const games = (res.games ?? []) as GameV1[];

      for (const g of games) {
        pool.push({
          providerCode: code,
          providerType,
          gameCode: g.game_code,
          name: g.game_name,
          banner: g.banners?.portrait ?? g.banner ?? null,
          bannerLandscape: g.banners?.landscape ?? null,
          betLevels: g.bet_levels ?? null,
        });
      }

      console.log(`  ${code}: ${games.length} games`);
    } catch (err) {
      // e.g. 7770407 provider disabled / doesn't support game_list — skip and move on.
      console.warn(`  ${code}: game_list failed — ${err instanceof Error ? err.message : String(err)}`);
    }

    // Respect the documented 1 req/sec rate limit on game_list.
    await sleep(1100);
  }

  console.log(`Pool built: ${pool.length} games across all providers.`);

  // -- Selection: MINI gets priority, then fill the remaining budget -------

  const miniGames = shuffle(pool.filter((g) => g.providerType === ProviderType.MINI));
  const selected: PooledGame[] = miniGames.slice(0, TARGET_TOTAL);

  for (const type of FILL_ORDER) {
    if (selected.length >= TARGET_TOTAL) break;
    const remaining = TARGET_TOTAL - selected.length;
    const bucket = shuffle(pool.filter((g) => g.providerType === type));
    selected.push(...bucket.slice(0, remaining));
  }

  console.log(
    `Selected ${selected.length}/${TARGET_TOTAL} games ` +
    `(${miniGames.length} MINI available, ${Math.min(miniGames.length, TARGET_TOTAL)} used).`,
  );

  // -- Write Game rows -------------------------------------------------------

  let written = 0;
  for (const g of selected) {
    const providerId = providerIdByCode.get(g.providerCode);
    if (!providerId) continue;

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
        isOnline: true,
      },
      create: {
        providerId,
        gameCode: g.gameCode,
        name: g.name,
        banner: g.banner,
        bannerLandscape: g.bannerLandscape,
        betLevels: g.betLevels ?? undefined,
        isOnline: true,
      },
    });
    written++;
  }

  console.log(`Done. Upserted ${written} games across ${providerIdByCode.size} providers.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
