# Vidéos de présentation Flocon (LinkedIn / X) — Design

Date : 2026-12-02

## Intention

Donner envie d'essayer Flocon. Le spectateur est un dev mobile qui ne connaît pas l'outil ; il doit repartir en se disant « ça m'aurait sauvé la semaine dernière ». Ce sont des vidéos d'acquisition, pas des tutoriels d'installation.

Chaque vidéo est construite autour d'un moment « ah ouais » observé en démo réelle :

1. voir le contenu des appels réseau ;
2. ouvrir les shared prefs / la base de données de l'app (et les éditer) ;
3. utiliser Claude (via le MCP Flocon) pour fouiller beaucoup d'appels réseau et trouver une info précise.

## Objectifs

- 3 vidéos courtes publiables sur LinkedIn et X, réutilisées telles quelles dans la doc.
- Le device et le desktop sont visibles ensemble : l'action côté téléphone et son effet en direct côté desktop.
- Le moment « wow » arrive dans les 3 premières secondes.
- Un style identique sur les 3 vidéos, et la possibilité de refaire une vidéo quand l'UI de Flocon change sans tout remonter.

## Non-objectifs

- Tutoriels d'installation pas à pas, catalogue exhaustif des fonctionnalités, vidéos longues pour la doc (à voir plus tard).
- Couvrir iOS, Flutter ou les autres fonctionnalités (mocking, crash reporter…) dans cette série.

## Anti-objectifs (échec même si la vidéo existe)

- Une UI recréée ou truquée : un dev le voit tout de suite, et la crédibilité est l'argument.
- Un texte illisible sur un téléphone (desktop 16:9 réduit dans un cadre vertical).
- Une app de démo qui ressemble à une app de démo (boutons « Call API », données bidon) : le spectateur ne s'y projette pas.
- Des données réelles ou sensibles visibles à l'écran.

## Contraintes et choix fixés

- **Plateformes** : LinkedIn et X, puis la doc.
- **Format** : 4:5 (1080×1350). Desktop en haut, recadré et zoomé sur la zone utile ; device incrusté en bas à droite.
- **Durée** : 30 à 45 s par vidéo.
- **Son** : pas de voix off. Sous-titres / cartons en anglais incrustés, lisibles sans le son. Une musique discrète est possible mais pas indispensable.
- **Fin** : carton commun avec le logo Flocon et le lien du repo `github.com/openflocon/Flocon`.
- **Contenu filmé** : vraies captures de Flocon Desktop et d'un vrai device ou émulateur.

## Approches envisagées

| Approche | Avantages | Inconvénients | Retenue |
|---|---|---|---|
| A. Capture réelle + montage manuel (Screen Studio / CapCut) | authentique, rapide pour une première vidéo | chaque retouche se remonte à la main, style difficile à garder cohérent | non |
| **B. Capture réelle + montage en code (Remotion)** | style identique, on remplace un rush quand l'UI change, plusieurs formats (4:5, 16:9) à partir des mêmes rushs | une demi-journée pour mettre en place le template | **oui** |
| C. Animation complète, UI recréée | très léché | perçu comme faux, ce qui casse la crédibilité | écartée |

Choix de l'utilisateur : **B**.

## Les 3 vidéos

### Vidéo 1 — « See what your app really sends »
- Accroche (0–3 s) : un tap dans l'app, et la requête apparaît en direct dans Flocon.
- Déroulé : on ouvre la requête et on montre les headers, le body JSON formaté et le timing. Une deuxième action enchaîne plusieurs appels qui s'affichent dans la liste.
- Message : l'app n'est plus une boîte noire.

### Vidéo 2 — « Open your app's guts »
- Accroche : la BDD et les shared prefs de l'app sont lisibles depuis le desktop, sans `adb shell` ni export.
- Déroulé : on parcourt une table qui a du sens (panier, commandes). On ouvre les prefs.
- Climax : on passe `isPremium` à `true` depuis Flocon Desktop, et le paywall disparaît dans l'app.
- Message : inspecter **et** modifier l'état de l'app en direct.

