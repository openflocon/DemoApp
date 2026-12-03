# Storyboard — vidéos promo Flocon (LinkedIn / X)

> Statut : **brouillon à valider par l'utilisateur** (Task 5, step 2).
> Structure en français, sous-titres en anglais (texte exact à incruster).

## Règles communes

- **Format** : 4:5, 1080×1350, 30 fps, pas de voix off.
- **Layout de chaque frame** :
  - zone desktop / terminal : en haut, 1080×900, recadrée et zoomée sur la « cible de zoom » indiquée ;
  - device : incrusté en bas à droite, 380 px de large ;
  - sous-titres : bande en bas (à gauche du device), une ligne, ≤ 8 mots.
- **Carton de fin (2 s)** : logo Flocon + `github.com/openflocon/Flocon`. Sous-titre : `Open source. Android, iOS, KMP, Flutter.`
- Le moment « wow » tombe dans les **3 premières secondes** de chaque vidéo.
- Device : app **Flocon Shop** (`io.openflocon.demoshop`, debug), Flocon Desktop **2.0.3**, données 100 % fictives.
- Timecodes en secondes, intervalles `[début, fin[`. Les sous-titres changent aux bornes des lignes.
- `⏩ 2×` : segment accéléré, marqueur affiché en haut à droite de la zone terminal (V3 uniquement).

---

## V1 — « See what your app really sends »

**Accroche** : un tap dans l'app, et la requête apparaît dans Flocon dans la même seconde.

| Début–fin (s) | Device | Desktop + cible de zoom | Sous-titre (EN) |
|---|---|---|---|
| 0–3 | Catalog. Tap sur « Nova ANC Headphones » (€129.90), la fiche s'ouvre. | Network, liste. La ligne `GET …/products/1.json` apparaît en haut. **Zoom** : les 3 dernières lignes de la liste. | `Tap in the app. The call shows up.` |
| 3–7 | Fiche produit : image, prix, « Vendu par Soniq Official », reco qui se chargent. | `recommendations/1.json` puis les images `1-1.png`, etc. arrivent en direct. **Zoom** : liste, colonnes Method / Request. | `Every request, live. No proxy, no cert.` |
| 7–12 | Fiche produit, immobile. | Clic sur la ligne `products/1.json` : le panneau de détail s'ouvre. **Zoom** : en-tête du panneau (`GET`, `200`, durée en ms, URL). | `Status, timing, full URL.` |
| 12–19 | Fiche produit, immobile. | Onglet Response, body JSON formaté. **Zoom** : `"price": 129.9` puis `"seller": { "name": "Soniq Official" }`. | `The exact JSON your app parsed.` |
| 19–23 | Fiche produit, immobile. | Section headers de la requête et de la réponse. **Zoom** : bloc headers. | `Headers too, both ways.` |
| 23–30 | Retour au Catalog, scroll jusqu'en bas (page 2, puis page 3), tap sur « Drift Air Earbuds ». | La liste se remplit : `page-2.json`, `page-3.json`, `products/3.json`, `recommendations/3.json`, images. **Zoom** : liste entière (dézoom progressif). | `Scroll around. Watch it fill up.` |
| 30–34 | Fiche « Drift Air Earbuds ». | Saisie de `recommendations` dans le champ Filter : la liste se réduit. **Zoom** : champ Filter + lignes filtrées. | `Filter down to what matters.` |
| 34–36 | — | Carton de fin. | `Open source. Android, iOS, KMP, Flutter.` |

**Durée totale : 36 s.**

### Actions device scriptées (V1)

Préparation (hors caméra) :
1. `adb shell pm clear io.openflocon.demoshop` (base et prefs vides, liste réseau propre côté app).
2. Flocon Desktop : onglet Network, liste vidée (bouton corbeille), panneau de détail fermé.
3. `adb shell am start -a android.intent.action.VIEW -d floconshop://catalog` ; attendre le chargement de `page-1.json`, puis vider à nouveau la liste réseau du desktop.

