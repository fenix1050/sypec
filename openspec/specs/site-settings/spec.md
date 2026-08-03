# Site Settings Specification

## Purpose

Single-row, admin-editable business settings that replace hardcoded and environment-driven contact data — notably the WhatsApp phone.

## Requirements

### Requirement: SiteSetting record

The system MUST store a single SiteSetting row with business name, WhatsApp phone, address, city, and business hours at a fixed id, and MUST NOT allow creating a second row.

#### Scenario: Single row enforced

- GIVEN an existing SiteSetting
- WHEN an update is made
- THEN the same row is updated, not a new one created

### Requirement: Server-side phone source

The system MUST read the WhatsApp phone from SiteSetting server-side and MUST NOT use any NEXT_PUBLIC phone environment variable. The WhatsApp message builder MUST use the SiteSetting phone.

#### Scenario: No env phone leak

- GIVEN a configured SiteSetting phone
- WHEN the WhatsApp message is built
- THEN the phone comes from SiteSetting AND no public env var is referenced

### Requirement: Editable settings

The system MUST expose SiteSetting editing in the admin panel and MUST validate the WhatsApp phone format on save.

#### Scenario: Invalid phone rejected

- GIVEN an admin editing SiteSetting
- WHEN a malformed phone number is saved
- THEN the save is rejected with a validation error

### Requirement: Public contact display

The system SHOULD render business name, address, city, hours, and WhatsApp contact in the public footer from SiteSetting.

#### Scenario: Footer uses settings

- GIVEN a configured SiteSetting
- WHEN the public site is loaded
- THEN the footer shows the configured business data
