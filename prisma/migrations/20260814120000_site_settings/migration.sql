-- Expand the singleton settings record without inventing values for existing deployments.
ALTER TABLE "SiteSetting" ADD COLUMN "address" TEXT;
ALTER TABLE "SiteSetting" ADD COLUMN "city" TEXT;
ALTER TABLE "SiteSetting" ADD COLUMN "businessHours" TEXT;
ALTER TABLE "SiteSetting" ADD COLUMN "companyCopy" TEXT;
ALTER TABLE "SiteSetting" ADD COLUMN "phones" JSONB;
ALTER TABLE "SiteSetting" ADD COLUMN "contactLinks" JSONB;

-- The Prisma default is not sufficient when callers supply an explicit id.
ALTER TABLE "SiteSetting" ADD CONSTRAINT "SiteSetting_singleton_id" CHECK ("id" = 'site');
