# LUVPOTION on Supabase Free

The production static build uses the public Supabase client. The managed Node preview still uses its SQLite API when VITE_SHARED_BACKEND=true. These data sets are separate. Do not set that flag on the static site.

- [Database setup in the project SQL editor](https://supabase.com/dashboard/project/pbpmaairxptihmvmolld/sql/35430c62-e5c6-4a94-8635-47658c80677d) was applied once. It creates profiles, bookmarks, shows, catalog and a private artwork bucket. Do not run it twice.
- Artist accounts own their profile and shows. Artist publication is immediate. Request review sends a private submission to the publishing desk. Unlisting an artist returns shows to draft. Existing signed artwork links last up to 30 minutes.
- The dashboard uses the signed-in user's app_metadata.lp_role set to admin by a project owner. Never authorize from user_metadata, email text or a public profile. No member receives admin by default. Verify the intended owner and their Auth UUID before assigning access. Sign in again after any role change.
- The publishing desk at /admin manages ROOTS editions, curated exhibitions, inventory, auction listings, profile details, reviews and site copy. The publishing migration in supabase/publishing.sql is already applied. Original editions remain in source as the base for published overrides. Unpublishing removes a listing from the connected app but cannot recall static files or downloaded copies. Use separate drafts for private work. The public read function excludes draft fields. The directory requires the admin role. Local unpaid orders and live bidding remain separate.
- The register-member Edge Function accepts usernames and passwords and generates internal aliases at members.luvpotion.invalid. These are not verified email addresses and cannot receive recovery emails. Email confirmation remains enabled for real addresses. Google sign-in is visible when the provider is enabled and uses PKCE. Usernames and Google accounts are separate. The per-instance request throttle is best effort. Monitor abuse and usage. Default confirmation destination is https://luvpotion.art/account.
- Check artwork storage and egress in the project dashboard. A free project can pause after a week without activity. Keep independent exports before schema changes. Never embed secret keys or database credentials in the client.


## Operations
The operations.sql migration is applied on production. Only signed-in buyers can submit unpaid requests. Orders are priced in kobo by the server and never reserve stock. Existing local previews stay on their original devices. Staff can review requests from other buyers. Admins can delegate or remove order access and pause publishing, profile changes and new requests. Pausing leaves sign-in, reading, prior requests and existing public content intact. No billing or bidding is enabled.

Run node scripts/verify-requests.mjs for UI logic. Run node scripts/verify-operations-db.mjs with @electric-sql/pglite available locally to test the migration against isolated synthetic accounts.
