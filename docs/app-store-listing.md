# App Store listing (copy-paste into App Store Connect)

> **Status: prepared for the App Store, not published.** Plato is a portfolio project and was never submitted. This listing text was written ahead of time and was never submitted.

Primary language: **Hebrew**. Category: **Health & Fitness**. Age rating: **4+** (questionnaire: "None" everywhere).

## Name (max 30)
Plato – מעקב אימוני כוח

## Subtitle (max 30)
תוכנית, אימון, התקדמות

## Promotional text (max 170, can change without a new review)
בונים תוכנית פעם אחת, מתאמנים עם טיימר מנוחה ורואים מה עשיתם בפעם הקודמת. עובד גם בלי אינטרנט.

## Description (max 4000)
Plato היא אפליקציה פשוטה ומהירה למעקב אחרי אימוני כוח בחדר הכושר.

בונים תוכנית
• יוצרים תוכניות כמו "Push A" או "רגליים" מתוך מאגר תרגילים בעברית, או מוסיפים תרגיל משלכם
• קובעים סטים, טווח חזרות, משקל וזמן מנוחה לכל תרגיל, ואפשר גם לפרט כל סט בנפרד

מתאמנים
• מסמנים כל סט שביצעתם בהקשה אחת
• טיימר מנוחה שמתחיל לבד ומתריע גם כשהטלפון נעול
• רואים מה עשיתם בפעם הקודמת, כדי לדעת מתי להעלות משקל
• סרטוני הדרכה קצרים לביצוע נכון של התרגילים

עוקבים אחרי ההתקדמות
• היסטוריית אימונים עם נפח, משך והערות
• גרף משקל גוף
• ייצוא כל הנתונים לקובץ Excel

ועוד
• עובדת גם בלי חיבור לאינטרנט, ומסתנכרנת אוטומטית כשהחיבור חוזר
• ק"ג או פאונד, ס"מ או רגל ואינץ׳
• בלי פרסומות

## Keywords (max 100, comma separated, no spaces)
כושר,חדר כושר,אימון,כוח,משקולות,תוכנית אימון,מעקב,סטים,חזרות,gym,workout,fitness

## URLs
The three pages are in `docs/` (`support.html`, `privacy.html`, `terms.html`) and must be on a public website. The code repo is private, so they go in a separate public repo, `plato-site` (see `docs/LAUNCH.md` step 10):
- Support URL: `https://ori23121997.github.io/plato-site/support.html`
- Marketing URL (optional): leave empty
- Privacy policy URL: `https://ori23121997.github.io/plato-site/privacy.html`
- Terms of use: Apple's standard EULA applies; to use ours, App Information → License Agreement → paste the text of `terms.html`, or put its link at the end of the description.

## Screenshots
Required: 6.9" (1320×2868) and 6.5" (1284×2778) iPhone. 3–5 each, in Hebrew:
1. Workout in progress with the rest timer
2. Program editor
3. History list
4. Profile with the weight chart
5. Start-workout screen

## App Review notes (App Store Connect → App Review Information)
Demo account:
- Email: (create one, see docs/LAUNCH.md step 7)
- Password: (enter only in App Store Connect)

Notes for the reviewer (English):
> Plato is a strength-training log. Sign in with the demo account, open the "Workout" tab and start the sample plan.
> Mark a set as done to start the rest timer. Account deletion: Profile → Settings (gear) → Account → Delete account.

## App Privacy ("nutrition labels")
Data linked to the user, used only for **App Functionality**, **not** used for tracking:
- Contact Info → Email Address, Name
- Health & Fitness → Fitness (workouts), Health (body weight/height)
- User Content → Photos (profile photo), Other User Content (notes, plans)
- Identifiers → User ID
- Other Data → Date of birth, gender

Not collected: location, contacts, browsing, purchases, diagnostics (until Sentry is added; then add Crash Data, Performance Data as "not linked").
