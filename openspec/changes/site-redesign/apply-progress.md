# Apply Progress: Site Redesign

## Completed Delivery

| Slice                       | Commit    | Delivered scope                                                                                                     |
| --------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------- |
| Authentication              | `63e75ec` | Role-based users, database sessions, server authorization, Origin/Host guards, and auth coverage.                   |
| Users and audit             | `3b41c48` | ADMIN user provisioning, disablement, role changes, session revocation, and secret-free audit records.              |
| Settings                    | `f7d5094` | ADMIN-editable business settings and sanitized public settings projection.                                          |
| Storage and media lifecycle | `27505c4` | Server-only Storage adapter, validated product-image upload/replace/delete lifecycle, and additive media migration. |
| Public experience           | `c349e8f` | Safe public images, public shell and contact page, temporary assets, and active ordered category discovery.         |

## Completed Verification

| Check                    | Result                                                                                       |
| ------------------------ | -------------------------------------------------------------------------------------------- |
| Automated tests          | `npm test` completed with 71 passing tests.                                                  |
| Static and schema checks | `npx tsc --noEmit`, `npx prisma validate`, and `npx prisma generate` completed successfully. |
| Application checks       | `npm run lint` and `npm run build` completed successfully.                                   |
| Change review            | Git diff checks completed for the delivered work.                                            |

## Outstanding Deployment and Manual Verification

- [ ] Apply `20260814105000_site_redesign_identity`, `20260814120000_site_settings`, and `20260814123000_product_image_storage` in the target environment.
- [ ] Configure required server-only Storage variables in that environment.
- [ ] Run a live Storage-policy smoke test for anonymous direct object reads and browser denial of list/write/update/delete operations.
- [ ] Perform browser visual QA for desktop and mobile public shell, contact, catalog, image fallback, and category discovery states.

No receipt-driven approval, external deployment, live browser verification, or live Storage-policy verification is recorded by this artifact.
