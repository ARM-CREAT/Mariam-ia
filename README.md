# Mariam IA — MVP (version Lean)

Assistante IA polyvalente : conversation, code, recherche Google avec sources, exécution de code Python (calculs, analyse de données, graphiques), lecture d'images et de PDF, création de pages web et de visuels SVG avec aperçu en direct, dictée vocale et lecture à voix haute. Application installable (PWA).

**Fournisseurs d'IA : Gemini (Google) en principal, DeepSeek en secours. Aucune clé Claude n'est utilisée.**

## Contenu du projet

| Fichier | Rôle |
| --- | --- |
| `index.html` | Interface complète (chat, conversations, pièces jointes, graphiques, aperçu, voix) |
| `api/chat.js` | Fonction serveur Vercel : appelle Gemini et DeepSeek en gardant les clés secrètes |
| `manifest.json` | Rend l'application installable sur téléphone et ordinateur |
| `sw.js` | Service worker (cache hors ligne de l'interface) |
| `icon.svg`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` | Icônes |
| `vercel.json` | Durée max de la fonction (300 s), région Paris, en-têtes de sécurité |
| `package.json` | Indique à Vercel que le code utilise les modules JavaScript modernes |

## Clés à créer (dédiées à Mariam IA)

Crée des clés **nouvelles et séparées** pour Mariam IA, pour ne pas mélanger la facturation avec tes autres applications.

1. **Gemini** : https://aistudio.google.com/apikey > *Create API key* (dans un nouveau projet Google Cloud, par ex. « mariam-ia »). Active la facturation si tu veux dépasser l'offre gratuite.
2. **DeepSeek** (optionnel mais conseillé) : https://platform.deepseek.com > *API keys* > *Create new API key*. Recharge quelques euros de crédit.

## Déploiement (sans terminal)

### 1. GitHub
1. Crée un nouveau dépôt, par exemple `ARM-CREAT/mariam-ia` (privé conseillé).
2. Clique sur **Add file > Upload files**.
3. Décompresse le ZIP, puis glisse **tout le contenu** (fichiers + dossier `api`) dans la page GitHub. Le dossier `api` doit rester un dossier : `api/chat.js`.
4. Clique sur **Commit changes**.

### 2. Vercel
1. **Add New > Project**, importe le dépôt `mariam-ia`.
2. Framework Preset : **Other**. Ne change rien d'autre.
3. Avant de déployer, ouvre **Environment Variables** et ajoute, **au niveau du projet uniquement** (pas en variable partagée d'équipe) :

| Variable | Valeur | Obligatoire |
| --- | --- | --- |
| `GEMINI_API_KEY` | Ta nouvelle clé Google AI Studio | Oui (sinon DeepSeek seul) |
| `DEEPSEEK_API_KEY` | Ta nouvelle clé DeepSeek | Conseillé (secours) |
| `MARIAM_ACCESS_CODE` | Un code secret de ton choix (ex. `Mariam-2026-xyz`) | Fortement conseillé |
| `RATE_LIMIT_PER_MIN` | `20` (requêtes par minute et par appareil) | Non |

**Ne relie pas** ta variable partagée `ANTHROPIC_API_KEY` à ce projet : Mariam IA ne la lit pas.

4. Clique sur **Deploy**.

### 3. Premier test
1. Ouvre l'adresse Vercel (ex. `mariam-ia.vercel.app`).
2. Va dans **Réglages**, saisis le code d'accès, enregistre.
3. Essaie les cartes d'accueil : page web, recherche web, calcul.

## Pourquoi le code d'accès est important
Sans `MARIAM_ACCESS_CODE`, n'importe qui trouvant l'adresse peut utiliser Mariam et consommer tes crédits. Donne le code seulement aux personnes autorisées. Fixe aussi un budget dans Google Cloud (Facturation > Budgets et alertes) et recharge DeepSeek par petits montants.

## Modèles utilisés
| Mode | Modèle par défaut | Usage |
| --- | --- | --- |
| Rapide | `gemini-3.5-flash-lite` | Questions simples, le moins cher |
| Standard | `gemini-3.8-flash` | Code, analyse, rédaction |
| Expert | `gemini-4-argon` | Raisonnement le plus poussé, le plus cher |
| Auto | Rapide ou Standard selon la demande | Par défaut |
| Secours | `deepseek-chat` | Si Gemini est en panne ou à court de quota (texte seulement) |

Ordre de secours : modèle choisi, puis Gemini Rapide, puis DeepSeek.
Pour changer un modèle sans toucher au code, ajoute dans Vercel `MODEL_RAPIDE`, `MODEL_STANDARD`, `MODEL_EXPERT` ou `MODEL_DEEPSEEK`.

## Coûts à surveiller
- La recherche Google de Gemini est facturée par requête de recherche au-delà de l'offre gratuite mensuelle : désactive « Recherche web » dans les Réglages si tu n'en as pas besoin.
- Le mode Expert coûte nettement plus cher : garde « Auto » par défaut.

## Mettre à jour l'application
1. Modifie le fichier sur GitHub (ou glisse la nouvelle version).
2. Dans `sw.js`, change `VERSION` (ex. `mariam-v1.1.1`) pour que les téléphones chargent la nouvelle interface.
3. Vercel redéploie automatiquement.

## Limites connues de cette version
- Les conversations sont stockées sur l'appareil (localStorage), pas encore synchronisées entre appareils. Prochaine étape : Firebase Auth + Firestore.
- Les images, PDF et graphiques ne sont gardés que pendant la session ; après rechargement, ils sont remplacés par un repère.
- Taille maximale par message : 4,5 Mo au total (limite Vercel) ; PDF : 3 Mo.
- En mode secours DeepSeek : pas de recherche web, pas de lecture d'images ni de PDF.
- La génération d'images photo-réalistes n'est pas incluse (Mariam crée des graphiques, des visuels SVG et des pages HTML).
