# Vidéos de présentation Flocon — Plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal :** produire 3 vidéos 4:5 de 30 à 45 s (réseau, prefs/BDD, Claude + MCP), filmées sur une app de démo crédible publiée sous `openflocon`.

**Architecture :** le repo `openflocon/DemoApp` (déjà créé, vide) qui contient trois choses :
- `api/` : une API statique en JSON, servie par GitHub Pages, ce qui donne de vraies requêtes HTTPS avec des données maîtrisées ;
- `app/` : une app Android Compose qui intègre Flocon 2.0.3 ;
- `video/` : un projet Remotion qui assemble des rushs réels (émulateur via scrcpy, écran du Mac via `screencapture`).

Des scripts shell pilotent l'émulateur et lancent les captures de façon synchronisée.

**Tech Stack :**
- App : Kotlin, Jetpack Compose, OkHttp + Retrofit + kotlinx.serialization, Room 2, Coil 3 (fetcher OkHttp), Flocon 2.0.3.
- Vidéo : Node 26, Remotion 4, ffmpeg, scrcpy, adb.

**Spec :** `internal-docs/plans/2026-12-02-tutorial-videos-design.md`

## Global Constraints

- Version de Flocon : SDK `io.github.openflocon:flocon:2.0.3` et Flocon Desktop 2.0.3. On n'utilise rien qui ne soit que sur `main`.
- Format : 1080×1350 (4:5), 30 fps. Durée de 30 à 45 s par vidéo. Moment « wow » dans les 3 premières secondes.
- Pas de voix off. Sous-titres anglais incrustés, lisibles sans le son.
- Carton de fin commun : logo Flocon et `github.com/openflocon/Flocon`.
- Vraies captures uniquement : aucune UI recréée.
- Données 100 % fictives. Aucune donnée personnelle à l'écran (nom d'utilisateur macOS, notifications, autres devices Flocon, chemins `/Users/...`).
- Repo : `openflocon/DemoApp`, public. Les rushs bruts ne sont pas versionnés, et les MP4 sont publiés dans une release GitHub.
- Les actions visibles de l'extérieur (création du repo, push, Pages, release) ne se font qu'après un « oui » explicite de l'utilisateur dans le chat.
- Validations de l'utilisateur : le storyboard (Task 5), puis le premier montage de la V1 (Task 7), avant les suivantes.
- Commits sans aucune ligne d'attribution Claude (préférence de l'utilisateur).

## Review Focus

1. **Lisibilité sur mobile** : un texte du desktop ou de l'émulateur trop petit après recadrage. Une vidéo 4:5 regardée sur un téléphone doit rester lisible : la police source capturée doit faire au moins 28 px dans le rendu final. Test : un still par zoom, vérifié dans Task 6.
2. **Fenêtre Flocon Desktop qui change de taille entre deux rushs** : les zooms visent alors la mauvaise zone. On attend une taille et une position de fenêtre fixées par script avant chaque capture. Test dans Task 4.
3. **Désynchronisation entre les rushs device et desktop** : l'effet apparaît alors avant la cause. Le décalage doit rester sous 100 ms. Test dans Task 4.
4. **Réponse de Claude non déterministe ou fausse dans la V3** : la réponse filmée doit citer le bon appel, c'est-à-dire le produit 27 avec `price: null`. Test dans Task 9.
5. **Fuite d'information personnelle à l'écran** : barre de menus, notifications, chemin de l'utilisateur dans le prompt du terminal. Aucune ne doit apparaître. Test dans Tasks 4 et 9.

---

### Task 0 : Prérequis et licence

**Files :**
- Create : `docs/PREREQUISITES.md` dans le clone local `~/Flocon/DemoApp` (`git clone https://github.com/openflocon/DemoApp.git`)

**Interfaces :**
- Produces : un AVD nommé `FloconDemo`, Flocon Desktop 2.0.3 lancé, la permission d'enregistrement d'écran accordée.

