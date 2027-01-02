-- ============================================================
-- CSA -> HZURA MIGRATION
-- ============================================================
-- Supports databases with or without old CSA columns.
-- Preserves existing records.
-- ============================================================


-- ============================================================
-- 1. USER: HZURA PLAYER FIELDS
-- ============================================================

ALTER TABLE "user"
ADD COLUMN IF NOT EXISTS "hzuraPlayerId" TEXT;

ALTER TABLE "user"
ADD COLUMN IF NOT EXISTS "hzuraCurrency" TEXT DEFAULT 'ETB';

ALTER TABLE "user"
ADD COLUMN IF NOT EXISTS "hzuraCreatedAt" TIMESTAMP(3);


-- Preserve old CSA player data if the columns exist.
DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = current_schema()
          AND table_name = 'user'
          AND column_name = 'csaPlayerId'
    ) THEN
        EXECUTE '
            UPDATE "user"
            SET "hzuraPlayerId" = "csaPlayerId"
            WHERE "hzuraPlayerId" IS NULL
        ';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = current_schema()
          AND table_name = 'user'
          AND column_name = 'csaCurrency'
    ) THEN
        EXECUTE '
            UPDATE "user"
            SET "hzuraCurrency" = "csaCurrency"
            WHERE "csaCurrency" IS NOT NULL
        ';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = current_schema()
          AND table_name = 'user'
          AND column_name = 'csaCreatedAt'
    ) THEN
        EXECUTE '
            UPDATE "user"
            SET "hzuraCreatedAt" = "csaCreatedAt"
            WHERE "hzuraCreatedAt" IS NULL
        ';
    END IF;
END $$;


CREATE UNIQUE INDEX IF NOT EXISTS "user_hzuraPlayerId_key"
ON "user"("hzuraPlayerId");


-- ============================================================
-- 2. GAME: HZURA GAME FIELDS
-- ============================================================

ALTER TABLE "game"
ADD COLUMN IF NOT EXISTS "hzuraGameId" TEXT;

ALTER TABLE "game"
ADD COLUMN IF NOT EXISTS "rtp" TEXT;

ALTER TABLE "game"
ADD COLUMN IF NOT EXISTS "volatility" TEXT;

ALTER TABLE "game"
ADD COLUMN IF NOT EXISTS "popularityRank" INTEGER;


-- Preserve old CSA game IDs when available.
DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = current_schema()
          AND table_name = 'game'
          AND column_name = 'csaGameId'
    ) THEN
        EXECUTE '
            UPDATE "game"
            SET "hzuraGameId" = "csaGameId"
            WHERE "hzuraGameId" IS NULL
        ';
    END IF;
END $$;


-- Give existing games without an ID a temporary unique ID.
UPDATE "game"
SET "hzuraGameId" = "id"
WHERE "hzuraGameId" IS NULL;


ALTER TABLE "game"
ALTER COLUMN "hzuraGameId" SET NOT NULL;


CREATE UNIQUE INDEX IF NOT EXISTS "game_hzuraGameId_key"
ON "game"("hzuraGameId");


-- ============================================================
-- 3. GAME SESSION: HZURA SESSION FIELDS
-- ============================================================

ALTER TABLE "game_session"
ADD COLUMN IF NOT EXISTS "hzuraSessionId" TEXT;

ALTER TABLE "game_session"
ADD COLUMN IF NOT EXISTS "hzuraGameId" TEXT;


-- Preserve old CSA session IDs when available.
DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = current_schema()
          AND table_name = 'game_session'
          AND column_name = 'csaSessionId'
    ) THEN
        EXECUTE '
            UPDATE "game_session"
            SET "hzuraSessionId" = "csaSessionId"
            WHERE "hzuraSessionId" IS NULL
        ';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = current_schema()
          AND table_name = 'game_session'
          AND column_name = 'csaGameId'
    ) THEN
        EXECUTE '
            UPDATE "game_session"
            SET "hzuraGameId" = "csaGameId"
            WHERE "hzuraGameId" IS NULL
        ';
    END IF;
END $$;


-- Get HZURA game IDs from linked games where possible.
UPDATE "game_session" AS gs
SET "hzuraGameId" = g."hzuraGameId"
FROM "game" AS g
WHERE gs."gameId" = g."id"
  AND gs."hzuraGameId" IS NULL;


-- Ensure existing sessions have a value.
UPDATE "game_session"
SET "hzuraGameId" = 'unknown-' || "id"
WHERE "hzuraGameId" IS NULL;


