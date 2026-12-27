import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

// NOTE: never construct the adapter with an undefined connection string at
// module load — @prisma/adapter-pg throws, and a throw during Server
// Component render surfaces in production only as minified React error
// #441 ("An error occurred in the Server Components render"). Fall back to
// a harmless placeholder; queries will fail gracefully in callers that
// catch, and work normally once DATABASE_URL is set + migrated.
const connectionString =
  process.env.DATABASE_URL ??
  "postgresql://placeholder:placeholder@localhost:5432/placeholder";

const adapter = new PrismaPg({ connectionString });

const globalForPrisma = global as unknown as { prisma?: PrismaClient };

export const prisma: PrismaClient =
  globalForPrisma.prisma ??
  new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

export default prisma;
