# Openhour

Status: Front-end prototype built with sample data.
Next: review the core flows, then decide when backend work is in scope.

## The problem
Students get stuck on coursework at night.
Campus support may not be available.
Students need help from peers.

## The product
Openhour is a student discussion app for McGill students to ask course questions and get peer help. Inside the app, the wording never names McGill: it says "students" and "Peer course help" (tab title, page labels and top bar), so the app does not suggest an official tie to the university. Sample course codes stay as realistic examples.
Public request threads are the main experience. Private chat supports longer follow-up.
Agents: build a course-help discussion app, not a general messaging or social app.
Keep every feature focused on asking, answering, or arranging help with a course question.

Every request must include a course.
All signed-in students can see and answer every request.
Course tags help students find relevant requests.

Give each request its own thread.
Let multiple helpers reply publicly.
Link any private chat to its request.
If texts are not enough, students can ask in the chat for a longer walkthrough (for now just a normal message; a future landing page and FAQ will explain it).
Keep chats available when a participant goes offline.
Link each notification to the right thread or chat.

## Compactness goal
- Keep labels, instructions, and screens brief.
- Make asking and answering easy to find.
- Help a first-time student find how to ask or answer within one minute.
- Keep only features that support getting help.

## Structure and scalability
- Organize code by feature: requests, threads, chats, and notifications.
- Keep shared types and data access separate from screen components.
- Keep sample data behind the data-access boundary so an API can replace it later.
- Store courses and campus locations as data, not repeated UI logic.
- Design request and notification lists to support pagination as they grow.
- Keep the first version McGill-focused. Do not build multi-campus features yet.

## Front-end features
Build these features with sample data, in this order:

1. **Add Join and Sign in screens.**
2. **Open Requests after sign-in.**
3. **Show all requests in the Requests feed.**
4. **Show course, replies, and latest activity on each request.**
5. **Add search and course filters.**
6. **Add an Ask for help action.**
7. **Require a course when a student posts a request.**
8. **Give each request its own thread.**
9. **Let multiple helpers reply in the thread.**
10. **Add a private chat linked to the request.**
11. **Keep public replies in the request thread.**
12. **(Removed for now) In-person walkthrough form: students ask for a longer walkthrough in a normal chat message; the landing page and FAQ will explain it.**
15. **Add Notifications to app navigation.**
16. **Show an unread count for Notifications.**
17. **Link each notification to its thread or chat.**
18. **Add unread, empty, loading, and error states.**
19. **Add a private Contributions page that counts the help you have given.**
20. **(Removed) Opening hours and the day-time read-only mode: Openhour is open at all times.**
21. **Add a Students page listing classmates who offered to help with a course.**

Use **Ask for help** to create a request.
Use **Notifications** for unread replies and messages.
Do not label notifications as Help.

## What goes inside each feature

### Join and Sign in
- Join collects a name, email, and password.
- Sign in collects an email and password.
- Use sample accounts. Do not create real accounts.
- On success, open Requests.

### Requests dashboard
- Show the shared feed of requests.
- Show each request's course, question, reply count, and latest activity.
- Search requests and filter by course.
- Provide a clear Ask for help action.

### Ask for help
- Require a course and question text.
- Let the student search courses by name or code.
- Let the student attach one optional image, with preview and remove actions.
- Use one compact composer for the question, course, image, and Post action. The question box starts at three lines (compact, but enough to invite a full question) and grows as the student types, up to a comfortable height.
- Add the new request to the feed and open its thread.
- The question's first line becomes its title and any lines after it become its text, so a one-line question shows once (no repeated text under the title). The title is never cut short.