- [ ] **Step 1 : Licence Remotion.** Lire la page de licence de remotion.dev. Pour l'organisation `openflocon`, décider entre : gratuit (3 personnes au plus), licence entreprise, ou abandon au profit d'un montage ffmpeg seul. Noter la décision dans `PREREQUISITES.md`. Si le projet n'est pas éligible, **s'arrêter et demander à l'utilisateur**.
- [ ] **Step 2 : Créer l'AVD.** Profil Pixel 8, API 35, image Google APIs arm64, nommé `FloconDemo`. Vérifier avec `~/Library/Android/sdk/emulator/emulator -list-avds`, qui doit lister `FloconDemo`.
- [ ] **Step 3 : Vérifier Flocon Desktop 2.0.3.** Il est installé et lancé, et le MCP répond sur `curl -s -o /dev/null -w "%{http_code}" http://localhost:9042/mcp`, qui ne doit pas renvoyer `000`.
- [ ] **Step 4 : Permission d'enregistrement d'écran.** Demander à l'utilisateur d'autoriser le terminal ou l'app Claude dans Réglages > Confidentialité > Enregistrement de l'écran. Vérifier avec `screencapture -v -V 2 /tmp/t.mov`, qui doit produire un fichier non vide.
- [ ] **Step 5 : Cloner `openflocon/DemoApp` (vide) et faire le commit.**
  ```bash
  git commit -m "chore: prerequisites"
  ```

### Task 1 : API statique avec une anomalie maîtrisée

**Files :**
- Create : `api/generate.mjs`, `api/generate.test.mjs`, `api/dist/` (généré et versionné, servi par Pages)

**Interfaces :**
- Produces, servi sous `https://openflocon.github.io/DemoApp/api/` :
  - `products.json?page=N` est une impossibilité en statique. On utilise donc `products/page-{1..3}.json`, soit 10 produits par page : `{ "page": Int, "products": [ProductSummary] }`.
  - `products/{id}.json` : `{ "id", "title", "brand", "price": Double?, "currency": "EUR", "rating", "stock", "images": [String], "seller": { "id", "name" } }`.
  - `user/me.json`, `orders.json`, `recommendations/{id}.json`, avec 4 ids de produits par fichier.
  - Les images sont des PNG produits localement par le générateur, des visuels produit abstraits et colorés. On évite toute photo tierce.
- L'anomalie : **le produit 27 a `"price": null`**. C'est le seul cas.

- [ ] **Step 1 : Test.** Dans `generate.test.mjs`, avec `node:test`, `assertNullPriceOnlyOnProduct27` : après génération, exactement un fichier `products/*.json` a un `price` nul, et c'est `27.json`. Ajouter aussi `assertThirtyProducts` (30 fichiers de produits, 3 pages).
- [ ] **Step 2 :** `node --test api/` doit échouer.
- [ ] **Step 3 : Implémenter `generate(outDir: string): void`.** Le catalogue est déterministe et codé en dur : 30 produits « high-tech / maison » avec des marques fictives.
- [ ] **Step 4 :** `node --test api/` doit passer.
- [ ] **Step 5 : Commit.**
  ```bash
  git commit -m "feat: [API] static demo catalog"
  ```

### Task 2 : Publier le repo et GitHub Pages (action extérieure)

- [ ] **Step 1 : Demander à l'utilisateur dans le chat.** Le message doit dire : « Je pousse sur `openflocon/DemoApp`, je le passe en public et j'active GitHub Pages, OK ? » (le repo est privé aujourd'hui, et Pages a besoin d'un repo public sur un plan gratuit) Attendre un oui.
- [ ] **Step 2 : Créer, pousser et activer Pages.**
  ```bash
  git push -u origin main
  gh repo edit openflocon/DemoApp --visibility public --accept-visibility-change-consequences
  ```
  Puis activer Pages via `gh api` (source : branche `main`, dossier `/`).
- [ ] **Step 3 : Vérifier.** `curl -s https://openflocon.github.io/DemoApp/api/dist/products/27.json` doit contenir `"price":null`.

### Task 3 : App Android « Flocon Shop »

**Files :**
- Create : `app/` (projet Gradle à module unique), avec `app/src/main/java/io/openflocon/demoshop/`, organisé en `ShopApp.kt`, `data/`, `ui/catalog`, `ui/product`, `ui/cart`, `ui/account`.
- Test : `app/src/test/java/io/openflocon/demoshop/PriceFormatterTest.kt`, `PremiumRepositoryTest.kt` (Robolectric).

