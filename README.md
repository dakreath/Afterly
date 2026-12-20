# Gively

When classes end and TAs, professors and tutors are no longer available, academic challenges don't stop. For some students, the toughest problems come late at night, with another problem set waiting the next day.

**Gively connects them with fellow students willing to help, so they can make progress before tomorrow brings another challenge.**

📄 **[Read the design overview](docs/design-overview.md)**: how it works, system design, scaling and trade-offs.

---

## How it works
1. **Ask:** a student searches for their course and describes what they're stuck on (under a minute).
2. **Accept:** a peer who knows the course accepts the request.
3. **Confirm:** the student confirms their helper.
4. **Get help:** remotely through a guided in-app chat, or in person at an open campus library.

Available every evening from 6 PM: in person while libraries are open, remotely until 3 AM.

## Key features
- **Real-time matching:** every available helper can see a request, with their own courses shown first and a "Knows this course" badge for the student; exactly one helper can claim it.
- **Two ways to help:** a step-by-step remote chat (with photos of written work), or a meetup at a public library.
- **Privacy first:** first name only by default, an anonymous option, and no contact details ever shared.
- **Safety built in:** the student confirms their helper, meetups are in public spaces only, and report and block are always available.
- **Recognition for helpers:** a private "hours helped" record and thank-you notes.

## Engineering highlights
- **Concurrency-safe matching:** atomic, first-come-first-served acceptance, so simultaneous accepts never double-assign a request.
- **Time-based rules:** request expiry and confirmation windows enforced by a scheduled job, in Montréal time.
- **Server-side authorization and privacy:** every rule is enforced by the API, never only in the browser.
- **Designed to scale:** a stateless API, a clear upgrade path from polling to real-time updates, and a catalogue that opens new courses without a redeploy.

## Tech stack
| Layer | Tools |
|---|---|
| Frontend | Next.js · TypeScript · Tailwind CSS · shadcn/ui · React Hook Form + Zod · TanStack Query |
| Backend | Python · FastAPI · PostgreSQL (Supabase) · SQLAlchemy |
| Testing | Vitest · pytest · Playwright |
| Hosting | Vercel · Render · Supabase |

## Status
🚧 In development: design complete, build in progress, for a pilot at McGill.

## Documentation
| Document | What's inside |
|---|---|
| [Design Overview](docs/design-overview.md) | Problem, how it works, system design, concurrency-safe matching, metrics, scaling and trade-offs |

## Run locally
```bash
npm install
npm run dev
```
Open http://localhost:3000.

---

<sub>Gively is an independent student project and is not affiliated with or endorsed by McGill University.</sub>
