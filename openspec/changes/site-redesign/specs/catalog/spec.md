# Delta for Catalog

## Implementation Status

Implemented in `27505c4` and `c349e8f`: safe public product-image projection, legacy image compatibility, and active ordered category discovery. Automated coverage is included in the completed 71-test suite. Browser visual QA remains pending.

## MODIFIED Requirements

### Requirement: Categories

The system MUST maintain flat categories with unique names and slugs. Public discovery MUST show only active categories by visitor sort order and preserve product-list access.
(Previously: Categories were listed with products without active-state or visitor-order rules.)

#### Scenario: Category listed with products

- GIVEN categories exist
- WHEN the catalog loads
- THEN each category and its products are shown

#### Scenario: Active categories are discovered

- GIVEN active categories have visitor sort orders
- WHEN public discovery loads
- THEN they appear in ascending order

#### Scenario: Inactive or empty categories

- GIVEN a category is inactive or no active categories exist
- WHEN public discovery loads
- THEN inactive categories are hidden and an empty state preserves product-list access

### Requirement: Product images

The system MUST support ordered ProductImage records for a product. Each record MUST retain an opaque Storage object identifier, optional alt text, display position, and verified-attachment state; it MUST NOT treat a client-supplied URL as verified. A public URL MAY be derived only for a verified attached object in the public `products` bucket. Existing URL-based records MUST remain readable during the additive migration, but an unavailable, detached, or unverified image MUST render a non-actionable fallback.
(Previously: Images stored a URL, optional alt text, and position without verified attachment or Storage identifier rules.)

#### Scenario: Verified images render in order

- GIVEN a product has verified attached images with positions
- WHEN its gallery or card renders
- THEN public URLs render in ascending position order

#### Scenario: Unsafe image falls back

- GIVEN an image is detached, unverified, or its public object cannot load
- WHEN public catalog content renders
- THEN it emits no image URL and shows the defined fallback

#### Scenario: Additive migration preserves catalog access

- GIVEN a product has a legacy URL-based image record
- WHEN the image schema migrates
- THEN the product remains readable without inventing verification or a Storage identifier
