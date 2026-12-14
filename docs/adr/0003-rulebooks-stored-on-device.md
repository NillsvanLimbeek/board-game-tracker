# Rulebooks are stored on the device; cloud storage is only an import source

Rulebook PDFs are always stored on the device, and cloud services such as Google Drive are only places to pick a file from once when adding a Rulebook. Linking to cloud files and downloading them on demand would break offline use at the table. In a client-only PWA, a Google login lasts about an hour, can't renew itself silently, and its popup is unreliable in iOS home-screen apps. Device storage is not the limit: current iOS, Android and desktop browsers allow each origin roughly 60% of disk, far more than the few hundred MB a library of rulebooks needs.

## Consequences

The app should call `navigator.storage.persist()` and be installed to the home screen to avoid eviction. Losing device storage means importing the PDFs again.
