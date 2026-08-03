# Admin Panel Specification

## Purpose

Admin UI for non-technical staff: product, category, order, user and settings management plus image uploads, all gated by a valid session and scoped by role.

## Requirements

### Requirement: Authenticated access

The system MUST require a valid, non-expired, non-revoked session with an active user for every admin route. EDITOR users MUST NOT access user management; ADMIN users MAY manage all areas.

#### Scenario: Unauthenticated redirect

- GIVEN no session
- WHEN a protected admin route is requested
- THEN the user is redirected to the login page

### Requirement: Product and category management

The system MUST provide create, update, and delete for products and categories, including stock, brand, wholesale, and promo fields, with friendly duplicate-slug handling.

#### Scenario: Product updated

- GIVEN an existing product
- WHEN an admin edits price, stock, and promo
- THEN the changes are persisted AND reflected in the catalog

### Requirement: Stock adjustment

The system MUST allow admins to adjust product stock directly from the product UI.

#### Scenario: Stock corrected

- GIVEN a product in the list
- WHEN an admin sets its stock to a new value
- THEN the catalog shows the new stock AND availability updates

### Requirement: Order management

The system MUST list orders, show order details (items, snapshots, address, reference), and change status only through `canTransition`.

#### Scenario: Order confirmed

- GIVEN an order in PENDING
- WHEN an admin confirms it
- THEN it moves to CONFIRMED AND stock is decremented

### Requirement: Site settings editor

The system MUST allow admins to view and edit the SiteSetting (business name, WhatsApp phone, address, city, hours) and persist changes immediately.

#### Scenario: Phone updated

- GIVEN an admin editing SiteSetting
- WHEN the WhatsApp phone is saved
- THEN new orders use the new phone AND the public site shows the new business data

### Requirement: User management

The system MUST allow ADMIN users to create users, assign roles, activate and deactivate users, and reset passwords, while enforcing the role capacity limit.

#### Scenario: Deactivated user blocked

- GIVEN a user deactivated by an admin
- WHEN that user attempts to log in
- THEN login is rejected

### Requirement: Product image upload

The system MUST let admins upload product images through a server action that writes to the Supabase Storage `products` bucket and associates them with the product.

#### Scenario: Image uploaded

- GIVEN an image file
- WHEN an admin uploads it for a product
- THEN it is stored in the bucket AND attached to the product