### Request thread
- Show the course and full question.
- Show an attached image when the student added one.
- List public replies in time order.
- Let students like or unlike each reply and show its like count.
- Show the original question (course, status, title, text, image and author) in a subtle raised card: #1C201E surface, #2A302D border, 12px corners, 24px padding, so it stands out from the replies. There is no message-the-author button on it: only the asker starts a private chat (owner confirmed).
- Show text in `backticks` as code or math pills: subtle emerald-tinted dark pills (rgba(2, 44, 34, 0.6) with a faint mint edge and pale green #a7f3d0 text) on every surface. Wrap long text so it never clips.
- Let students reply to a specific reply. Show the answer nested under the exact reply it answers, at any depth (like a discussion board such as Ed), with plain quoted text (the name, then the text) and no accent line. Do not add a background fill or box around the quote. Indent each answer under its reply (in line with the reply's text); a thin, soft line drops from the reply's avatar and curves into each answer's avatar, and continues while more answers follow. After four levels the indent stops growing (and the lines stop) so deep threads stay readable on phones. The answer box is a slim comment field: one line with the name and quoted text (and ×) above a rounded text box with a small send arrow inside it. Enter sends, Shift+Enter adds a line, Escape cancels.
- Let helpers add a public reply, with one optional image (such as a photo of handwritten notes) shown under the reply text. The reply box has a paperclip for the image, a code button that wraps the selection in `backticks` (or places an empty pair at the cursor) for code or math, and the emoji button, beside Send. The reply box (placeholder "Share a helpful explanation…") shows the sound keys in a small muted line under the text, at the left of the tools: "Alt+T typing sound · Alt+S send sound" (a switch note briefly replaces it). It uses the same card as the Ask box: border, rounded corners, dark surface, mint glow while typing, 14px text, starting at three lines and growing with the text.
- Keep each reply in its own request thread.
- When you send a reply, the reply box stays where it is on the screen: the page scrolls by the new reply's height, so earlier content moves up to make room, like a chat.
- Let the asker mark the request resolved.
- Let any student react to a public reply with one of three emojis, ❤️, 🙏 or 🤝 (shown as one combined pill), using the same picker and chips as chat (chat keeps its six). Each reply offers Reply, a reaction and, on your own replies, a ⋯ menu with Edit and Delete (the same menu as chat, dropping below the button). Edit happens in place (Enter saves, Escape cancels) and marks the reply "Edited"; Delete asks once, then leaves "This reply was deleted" so answers under it keep their context, and deleted replies no longer count. The smiley and ⋯ stay faintly visible on replies. The asker can mark one reply by another student as helpful ("Mark as helpful", then "Undo helpful"); everyone sees a small mint "Accepted answer" pill beside that reply's name and time. There are no star ratings.
- Offer a link to continue privately.

### Private chat
- On wide screens (1024px and up), My chats is a two-pane messaging layout fitted to the window: the chat list on the left (up to 380px, narrowing to 280px on smaller screens) and the open chat on the right, each scrolling on its own, with the chat header and message box pinned. The open chat is tinted in the list like the active sidebar link, and the list stays in place while you switch chats. With no chat open, the right side says "Pick a chat". A small panel button in the list header shrinks the list to a 72px strip of avatars (each shows the person and course on hover, unread ones keep their tint, and a click still opens that chat), giving the open chat the room; the same button opens the list again. It applies only on wide screens and resets when you leave My chats. Phones and smaller screens show one column: the list, or the open chat with a "My chats" back link. It reuses the app's own avatars, pills, rows, text box and buttons.
- Show a My chats inbox with one conversation per request. Each row shows the person, time, last message, then the course code and question title as the topic ("COMP 250 · Why does…", the same line as Notifications; a long title shortens with "…").
- Let only the asker start one private chat per request.
- Let the asker choose the helper from that helper's public reply.
- Do not let helpers start the private chat.
- Show the related request for context.
- Show the conversation and a message composer, laid out like a messaging app: the chat fills the window height, messages rest at the bottom just above the composer, and the view scrolls to the newest message when the chat opens and whenever one is sent or arrives.
- Group back-to-back messages from the same person on the same day: close spacing with a little breathing room (6px), the other person's name once at the top and their avatar once at the bottom, no "You" label. Each bubble shows a short time in its corner, and a "Today", "Yesterday" or date label marks each new day.
- Play a soft keyboard sound while a student types in the chat composer: a short click with a low thud, varying slightly per key, deeper for Space and Backspace.
- In the chat composer, Enter sends and Shift+Enter starts a new line, like the reply box. Sending plays a short rising milestone chime. Alt+T turns the typing sound on or off and Alt+S the send sound; the keys are named in the small muted line under each box ("Alt+T typing sound · Alt+S send sound"; on Ask, beside the character count), never in a placeholder, and a short note confirms each change, and the choice is remembered on this device. Every writing box (chat, Ask, reply, nested reply, reply edit, Feedback) uses the same sounds and keys through one shared hook; the chime plays when something is posted, not when an edit is saved, and a switch note briefly replaces the small hint under the box. The Ask form uses the same sounds and keys (Enter there still starts a new line): the keyboard click while typing, the chime on posting, and the switch note shown briefly in the small line under the box.
- Play a soft confirmation tone when a text message is sent with Send or Enter.
- Every button is 32px tall, the same as the send (enter) buttons, with 8px corners and 12px bold text: "Ask for help", Post question, Sign in, Continue the conversation, Mark resolved, Save and Cancel when editing, Save on Profile and the rest: Sign in, Continue the conversation, Mark resolved, Save and Cancel when editing a reply, Save on Profile, and Cancel while recording. Every disabled button fades the same (46% opacity). Buttons fit their text on every screen size; none stretch full-width on phones (including "Ask for help" on Requests).
- Small info is one size everywhere: times, dates, counts, hints, sender names in chat, the author line, chat header subtitle, meta lines and notes are 11px in the muted color. Pills (course code, status) and uppercase labels keep their label style.
- Buttons are never circles: every button, icon buttons included, uses the app's rounded corners (8px; 6px on the tiny close and smiley buttons). Icon buttons are 32px (send, attach, top-bar feedback, switch account). The Feedback mood faces are compact rounded tiles (up to 68px, 12px corners). Avatars, dots and labels stay round.
- Every send control (Ask, reply, nested reply, chat message, voice note, feedback) is the same mint arrow icon button (32px, 8px corners): one shared SendButton built on the shadcn Button's icon size and the lucide arrow, faded while there is nothing to send.
- Chat bubbles (text and voice notes) use flat glass that never draws attention: see-through tints with only a light blur and a hairline edge (no sheen, highlight or shadow), over two faint mint glows in the chat background. Incoming bubbles are sleek dark surfaces that blend with the theme: white at 4% with a white 8% hairline edge and soft white (#f4f4f5) text; your own are fully flat: a solid deep mint-green with pale mint text and no blur. Deleted bubbles stay flat.
- Replies in a request thread use the same glass bubbles: each reply's text sits in a bubble that fits its text, the same dark surface with soft white text for other students and the same solid deep mint-green with pale mint text for your own, over the same faint mint glows.
- Let participants record and play voice notes up to 60 seconds and 5 MB.
- Let participants send an image (under 5 MB) from a paperclip button next to the mic (the paperclip is the one attach icon used everywhere, including Ask and Feedback; the paperclip and mic sit close together as one group): a small preview with a remove button shows above the message box, and the image is sent with or without text. In demo mode, images stay in memory.
- Keep messages available when a participant returns.
- Keep demo voice notes in memory; do not imply server storage.
- Let students edit or delete their own chat messages from a ⋯ menu beside the message. Edit (text only) puts the words back in the message box with an "Editing message" bar; Enter saves, Escape or × cancels, and the bubble shows "Edited" by its time. Delete asks once to confirm, then leaves a quiet placeholder: "You deleted this message" for the author, "This message was deleted" for the other person.
- Let participants react to a message or voice note with one emoji from a short set (👍 ❤️ 😂 😮 🙏 🎉). Each person has one reaction per message; choosing it again removes it. Reactions show as one combined pill, like WhatsApp: each different emoji once, then the total count from 1, which pops briefly when it changes; hovering shows the breakdown, and tapping removes your reaction or adds the most-used one. The pill has no box or border: just the emojis and count, in their full colors, slightly soft (85% opacity) and fully opaque on hover; your own reaction shows a mint count. In chat it sits just under the bubble (left for their messages, right for yours). Bubbles are snug and evenly padded (7px top and bottom) so the text sits centered. The time sits outside the bubble, just under it: once per run of messages (same person, at most 5 minutes apart), under the last one; an edited message says "Edited" under itself. Reactions sit between the bubble and the time.

### Longer walkthrough (form removed for now)
- There is no walkthrough button, proposal, Accept or Decline in the chat.
- If a student cannot follow the texts, they ask for a longer walkthrough in a normal chat message.
- A future landing page and FAQ will explain this.

### Notifications
- Keep notifications in the app.
- Show an unread count in app navigation.
- Notify about public replies and private messages.
- Match Requests and My chats row structure: avatar, name and time, update text, and course context.
- The header has an All | Unread switch (the same segmented switch as Requests) and a quiet "Mark all as read" button, faded when nothing is unread.
- Back-to-back message notifications from the same person in the same chat show as one row ("Sent you 3 new messages."; "Sent you 3 messages." once read), so an active chat does not flood the list. Opening the row marks the whole group read. Unread and read never share a row.
- The feed is at most 896px wide and centered, so each time sits close to its text.
- Link to Contributions with brief encouraging copy.
- When a new notification comes in while the app is open, play a soft water-drop sound (a quick rising "plip" and a smaller second drop). Not on page load or account switch. Alt+S turns it off together with the send chime.
- Demo only: about 4 seconds after you send a chat message, the other student answers ("Got it, thanks! That makes sense now."), and about 4 seconds after you post a question, a classmate replies. Each answer adds a notification for you, so the water drop can be heard. Remove this once real accounts exist.
- Empty state: “New replies and messages appear here.”
- Open the related thread or chat when selected.
- Mark an item read when opened.

### Contributions
- Show only the signed-in student's own counts. No one else can see them.
- Count replies on other students' questions, and questions talked through as the helper.
- Keep it short: a "← Requests" back link, the "Contributions" heading, then one left-aligned card with "Total", the number and the encouragement message. No other text, breakdowns or lists.
- The total counts up and has no upper limit. It is biggest at 1 and gets a little smaller with each new help, never below a readable size.
- The card holds still while the digits count up: the number's size comes from the final total, in a fixed-height slot.
- Show one short encouraging message that changes with the total number of contributions. At zero it is warm and looking ahead: "Every helper starts here. Your first reply could be exactly what a classmate needs."
- Do not count help you have received.
- Contributions is its own menu item, under Notifications (sidebar and phone bottom bar, which now has five items).

### Profile
- Your name in the sidebar, and your avatar in the phone top bar, open /profile.
- Edit your full name and an optional nickname, and choose how classmates see your name: Full name, First name, Nickname (only once a nickname is set) or Anonymous. Each choice shows an example, and a preview at the top shows "Classmates see you as …".
- The choice applies everywhere names appear (requests, replies, chats, notifications, avatars, sidebar). Your own rows still say "You" where they did before. An anonymous student's avatar is a neutral grey "?" instead of a colored initial.
- Add an optional profile photo (Add photo, then Change photo or Remove). It is cropped to a square, shrunk to 256px and shown in your round avatar everywhere, with a larger preview on Profile. It is saved with Save, like the name settings. While you show as Anonymous, the grey "?" shows instead and the photo stays hidden ("Hidden while you show as Anonymous.").

### Students
- A simple list of classmates who offered to help, kept lean on purpose (owner's choice over a full social directory): no bios, majors, years, help counts or direct chats, so Openhour stays a course-help app and the plan's rules hold.
- A student opts in on Profile under "Courses I can help with (optional)" (the same choice tiles as "Show my name as"). Anyone with at least one course is listed, except anonymous students (never listed, with a note on Profile) and you (not listed to yourself).
- The page has the usual heading ("Students", "Classmates who offered to help with a course."), the same search (name or course) and course filter as Requests, a count ("7 students can help") with a mint "Offer your courses on Profile" link, and a list at most 896px wide (the same narrow feed as Notifications). Each row shows the avatar, the name (by the student's own name choice), their courses on one line under the name ("COMP 250 · PHYS 131", the same course line as Requests and Notifications), and a chevron that turns mint and nudges right on hover. There are no per-row buttons: the whole row is the link. Rows have 8px between them, with the divider centered in that gap.
- Choosing a row opens Ask with the course already chosen (the filtered course, or the student's first), so the question stays public in a thread; only the asker can then start a private chat from a reply, as before.
- Students is in the sidebar under Ask for help. On phones it is a graduation-cap icon in the top bar beside Feedback, so the bottom bar keeps five items.
- Empty states: "No students match" with Clear filters, or "No one has offered to help yet" with a link to Profile.

### Feedback
- A "Send feedback" link with a megaphone icon sits at the bottom of the sidebar, above your name, and opens /feedback. On phones, the same icon sits in the top bar.
- The sidebar profile row shows the avatar, your name and "Demo account" on one line each, with a small switch-account icon button (arrows) on the right. The dev-only Next.js badge sits bottom-right so it never covers the profile.
- A centered feedback panel with four selectable mood faces on compact rounded tiles (up to 68px, 12px corners), each labelled underneath (Poor, Fair, Good, Excellent), a message box that grows as the message gets longer, an optional image attachment, and the shared round send arrow beside the character count. Keep the message placeholder "Drop your message here", then show a thank-you message. While typing, the message box shows a thin, faint ring rather than a thick outline.
- In the demo, feedback is not sent anywhere, and the page says so.

### Shared interface states
- Every page except an open chat is 40px taller than the screen, so it always moves a little when scrolled (like Ed Discussion). An open chat stays fixed so its message box does not shift.
- Scrolling is the browser's natural scrolling on every screen size, including its normal slide and bounce at the edges (the page is never fixed to the screen). The scrollbar's space is always reserved so the layout never shifts sideways, and heights follow the phone's visible screen as the address bar shows and hides. The top bar, sidebar and phone bottom bar stay pinned. No page is ever wider than the screen.
- Phones down to 320px wide (the smallest iPhone) fit every page: on Ask, the course picker gives up width first so the paperclip, emoji and Post buttons always fit, and a placeholder that does not fit ends in "…". On phones, text you type in any box is 16px so iPhones do not zoom in when a box is tapped.
- In a chat, new messages glide into view when you send one or are already at the bottom; a message that arrives while you read further up leaves your place alone.
- Every writing box (chat, Ask, the reply box, the nested reply box and Feedback) has the same smiley button beside its other tools. It opens a grid of 24 friendly study emojis above the button; each pick goes into the text at the cursor. It stays open for more picks and closes on a tap outside, Escape or the button.
- Every field, box (including the chat message box) and course picker shows focus the same soft way: a faint mint edge and a gentle halo (the --focus-line and --focus-glow styles). No thick outline appears on a field inside a framed box. The course list opens in a soft, rounded panel.
- Profile avatars show the first letter of the name. The color comes from that letter: names with the same first letter share a color, and different letters get different colors.
- Show empty states when there is no content. They sit on the page surface with no box, use the list text sizes, and point to the next step: a reply prompt that invites the first helper, or Clear filters when a search finds nothing.
- Show loading and error states where content is requested.
- Distinguish unread replies, messages, and notifications. An unread row shows its time in mint with a dot beside it, like WhatsApp, and a faint mint tint; chats also show an unread count.
- Use sample data; do not imply real-time delivery or server persistence.

## Screen map
- `/join`: create a demo profile.
- `/signin`: enter with a sample account.
- `/`: browse and filter requests. This is the first screen after sign-in.
- `/ask`: post a course question.
- `/requests/[id]`: read and reply to one request.
- `/chats`: reopen private conversations (list and open chat side by side on wide screens).
- `/chats/[requestId]`: continue privately (and ask for a longer walkthrough in a message if needed).
- `/notifications`: view unread replies and messages.
- `/contributions`: see how you have helped others.
- `/students`: find classmates who offered to help with a course.
- `/profile`: update your name, how classmates see it, and the courses you can help with.
- Show signed-in navigation on all app screens. Hide it on Join and Sign in.
- The top bar has no notification bell: Notifications is in the sidebar and the phone bottom bar.
- The top bar shows a breadcrumb on every app page: "Peer course help / " then the page's menu name (Requests, Ask for help, Students, My chats, Notifications, Contributions, Profile or Feedback; a request counts as Requests and a chat as My chats). On small phones a long page name shortens with "…".
- The sidebar starts with the Openhour logo, then the menu (no separate "Students" label under the logo).
- Keep screens usable on phones and desktop.

## Sample data
- Add a small set of McGill course records.
- Add sample students and a demo signed-in student. Seven sample classmates offer to help across COMP 250, MATH 140, PHYS 131, CHEM 110 and ECON 208 (every listed student shows a first and last name, and one anonymous helper is never listed).
- Add requests with different reply counts and open or resolved states.
- Add public replies, private messages, and unread notifications.
- Keep all changes in the browser demo. Do not connect a backend.

## Tools
Use the existing front-end stack for the sample-data version:

1. Next.js App Router 16.5 for pages and navigation.
2. React 19.3 for components.
3. TypeScript 5.9 for type checking.
4. Tailwind CSS 4.3 for styling.
5. shadcn components (with Base UI, class-variance-authority and cn), themed to Openhour's colors so every screen keeps the same look. The owner approved adding shadcn for consistency.
6. lucide-react for icons, and Inter and Plus Jakarta Sans fonts loaded through Next.js.
7. Built-in Web APIs (already in every modern browser, so no packages):
   - Web Audio API: typing, send and incoming-message sounds.
   - MediaRecorder and getUserMedia: recording voice notes.
   - FileReader: reading attached images.
   - Canvas: cropping and shrinking profile photos.
   - Intl: times, dates and numbers.
   - localStorage: remembering the sound settings on the device.

Real-time chat and notifications need backend support.
Planned backend (owner's choice): a Python FastAPI service with a PostgreSQL database. The exact supporting tools are chosen when backend work begins.
Do not add tools for the front-end prototype.

## Approved defaults
- Only the asker can start one private chat per request and chooses the helper from a public reply.
- The asker marks the request resolved.
- Notifications stay in the app.
- Notify about public replies and private messages.
- No in-person walkthrough form for now: a student who cannot follow the texts asks for a longer walkthrough in the chat; the landing page and FAQ will explain how.
- The prototype uses sample accounts, not real account creation.

## Next steps
1. Review the core flows on phone and desktop sizes.
2. Keep the backend unchanged until it is approved for development.
3. Later (on hold): French and English. Decided so far: no new package (one English/French dictionary and a language switch, choice remembered on the device), and the app starts in English. Still to decide: where the switch goes.
