## ADDED Requirements

### Requirement: Production seed data

The system MUST seed PostgreSQL from approved client categories, products, prices, and business settings, and MUST NOT treat missing client seed data as a blocker for infrastructure validation.

#### Scenario: Approved data is seeded

- GIVEN the required client data has been approved
- WHEN the production seed runs against an empty database
- THEN the approved catalog and business settings are created without demo records

#### Scenario: Missing data does not block infrastructure

- GIVEN one or more client data inputs are unresolved
- WHEN the database migration and runtime connection are validated
- THEN infrastructure validation succeeds AND production seeding remains pending
