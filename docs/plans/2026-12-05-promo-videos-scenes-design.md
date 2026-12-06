# Flocon promo videos, take 2: scenes, "situation → solution"

Replaces the look and structure of `2026-12-02-tutorial-videos-design.md` (same 3 videos, same goal, same rushes where possible). The first cuts (V1, V2, V3 in `openflocon/DemoApp` → `video/renders/`) stay until the new ones replace them.

## Intent

Three short videos for LinkedIn and X (later reused in the docs) that make mobile developers want to try Flocon. The user's verdict on the first cuts: "everything is scattered, it doesn't make you want it". The new cuts must feel **professional and calm**, in the spirit of the Claude Academy videos (reference: "Getting started with Claude FR", youtube.com/watch?v=RjzF1hh7Lko), and each one must tell a small story: a **situation** a mobile dev recognises, then the **solution** filmed for real in Flocon.

## What the reference does (and we copy)

- One thing on screen at a time, on a plain brand background with a lot of margin. The app is a floating window card, never a raw full-frame capture.
- Title cards: one short sentence, big serif type, centred, a hand-drawn circle on the key words.
- Slow camera: the window card pushes in to the useful area, holds, pulls back. No hard crops.
- Side by side when two things are related.

## Goals

- Every video: situation (0–6 s) → solution (real recordings) → payoff line → end card.
- Readable on a phone in the LinkedIn feed with sound off. Rush text (13 pt × rush scale) must render at 28 px or more (`validateSpec` readability rule). A camera key on `"wide"` or `"full"` is an overview with no text to read and is exempt.
- Real product, filmed (no faked UI). The device and the desktop show the same real session.

## Non-goals

- Voice-over, music (silent video, text carries the story). *My call; easy to add later.*
- 16:9 renders in this round: scene layouts are designed for 4:5 first; 16:9 comes after the 4:5 cuts are approved.
- New app features or new API data.

## Anti-goals (a cut fails if…)

- Two videos playing in two places at once for no reason (the old "desktop on top + phone in the corner" layout).
- Text too small to read on a phone, or a caption box over the picture.
- A zoom that lands before the viewer has seen where we are (hold ~2 s on arrival before pushing in).
- Anything that looks like a fake product screen, an employer reference, a `/Users/...` path, French text.

## Approaches considered

1. **Scene-based edit (chosen by the user).** A video is a list of scenes (title card, phone hero, window card with camera moves, proof split, terminal card, end card); each scene plays clips cut from the existing rushes. Gives the look of the approved style frames, reuses most rushes.
2. Restyle the current template (background, window frame, headline captions) but keep "desktop on top + phone in the corner". Cheaper, keeps what made the cuts feel scattered. Rejected.
3. Full motion design (UIs redrawn as vector animation). Smoothest, but not the real product and much longer. Rejected.

## Look (approved by the user from style frames, palette "night")

- **Format:** 4:5, 1080×1350, 30 fps. 25–35 s + end card.
- **Background:** deep violet radial gradient (`#3b2a6e` top glow → `#1a1331` → `#120d22`), matching Flocon's own UI.
- **Accent:** Flocon yellow `#ffc53d` for hand-drawn circles, highlight boxes, arrows, key words in headlines.
- **Type:** headlines in Instrument Serif (regular), cream `#f5f0e8`, 70–104 px, ≤ 8 words, centred near the top. UI chrome (QA message card) in Inter.
- **Window cards:** rounded corners (22–26 px), soft shadow + 1 px light border. Flocon window, terminal window, and crops of them ("snippet cards", e.g. just the JSON body) are all cards.
- **Phone:** device frame (black bezel, 64 px radius) with the real `device.mp4`; appears only when the app matters on screen (situation, effect moments), not permanently.
- **Annotations:** hand-drawn ellipse (draws itself on, ~12 frames), highlight box around a JSON line, curved arrow linking phone ↔ payload.

## Scene kinds (the building blocks)

