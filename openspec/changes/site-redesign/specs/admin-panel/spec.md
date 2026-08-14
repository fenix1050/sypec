# Delta for Admin Panel

## Implementation Status

Implemented across `3b41c48`, `f7d5094`, and `27505c4`: ADMIN user/settings controls, role-scoped product media operations, and server-only Storage lifecycle handling. Automated coverage is included in the completed 71-test suite. Target deployment must still apply migrations, configure server-only Storage variables, and run a live Storage-policy smoke test.

## MODIFIED Requirements

### Requirement: Product and category management

The system MUST allow authenticated ADMIN and EDITOR users to create, update, and delete products and categories, including stock, brand, wholesale, and promo fields, with friendly duplicate-slug handling. Where the current data model and admin surface provide an active state, both roles MUST be able to activate or deactivate products and categories.
(Previously: Product and category management did not define EDITOR authorization.)

#### Scenario: Product updated

- GIVEN an existing product
- WHEN an authorized ADMIN or EDITOR edits price, stock, and promo
- THEN the changes are persisted AND reflected in the catalog

#### Scenario: Editor changes availability

- GIVEN an EDITOR and a product or category with an available active state
- WHEN the EDITOR changes that state
- THEN the authorized change is persisted

### Requirement: Stock adjustment

The system MUST allow authenticated ADMIN and EDITOR users to adjust product stock directly from the product UI.
(Previously: Stock adjustment did not define EDITOR authorization.)

#### Scenario: Stock corrected

- GIVEN a product in the list
- WHEN an authorized ADMIN or EDITOR sets its stock to a new value
- THEN the catalog shows the new stock AND availability updates

### Requirement: Site settings editor

The system MUST let authenticated ADMIN users edit business name, company copy, WhatsApp phone, phones, address, city, hours, and contact links, and MUST persist valid changes immediately. Server-side authorization MUST deny EDITOR and unauthenticated requests. The UI MUST match that authorization but MUST NOT be its only enforcement.
(Previously: Settings access rules did not require server-side enforcement and matching UI.)

#### Scenario: Phone updated

- GIVEN an ADMIN edits settings
- WHEN the WhatsApp phone saves
- THEN new orders and public pages use it

#### Scenario: Expanded details updated

- GIVEN an ADMIN supplies valid copy and links
- WHEN settings save
- THEN public settings return the updates

#### Scenario: Editor blocked

- GIVEN an authenticated EDITOR
- WHEN it requests settings
- THEN access is denied without disclosure

### Requirement: Product image upload

The system MUST let an authenticated ADMIN or EDITOR use a server operation to upload, replace, or delete an image only for a product. The operation MUST authorize before Storage access, accept only `image/jpeg`, `image/png`, or `image/webp` at no more than 5 MiB, and require detected binary content to match the declared type. It MUST generate a non-guessable object identifier, persist ProductImage display metadata and verified attachment only after a successful upload, and return audit-safe failures without credentials, policy details, or object secrets. ADMIN retains all administration; EDITOR is limited to products, product-associated fields/media, and categories.
(Previously: Product image upload only required an ADMIN/EDITOR server action that stored and attached an image.)

#### Scenario: Valid image attached

- GIVEN an authorized ADMIN or EDITOR and a valid JPEG, PNG, or WebP within 5 MiB
- WHEN the server operation uploads it for an existing product
- THEN a non-guessable bucket object and verified ProductImage attachment are created

#### Scenario: Invalid upload rejected

- GIVEN a disallowed MIME type, oversized file, or MIME/content mismatch
- WHEN an authorized user submits it
- THEN no ProductImage is attached and any created object is removed

#### Scenario: Unauthorized direct operation rejected

- GIVEN an unauthenticated user or an EDITOR requesting non-product administration
- WHEN a server operation is invoked directly
- THEN it denies the request without Storage access or protected disclosure

#### Scenario: Replacement and deletion compensate failures

- GIVEN a product has an attached image
- WHEN replacement or deletion cannot complete its Storage and persistence steps
- THEN the operation compensates created objects where possible and retains only recoverable attachment state

## ADDED Requirements

### Requirement: Product-image Storage boundary

The system MUST use a dedicated public Supabase Storage `products` bucket. Its Storage/RLS policies MUST allow anonymous read of object data only; browser clients MUST NOT receive privileged credentials or direct write, update, delete, or list authority. Server-only credentials MAY perform Storage mutation only after application authorization. A verified attached object MUST be reachable by its direct public URL; public read MUST NOT imply mutation authority or arbitrary uploads.

#### Scenario: Public direct URL is readable

- GIVEN a verified attached object in the public bucket
- WHEN a visitor requests its direct public URL
- THEN the object is returned without an authenticated application session

#### Scenario: Browser mutation is denied

- GIVEN a visitor or authenticated browser client without server credentials
- WHEN it attempts to write, list, update, or delete bucket objects
- THEN the Storage policy denies it without revealing credentials

### Requirement: Role-scoped administrative access

The system MUST enforce role permissions server-side for every protected administrative operation. ADMIN MUST retain full administration, including users, roles, and protected business or site configuration. EDITOR MUST manage only products and product-associated fields, media, and categories supported by the current data model and admin surface. The UI MUST expose only authorized controls, but MUST NOT be the only authorization control.

#### Scenario: Editor manages product information

- GIVEN an authenticated EDITOR
- WHEN the EDITOR requests a permitted product, category, or product-media operation
- THEN the server authorizes the operation

#### Scenario: Direct protected request denied

- GIVEN an authenticated EDITOR
- WHEN the EDITOR directly requests user, role, or protected settings administration
- THEN the server denies it without persisting changes or disclosing protected data

#### Scenario: Administrator retains protected access

- GIVEN an authenticated ADMIN
- WHEN the ADMIN requests user, role, or protected settings administration
- THEN the server authorizes the operation
