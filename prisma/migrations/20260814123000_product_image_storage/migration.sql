-- Keep legacy URL records untouched; only future Storage attachments have this metadata.
ALTER TABLE "ProductImage" ADD COLUMN "storageContentType" TEXT;
ALTER TABLE "ProductImage" ADD COLUMN "storageBytes" INTEGER;
ALTER TABLE "ProductImage" ADD COLUMN "storageVerifiedAt" TIMESTAMP(3);
ALTER TABLE "ProductImage" ADD COLUMN "storageDeletePendingAt" TIMESTAMP(3);
CREATE UNIQUE INDEX "ProductImage_storagePath_key" ON "ProductImage"("storagePath");

-- Public buckets expose direct object URLs without granting the Storage API SELECT permission.
-- Verification remains an application concern: only the server attaches an uploaded object.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'products',
  'products',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp']::text[]
)
ON CONFLICT (id) DO UPDATE
SET public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

-- A public object URL is distinct from Storage API listing. These restrictive policies
-- keep browser clients from listing or mutating product objects; service-role requests bypass RLS.
CREATE POLICY "Deny browser product object listing"
ON storage.objects AS RESTRICTIVE FOR SELECT TO anon, authenticated
USING (bucket_id <> 'products');

CREATE POLICY "Deny browser product object inserts"
ON storage.objects AS RESTRICTIVE FOR INSERT TO anon, authenticated
WITH CHECK (bucket_id <> 'products');

CREATE POLICY "Deny browser product object updates"
ON storage.objects AS RESTRICTIVE FOR UPDATE TO anon, authenticated
USING (bucket_id <> 'products') WITH CHECK (bucket_id <> 'products');

CREATE POLICY "Deny browser product object deletes"
ON storage.objects AS RESTRICTIVE FOR DELETE TO anon, authenticated
USING (bucket_id <> 'products');
