# Orders Specification

## Purpose

Customer orders finalized through WhatsApp: exact delivery address, an admin-driven status workflow, price and name snapshots at order time, and the WhatsApp message builder using the business phone from SiteSetting.

## Requirements

### Requirement: Delivery information

The system MUST capture a required free-text delivery address and an optional delivery reference on every order. Delivery cost MUST be calculated by the business, not by the system.

#### Scenario: Order created with address

- GIVEN a cart with items and a delivery address
- WHEN the order is created
- THEN the order stores the address and reference AND enters PENDING status

### Requirement: Status workflow

The system MUST support the statuses PENDING, CONFIRMED, SHIPPED, COMPLETED and CANCELLED, with transitions validated by a pure `canTransition(from, to)` function. Allowed transitions MUST be PENDING→CONFIRMED, PENDING→CANCELLED, CONFIRMED→SHIPPED, CONFIRMED→CANCELLED and SHIPPED→COMPLETED; any other transition MUST be rejected.

#### Scenario: Valid transition

- GIVEN an order in CONFIRMED status
- WHEN the admin marks it SHIPPED
- THEN the status becomes SHIPPED

#### Scenario: Invalid transition

- GIVEN an order in COMPLETED status
- WHEN the admin tries to move it to CONFIRMED
- THEN the transition is rejected

### Requirement: Order line snapshots

The system MUST snapshot on each order item the product name and the effective unit price and subtotal at order time, so later product changes or deletions do not alter the order.

#### Scenario: Renamed product keeps history

- GIVEN an order created before a product rename
- WHEN the product is renamed afterwards
- THEN the order line keeps the original product name and price

### Requirement: Stock integrity

The system MUST validate stock for every line at order creation and MUST reject the order if any line exceeds available stock. Confirmed orders MUST decrement stock and cancelled orders MUST restore it.

#### Scenario: Overstock order rejected

- GIVEN a product with stock 5
- WHEN an order requests 7
- THEN the order is rejected with a friendly out-of-stock error

### Requirement: WhatsApp order message

The system MUST build the order message from the stored snapshots plus delivery address, reference, and order identifier, and MUST address it to the WhatsApp phone read from SiteSetting (server-side only).

#### Scenario: Message uses business phone

- GIVEN a created order and a SiteSetting WhatsApp phone
- WHEN the WhatsApp URL is built
- THEN the wa.me link uses the SiteSetting phone AND lists items with names, quantities, and effective prices

### Requirement: Licitaciones reference

The system SHOULD store an optional external reference on an order for licitaciones.

#### Scenario: External ref attached

- GIVEN an order created with an external reference
- WHEN it is reviewed in admin
- THEN the reference is displayed
