# CSV Format (v1)

Format identifier: `shopping-cart-trip v1`

## Example

```csv
# shopping-cart-trip v1
# trip_id,a1b2c3d4-e5f6-7890-abcd-ef1234567890
# name,Weekly groceries
# description,Costco run
# created_at,2026-07-24T08:00:00.000Z
# completed_at,2026-07-24T14:30:22.000Z
# currency,JPY
# subtotal,1240
# tax,0
# tip,0
# grand_total,1240
name,quantity,unit_price,line_total,added_at,last_modified_at
Milk,2,120,240,2026-07-24T08:15:00.000Z,2026-07-24T14:20:00.000Z
Eggs,1,350,350,2026-07-24T08:22:00.000Z,2026-07-24T08:22:00.000Z
```

## Metadata rows

All metadata is `# key,value` comment rows at the top:

| Key | Required | Notes |
|-----|----------|-------|
| `trip_id` | yes | UUID |
| `name` | yes | May be empty |
| `description` | yes | May be empty |
| `created_at` | yes | ISO 8601 UTC |
| `completed_at` | yes | ISO 8601 UTC |
| `currency` | yes | JPY, PHP, USD, EUR, GBP |
| `subtotal` | yes | Number |
| `tax` | yes | Number (0 in v1) |
| `tip` | yes | Number (0 in v1) |
| `grand_total` | yes | Number |

## Item table

Header: `name,quantity,unit_price,line_total,added_at,last_modified_at`

Items sorted alphabetically by name (case-insensitive).

## Canonical output rules

- UTF-8 encoding, LF line endings (`\n`)
- RFC 4180 escaping for fields containing commas or quotes
- JPY: integers without decimals; others: minimal decimal representation
- Hash computed over entire file bytes; stored in `manifest.json` only

## Versioning

v2 formats should use a new `# shopping-cart-trip v2` identifier. v1 import must remain supported.