**Interfaces :**
- Produces :
  - Deeplinks `floconshop://catalog`, `floconshop://product/{id}`, `floconshop://cart`, `floconshop://account`.
  - Broadcast de debug `io.openflocon.demoshop.BROWSE_ALL` : charge les 3 pages et les 30 fiches produits, avec leurs recommandations et leurs images, soit **plus de 100 appels**.
  - SharedPreferences `user_prefs`, avec `isPremium: Boolean = false`, `onboarding_done: Boolean = true` et `currency: String = "EUR"`.
  - Base Room `shop.db`, avec les tables `cart_items(productId, title, qty, unitPrice)` et `orders(id, date, total, status)`. Elle est préremplie avec 3 commandes et 2 articles dans le panier.
  - Flocon : `startFlocon(FloconContext(this)) { install(FloconNetwork); install(FloconPreferences); install(FloconDatabase) { room() } }`, et `FloconOkhttpInterceptor()` sur le client OkHttp partagé par Retrofit et Coil.

- [ ] **Step 1 : Tests.**
  - `PriceFormatterTest` : `formatPrice(19.9, "EUR") == "19,90 €"` et `formatPrice(null, "EUR") == "0,00 €"`. Ce second cas est le bug visible du produit 27, qui sert d'accroche à la V3.
  - `PremiumRepositoryTest` : `isPremium` émet `false`, puis `true` après `prefs.edit().putBoolean("isPremium", true).commit()`, sans redémarrer.
- [ ] **Step 2 :** `./gradlew :app:testDebugUnitTest` doit échouer.
- [ ] **Step 3 : Gradle.**
  - `implementation("io.github.openflocon:flocon:2.0.3")`
  - `implementation("io.github.openflocon:flocon-database-room:2.0.3")`
  - `releaseImplementation("io.github.openflocon:flocon-no-op:2.0.3")`
- [ ] **Step 4 : Implémenter les écrans et le code.**
  - `formatPrice(price: Double?, currency: String): String` et `PremiumRepository(prefs: SharedPreferences) { val isPremium: Flow<Boolean> }`, ce dernier via `OnSharedPreferenceChangeListener`.
  - Écran Account : si `isPremium` vaut false, afficher une carte paywall « Go Premium — 4,99 €/month ». S'il vaut true, afficher un badge « Premium ✓ » et des avantages débloqués.
  - Le design doit faire « vraie app » : Material 3, une couleur de marque, des images produit.
- [ ] **Step 5 :** `./gradlew :app:testDebugUnitTest` doit passer.
- [ ] **Step 6 : Vérification manuelle.**
  - Installer l'app sur `FloconDemo` et ouvrir `floconshop://catalog`. Les appels apparaissent dans Flocon Desktop.
  - Dans Flocon, passer `isPremium` à true : le paywall disparaît sans relancer l'app.
  - La base `shop.db` est visible avec ses 2 tables.
  - Envoyer `adb shell am broadcast -a io.openflocon.demoshop.BROWSE_ALL`. Le réseau doit compter au moins 100 appels.
- [ ] **Step 7 : Commit.**
  ```bash
  git commit -m "feat: [APP] Flocon Shop demo app"
  ```

### Task 4 : Scripts de tournage synchronisés

**Files :**
- Create : `video/scripts/prepare-stage.sh`, `video/scripts/record.sh`, `video/scripts/flows/v1.sh`, `v2.sh`, `v3.sh`, `video/scripts/sync-check.mjs`.

**Interfaces :**
- Produces :
  - `record.sh <shot-name> <flow-script>`, qui écrit `video/rushes/<shot>/{desktop.mov,device.mp4,t0.json}`. Le fichier `t0.json` vaut `{ "desktopStartMs", "deviceStartMs" }`, en epoch ms.
  - `prepare-stage.sh` : mode Ne pas déranger activé, barre de menus masquée, fenêtre Flocon Desktop fixée en position et en taille (1440×900) via AppleScript, émulateur en thème clair, heure système de la barre d'état figée (`adb shell cmd demo` / demo mode).

