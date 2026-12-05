# Supabase scaffold

The migrations define the game catalog, authenticated family store and private drawing bucket. IndexedDB remains the local source of truth; family data is sent to Supabase only when a responsible adult signs in and explicitly starts sync.

1. Create a Supabase project and copy `.env.example` to `.env`.
2. Set `VITE_SUPABASE_URL` and the project's publishable/anon key. Never put a service-role key in the client environment.
3. Apply all ordered SQL files in `migrations/`, including stable sync keys and the game catalog seed, with the Supabase CLI or SQL editor.
4. In Supabase Auth, configure allowed redirect URLs and email confirmation behavior for the app's deployment origin.
5. Build and deploy the app over HTTPS.

Authentication is for the responsible adult. The sync action is explicit and merges local and cloud profiles, activities, achievements and drawings; local profile/settings values win when both copies have the same local ID, while history and drawings are combined. Review this conflict rule before relying on multiple devices. Define account deletion and remote erasure flows before production use. The local parental PIN is intentionally absent from the remote schema.

## Data mapping

- `families` + `family_settings`: authenticated account ownership and family time limits.
- `child_profiles`: nickname, age, avatar, theme, enabled games, and audio preferences.
- `activity_events` and `game_achievements`: activity history and completed games.
- `daily_usage`: aggregate family usage by local calendar date.
- `child_drawings`: metadata; PNG files live in the private `playkids-drawings` Storage bucket under `{family_id}/{profile_id}/{drawing_id}.png`.
- `games`: seeded catalog metadata, readable by anonymous and authenticated clients; client roles cannot change catalog rows.

Row-level security ties each row and Storage object to the signed-in family owner. There is no anonymous access policy.
