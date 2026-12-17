# BBM

An engineering dashboard for finding roles, sharpening technical skills, and preparing for interviews.

## Development

BBM is a Bun workspace managed by Turborepo. Run the following from the repository root.

```bash
bun install
bun dev
```

- `apps/web` runs the Next.js application with shadcn Base UI at <http://localhost:3000>.
- `apps/backend` runs the Bun/Hono tracker API at <http://127.0.0.1:3001>.
- `packages/shared` contains the tracker and resume schemas and types shared by both apps.

The root `.env.local` contains the existing BBM Clerk development keys. To refresh the credentials in a linked checkout, run `bunx clerk env pull --instance dev --file .env.local`. The API verifies the same Clerk session on each tracker request and uses its user ID to scope the data. `BBM_WEB_ORIGINS` can override the comma-separated list of allowed web origins.

Turso runs embedded in the API and creates `apps/backend/data/bbm.sqlite` locally. No Turso account, daemon, or credentials are needed. Set `TRACKER_DB_PATH` to choose a different local file. Keep the database file on a persistent volume when deploying. The file and its journal live outside Git.

`bun run build`, `bun run typecheck`, `bun run lint`, and `bun run test` verify the workspace. `bun run start` starts both production builds locally.

## Routes

| Route | View |
| --- | --- |
| `/` | Engineering dashboard and next application follow-up |
| `/courses/my-courses` | Enrolled courses and sample progress |
| `/courses/catalog` | Courses available to browse |
| `/jobs` | Job postings with quick tracking |
| `/jobs/tracker` | Private application, interview, and follow-up tracker |
| `/interviews` | Coding, system design, and behavioral practice prompts |
| `/assistant` | Empty Assistant view |
| `/admin` | Admin landing page for Clerk admins and owners |
| `/auth/sign-in` | Public Clerk sign-in and account creation |

The dashboard route group requires a Clerk session. The BBM development instance supports email verification codes and Google. Use the sidebar’s **Manage account** action to enroll a passkey under **Security**. The theme button switches between light and dark mode. Geist Sans and JetBrains Mono are bundled locally.

## Admin access

Open <http://localhost:3000/admin> or choose **Admin** in the dashboard account menu. Next.js Proxy redirects to <http://admin.localhost:3000> and maps the subdomain to the same app's protected admin routes. With Clerk development keys, the first visit syncs the session through the dashboard's Clerk sign-in URL. The web dev command sets the Next.js hostname explicitly so the localhost handoff retains its absolute redirect URL.

On the existing ngrok development domain, open `/admin` on the dashboard's hostname. The assigned ngrok endpoint serves that hostname only.

Enable Clerk Organizations with optional membership. Set `BBM_ADMIN_ORGANIZATION_ID` to the ID of the **BBM** organization in the root `.env.local` or in the environment of both apps. In the Clerk Dashboard, grant the native Admin (`org:admin`) role in that organization to users who should have access. Other organizations and the active organization in the browser session do not affect access.

For production, set `BBM_ROOT_DOMAIN` to the dashboard hostname (for example, `example.com`) and point both that hostname and `admin.example.com` to the same Next.js deployment with HTTPS. Use one Clerk production instance for both hosts. Clerk shares sign-in state across subdomains of the same site.