- [ ] **Step 1 : Test `sync-check.mjs`.** Pour un rush donné, on détecte le flash de synchro. Le flow commence par `adb shell am start floconshop://sync`, un écran blanc de 200 ms, et Flocon Desktop logue l'appel `sync`. Le décalage mesuré entre les deux rushs doit être inférieur à 100 ms (Review Focus 3).
- [ ] **Step 2 : Écrire les scripts.**
  - `record.sh` lance `screencapture -v -R <rect fenêtre Flocon>` et `scrcpy --no-window --record device.mp4` en parallèle, puis note `t0`.
  - Les flows enchaînent des deeplinks, `adb shell input` et des `sleep` calibrés.
- [ ] **Step 3 : Contrôle de l'écran.** Tourner une prise de test, puis extraire 3 images avec `ffmpeg`. On vérifie : aucune notification, aucun nom d'utilisateur, la fenêtre aux bonnes coordonnées (Review Focus 2 et 5). `node video/scripts/sync-check.mjs rushes/test` doit afficher `OK`.
- [ ] **Step 4 : Commit.**
  ```bash
  git commit -m "feat: [VIDEO] synced capture scripts"
  ```
  `video/rushes/` est dans `.gitignore`.

### Task 5 : Storyboard (validation de l'utilisateur)

**Files :**
- Create : `video/STORYBOARD.md`

- [ ] **Step 1 : Rédiger le storyboard des 3 vidéos.** Pour chacune : le découpage seconde par seconde, le plan (desktop ou device, zone de zoom), le sous-titre anglais exact et la durée totale.
  - V1 : on tape sur un produit, la requête apparaît, on zoome sur le body JSON.
  - V2 : l'onglet BDD avec `cart_items`, puis les prefs, puis le passage de `isPremium` à true, et le paywall disparaît en direct.
  - V3 : la fiche du produit 27 affiche « 0,00 € ». La question posée à Claude : *"The product 'Aurora Lamp' shows 0,00 €. Find the call that caused it."* Claude répond avec `products/27.json` et `price: null`.
- [ ] **Step 2 : Soumettre `STORYBOARD.md` à l'utilisateur et attendre sa validation.** Intégrer ses retours, puis faire le commit.

### Task 6 : Template Remotion

**Files :**
- Create : `video/package.json`, `video/src/Root.tsx`, `video/src/PromoVideo.tsx`, `video/src/layout.ts`, `video/src/layout.test.ts`, `video/src/EndCard.tsx`, `video/src/videos/{v1,v2,v3}.ts`

**Interfaces :**
- Produces :
  - `type Zoom = { fromFrame: number; toFrame: number; rect: { x: number; y: number; w: number; h: number } }`, en pixels du rush desktop.
  - `type Caption = { fromFrame: number; toFrame: number; text: string }`
  - `type VideoSpec = { id: "v1"|"v2"|"v3"; shot: string; durationInFrames: number; zooms: Zoom[]; captions: Caption[]; deviceOffsetMs: number }`
  - `zoomAt(frame: number, zooms: Zoom[], full: Rect): Rect` : interpolation spring entre zooms, et `full` hors zoom.
  - `captionAt(frame: number, captions: Caption[]): string | null`
  - Compositions `v1-4x5`, `v2-4x5` et `v3-4x5` en 1080×1350 à 30 fps, plus des variantes `*-16x9` en 1920×1080.

- [ ] **Step 1 : Tests `layout.test.ts`** (vitest).
  - `zoomAt` renvoie `full` avant le premier zoom.
  - Il renvoie exactement `rect` au milieu d'un zoom.
  - `captionAt` renvoie `null` entre deux sous-titres.
  - Échelle minimale : pour chaque zoom des 3 specs, `1080 / rect.w * 13 >= 28`. Le corps de texte de Flocon Desktop fait environ 13 px, et l'on doit atteindre au moins 28 px rendus (Review Focus 1).