ALTER TABLE "game_session"
ALTER COLUMN "hzuraGameId" SET NOT NULL;


CREATE UNIQUE INDEX IF NOT EXISTS "game_session_hzuraSessionId_key"
ON "game_session"("hzuraSessionId");


-- ============================================================
-- 4. GAME TRANSACTION: HZURA GAME FIELD
-- ============================================================

ALTER TABLE "game_transaction"
ADD COLUMN IF NOT EXISTS "hzuraGameId" TEXT;


-- Preserve old CSA game IDs when available.
DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = current_schema()
          AND table_name = 'game_transaction'
          AND column_name = 'csaGameId'
    ) THEN
        EXECUTE '
            UPDATE "game_transaction"
            SET "hzuraGameId" = "csaGameId"
            WHERE "hzuraGameId" IS NULL
        ';
    END IF;
END $$;


CREATE INDEX IF NOT EXISTS "game_transaction_hzuraGameId_idx"
ON "game_transaction"("hzuraGameId");


-- ============================================================
-- 5. REMOVE OLD CSA ROUNDS TABLE
-- ============================================================

DROP TABLE IF EXISTS "csa_round";


-- ============================================================
-- 6. HZURA ROLLBACK MARKER
-- ============================================================

CREATE TABLE IF NOT EXISTS "hzura_rollback_marker" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "transactionId" TEXT NOT NULL,
    "roundId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "hzura_rollback_marker_pkey"
        PRIMARY KEY ("id")
);


CREATE UNIQUE INDEX IF NOT EXISTS
"hzura_rollback_marker_transactionId_key"
ON "hzura_rollback_marker"("transactionId");


CREATE INDEX IF NOT EXISTS
"hzura_rollback_marker_userId_idx"
ON "hzura_rollback_marker"("userId");


DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'hzura_rollback_marker_userId_fkey'
          AND conrelid = '"hzura_rollback_marker"'::regclass
    ) THEN
        ALTER TABLE "hzura_rollback_marker"
        ADD CONSTRAINT "hzura_rollback_marker_userId_fkey"
        FOREIGN KEY ("userId")
        REFERENCES "user"("id")
        ON DELETE CASCADE
        ON UPDATE CASCADE;
    END IF;
END $$;


-- ============================================================
-- 7. SPORTS
-- ============================================================

CREATE TABLE IF NOT EXISTS "sport" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "isOnline" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sport_pkey" PRIMARY KEY ("id")
);


CREATE UNIQUE INDEX IF NOT EXISTS "sport_key_key"
ON "sport"("key");


-- ============================================================
-- 8. SPORT EVENTS
-- ============================================================

CREATE TABLE IF NOT EXISTS "sport_event" (
    "id" TEXT NOT NULL,
    "sportId" TEXT NOT NULL,
    "hzuraEventId" BIGINT NOT NULL,
    "name" TEXT NOT NULL,
    "status" TEXT,
    "tvUrl" TEXT,
    "odds" JSONB,
    "oddsFetchedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sport_event_pkey" PRIMARY KEY ("id")
);


CREATE UNIQUE INDEX IF NOT EXISTS "sport_event_hzuraEventId_key"
ON "sport_event"("hzuraEventId");


CREATE INDEX IF NOT EXISTS "sport_event_sportId_idx"
ON "sport_event"("sportId");


DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'sport_event_sportId_fkey'
          AND conrelid = '"sport_event"'::regclass
    ) THEN
        ALTER TABLE "sport_event"
        ADD CONSTRAINT "sport_event_sportId_fkey"
        FOREIGN KEY ("sportId")
        REFERENCES "sport"("id")
        ON DELETE CASCADE
        ON UPDATE CASCADE;
    END IF;
END $$;


-- ============================================================
-- 9. HZURA CRICKET RESULTS
-- ============================================================

CREATE TABLE IF NOT EXISTS "hzura_cricket_result" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "marketId" TEXT NOT NULL,
    "marketName" TEXT,
    "gtype" TEXT,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "resultType" TEXT,
    "resultValue" TEXT,
    "declaredAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "hzura_cricket_result_pkey" PRIMARY KEY ("id")
);


CREATE UNIQUE INDEX IF NOT EXISTS
"hzura_cricket_result_eventId_marketId_key"
ON "hzura_cricket_result"("eventId", "marketId");


-- ============================================================
-- END OF CSA -> HZURA MIGRATION
-- ============================================================