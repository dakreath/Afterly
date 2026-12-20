# Gively: Design Overview

A condensed version of the Gively MVP design document: the problem, how the product works, and the key engineering decisions.

**Author:** Dak Ngueny

---

## 1. Summary

When classes end and TAs, professors and tutors are no longer available, academic challenges don't stop. For some students, the toughest problems come late at night, with another problem set waiting the next day.

**Gively connects them with fellow students willing to help, so they can make progress before tomorrow brings another challenge.**

Gively is a real-time, peer-to-peer academic support platform for McGill University students. During evening hours, a student blocked on coursework posts a help request in under a minute. An available peer accepts it, the student confirms them, and the two work through the problem remotely in a guided in-app chat or in person at an open campus library.

The product principle is **automate the coordination, not the human help**: Gively removes the cost of finding an available, qualified peer, and leaves the teaching itself to people.

The MVP targets a controlled pilot: 10–30 students across 3–5 high-enrolment courses.

---

## 2. Problem

Students regularly hit academic blockers in the evening and before deadlines. At those times TAs and instructors are unavailable, friends have left, and AI tools often fail on non-trivial problems. Meanwhile, capable upper-year and graduate students are often studying in the same building. There is no reliable way to discover **who is available, now, for this course**.

| Alternative | Gap Gively addresses |
|---|---|
| Course Discord servers, Reddit | Public and asynchronous; nobody commits to helping |
| Office hours and tutoring | Scheduled in advance; closed in the evening |
| Chegg, Course Hero, AI assistants | Answers rather than understanding; unreliable on harder problems |
| Friends | Depends on a friend knowing the course and being free |

**Differentiation:** a specific helper **commits** to a specific student in real time, privately, and optionally in person nearby.

---

## 3. Goals and non-goals

**Goals**
1. A student can submit a help request in **under 60 seconds**.
2. Requests are accepted quickly (target: median **≤ 15 minutes**).
3. Exactly **one** helper is assigned to each request, even under concurrent acceptance.
4. Privacy by default: first name only (or anonymous), and no contact details ever exposed.

**Non-goals for the MVP:** video calls, gamification, discussion boards, AI tutoring or matching, email/push notifications, scheduled sessions, payments.

---

## 4. How it works

**Request → Accept → Confirm → Session → Complete**

1. **Request:** the student finds their course by search, describes the problem and what they tried, and picks *Remote* or *In person*.
2. **Accept:** the first available helper to accept claims the request and sets a **response window** (5–30 minutes, or Flexible).
3. **Confirm:** the student confirms or rejects the helper. A "Knows this course" badge shows if the helper declared the course.
4. **Session:** *Remote* is a guided "Let's chat" session with photos of written work. *In person* is a meetup at an open library, with the chat used only to coordinate.
5. **Complete:** the helper marks the session complete; the student can send a thank-you note.

### Request lifecycle

```
OPEN ──accept──▶ PENDING_CONFIRM ──confirm──▶ MATCHED ──complete──▶ COMPLETED
  ▲                    │
  └── reject / timeout ┘
OPEN ──no acceptance within 2 h──▶ EXPIRED
Any non-terminal state ──cancel──▶ CANCELLED
```

Only these transitions are allowed, and the server enforces them.

### Key rules
- **Hours (Montréal time):** opens at 6 PM daily; in person until the last library closes, remote until 3 AM.
- **Visibility:** every available helper can see open requests; their declared courses are shown first, and they are only notified about those.
- **Capacity:** each helper sets a limit of 1–3 students at once; no queue.
- **One open request per student;** unaccepted requests expire after 2 hours.
- **Safety:** public library meetups only; report and block on every session; a one-time academic integrity agreement.
- **Profile:** name display (Full / First (default) / Anonymous), level (U0–U4+ or Graduate student), and role (Helper / Seeking help / Both). Gender is never collected.

---

## 5. User experience

- **Main screens:** Home (dashboard), Request help, Help feed, Chat, Alerts, Profile, plus a short landing page and a simple admin page.
- **Layout:** one content column on every screen size, with a two-pane chat on desktop for helpers juggling several sessions.
- **Visual design:** dark by default ("Forest Slate Mint" palette), Inter typeface, WCAG AA contrast and full keyboard navigation.

