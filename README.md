# BBM

An engineering dashboard for finding roles, sharpening technical skills, and preparing for interviews. The inset sidebar uses shadcn on Base UI.

```bash
bun install
bun run dev
```

Open <http://localhost:3000>.

Clerk uses the BBM development instance. To refresh the local credentials in a linked checkout, run `bunx clerk env pull --instance dev --file .env.local`.

All pages in `app/(dashboard)` require a Clerk session, including `/`. The shared layout and each page check the session on the server. `/auth/sign-in` is public and handles both sign-in and account creation.

The BBM development instance supports email verification codes and Google for sign-in and account creation. Once signed in, use the sidebar account menu to open **Manage account** and enroll a passkey in **Security**.

| Route | View |
| --- | --- |
| `/` | Dashboard overview |
| `/courses/my-courses` | Enrolled courses and sample progress |
| `/courses/catalog` | Courses available to browse |
| `/jobs` | Sample job postings |
| `/interviews` | Coding, system design, and behavioral practice prompts |
| `/assistant` | Empty Assistant view |
| `/auth/sign-in` | Clerk sign-in and account creation |

The header theme menu offers Light, Dark, and System. Geist Sans and JetBrains Mono are bundled locally. The demo fixtures live in `lib/learning.ts`.
