# Public Commercial Experience Specification

## Implementation Status

Implemented in `c349e8f`: responsive public shell, homepage, contact presentation, replaceable temporary assets, and safe public contact rendering. Automated coverage is included in the completed 71-test suite. Desktop and mobile browser visual QA remains pending.

## Purpose

Original responsive commerce for reliable construction materials.

## Requirements

### Requirement: Original commercial homepage

The system MUST give catalog and quote paths equal prominence. WhatsApp MUST be the primary quote action; contact MUST be an alternative. It MUST NOT reuse reference-site copy, branding, imagery, or assets.

#### Scenario: Paired paths

- GIVEN a visitor loads home
- WHEN primary actions render
- THEN catalog and WhatsApp are equally discoverable
- AND contact is available

#### Scenario: WhatsApp unavailable

- GIVEN no usable WhatsApp contact
- WHEN home renders
- THEN no malformed link is emitted
- AND catalog and contact remain available

### Requirement: Responsive public shell

The system MUST link home, catalog, cart, and contact responsively, preserve catalog/cart/order routes, and MUST NOT expose admin controls.

#### Scenario: Narrow navigation

- GIVEN a narrow viewport
- WHEN navigation is used
- THEN every public destination is reachable without overflow

#### Scenario: Missing footer detail

- GIVEN an optional contact detail is absent
- WHEN the footer renders
- THEN it is omitted without a broken link

### Requirement: Contact presentation

The system MUST render configured company copy, address, city, hours, phones, and valid links. It SHOULD show a safe empty state without a contact method.

#### Scenario: Configured contact

- GIVEN valid public settings
- WHEN a visitor opens contact
- THEN configured details and links display

#### Scenario: No contact method

- GIVEN no valid phone or link
- WHEN contact renders
- THEN a safe availability message displays

### Requirement: Temporary visual assets

The system MUST use local, replaceable temporary assets with explicit boundaries and fallback text. It MUST NOT imply final media or add services, projects, brands, distributors, payments, or public signup.

#### Scenario: Asset replacement

- GIVEN an approved local asset
- WHEN it replaces a temporary asset
- THEN page structure and copy remain unchanged

#### Scenario: Missing asset

- GIVEN a temporary asset cannot load
- WHEN its section renders
- THEN fallback text remains available