---

## 6. System design

```
┌──────────────────────┐      HTTPS/JSON      ┌──────────────────────┐
│  Next.js web client  │ ───────────────────▶ │  FastAPI service     │
│  (Vercel)            │ ◀─────────────────── │  (Render)            │
└──────────────────────┘                      └──────────┬───────────┘
                                                         │
                                   ┌─────────────────────┴──────────────────┐
                                   ▼                                        ▼
                         ┌──────────────────┐                    ┌──────────────────┐
                         │ PostgreSQL       │                    │ Object storage   │
                         │ (Supabase)       │                    │ (private images) │
                         └──────────────────┘                    └──────────────────┘
```

- The **client** only renders and validates input. **Every authorization and business rule is enforced by the API.**
- The **API is stateless**, so it can scale horizontally.
- **Updates use polling** in the MVP (chat every 3–5 s), with a defined path to WebSockets.

| Layer | Choice | Why |
|---|---|---|
| Frontend | Next.js, TypeScript, Tailwind CSS, shadcn/ui | Typed, fast to build, accessible components |
| Forms and data | React Hook Form + Zod, TanStack Query | Shared validation schemas; caching and polling |
| API | Python, FastAPI, Pydantic | Typed models and automatic OpenAPI docs |
| Database | PostgreSQL (Supabase), SQLAlchemy, Alembic | Transactions for safe matching; versioned migrations |
| Testing | Vitest, pytest, Playwright | Unit, API and end-to-end coverage |

### Concurrency-safe matching
Acceptance runs as one database transaction:
1. A conditional update moves the request from `OPEN` to `PENDING_CONFIRM` **only if it is still `OPEN`** (compare-and-set). If no row changes, someone else won, and the API returns `409 Conflict`.
2. The helper's availability row is locked and checked against their capacity.
3. The match is inserted; a partial unique index blocks duplicates as a second safeguard.

Confirm, reject, complete and cancel follow the same pattern, so repeated or out-of-order calls never produce an invalid state.

### Scheduled work
A job runs every minute to expire old requests and release unanswered claims. Reads also check these deadlines, so the UI stays correct between runs.

---

## 7. Privacy, security and testing

| Area | Approach |
|---|---|
| Authentication | HTTP-only, secure session cookie; hashed passwords |
| Privacy | Names resolved server-side per user setting; emails never returned to other users; images served by short-lived signed URLs |
| Compliance | Designed in line with Québec's Law 25: minimal data, a clear privacy notice, account and data deletion |
| Abuse prevention | Rate limits on requests, messages and the contact form |
| Testing | **20 concurrent accepts on one request → exactly one succeeds**; authorization tested on every endpoint; full user journeys tested on mobile and desktop |

---

## 8. Success metrics

| Metric | Target |
|---|---|
| Match rate (requests matched) | ≥ 50% |
| Median time to accept | ≤ 15 min |
| Completion rate (matched sessions completed) | ≥ 70% |
| Post-session rating | ≥ 4.0 / 5 |
| Duplicate assignments or privacy exposures | 0 |

---

## 9. Scaling path

| Area | MVP | Growth path |
|---|---|---|
| Courses | 3–5 pilot courses | Open more through the catalogue, no redeploy |
| Real-time updates | Polling | WebSockets |
| API | Single instance | Horizontal scaling behind a load balancer |
| Background jobs | In-process scheduler | Dedicated worker and queue |
| Identity | Seeded pilot accounts | McGill email verification |

---

## 10. Key trade-offs

| Decision | Chosen | Over | Why |
|---|---|---|---|
| Matching | Helper accepts, student confirms | One-click lock | The student keeps control over who helps them |
| Availability | Instant help in the evening | Booked time slots | Matches the "stuck right now" use case |
| Pilot scope | 3–5 courses | Every course | Concentrates helpers to solve the cold-start problem |
| Remote help | In-app text chat with photos | Video calls | Keeps sessions inside privacy and safety controls |
| Real-time | Polling | WebSockets | Simpler and enough at pilot scale |

---

<sub>Gively is an independent student project and is not affiliated with or endorsed by McGill University.</sub>
