# Delta for Site Settings

## Implementation Status

Implemented in `f7d5094`: ADMIN-editable expanded settings and a sanitized public projection. Automated coverage is included in the completed 71-test suite. Deployment still requires applying the site-settings migration and browser visual QA.

## MODIFIED Requirements

### Requirement: SiteSetting record

The system MUST store one fixed-id SiteSetting and MUST NOT allow another. It MUST contain business name, WhatsApp phone, address, city, hours, company copy, phones, and contact links; public fields MAY be absent.
(Previously: It contained business name, WhatsApp phone, address, city, and hours.)

#### Scenario: Single row enforced

- GIVEN an existing SiteSetting
- WHEN it is updated
- THEN the same row is updated

#### Scenario: Compatible optional fields

- GIVEN prior settings or an empty optional field
- WHEN the expanded boundary deploys or saves
- THEN existing values remain available and no value is invented

### Requirement: Editable settings

The system MUST limit editing to authenticated ADMIN users and validate phones and contact links. Server-side authorization MUST reject invalid or unauthorized updates without persisting changes. The UI MUST match this authorization but MUST NOT be its only enforcement.
(Previously: Editing validated only the WhatsApp phone and did not require server-side role enforcement.)

#### Scenario: Invalid phone rejected

- GIVEN an ADMIN edits settings
- WHEN a malformed phone saves
- THEN validation rejects it

#### Scenario: Unauthorized update

- GIVEN a visitor, unauthenticated user, or non-ADMIN
- WHEN it updates settings
- THEN it is denied and settings remain unchanged

### Requirement: Public contact display

The system MUST render public settings: name, company copy, address, city, hours, valid phones, and valid links. It MUST omit absent details and MUST NOT expose administrative data.
(Previously: The footer SHOULD render name, address, city, hours, and WhatsApp.)

#### Scenario: Safe public rendering

- GIVEN configured, absent, or invalid public details
- WHEN public content renders
- THEN valid data displays and unavailable data emits no actionable link
