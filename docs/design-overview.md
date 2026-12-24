# Openhour: Design Overview

A short overview of Openhour: the problem, how the product works, and where it stands.

**Author:** Dak Ngueny

---

## 1. Summary

When classes end and TAs, professors and tutors are no longer available, academic challenges don't stop. For some students, the toughest problems come late at night, with another problem set waiting the next day.

**Openhour connects them with fellow students willing to help, so they can make progress before tomorrow brings another challenge.**

Openhour is a peer course-help app for McGill students, built for the hours when other help is closed. A student who is stuck asks a course question in seconds. Every signed-in student can see it and reply in its public thread. If the texts are not enough, the asker continues privately with a helper in a chat linked to the question.

The product principle is **automate the coordination, not the human help**: Openhour removes the cost of finding an available peer, and leaves the teaching itself to people.

**Status:** a front-end prototype with sample data. There is no backend yet.

---

## 2. Problem

Students regularly hit academic blockers in the evening and before deadlines. At those times TAs and instructors are unavailable, friends have left, and AI tools often fail on non-trivial problems. Meanwhile, capable classmates are often studying at the same hour. There is no reliable way to find **who can help, now, with this course**.

| Alternative | Gap Openhour addresses |
|---|---|
| Course Discord servers, Reddit | Scattered and noisy; no easy way to move from an answer to one-on-one help |
| Office hours and tutoring | Scheduled in advance; closed in the evening |
| Chegg, Course Hero, AI assistants | Answers rather than understanding; unreliable on harder problems |
| Friends | Depends on a friend knowing the course and being free |

**Differentiation:** quick public answers when they're enough, and a one-step path to a private chat when they're not, all in one space built only for course help.

---

## 3. Goals and non-goals

**Goals**
1. A first-time student finds how to ask or answer **within one minute**.
2. Questions get help quickly (target: median time to first reply **≤ 15 minutes**).
3. Private chats are visible only to their two students.
4. Privacy by default: each student chooses how classmates see their name (full name, first name, nickname or anonymous), and contact details are never shown.

**Non-goals for now:** a general messaging or social app, video calls, gamification, AI tutoring or matching, email or push notifications, scheduled sessions, payments, multiple campuses.

---

## 4. How it works

**Ask → Public replies → Private chat → Resolved**

1. **Ask:** one compact box: the question, the course (required, searchable by name or code), an optional image, then Post.
2. **Reply:** every request has its own thread. Any signed-in student can reply publicly, answer a specific reply (nested, like a discussion board), react, and attach an image or code.
3. **Continue privately:** under a helpful reply, the asker opens a private chat with that helper, linked to the request. Chats support text, images, voice notes (up to 60 seconds) and reactions. A student who needs a longer walkthrough asks for one in the chat.
4. **Resolved:** the asker marks the request resolved.

### Key rules
- **Every request has a course,** and course tags help students find relevant requests.
- **Only the asker starts a private chat,** one per request, choosing the helper from a public reply. Helpers cannot start one.
- **Notifications stay in the app:** an unread count for public replies and private messages, each linking to the right thread or chat.
- **Contributions are private:** each student sees only their own count of help given, never anyone else's.

---

## 5. User experience

- **Screens:** Requests (where students land), Ask, a request thread, Students, Chats, Notifications, Contributions, Profile and Feedback, plus Join and Sign in.
- **Students:** classmates who offered to help list their courses on Profile and appear on Students (never when anonymous). "Ask for help" opens Ask with that course chosen, so questions stay public.
- **Simple on purpose:** few screens and few choices, so a stuck student loses no time. Labels and instructions are brief.
- **Layout:** a side menu on desktop; on phones, a top bar and a five-item bottom bar. On desktop, My chats shows the chat list beside the open chat, like a messaging app. Every page fits phones down to 320px wide.
- **Visual design:** dark theme with mint accents, Plus Jakarta Sans headings and Inter text. One shared set of buttons, fields, cards and text sizes on every screen.
- **Neutral wording:** inside the app, Openhour says "students" and "Peer course help" and never names McGill, so it does not suggest an official tie to the university.

---

## 6. Prototype architecture

- **Front end only:** Next.js (App Router), React, TypeScript, Tailwind CSS and shadcn components, with lucide icons. Built-in browser features cover sounds, voice recording, images and time zones, so no extra packages are needed.
- **Organized by feature:** requests, threads, chats and notifications, with shared types and data access kept apart from the screens.
- **Sample data behind one boundary:** students, courses, requests, replies, chats and notifications come from a sample-data file through a single data provider, so a real API can replace it later without rewriting screens.
- **Ready to grow:** courses are stored as data, and lists are designed for pagination.

### Demo-only behavior
- Join and Sign in use sample accounts; no real accounts are created.
- Changes live in the browser and reset on refresh; students do not see each other's posts.
- A sample classmate answers automatically a few seconds after you post or message, so notifications can be tried.
- Feedback is not sent anywhere, and the page says so.

---

## 7. Next steps

1. Review the core flows on phone and desktop sizes.
2. Build the backend once it is approved: a Python FastAPI service with a PostgreSQL database, for real accounts, saved data, and real-time chat and notifications.
3. Later: a landing page and FAQ (including how to ask for a longer walkthrough), and French and English.

---

## 8. Success metrics

| Metric | Target |
|---|---|
| Requests with a reply from someone else | ≥ 70% |
| Median time to first reply | ≤ 15 min |
| Requests marked resolved | ≥ 50% |
| Chat privacy leaks or identity exposures | 0 |

---

## 9. Key trade-offs

| Decision | Chosen | Over | Why |
|---|---|---|---|
| Getting help | Public thread, then a private chat | Private one-to-one matching | Quick answers reach everyone; the asker still chooses who to continue with |
| Who starts a chat | Only the asker | Anyone | Keeps the asker in control and avoids unwanted messages |
| Availability | Instant help, any time | Booked time slots | Matches the "stuck right now" use case |
| Longer help | Asked for in the chat | A walkthrough booking form | Fewer screens and choices |
| Remote help | Text, images and voice notes | Video calls | Keeps help inside the app's privacy controls |

---

<sub>Openhour is an independent student project and is not affiliated with or endorsed by McGill University.</sub>
