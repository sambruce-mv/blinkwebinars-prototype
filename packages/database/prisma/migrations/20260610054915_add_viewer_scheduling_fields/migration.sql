-- CreateEnum
CREATE TYPE "WatchChoice" AS ENUM ('WATCH_NOW', 'WATCH_LATER');

-- AlterTable
ALTER TABLE "viewers" ADD COLUMN     "scheduledAt" TIMESTAMP(3),
ADD COLUMN     "timezone" TEXT,
ADD COLUMN     "watchChoice" "WatchChoice";
