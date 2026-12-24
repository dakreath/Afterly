# Afterly

**Course help, after hours.** Afterly is peer course help for the hours after class: when office hours end and TAs and tutors are offline, classmates who know the material are still up studying, and one question can bring them together.

**Live demo:** [afterly-three.vercel.app](https://afterly-three.vercel.app)

## Why

A student stuck at night shouldn't have to wait until morning. Afterly helps them make progress before the next day breaks.

## How it works

1. **Ask:** post a course question in seconds, with the course and an optional image.
2. **Reply:** classmates answer in the question's public thread, reply to each other, and react.
3. **Continue privately:** if the texts aren't enough, the asker opens a private chat with a helper, with text, images and voice notes.
4. **Resolve:** the asker marks the most helpful reply as the accepted answer, and the question as resolved.

Students can also:
- find classmates who offered to help with a course, on the Students page
- get in-app notifications, grouped so an active chat doesn't flood the list
- see a private count of the help they've given
- choose how classmates see their name, including anonymously

Afterly works on phones and desktop. On desktop, My chats shows the chat list beside the open chat, like a messaging app.

## Status

Front-end prototype with sample data. There's no backend yet, so accounts are samples and changes reset on refresh.

**Stack:** Next.js · React · TypeScript · Tailwind CSS · shadcn/ui

**Planned backend:** a Python FastAPI service with a PostgreSQL database, for real accounts, saved data, live chat and notifications, and image and voice-note storage.

**Run:** `npm install && npm run dev`, then open http://localhost:3000.

<sub>Independent student project, not affiliated with or endorsed by McGill University.</sub>
