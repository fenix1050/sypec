# Catalog Specification

## Purpose

Product catalog for construction supplies: real categories, products with real stock and wholesale/promo pricing, multiple images via Supabase Storage, and duplicate-slug handling.

## Requirements

### Requirement: Categories

The system MUST maintain a flat set of categories, each with a unique name and unique slug, used to group products.

#### Scenario: Category listed with products

- GIVEN categories exist
- WHEN the catalog page is loaded
- THEN each category and its products are shown

### Requirement: Product fields

The system MUST store for each product: name, unique slug, description, base price in integer guaraníes, optional brand, stock (integer, default 0), optional low-stock threshold, optional wholesale price and minimum quantity, optional promo price and end date, and an active flag.

#### Scenario: Wholesale product created

- GIVEN valid product data including wholesale price and minimum quantity
- WHEN the product is created
- THEN it is stored with all fields AND is visible in the catalog

### Requirement: Effective price calculation

The system MUST compute the effective price for a quantity as: promo price if active and not expired; otherwise wholesale price if the quantity meets the minimum; otherwise base price. The calculation MUST be a pure function in the pricing module and MUST be covered by unit tests.

#### Scenario: Promo price applies

- GIVEN a product with an active promo price and a higher base price
- WHEN the effective price is computed for any quantity
- THEN the promo price is returned

#### Scenario: Wholesale price applies at quantity

- GIVEN a product with a wholesale price at a minimum quantity of 10
- WHEN the effective price is computed for quantity 12
- THEN the wholesale price is returned
- AND for quantity 3 the base price is returned

### Requirement: Stock visibility

The system MUST reflect real stock and MUST mark products with zero stock as unavailable and not orderable.

#### Scenario: Out-of-stock product blocked

- GIVEN a product with zero stock
- WHEN it is added to the cart
- THEN it is rejected as unavailable

### Requirement: Product images

The system MUST support multiple images per product stored in the Supabase Storage `products` bucket, each with a URL, optional alt text, and a position.

#### Scenario: Images attached to product

- GIVEN uploaded images
- WHEN they are assigned to a product
- THEN all images render in the product gallery in position order

### Requirement: Duplicate slug handling

The system MUST detect a unique-constraint violation on slug (`P2002`) during create or update and MUST return a friendly error with a suggested unique slug instead of an unhandled exception.

#### Scenario: Duplicate slug on create

- GIVEN an existing product with slug "cemento-25"
- WHEN a new product with the same slug is created
- THEN creation fails gracefully AND a suggested slug such as "cemento-25-2" is offered