- [ ] **Step 2 :** `npx vitest run` doit échouer.
- [ ] **Step 3 : Implémenter.**
  - Layout : le desktop zoomé remplit le haut (1080×900), et le device est incrusté en bas à droite, à 380 px de large avec des coins arrondis.
  - Sous-titres : bandeau bas, police Inter Bold 44 px, fond sombre semi-opaque.
  - `EndCard` : 2 s, logo `Flocon/docs/assets/app_icon_small.png` et l'URL du repo.
- [ ] **Step 4 :** `npx vitest run` doit passer.
- [ ] **Step 5 : Contrôle visuel.**
  ```bash
  npx remotion still v1-4x5 --frame=45 out/check.png
  ```
  Contrôler l'image produite, puis faire le commit.

### Task 7 : V1 — tournage, montage, rendu (validation de l'utilisateur)

- [ ] **Step 1 : Tourner.**
  ```bash
  video/scripts/record.sh v1 video/scripts/flows/v1.sh
  ```
  Vérifier `sync-check` : il doit afficher `OK`.
- [ ] **Step 2 : Remplir `videos/v1.ts`.** Reporter les zooms et sous-titres du storyboard, en frames calées sur le rush.
- [ ] **Step 3 : Rendre la vidéo.**
  ```bash
  npx remotion render v1-4x5 out/v1-4x5.mp4
  ```
  Vérifier avec `ffprobe` : 1080×1350, 30 fps, durée entre 30 et 45 s.
- [ ] **Step 4 : Envoyer `out/v1-4x5.mp4` à l'utilisateur et attendre sa validation.** Ajuster le template si besoin. Les ajustements s'appliqueront aussi aux V2 et V3.
- [ ] **Step 5 : Commit.**
  ```bash
  git commit -m "feat: [VIDEO] v1 network"
  ```

### Task 8 : V2 — prefs et BDD

Mêmes étapes que la Task 7, avec `flows/v2.sh` et `videos/v2.ts`. Vérification supplémentaire : sur le rush device, le paywall disparaît **au plus 1 s** après l'édition faite dans Flocon. Contrôler l'image juste avant et juste après.

### Task 9 : V3 — Claude et le MCP

**Files :**
- Create : `video/scripts/flows/v3-claude.sh`, `video/scripts/v3-answer-check.mjs`

- [ ] **Step 1 : Préparer le terminal.**
  - Profil de terminal dédié : police 20 pt, prompt `PS1='$ '`, dossier courant `~/DemoApp` affiché sans le nom d'utilisateur.
  - Lancer `claude` avec le MCP Flocon déclaré via `.mcp.json` dans le repo de démo.
  - Avant la prise, déclencher `BROWSE_ALL` pour avoir plus de 100 appels dans Flocon.
- [ ] **Step 2 : Test `v3-answer-check.mjs <transcript.txt>`.** Il renvoie `OK` seulement si la réponse contient `27` et `price` et `null` (Review Focus 4). Le transcript vient de `claude -p` lancé avec le même prompt.
- [ ] **Step 3 : Tourner.** Faire plusieurs prises, garder la première qui passe `v3-answer-check`, avec une réponse en moins de 20 s. Le montage peut accélérer le temps de réflexion (2×, signalé à l'écran par « ⏩ »).
- [ ] **Step 4 : Montage, rendu et vérification `ffprobe`.** Contrôler les images : aucun chemin `/Users/` visible. Puis faire le commit.

### Task 10 : Livraison (action extérieure)

- [ ] **Step 1 : Rendre les variantes 16:9 pour la doc.**
  ```bash
  npx remotion render v{1,2,3}-16x9
  ```
- [ ] **Step 2 : Écrire `README.md` du repo de démo.** Il présente l'app de démo, explique comment relancer un tournage, et donne les liens vers les vidéos.
- [ ] **Step 3 : Demander à l'utilisateur dans le chat.** Le message doit dire : « Je pousse et je crée la release `videos-v1` avec les 6 MP4, OK ? » Attendre un oui.
- [ ] **Step 4 : Pousser et créer la release.**
  ```bash
  git push
  gh release create videos-v1 out/*.mp4 --repo openflocon/DemoApp
  ```
  Vérifier que la release liste bien 6 fichiers.