| Kind | Content | Motion |
|---|---|---|
| `title` | one serif sentence, optional circled words | fade/slide in, circle draws on, ~1.5 s |
| `situation` | phone hero (centred) + QA message card dropping in from the top | phone slides up, message pops in, bug gets circled |
| `window` | Flocon or terminal window card, headline on top; optional small phone overlapping the lower right | gentle push-in to a rect after ~2 s, pull back; rect is in rush pixels |
| `proof` | snippet card of the payload + snippet card of the phone screen, linked by an arrow | cards slide in, highlight + circle + arrow draw on |
| `x-ray` | phone hero; its screen regions highlighted one by one, each linked by a line to a snippet card of the Flocon row behind it | region highlight + line + card draw on, one per ~1.5 s |
| `end` | Flocon logo, "Flocon", "Open source · Android, iOS, KMP, Flutter", `github.com/openflocon/Flocon`, same night background | fade |

Transitions between scenes: short cross-fade or slide (10–15 frames), never a hard jump between two unrelated framings.

**Camera and pacing (my call, from the user's feedback on the first cuts):** the ~2 s hold before a push-in applies when the viewer **arrives on a new window or screen**, not at every scene. Consecutive `window` scenes on the same card (e.g. V1 #3 → #6) are one continuous camera move; only the headline changes. So the camera is a track that can span several scenes, not a property of each scene. The storyboard times below are targets: if the holds make a cut longer, it may grow to ~35 s + end card (the "Look" range is 25–35 s + end card).

## Storyboards

Times are targets; the edit adapts to the real footage. "rush" = `DemoApp/video/public/rushes/<shot>`.

**Pivot (user note 2026-12-06):** between the problem and the solution, every cut says "Just use *Flocon*." (V3: "Just use *Flocon* + *Claude Code*.") with the Flocon app icon above it and the mobile SDKs under it (Android · iOS · Flutter; no KMP, no install code), then shows the Flocon screen the solution uses (V1 Network, V2 Database).

### V1 — "See what your app really sends"

Idea (the user's): **what is behind what the screen shows?** Every part of a screen comes from a web service: show which one, and what it returned. Re-shooting is fine.

| # | s | Scene | On screen | Headline / text | Source |
|---|---|---|---|---|---|
| 1 | 1.5 | title | — | "Which *calls* does this screen make?" (circle on "calls") | — |
| 2 | 2.8 | situation | Phone hero on the loaded Nova product page (photo, title, price, "Sold by Soniq Official"). Teammate message: "Alex · Backend — Can you list the product page calls?" | — | `v1b` device |
| 3 | 2.5 | title + icon + sub | Flocon app icon above the headline | "Just use *Flocon*." (circle), under it "Mobile SDKs: Android · iOS · Flutter" | — |
| 4 | 3.5 | window | The whole Flocon window on the Network screen, every row landed (overview). | "Open *Network*." | `v1b` |
| 5 | 6 | x-ray | The phone screen (scrolled to "You may also like") splits into its parts; each is highlighted in turn and linked to the call behind it (snippet card of the real Flocon row): photo ← `images/1.jpg`, title · price · seller ← `products/1.json`, "You may also like" ← `recommendations/1.json`. | "Every part comes from a call." | `v1b` (rows) + device frame |
| 6 | 5.5 | window | Flocon window card, small phone in front: tap Nova, the rows land live; push-in on the Request column. | "Live, as you tap." | `v1b` |
| 7 | 5 | proof | `products/1.json` body (`"price": 129.9` highlighted) above the phone snippet (title, €129.90, "Sold by Soniq Official", circled), arrow. | "Exactly what came back." | `v1b` (detail open) |
| 8 | 4 | proof | `recommendations/1.json` body (`"productIds": [8, 15, 22, 29]` highlighted) above the "You may also like" row, arrow. | "*Recommendations* too." | `v1b` |
| 9 | 2 | title | — | "No proxy. No certificate." | — |
| 10 | 3.5 | end | | | |

The V1 cut dropped an "Images too." proof (`images/1.jpg` preview): the photo is only one of the x-ray rows.

### V2 — "Reproduce a bug from the database" (re-designed 2026-12-06 with the user)

The first V2 (flip `isPremium` in SharedPreferences) was rejected by the user: nobody keeps a premium status in prefs. The new V2 starts from a bug report and reproduces it by editing the app's Room database in Flocon (cell edit, Flocon 2.0.3). Pace: titles ~1.5 s, first Flocon footage by ~4–5 s (user notes on V1).

Situation: a customer sees a negative total in their cart. The +/− buttons never go below 1, but nothing guards what lands in the database (e.g. a bad server cart sync).

| # | Scene | On screen | Headline / text | Source |
|---|---|---|---|---|
| 1 | title | — | "A weird state. How do you *reproduce* it?" (circle on "reproduce") | — |
| 2 | situation | Phone on the cart (normal, positive total). QA message: "A customer sees a negative total. Can you reproduce?" | — | `v2-neg` device |
| 3 | title + icon + sub | Flocon app icon above the headline | "Just use *Flocon*." (circle), under it "Mobile SDKs: Android · iOS · Flutter" | — |
| 4 | title + lists | Two columns of the app storages Flocon reads and edits. Kotlin: SQLite · SharedPreferences · DataStore. Swift: Core Data · UserDefaults · Keychain (Keychain is read-only by default: the headline holds for the list as a whole). | "Read and edit your app's *data*." | — |
| 5 | window | Flocon Database screen held wide (~4 s: `shop.db` expands, `cart_items` opens, its rows land), then push-in on the `qty` column, then `qty` of Volt 65W Charger edited 2 → -2 (cell edit). One scene, two headlines. | "Straight into the *database*." then "Edit a cell. *-2.*" | `v2-neg` desktop |
| 6 | proof | Flocon `qty` -2 ↔ the phone, cart re-opened (Catalog → Cart: Room doesn't see Flocon's separate SQLite connection): "-2" on the row and "Total €-10.80" circled; ends just before the Check out tap. | "Reproduced. *In 10 seconds.*" | `v2-neg` |
| 7 | proof | Flocon `orders` total -10.799999999999997 (the real stored double) ↔ the phone on Account, "My orders": ord-3945 · €-10.80 circled. | "Reproduce every *state*." | `v2-neg` |
| 8 | title | — | "No rebuild. No adb shell." | — |
| 9 | end | | | |

User notes 2026-12-06 on the first cut: new intro and window headlines (picked from proposals), a storage-list screen before Flocon, "Reproduce every state." instead of "And it reaches your orders.". The phone shows Account after checkout (re-take), the check-out wide shot was dropped; 23.8 s before these notes.

No app change. Everything about `isPremium`, the old `v2` rush and `v2-cart` leaves V2.

### V3 — "Ask Claude about your network calls"

Situation: a wrong price in prod, 100+ calls to dig through.

| # | s | Scene | On screen | Headline / text | Source |
|---|---|---|---|---|---|
| 1 | 1.8 | title | — | "Which call broke\n*this price*?" (circle) | — |
| 2 | 4 | situation | Phone on Aurora Lamp, €0.00 circled. QA message: "Aurora Lamp shows €0.00 in prod 😬 Can you check?" | — | `v3-terminal` device (held frame) |
| 3 | 3.3 | window | Flocon list, then a fast scroll through 100+ calls. | "*100+ calls.* Good luck." | `v3-flocon` 9.4–12.7 s |
| 4 | 2.5 | title + icon + sub | Flocon app icon above the headline | "Just use *Flocon*\n+ *Claude Code*." (circles), under it "Mobile SDKs: Android · iOS · Flutter" | — |
| 5 | 11 | window (terminal) | Claude Code card: the prompt, "Calling flocon N times…", then the answer landing. The camera sits on the text's left margin (the prompt, "The call that caused the €0.00 is GET …", "Cause: … a null price"), then pulls back to the whole answer (an overview, exempt from the readability rule). | "It digs through *Flocon* for you." then "The exact call. *The exact field.*" | `v3-terminal` (clean launch only) |
| 6 | 5 | proof | Snippet of the Flocon JSON (`"price": null` highlighted) + snippet of the phone (€0.00 circled), arrow. | "€0.00 on screen. *null* in the API." | `v3-flocon` 20 s + `v3-terminal` device frame |
| 7 | 2.2 | title | — | "Not a UI bug.\nA *backend null*." | — |
| 8 | 3.2 | title | — | "Built-in *MCP server*.\nClaude Code\nplugin included." | — |
| 9 | 3.5 | end | | | |

### V4 — "Reproduce a bug with an HTTP mock" (approved)

A customer reports a 9.0 rating on a five-star scale. Flocon Shop shows the number directly. The live `GET products/1.json` returns `"rating": 4.5` for Nova ANC Headphones. Claude Code uses Flocon's MCP to create a mock from that captured call, changing only `rating` to `9.0`.

The rating is visible next to the star and can be reproduced with a one-field mock. We also considered sending a string for `stock` in an HTTP 200 response. That makes the product page show a generic error, so the viewer needs to read the payload to understand the symptom.

| # | s | Scene | On screen | Headline / text | Source |
|---|---|---|---|---|---|
| 1 | 1.6 | title | — | "How do you *reproduce* this?" | — |
| 2 | 2.6 | situation | Nova product page with ★ 9.0 circled as the message arrives. | Maya · QA — "Nova shows 9 stars out of 5. Can you reproduce it?" | `v4-terminal` device, held on the reproduced state |
| 3 | 2.0 | title + icon + sub | Flocon app icon above the headline. | "Just use *Flocon* + *Claude Code*." / "Mobile SDKs: Android · iOS · Flutter" | — |
| 4 | 13.2 | window | Clean Claude Code session. Show the submitted prompt and initial Flocon activity in the wide shot for ~3.5 s, then push in. Claude finds the captured Nova GET and creates a mock from it using the original response with only the rating changed. Hold the confirmation when it lands. | "Ask Claude to *mock* the response." | `v4-terminal` desktop |
| 5 | 5.2 | window | Hold the Flocon Network window wide for 3.5 s, then push in on the mocked Nova GET and its MOCK badge. | "Open the product *again*." | `v4-flocon` desktop |
| 6 | 3.2 | proof | The whole phone sits beside the mocked response. It opens Nova from the catalog. A highlight and an arrow connect `"rating": 9.0` to ★ 9.0 on the phone. | "Same product. *Nine stars.*" | `v4-flocon` response + `v4-terminal` device |
| 7 | 3.7 | proof | Punch in on the response and Nova's title and rating. The arrow runs around the left of the phone crop to keep the title readable. | "The mocked *rating* makes it through." | `v4-flocon` response + `v4-terminal` device |
| 8 | 2.4 | title | — | "Reproduce it *without a rebuild*." | — |
| 9 | 3.5 | end | Standard Flocon end card. | — | — |

The approved 34.2 s cut uses 12-frame overlaps at 30 fps. The terminal arrives at 5.0 s, the full-phone proof at 22.6 s, and the end card at 30.7 s. The render is `video/renders/v4-4x5.mp4`.

Spike verified on FloconDemo with Flocon Desktop 2.0.3 and the debug app's Flocon SDK 2.0.0. The phone displayed 4.5, then 9.0 after the MCP mock, then 4.5 again after disabling it. Flocon marked the mocked response HTTP 200. The spike and both take mocks are disabled. After filming, Nova was back at 4.5.

## Shooting needed

- **V1, new take `v1b`:** pm clear, catalog, Flocon Network empty; tap Nova; let every row land; scroll the phone to show "You may also like"; in Flocon open `products/1.json` (Response body), then `recommendations/1.json`, then `images/1-1.png` (preview). Device and desktop synced.
- Everything else reuses existing rushes. Optional re-shoot of the V3 terminal with the prompt typed by the user (the current rush shows it already sent).
- The QA message card is an overlay drawn in Remotion (fictional "Maya · QA", generic chat card, no real product branding).

## Constraints (carried over)

- English everywhere on screen.
- Commits in `openflocon/DemoApp`, author `champigny.florent@gmail.com`, no Claude attribution, no employer reference; ask before any push or release.
- Never the word "snapshot" in code. Rushes of final cuts versioned in git (< 25 MB each).
- All three cuts (V1, V2, V3) were approved by the user on their renders; the tables above describe those cuts.

## Left to the builder

- Exact clip times, push-in rects, easing curves, transition style per cut.
- How the scene list is expressed in code (new spec type next to the old `VideoSpec`, or a new composition), as long as the old cuts still render until they are replaced.
- Exact headline wording may be tightened, ≤ 8 words, same meaning.
