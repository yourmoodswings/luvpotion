# LUVPOTION native review

Use Node 24. From the repository root install the website dependencies with npm ci, then run npm ci in mobile. Run npm start in mobile to refresh the bundled source library and launch Expo Go. The iOS and Android application uses Expo SDK 58. The website remains a separate Vite build.

The app reads the same published Supabase editions as the site. The local source supplies the bodies of original articles. Unpublished records are excluded. Refresh the library before building a release with node sync.mjs. For a cloud build include the generated library in the uploaded archive.

Use a LUVPOTION username for the preview. Google OAuth and artist editing remain on the web. Account sessions use SecureStore. Registration, expanded exhibition visits, requests and auction details open the website. No payments or bidding.

The database migration is saved in the LUVPOTION Supabase SQL editor under query 4baa7f54-6612-4cd1-9fe6-0c781a80fb41. It has already run. The lp_feel RPC accepts read, clear or a choice from feelings.json. Direct table access is revoked. The lp_news RPC returns new releases and owner-only summaries of current reactions, excluding the author's own. A new publication or republication triggers a release. Editing a live article does not. The activity tab polls every minute while active, refreshes on return and stores the last read time on this device.

Free Expo Go review uses in-app alerts. Before enabling background push, provision an EAS project and signing credentials, implement lp_device and a consent-based delivery worker with revocation and receipt handling, then test a signed build on physical devices. Do not expose registration until delivery is ready.