### Vidéo 3 — « Ask Claude about your network calls »
- Accroche : une liste de plus de 100 appels réseau et une question en langage naturel à Claude.
- Déroulé : Claude Code, connecté au MCP Flocon, fouille les appels et répond précisément (quel appel, quelle valeur, pourquoi).
- Message : ton agent IA voit ce que voit ton app. C'est la vidéo la plus différenciante, et celle qui a le plus de chances d'être partagée.
- Cadre : terminal Claude Code en haut, device en incrustation. Le panneau Flocon est éventuellement visible en arrière-plan.

## App de démo

- Une app Android crédible, dans un **repo GitHub séparé** (public), qui intègre le SDK Flocon Kotlin.
- Domaine proposé : petit e-commerce (catalogue, fiche produit, panier, compte, paywall Premium). C'est mon choix, à corriger si besoin.
- Besoins par vidéo :
  - V1 : de vrais appels HTTP aux payloads réalistes (produits avec images, prix, etc.).
  - V2 : une BDD Room avec des tables lisibles (`cart_items`, `orders`…) et des prefs qui ont du sens (`isPremium`, `onboarding_done`…). L'UI doit réagir **en direct** à un changement de `isPremium`.
  - V3 : un parcours qui génère plus de 100 appels, dont **une anomalie précise et reproductible** à faire trouver par Claude (par exemple un champ `null` inattendu dans une réponse parmi d'autres).
- Données 100 % fictives.

## Projet vidéo (Remotion)

- Il vit dans le même repo que l'app de démo (voir « Production et livraison »).
- Un template commun : layout desktop + device, zooms et recadrages animés sur des zones choisies, sous-titres, carton de fin.
- Les rushs sont des enregistrements bruts (écran du Mac, et device via scrcpy ou capture de l'émulateur), synchronisés dans la composition.
- Rendus : 4:5 pour les réseaux. Le 16:9 pour la doc est un bonus qui doit rester possible sans retournage.

## Production et livraison

- **Qui tourne** (décision utilisateur) : Claude réalise tout de bout en bout. Il pilote l'émulateur Android (taps scriptés via adb, enregistrement natif), capture l'écran du Mac (Flocon Desktop, vraie session Claude Code dans un terminal), monte sous Remotion et livre les MP4 finaux.
- **Côté utilisateur** : accorder une fois la permission macOS d'enregistrement d'écran ; valider ; juger le rendu final. Si un rush scripté paraît mécanique, l'utilisateur peut refaire la prise à la main et on remplace le rush.
- **Version de Flocon** (décision utilisateur) : la dernière stable, aujourd'hui **2.0.3** (SDK et Desktop). L'UI filmée doit correspondre à ce qu'un spectateur installe aujourd'hui.
- **Repo** (décision utilisateur) : sous l'organisation GitHub `openflocon`, public. Repo : `openflocon/DemoApp` (décision utilisateur ; créé, vide, privé à ce jour). L'app de démo et le projet Remotion y vivent ensemble (`app/`, `video/`). Les rushs lourds ne sont pas versionnés ; seuls les MP4 finaux sont publiés dans une release GitHub.
- **Licence Remotion** : elle n'est gratuite que pour les individus et les structures de 3 personnes au plus. Il faut vérifier que l'usage sous `openflocon` y a droit avant de rendre le repo public. Choix de Claude : point à vérifier au tout début de l'implémentation.
- **Points de validation** (choix de Claude) : storyboard des 3 vidéos, puis premier montage de la V1 avant de tourner les suivantes.
- **Ordre** (choix de Claude) : V1, puis V2, puis V3. La V1 sert à rôder le template.

## Laissé au builder

- La stack de l'app de démo (Compose recommandé) et la source des données (API publique fictive ou petit backend).
- L'outillage de capture (scrcpy, QuickTime, OBS) et la synchronisation des rushs.
- La typographie, les couleurs (dans l'esprit de la marque Flocon) et le rythme exact des montages.
- La formulation des sous-titres anglais, à faire valider par l'utilisateur.
