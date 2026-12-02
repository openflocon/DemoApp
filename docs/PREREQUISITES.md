# Prérequis

## Licence Remotion (vérifiée le 2026-12-02)

Source : https://github.com/remotion-dev/remotion/blob/main/LICENSE.md (et remotion.dev/license).

- Gratuit pour : les particuliers, les organisations à but lucratif de 3 employés au plus, les organisations à but non lucratif, et l'évaluation.
- Licence entreprise requise : "for-profit organizations of a certain size" (au-delà de 3 employés).
- Les projets open source ne sont pas mentionnés explicitement comme catégorie.

Décision : Remotion utilisable gratuitement. La vidéo est produite par un individu / une petite équipe (3 personnes au plus) pour l'outil open source openflocon (gratuit, sans but lucratif). À re-vérifier si l'équipe dépasse 3 personnes ou si l'usage devient commercial. Point résiduel : l'éligibilité exacte de l'organisation (statut lucratif ou non, effectif) est déclarée, pas vérifiable ici.

## AVD

- Nom : `FloconDemo`, profil pixel_8, image `system-images;android-35;google_apis;arm64-v8a`.
- Créé avec `~/Library/Android/sdk/cmdline-tools/latest/bin/avdmanager` (cmdline-tools installés via `android sdk install`, JDK 21).
- Vérification : `~/Library/Android/sdk/emulator/emulator -list-avds` liste `FloconDemo`.

## Flocon Desktop

- Version installée : 2.0.3 (/Applications/Flocon.app).
- Lancé via `open -a Flocon`; écoute sur localhost:9042.
- `curl http://localhost:9042/mcp` renvoie 405 (GET non supporté, le serveur répond; pas 000).

## Permission d'enregistrement d'écran

Reportée à une tâche ultérieure.
