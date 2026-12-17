# Rulebook PDFs are stored in R2 and cached on the device

Rulebook PDFs are uploaded to Cloudflare R2 and cached on each device for offline reading (ADR 0005), like the rest of the library. Google Drive and local files are only places to pick a PDF from when adding a Rulebook; the app never links to or re-downloads from them.

## Considered Options

- **PDFs stored only on the device** (the original ADR 0003). Chosen when the app had no server: a client-only PWA couldn't keep a Google login alive, and there was nowhere central to put files. Dropped once the backend existed, because every device had to import every PDF separately and losing device storage meant re-importing them all.
- **Linking to Google Drive files and downloading on demand.** Rejected: it breaks offline use and needs long-lived Google auth for no benefit over storing a copy.
