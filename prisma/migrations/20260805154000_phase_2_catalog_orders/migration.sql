-- CreateEnum
CREATE TYPE "OrderStatus" AS ENUM ('PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED');

-- CreateEnum
CREATE TYPE "OrderItemPricingType" AS ENUM ('BASE', 'WHOLESALE', 'PROMO');

-- AlterTable: Category
ALTER TABLE "Category" ADD COLUMN "description" TEXT;
ALTER TABLE "Category" ADD COLUMN "active" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "Category" ADD COLUMN "sortOrder" INTEGER NOT NULL DEFAULT 0;

-- AlterTable: Product
ALTER TABLE "Product" RENAME COLUMN "price" TO "basePrice";
ALTER TABLE "Product" ADD COLUMN "sku" TEXT;
ALTER TABLE "Product" ADD COLUMN "wholesalePrice" INTEGER;
ALTER TABLE "Product" ADD COLUMN "wholesaleMinQuantity" INTEGER;
ALTER TABLE "Product" ADD COLUMN "promoPrice" INTEGER;
ALTER TABLE "Product" ADD COLUMN "promoStartsAt" TIMESTAMP(3);
ALTER TABLE "Product" ADD COLUMN "promoEndsAt" TIMESTAMP(3);
ALTER TABLE "Product" ADD COLUMN "stock" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "Product" ADD COLUMN "trackStock" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "Product" ADD COLUMN "lowStockThreshold" INTEGER;
ALTER TABLE "Product" ADD COLUMN "featured" BOOLEAN NOT NULL DEFAULT false;

-- Existing products have no reliable stock source in the baseline, so keep them orderable until inventory is loaded.
UPDATE "Product" SET "trackStock" = false;

-- CreateTable: ProductImage
CREATE TABLE "ProductImage" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "storagePath" TEXT,
    "altText" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProductImage_pkey" PRIMARY KEY ("id")
);

INSERT INTO "ProductImage" (
    "id",
    "productId",
    "url",
    "altText",
    "isPrimary",
    "createdAt",
    "updatedAt"
)
SELECT
    'img_' || md5("id" || "imageUrl" || "createdAt"::text),
    "id",
    "imageUrl",
    "name",
    true,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
FROM "Product"
WHERE "imageUrl" IS NOT NULL AND "imageUrl" <> '';

ALTER TABLE "Product" DROP COLUMN "imageUrl";

-- CreateTable: SiteSetting
CREATE TABLE "SiteSetting" (
    "id" TEXT NOT NULL DEFAULT 'site',
    "businessName" TEXT NOT NULL,
    "whatsappPhone" TEXT NOT NULL,
    "orderMessageTemplate" TEXT,
    "deliveryAreas" TEXT,
    "deliveryNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SiteSetting_pkey" PRIMARY KEY ("id")
);

INSERT INTO "SiteSetting" ("id", "businessName", "whatsappPhone", "createdAt", "updatedAt")
VALUES ('site', 'Sypec', '', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT ("id") DO NOTHING;

-- AlterTable: Order
ALTER TABLE "Order" ADD COLUMN "whatsappMessage" TEXT;
ALTER TABLE "Order" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "Order" ALTER COLUMN "status" TYPE "OrderStatus" USING (
    CASE
        WHEN "status" IN ('PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED') THEN "status"::"OrderStatus"
        ELSE 'PENDING'::"OrderStatus"
    END
);
ALTER TABLE "Order" ALTER COLUMN "status" SET DEFAULT 'PENDING';

-- AlterTable: OrderItem
ALTER TABLE "OrderItem" ADD COLUMN "productNameSnapshot" TEXT;
ALTER TABLE "OrderItem" ADD COLUMN "productSlugSnapshot" TEXT;
ALTER TABLE "OrderItem" ADD COLUMN "categoryNameSnapshot" TEXT;
ALTER TABLE "OrderItem" ADD COLUMN "imageUrlSnapshot" TEXT;
ALTER TABLE "OrderItem" ADD COLUMN "pricingType" "OrderItemPricingType" NOT NULL DEFAULT 'BASE';
ALTER TABLE "OrderItem" ADD COLUMN "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

UPDATE "OrderItem"
SET
    "productNameSnapshot" = "Product"."name",
    "productSlugSnapshot" = "Product"."slug",
    "categoryNameSnapshot" = "Category"."name",
    "imageUrlSnapshot" = "PrimaryImage"."url"
FROM "Product"
LEFT JOIN "Category" ON "Category"."id" = "Product"."categoryId"
LEFT JOIN LATERAL (
    SELECT "url"
    FROM "ProductImage"
    WHERE "ProductImage"."productId" = "Product"."id"
    ORDER BY "isPrimary" DESC, "sortOrder" ASC, "createdAt" ASC
    LIMIT 1
) AS "PrimaryImage" ON true
WHERE "OrderItem"."productId" = "Product"."id";

UPDATE "OrderItem"
SET "productNameSnapshot" = 'Producto no disponible'
WHERE "productNameSnapshot" IS NULL;

ALTER TABLE "OrderItem" ALTER COLUMN "productNameSnapshot" SET NOT NULL;
ALTER TABLE "OrderItem" ALTER COLUMN "productId" DROP NOT NULL;

-- DropForeignKey
ALTER TABLE "OrderItem" DROP CONSTRAINT "OrderItem_productId_fkey";

-- AddForeignKey
ALTER TABLE "ProductImage" ADD CONSTRAINT "ProductImage_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;
