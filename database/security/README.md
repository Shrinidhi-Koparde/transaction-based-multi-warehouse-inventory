# MWRS Database Security

The MWRS database security model combines application permissions, actor attribution, controlled stored functions, and audit records.

## Permission model

The application uses role and permission records to control access to warehouse operations.

Relevant workflow permissions include:

| Permission | Purpose |
|---|---|
| `transfers.approve` | Authorizes transfer approval. |
| `transfers.reject` | Authorizes transfer rejection. |
| `inventory.reserve` | Authorizes source warehouse inventory reservation. |
| `transfers.confirm_pickup` | Authorizes transfer pickup confirmation. |
| `transfers.confirm_delivery` | Authorizes destination delivery confirmation. |

Permission checks are performed in the corresponding database workflow functions using the acting user and applicable warehouse scope.

## Actor attribution

Workflow functions require an actor identifier for operations that change transfer or inventory state.

Actor attribution is carried into audit records and inventory transaction records where applicable. Applications should use the authenticated actor rather than accepting an arbitrary actor identity from an untrusted client.

## Controlled stored functions

Sensitive workflow operations are implemented through stored functions. Security-definer functions use a controlled search path to reduce the risk of object-name resolution attacks.

Review function ownership, execution privileges, and search-path configuration before modifying these functions or granting additional access.

## Audit records

The `audit_log` table records application and database actions with actor, entity, action, and timestamp context.

The entity reference is polymorphic: `entity_type` and `entity_id` identify the affected entity without a conventional foreign key to every possible entity table.

Audit records support investigation and traceability. They should not be treated as a replacement for the inventory transaction ledger.

## Security operating practices

- Apply least-privilege access to database roles and application identities.
- Keep permission checks inside trusted workflow boundaries.
- Do not expose database credentials or secret values in logs or documentation.
- Avoid granting direct write access to operational tables when a controlled workflow is available.
- Review audit records when investigating sensitive state changes.
- Verify function ownership, grants, and effective privileges after security-related migrations.

## Verification

The live PostgreSQL catalog and migration history are authoritative for role memberships, grants, function ownership, execution privileges, and installed security configuration.

Do not infer effective access solely from role names or application permission records.

For workflow function behavior, see `../functions/README.md`. For audit and entity relationships, see `../relationships/README.md`.
