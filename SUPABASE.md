# LUVPOTION on Supabase Free

The production static build uses the public Supabase client. The managed Node preview still uses its SQLite API when VITE_SHARED_BACKEND=true. These data sets are separate. Do not set that flag on the static site.

- [Database setup in the project SQL editor](https://supabase.com/dashboard/project/pbpmaairxptihmvmolld/sql/35430c62-e5c6-4a94-8635-47658c80677d) was applied once. It creates profiles, bookmarks, shows, catalog and a private artwork bucket. Do not run it twice.
- Artist accounts own their profile and shows. Artist publication is immediate. Request review sends a private submission to the publishing desk. Unlisting an artist returns shows to draft. Existing signed artwork links last up to 30 minutes.
- The dashboard uses the signed-in user's app_metadata.lp_role set to admin by a project owner. Never authorize from user_metadata, email text or a public profile. No member receives admin by default. Verify the intended owner and their Auth UUID before assigning access. Sign in again after any role change.
- The publishing desk at /admin manages new catalog notes, ROOTS text entries and exhibition reviews. Historical editorial files, the transactional store and live bidding remain separate. Existing local order previews are not purchases.
- The register-member Edge Function accepts usernames and passwords and generates internal aliases at members.luvpotion.invalid. These are not verified email addresses and cannot receive recovery emails. Email confirmation remains enabled for real addresses. Google sign-in is visible when the provider is enabled and uses PKCE. Usernames and Google accounts are separate. The per-instance request throttle is best effort. Monitor abuse and usage. Default confirmation destination is https://luvpotion.art/account.
- Check artwork storage and egress in the project dashboard. A free project can pause after a week without activity. Keep independent exports before schema changes. Never embed secret keys or database credentials in the client.

