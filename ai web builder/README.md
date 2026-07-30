# Forge Studio SaaS v5

This is a rebuilt version rather than another single HTML mockup.

## What changed

The product is now a real multi-file Next.js + TypeScript application.

It has:

- Vercel-inspired studio UI
- Multi-file project model
- Real file tree
- React/TSX/CSS/TS/JSON/Markdown files
- Code editor
- Live browser preview
- Desktop/tablet/mobile preview
- Element selection in preview
- Targeted agent context
- Agent modes: ask, plan, build, fix, refactor, review
- Multi-file AI changes
- Questions onboarding
- OpenAI-compatible BYOK
- Base URL
- API key
- Model discovery
- Temperature / token settings
- Server-side request proxy that does not persist the key
- Local project persistence
- Project routes
- Undo history
- Project export to ZIP
- Validation utilities
- Component catalog
- Feature registry
- Agent scenario fixtures

## Run

Requirements:

- Node 20+
- npm

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## BYOK

Open Settings and enter:

- Base URL, for example `https://api.openai.com/v1`
- API key
- Fetch models
- Select a model

Forge sends the key to its request proxy only for the active request. The app
does not write the key to a database.

## Important

When deploying the app, treat your server as a trusted boundary. If you do
not want API keys to cross your server at all, replace the proxy with a
provider-specific CORS-capable browser request.

## Agent contract

The agent receives the project file tree and asks the provider to return:

```json
{
  "message": "summary",
  "tasks": [],
  "changes": [
    {
      "path": "app/page.tsx",
      "action": "update",
      "content": "...",
      "reason": "..."
    }
  ],
  "commands": []
}
```

This is intentionally file-oriented. The agent is not limited to generating
one HTML file.

## Production next steps

For a hosted SaaS, add:

- authentication
- database-backed projects
- encrypted provider credentials if you choose to store them
- team workspaces
- billing
- rate limits
- audit logs
- background generation jobs
- GitHub integration
- deployment providers
- object storage for assets
- a full Monaco/CodeMirror editor
- real React/Next preview compilation in a sandbox