Prise (« Afficher les appuis » activé sur l'émulateur par `prepare-stage.sh` et `flows/v1.sh`) :
| t (s) | Action |
|---|---|
| 0.5 | Tap sur la carte « Nova ANC Headphones » (coordonnées à relever sur l'émulateur ; fallback : `floconshop://product/1`, mais un tap réel est préférable pour l'accroche). |
| 7.0 | Desktop : clic sur la ligne `products/1.json`. |
| 12.0 | Desktop : onglet Response, scroll jusqu'au body. |
| 19.0 | Desktop : scroll jusqu'aux headers. |
| 23.0 | `adb shell input keyevent KEYCODE_BACK`. |
| 23.4–26.0 | 4 `adb shell input swipe 540 1800 540 600 200` (chargement de page-2 et page-3). |
| 26.5–28.0 | Retour en haut du catalogue (4 flings `swipe 540 700 540 2000 80`) : « Drift Air Earbuds » (produit 3) est sur le premier écran. |
| 28.5 | Tap sur « Drift Air Earbuds » (coordonnées relevées avant la prise, valides une fois revenu en haut). |
| 30.5 | Desktop : clic dans Filter, saisie de `recommendations`. |

---

## V2 — « Open your app's guts »

**Accroche** : la base Room de l'app est là, sur le desktop, sans `adb shell` ni export, et elle bouge en même temps que l'app.

| Début–fin (s) | Device | Desktop + cible de zoom | Sous-titre (EN) |
|---|---|---|---|
| 0–3 | Cart (seed) : « Pulse Mini Speaker » ×1, « Volt 65W Charger » ×2. | Database, `shop.db` déplié, table `cart_items` ouverte, Auto Update activé. **Zoom** : tableau de résultats (`productId`, `title`, `qty`, `unitPrice`). | `Your app's Room DB. On your desktop.` |
| 3–8 | Tap sur « + » de « Pulse Mini Speaker » : qty 1 → 2. | La ligne passe à `qty = 2` au rafraîchissement suivant. **Zoom** : cellule `qty`. | `Change it in the app. It updates.` |
| 8–13 | Panier, immobile. | Nouvel onglet SQL : `SELECT id, date, total, status FROM orders` → Run Query. **Zoom** : éditeur SQL puis résultat. | `Run any SQL. No adb shell.` |
| 13–17 | Passage sur l'onglet Account : carte « Go Premium — €4.99/month » visible. | Preferences, sélecteur sur `user_prefs` (SharedPreferences). **Zoom** : liste des clés (`isPremium`, `onboarding_done`…). | `SharedPreferences too.` |
| 17–20 | Account, paywall visible. | **Zoom** : ligne `isPremium` · `BOOL` · `false`. | `isPremium = false. Paywall shows.` |
| 20–25 | Account, paywall visible. | Clic sur le toggle `isPremium` → `true`, puis Send to app (`⌘↵`). **Zoom** : toggle + bouton d'envoi. | `Flip it from the desktop…` |
| 25–30 | Le paywall disparaît, le badge « Premium ✓ » apparaît. Device mis en avant (léger scale-up de l'incrustation). | Ligne `isPremium = true`, zoom plus large. | `…paywall gone. No rebuild, no restart.` |
| 30–35 | Retour à `false` : le paywall revient. | Toggle → `false`, Send to app. **Zoom** : ligne `isPremium`. | `Test every state in seconds.` |
| 35–37 | — | Carton de fin. | `Open source. Android, iOS, KMP, Flutter.` |

**Durée totale : 37 s.**

### Actions device scriptées (V2)

Préparation (hors caméra) :
1. `adb shell pm clear io.openflocon.demoshop`, puis lancer l'app (`floconshop://catalog`) pour créer `shop.db` et `user_prefs` (`isPremium=false`).
2. Le seed Room de l'app (premier lancement) remplit `cart_items` (Pulse Mini Speaker ×1, Volt 65W Charger ×2) et `orders` (ord-5001 DELIVERED, ord-5002 SHIPPED, ord-5003 PROCESSING) : rien à ajouter.
3. Vérifier `isPremium=false` dans `user_prefs`.
4. Desktop : Database, `shop.db` > `cart_items` ouvert, Auto Update ON ; un 2ᵉ onglet SQL prêt avec la requête `orders` (non exécutée) ; Preferences pré-positionné sur `user_prefs`.
5. `adb shell am start -a android.intent.action.VIEW -d floconshop://cart`.

Prise :
| t (s) | Action |
|---|---|
| 3.5 | Tap sur « + » de la ligne « Pulse Mini Speaker ». |
| 8.0 | Desktop : onglet SQL `orders`, Run Query. |
| 13.0 | `adb shell am start -a android.intent.action.VIEW -d floconshop://account` (ou tap sur l'onglet Account de la bottom nav). Desktop : clic sur Preferences. |
| 20.5 | Desktop : clic sur le toggle `isPremium`, puis `⌘↵` (Send to app). |
| 30.5 | Desktop : toggle `isPremium` → `false`, `⌘↵`. |

---

## V3 — « Ask Claude about your network calls »

**Accroche** : plus de 100 appels réseau, un prix à €0.00, et une question en langage naturel.

Cadre : terminal Claude Code (vraie session, MCP Flocon connecté) en haut à la place du desktop ; device en incrustation. Flocon Desktop visible seulement au plan 24–30 s.

| Début–fin (s) | Device | Terminal / desktop + cible de zoom | Sous-titre (EN) |
|---|---|---|---|
| 0–3 | Fiche « Aurora Lamp » (Lumio) : **€0.00**, prix mis en avant (cercle / zoom sur l'incrustation). | Flocon Desktop, Network : liste de 100+ appels qui défile vite. **Zoom** : liste + compteur d'appels. | `100+ calls. Which one broke this price?` |
| 3–8 | Fiche « Aurora Lamp », immobile. | Terminal Claude Code. La question est tapée : *"The product 'Aurora Lamp' shows €0.00. Find the call that caused it."* **Zoom** : ligne de prompt. | `Just ask Claude Code.` |
| 8–15 | Immobile. | ⏩ 2× : appels d'outils `flocon · search_network_calls` / `list_network_calls` / `get_network_call`, avec leurs résumés. **Zoom** : bloc des tool calls. | `⏩ It digs through Flocon via MCP.` |
| 15–24 | Immobile. | Réponse de Claude : l'appel `GET …/products/27.json`, réponse 200 avec `"price": null`, l'app formate `null` en €0.00. **Zoom** : `products/27.json` puis `"price": null` (surlignage). | `The exact call. The exact field.` |
| 24–30 | Immobile. | Bascule sur Flocon Desktop : détail de `products/27.json`, body JSON. **Zoom** : `"price": null` à côté de `"title": "Aurora Lamp"`. | `Same call in Flocon. price: null.` |
| 30–38 | Immobile. | Retour au terminal : la fin de la réponse (la cause : les autres fiches produits ont un prix numérique, seule la 27 renvoie `null` ; c'est la donnée, pas l'UI). **Zoom** : paragraphe de conclusion. | `Not a UI bug. A backend null.` |
| 38–40 | — | Carton de fin. | `Open source. Android, iOS, KMP, Flutter.` |

**Durée totale : 40 s** (durée finale ; la session réelle est plus longue, le segment 8–15 s est accéléré à 2× et la frappe du prompt peut l'être aussi).

Note : la formulation de la réponse de Claude n'est pas scriptée (vraie session). Le montage s'adapte au texte réel ; exigence : la réponse cite `products/27.json` et `price: null`. Sinon, refaire la prise.

### Actions device scriptées (V3)

Préparation (hors caméra) :
1. `adb shell pm clear io.openflocon.demoshop`, lancer l'app (`floconshop://catalog`).
2. Desktop : liste Network vidée.
3. `adb shell am broadcast -a io.openflocon.demoshop.BROWSE_ALL -p io.openflocon.demoshop` (`-p` nécessaire : broadcast implicite vers un receiver du manifest). Attendre la fin : ≥ 100 appels dans la liste.
4. `adb shell am start -a android.intent.action.VIEW -d floconshop://product/27` : la fiche affiche €0.00.
5. Claude Code ouvert dans un terminal propre (police large, thème sombre, ~80 colonnes), MCP Flocon connecté, aucun historique visible.

Prise :
| t (s) | Action |
|---|---|
| 0.0–3.0 | Desktop : scroll rapide de la liste Network (enregistré à part, rush desktop). |
| 3.0 | Terminal : saisie du prompt exact, puis Entrée. |
| 8.0 → fin de réponse | Aucune action ; enregistrement du terminal en continu. |
| après la réponse | Desktop : clic sur la ligne `products/27.json`, onglet Response (rush pour le plan 24–30 s). |

---

## Récapitulatif

| Vidéo | Durée | Moment « wow » (0–3 s) |
|---|---|---|
| V1 | 36 s | Tap → la requête apparaît dans Flocon |
| V2 | 37 s | La table `cart_items` de l'app lisible sur le desktop |
| V3 | 40 s | 100+ appels, un prix à €0.00, on demande à Claude |
