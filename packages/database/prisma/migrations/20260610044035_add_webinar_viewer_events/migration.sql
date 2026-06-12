-- CreateEnum
CREATE TYPE "WebinarStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "ViewerEventType" AS ENUM ('QUIZ_START', 'ANSWER_SELECTED', 'SEGMENT_ASSIGNED', 'QUIZ_COMPLETE', 'PAGE_VIEW', 'FORM_FOCUS', 'REGISTER', 'SOURCE_ATTRIBUTED', 'WATCH_CHOICE', 'SCHEDULED_AT', 'REMINDER_SENT', 'SHOWED_UP', 'PLAY', 'PAUSE', 'PROGRESS', 'REWATCH', 'DROP_OFF', 'COMPLETE', 'VARIANT_SERVED', 'OFFER_VIEW', 'CTA_CLICK', 'EMAIL_SENT', 'EMAIL_DELIVERED', 'EMAIL_OPEN', 'EMAIL_CLICK');

-- CreateTable
CREATE TABLE "webinars" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "hostName" TEXT NOT NULL,
    "videoUrl" TEXT,
    "duration" INTEGER,
    "status" "WebinarStatus" NOT NULL DEFAULT 'DRAFT',
    "hostId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "webinars_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "viewers" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "segment" TEXT,
    "webinarId" TEXT NOT NULL,
    "userId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "viewers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "viewer_events" (
    "id" TEXT NOT NULL,
    "eventType" "ViewerEventType" NOT NULL,
    "payload" JSONB NOT NULL DEFAULT '{}',
    "occurredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "webinarId" TEXT NOT NULL,
    "viewerId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "viewer_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "webinars_hostId_idx" ON "webinars"("hostId");

-- CreateIndex
CREATE INDEX "webinars_status_idx" ON "webinars"("status");

-- CreateIndex
CREATE INDEX "viewers_webinarId_idx" ON "viewers"("webinarId");

-- CreateIndex
CREATE INDEX "viewers_userId_idx" ON "viewers"("userId");

-- CreateIndex
CREATE INDEX "viewers_email_idx" ON "viewers"("email");

-- CreateIndex
CREATE INDEX "viewer_events_webinarId_idx" ON "viewer_events"("webinarId");

-- CreateIndex
CREATE INDEX "viewer_events_viewerId_idx" ON "viewer_events"("viewerId");

-- CreateIndex
CREATE INDEX "viewer_events_eventType_idx" ON "viewer_events"("eventType");

-- CreateIndex
CREATE INDEX "viewer_events_occurredAt_idx" ON "viewer_events"("occurredAt");

-- AddForeignKey
ALTER TABLE "webinars" ADD CONSTRAINT "webinars_hostId_fkey" FOREIGN KEY ("hostId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "viewers" ADD CONSTRAINT "viewers_webinarId_fkey" FOREIGN KEY ("webinarId") REFERENCES "webinars"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "viewers" ADD CONSTRAINT "viewers_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "viewer_events" ADD CONSTRAINT "viewer_events_webinarId_fkey" FOREIGN KEY ("webinarId") REFERENCES "webinars"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "viewer_events" ADD CONSTRAINT "viewer_events_viewerId_fkey" FOREIGN KEY ("viewerId") REFERENCES "viewers"("id") ON DELETE SET NULL ON UPDATE CASCADE;
