# Demo video and screenshots

## Demo video script (about 75 seconds)

Record on the iPhone with the built-in screen recorder, in Expo Go, signed in to a test account that already has a few weeks of workouts. Add the voice-over afterwards (or English captions), because the app itself is in Hebrew.

**Before recording:**
- Turn on Do Not Disturb.
- Set the volume to hear the timer.
- Have two programs ready, and at least one earlier workout of the same program, so a record can appear.

| Time | On screen | Voice-over |
|---|---|---|
| 0:00–0:07 | The Workout tab with the logo and your programs. | "This is Plato, a gym tracker I built for Hebrew speakers. It works fully offline, because gyms often have no signal." |
| 0:07–0:17 | Ready plans tab → open a plan → its days → **Add**. Jump to the Programs tab, where its days now appear. | "You can start from 15 ready-made plans. Adding one copies each day into your own programs, which you can edit." |
| 0:17–0:22 | Swipe down Control Center and **turn on Airplane mode**. | "Now I'll go offline." |
| 0:22–0:40 | Start a workout → check off two sets → the rest timer appears and counts down → tap the form-video link and close it. | "Checking off a set starts the rest timer. It's based on the end time, and it also schedules a notification, so it's right even if the phone locks or the app closes." |
| 0:40–0:48 | Finish → the summary → **Save and share**. | "Finishing saves the workout on the phone first." |
| 0:48–0:56 | The share screen: switch between the three layouts and two backgrounds; the records line shows the new personal record. | "It finds personal records by comparing with earlier workouts, and you can share it as a story image. If you use your own photo, it never leaves the phone." |
| 0:56–1:05 | History tab: the new workout is there, with "waiting to sync (N)". **Turn Airplane mode off**, and the counter disappears. | "The change waited in a queue. When the connection comes back, the queue is sent to the server in order." |
| 1:05–1:15 | Open the workout in History → its sets. Then Profile → the body-weight chart. | "History and the profile show progress over time. The backend is Supabase, with row-level security, so each user can only reach their own rows." |

**End card (2 seconds):** "Plato · React Native, Expo, TypeScript, Supabase" and the GitHub link.

**Check before using the take:**
- Does the "waiting to sync" line really appear and then disappear?
- Does the rest timer show?
- Expo Go loads the app from your computer over Wi-Fi, so Airplane mode also cuts it off from the dev server. The app keeps running, but Expo Go may show a "disconnected" message on screen. Do a practice run first, and if the message shows, trim it out in editing.

The first two depend on timing, so record more than one take.

## Screenshot list

Take them in Expo Go on the iPhone with the same test account. Save them as PNG files in `docs/screenshots/` with these names, then replace the placeholders in the README table.

| # | File | Screen | What should be visible |
|---|---|---|---|
| 1 | `workout.png` | Workout tab | Logo, two or three programs with "last workout" dates |
| 2 | `session.png` | Live workout | One exercise with checked sets, the rest timer counting down at the bottom |
| 3 | `history.png` | History tab | Several workouts with volume and sets; ideally the "waiting to sync" line (taken offline) |
| 4 | `share.png` | Share screen | The story preview with a built-in photo and a record line, the layout and background pickers |
| 5 | `plans.png` | Ready plans tab | Plan cards with covers |
| 6 | `plan-detail.png` | A plan's days | The days and their exercises, with the Add button |
| 7 | `program-editor.png` | Editing a program exercise | Per-set targets and the form-video link |
| 8 | `workout-detail.png` | A past workout from History | Its exercises and sets, with a note |
| 9 | `profile.png` | Profile tab | The body-weight chart |
| 10 | `sync-problem.png` *(optional)* | Any tab with a rejected change | The retry / discard banner |

**Tips:**
- Use realistic data: real program names and believable weights.
- Hide the status bar clutter: full battery, no notifications.
- Don't show a real email address or full name. Use the test account.
