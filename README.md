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
| `/tools/resume-builder` | Private resume editor with LinkedIn import |
| `/auth/sign-in` | Public Clerk sign-in and account creation |

The dashboard route group requires a Clerk session. The BBM development instance supports email verification codes and Google. Use the sidebar’s **Manage account** action to enroll a passkey under **Security**. The theme button switches between light and dark mode. Geist Sans and JetBrains Mono are bundled locally.

## LinkedIn resume import

Enable LinkedIn OIDC in Clerk with your own LinkedIn developer app credentials so Clerk can return the member’s OAuth token. Members who connected using Clerk’s shared credentials can reauthorize after that change. Standard LinkedIn OIDC supplies name and email. LinkedIn restricts access to extended profile fields such as the bio and work history. Members can enter those fields directly in Resume Builder.

Resume Builder saves one resume per Clerk user in the same embedded database as the tracker. Resync updates the draft with available LinkedIn fields. The member reviews and saves the draft to update the stored resume.

## LinkedIn profile lookup

`POST /api/linkedin/profile` requires a BBM Clerk session. Send `{"profileUrl":"https://www.linkedin.com/in/example"}` to retrieve profile details and work history in one response.

Set `CS_API_KEY` in `apps/web/.env.local` for development or in the web server environment for deployment. Connect a default LinkedIn account in ConnectSafely for lookups. [ConnectSafely profile API](https://connectsafely.ai/docs/api/linkedin-profiles/post-profile-fetch-profile)
