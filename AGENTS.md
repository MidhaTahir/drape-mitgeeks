<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- App data (plans, wardrobe additions, last location) lives in browser localStorage via `src/lib/store.tsx`; outfit picks are deterministic sample logic in `src/lib/data.ts`; weather comes from the keyless Open-Meteo API in the browser via `src/lib/weather.ts`, falling back to sample weather beyond 16 days or on failure. Why: this is a UI prototype to be ported elsewhere; the real stylist/weather live in another repo.
- The accent colour is driven by `data-weather` on the page shell (hot/mild/cold/rain) adjusting `--sky-h`/`--sky-c` tokens. Why: one place controls the weather tint.
- Occasion and trip requests use the browser-safe deterministic suggestion module and save batches through the existing store; this keeps the prototype wardrobe-only without introducing a second persistence or AI system.
- Keep creation screens under the Plans navigation context and expose them through contextual actions rather than dedicated bottom tabs; this keeps navigation focused on destinations, not tasks.
- Optional Google sign-in lives in the header (AccountButton) via Lovable Cloud auth; app data still stays in browser storage, so signing in does not sync plans.
- Couple outfit check sends the user's planned garment names plus the partner/friend photo or description to a server function (Lovable AI Gateway); photos are never stored.
