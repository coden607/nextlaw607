# Private original-evidence archive

Configure a private Cloudflare R2 bucket with public access disabled and a scoped bucket token. Set these server-only secrets:

- `R2_ENDPOINT=https://<account-id>.r2.cloudflarestorage.com`
- `R2_BUCKET=<private-bucket-name>`
- `R2_ACCESS_KEY_ID=<scoped-access-key>`
- `R2_SECRET_ACCESS_KEY=<scoped-secret-key>`

When configured, uploads archive exact original bytes before extraction, compute SHA-256, and expose five-minute ownership-checked download URLs. Store and download-url issuance are audited.

When R2 is not configured, extraction can continue but the UI reports that originals were not archived. No credentials belong in VITE variables or source control.

Deleting a discovery set first deletes its retained R2 objects and aborts metadata deletion if an object delete fails. Known gaps: R2 deployment configuration and live PUT/GET/DELETE verification; malware scanning/quarantine; OCR for scanned PDFs and photographs; XLSX and other binary office parsers; per-matter/client-side encryption; and a tested retention policy. Existing historical records are not automatically backfilled.