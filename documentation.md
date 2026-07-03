# 📖 Documentation — Puzzle du Mot Caché

> Jeu de quiz interactif créé en HTML, CSS et JavaScript pur.  
> Le joueur répond à 12 questions pour assembler un puzzle et deviner un mot mystère.

---

## 📁 Structure des fichiers

```
quiz_projet/
├── index.html                  ← Structure des 4 écrans
├── style.css                   ← Apparence visuelle
├── data.js                     ← Questions, réponses, thèmes
└── game.js                     ← Logique du jeu
```

Ou en version tout-en-un :
```
puzzle_mot_cache_FINAL.html     ← Les 4 fichiers combinés en 1
```

---

## 🎮 Comment fonctionne le jeu

### Flux général

```
Accueil → choisir thème + difficulté → Jouer
    ↓
12 questions (QCM)
    ↓ bonne réponse       ↓ mauvaise réponse
+10 pts                  -10 pts
révèle 1 pièce puzzle    rien
    ↓
À tout moment : deviner le mot caché
    ↓ correct                ↓ incorrect
bonus + 100%             -10 pts
    ↓
Résultats → badges → classement
```

### Système de points

| Action | Points |
|---|---|
| Bonne réponse QCM | +10 pts |
| Mauvaise réponse QCM | -10 pts |
| Temps écoulé | -10 pts |
| 1ère aide (gratuite) | 0 pts |
| Aides suivantes | -5 pts |
| Bonne devinette | + (questions restantes × 10) + 80 |
| Mauvaise devinette | -10 pts |

---

## 🗂️ data.js — La base de données

### Thèmes disponibles

```javascript
const THEMES = [
  { id: 'art',      label: 'Art',        icon: '🎨' },
  { id: 'science',  label: 'Science',    icon: '🔬' },
  { id: 'histoire', label: 'Histoire',   icon: '📜' },
  { id: 'sport',    label: 'Sport',      icon: '⚽' },
  { id: 'cuisine',  label: 'Cuisine',    icon: '🍽️' },
  { id: 'musique',  label: 'Musique',    icon: '🎵' },
  { id: 'geo',      label: 'Géographie', icon: '🌍' },
];
```

### Mots cachés par thème

| Thème | Mot caché |
|---|---|
| Art | La Joconde |
| Science | Albert Einstein |
| Histoire | Napoleon Bonaparte |
| Sport | Usain Bolt |
| Cuisine | Le Croissant |
| Musique | Ludwig van Beethoven |
| Géographie | Le Japon |

### Structure d'un quiz

```javascript
QUIZZES.art = [
  {
    answer: "La Joconde",       // mot caché à deviner

    clues: [                    // 12 indices (un par question)
      "Florence",               // indice 1  — révélé si Q1 correcte
      "Renaissance",            // indice 2  — révélé si Q2 correcte
      "Sfumato",                // indice 3
      "Tableau",                // indice 4
      "Mathématiques",          // indice 5
      "Nombre d'or",            // indice 6
      "Gherardini",             // indice 7
      "Madame",                 // indice 8
      "Louvre",                 // indice 9
      "Léonard de Vinci",       // indice 10 — commence à se rapprocher
      "Mona Lisa",              // indice 11 — très proche
      "La Joconde"              // indice 12 — le mot caché lui-même
    ],

    questions: [
      {
        cat:  "geo",            // catégorie → couleur du badge
        q:    "Dans quelle ville italienne se trouve la sculpture David ?",
        opts: ["Rome", "Venise", "Florence", "Naples"],
        ans:  2                 // index de la bonne réponse (0=Rome, 2=Florence)
      },
      // ... 11 autres questions
    ]
  }
];
```

### Règle des bonnes questions

> ⚠️ **Règle fondamentale** : chaque question doit avoir du contexte autonome.
> Le joueur peut y répondre SANS connaître le mot caché.

| Questions | Distance du mot caché |
|---|---|
| Q1 à Q3 | Très loin — géographie, époque générale |
| Q4 à Q6 | Éloigné — technique, concept scientifique |
| Q7 à Q9 | Neutre — marque, politesse, musée |
| Q10 à Q11 | Se rapproche — l'artiste, le nom anglais |
| Q12 | Révèle le mot caché directement |

### Catégories de questions

```javascript
const CAT_CLS = {
  art:      'cat-art',       // violet
  science:  'cat-science',   // bleu clair
  histoire: 'cat-histoire',  // orange
  geo:      'cat-geo',       // vert
  culture:  'cat-culture',   // rose
  sport:    'cat-sport',     // bleu
  cuisine:  'cat-cuisine',   // vert clair
  musique:  'cat-musique',   // mauve
  general:  'cat-general',   // gris
};
```

### Temps par difficulté

```javascript
const DIFF_TIME = {
  easy:   45,   // 45 secondes par question
  medium: 30,   // 30 secondes
  hard:   15,   // 15 secondes
};
```

---

## ⚙️ game.js — La logique

### Variables d'état

```javascript
let selectedMode   = 'theme';  // mode de jeu : 'theme' ou 'random'
let selectedTheme  = null;     // thème choisi ex: 'art'
let selectedDiff   = 'easy';   // difficulté : 'easy' 'medium' 'hard'
let currentQuiz    = null;     // le quiz en cours (objet complet)
let qIdx           = 0;        // index question actuelle (0 à 11)
let score          = 0;        // score total
let correct        = 0;        // nombre de bonnes réponses
let timerInt       = null;     // référence au chronomètre (setInterval)
let timerVal       = 30;       // secondes restantes
let helpUsed       = 0;        // nombre d'aides utilisées
let helpFree       = true;     // première aide encore gratuite ?
let piecesRevealed = 0;        // pièces du puzzle révélées (0 à 12)
let mysteryGuessed = false;    // mot caché deviné ?
let guessAttempts  = 0;        // tentatives de devinette
let answered       = false;    // question actuelle déjà répondue ?
let history        = [];       // historique pour le récapitulatif
```

---

### Fonctions — Section 2 : Utilitaires

#### `$(id)`
```javascript
function $(id) {
  return document.getElementById(id);
}
```
**Rôle** : raccourci pour `document.getElementById()`.  
**Paramètre** : `id` — l'identifiant de l'élément HTML.  
**Retourne** : l'élément HTML trouvé.  
**Exemple** : `$('score-val').textContent = 100;`

---

#### `show(id)`
```javascript
function show(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  $(id).classList.add('active');
}
```
**Rôle** : affiche un écran, cache tous les autres.  
**Paramètre** : `id` — l'id de l'écran à afficher (`'home'`, `'game'`, `'end'`, `'review'`).  
**Comment** : retire la classe `active` de tous les `.screen`, puis l'ajoute seulement à l'écran voulu. CSS fait le reste : `.screen { display:none }` / `.screen.active { display:flex }`.

---

#### `goHome()`
```javascript
function goHome() {
  clearInterval(timerInt);
  show('home');
}
```
**Rôle** : retour à l'écran d'accueil.  
**Important** : arrête le chronomètre avant de naviguer pour éviter qu'il continue en arrière-plan.

---

#### `showEnd()`
```javascript
function showEnd() { show('end'); }
```
**Rôle** : affiche l'écran des résultats.  
**Utilisé** : bouton "← Retour aux résultats" dans le récapitulatif.

---

#### `playSound(type)`
```javascript
function playSound(type) { ... }
```
**Rôle** : joue un son via l'API Web Audio native du navigateur. Aucune librairie requise.  
**Paramètre** : `type` — `'correct'`, `'wrong'`, ou `'end'`.  
**Sons** :
- `correct` → Do-Mi-Sol (accord joyeux)
- `wrong` → notes descendantes (son triste)
- `end` → mélodie de victoire

---

#### `confetti()`
```javascript
function confetti() { ... }
```
**Rôle** : crée 50 petits carrés colorés animés qui tombent du haut de l'écran.  
**Déclenché** : quand le joueur devine le mot caché ou obtient ≥ 70%.  
**Technique** : crée des `<div>` avec une animation CSS `@keyframes fall`, puis les supprime après 4 secondes.

---

### Fonctions — Section 3 : Page d'accueil

#### `buildThemeGrid()`
```javascript
function buildThemeGrid() { ... }
```
**Rôle** : construit dynamiquement les boutons de thèmes dans `#theme-grid`.  
**Quand** : au chargement de la page + à chaque sélection d'un thème.  
**Comment** : vide `innerHTML`, puis crée un `<button>` pour chaque thème dans `THEMES`.

---

#### `selectMode(mode)`
```javascript
function selectMode(mode) { ... }
```
**Rôle** : bascule entre les modes `'theme'` et `'random'`.  
**Paramètre** : `mode` — `'theme'` ou `'random'`.  
**Effets** :
- Met à jour `selectedMode`
- Ajoute/retire la classe `selected` sur les cartes de mode
- Affiche ou cache la section de choix de thème

---

### Fonctions — Section 4 : Démarrage

#### `startGame()`
```javascript
function startGame() { ... }
```
**Rôle** : démarre une nouvelle partie.  
**Étapes** :
1. Choisit un quiz selon le mode (thème ou aléatoire)
2. Remet toutes les variables d'état à zéro
3. Reconstruit le puzzle vide
4. Affiche l'écran de jeu
5. Lance la première question

---

### Fonctions — Section 5 : Puzzle

#### `buildPuzzleGrid()`
```javascript
function buildPuzzleGrid() { ... }
```
**Rôle** : crée les 12 pièces du puzzle dans `#puzzle-grid`.  
**Comment** : vide d'abord `innerHTML` (important pour éviter les doublons au rejouer), puis crée 12 `<div class="puzzle-piece">` avec un 🔒 chacune.

---

#### `revealPiece(idx)`
```javascript
function revealPiece(idx) { ... }
```
**Rôle** : révèle la pièce numéro `idx` du puzzle.  
**Paramètre** : `idx` — index de la pièce (0 à 11).  
**Effets** :
- Ajoute la classe CSS `revealed` → déclenche l'animation "pop"
- Cache le cadenas 🔒
- Met à jour `piecesRevealed` et le compteur affiché

---

#### `updateWordDisplay()`
```javascript
function updateWordDisplay() { ... }
```
**Rôle** : met à jour l'affichage du mot mystère en haut de l'écran.  
**Si mot non trouvé** : affiche `_ _ _ _ _` (un `_` par caractère, espaces conservés).  
**Si mot trouvé** : affiche le mot en clair avec animation dorée `glow`.

---

### Fonctions — Section 6 : Questions et réponses

#### `renderQuestion()`
```javascript
function renderQuestion() { ... }
```
**Rôle** : affiche la question actuelle et ses 4 options de réponse.  
**Met à jour** :
- Score, numéro de question, barre de progression
- Badge de catégorie (couleur selon `cat`)
- Texte de la question
- Les 4 boutons de réponse (créés dynamiquement)
- Lance le chronomètre

---

#### `selectAnswer(idx, btn)`
```javascript
function selectAnswer(idx, btn) { ... }
```
**Rôle** : traite la réponse choisie par le joueur.  
**Paramètres** :
- `idx` — index de l'option cliquée (0, 1, 2 ou 3)
- `btn` — le bouton HTML cliqué

**Si bonne réponse** :
- Ajoute classe `correct` (vert) sur le bouton
- `score += 10`
- `correct += 1`
- `revealPiece(qIdx)` — révèle la pièce correspondante
- Son de succès

**Si mauvaise réponse** :
- Ajoute classe `wrong` (rouge) sur le bouton cliqué
- Ajoute classe `reveal-correct` (vert discret) sur la bonne réponse
- `score = Math.max(0, score - 10)`
- Son d'erreur

---

#### `timeOut()`
```javascript
function timeOut() { ... }
```
**Rôle** : appelée quand le chronomètre atteint 0.  
**Effets** : révèle la bonne réponse, `score -= 10`, affiche le bouton Suivant.  
**Protection** : vérifie `if (answered) return` pour éviter une double exécution.

---

#### `nextQ()`
```javascript
function nextQ() {
  qIdx++;
  if (qIdx >= 12 || mysteryGuessed) endGame();
  else renderQuestion();
}
```
**Rôle** : passe à la question suivante ou termine la partie.  
**Logique** :
- `qIdx++` → incrémente l'index
- Si `qIdx >= 12` ou mot deviné → `endGame()`
- Sinon → `renderQuestion()` avec la nouvelle question

---

### Fonctions — Section 7 : Aide

#### `useHelp()`
```javascript
function useHelp() { ... }
```
**Rôle** : élimine une mauvaise réponse aléatoire.  
**Coût** :
- 1ère utilisation → gratuit (`helpFree = true`)
- Utilisations suivantes → `-5 pts`
**Limite** : une seule aide par question (bouton désactivé après usage).

---

### Fonctions — Section 8 : Devinette

#### `checkGuess()`
```javascript
function checkGuess() { ... }
```
**Rôle** : vérifie si le joueur a deviné le mot caché.  
**Peut être appelée à tout moment** — pas seulement après une question.

**Algorithme de correspondance (flexible)** :
```javascript
var match =
  (val === answer)           // correspondance exacte
  || (answer.includes(val))  // la réponse contient ce que le joueur a tapé
  || (val.length > 3 && answer.split(' ').some(w =>
       w.startsWith(val.substring(0, Math.floor(val.length * 0.7)))
     ));                     // les 70% premiers caractères correspondent
```

**Si correct** :
- `mysteryGuessed = true`
- Calcule le bonus : `(questions restantes × 10) + 80`
- Révèle toutes les pièces restantes
- Confettis + son de victoire
- `setTimeout(endGame, 2000)` — fin après 2 secondes

**Si incorrect** :
- `score -= 10`
- Incrémente `guessAttempts`
- Message d'erreur + vide le champ

---

### Fonctions — Section 9 : Fin de partie

#### `endGame()`
```javascript
function endGame() { ... }
```
**Rôle** : calcule et affiche tous les résultats finaux.

**Étapes** :

**1. Pourcentage de réussite** :
```javascript
var pct = mysteryGuessed ? 100 : Math.round((correct / 12) * 100);
```

**2. Trophée** :
```
Mot deviné  → 🎯 Détective parfait !
pct ≥ 90%   → 🏆 Exceptionnel !
pct ≥ 70%   → 🥇 Excellent !
pct ≥ 50%   → 🥈 Bien joué !
pct < 50%   → 🥉 Continuez !
```

**3. Meilleur score (localStorage)** :
```javascript
var key  = 'puzzle_best_' + selectedDiff;  // clé par difficulté
var prev = parseInt(localStorage.getItem(key) || '0');
var best = Math.max(prev, score);           // garde le plus grand
localStorage.setItem(key, best);
```

**4. Classement (localStorage)** :
```javascript
var lb = JSON.parse(localStorage.getItem('puzzle_lb') || '[]');
lb.push({ score, pct, diff, answer, date });
lb.sort((a, b) => b.score - a.score);  // tri décroissant
lb.splice(10);                          // max 10 entrées
localStorage.setItem('puzzle_lb', JSON.stringify(lb));
```

**5. Badges** :

| Badge | Condition |
|---|---|
| 🎯 Détective | `mysteryGuessed === true` |
| 💯 Sans faute | `pct === 100` |
| ⭐ 100+ pts | `score > 100` |
| 🔥 1er essai | `guessAttempts === 1 && mysteryGuessed` |
| 💪 Sans aide | `helpUsed === 0` |
| 🔥 Difficile | `selectedDiff === 'hard'` |

---

### Fonctions — Section 10 : Récapitulatif

#### `showReview()`
```javascript
function showReview() { ... }
```
**Rôle** : affiche toutes les questions avec les bonnes et mauvaises réponses.  
**Source** : lit le tableau `history` rempli pendant la partie.  
**Codes couleur** :
- 🟢 Vert (`r-correct`) → bonne réponse
- 🔴 Rouge (`r-wrong`) → mauvais choix du joueur
- ⚪ Normal → option non choisie

---

### Fonctions — Section 11 : Classement

#### `$('lb-btn').onclick`
**Rôle** : affiche un overlay avec les 10 meilleurs scores.  
**Source** : lit `'puzzle_lb'` dans `localStorage`.  
**Médailles** : 🥇 🥈 🥉 pour les 3 premiers, `#N` pour les suivants.

---

### Fonctions — Section 12 : Initialisation

Code exécuté **une seule fois** au chargement de la page :

```javascript
buildThemeGrid();                          // construit les boutons de thèmes

document.querySelectorAll('.diff-btn')     // écoute les boutons de difficulté
  .forEach(btn => btn.onclick = ...);

$('play-btn').onclick = () => startGame(); // écoute le bouton Jouer

$('guess-input').addEventListener(         // écoute la touche Entrée
  'keydown', e => { if (e.key === 'Enter') checkGuess(); }
);
```

---

## 🎨 style.css — L'apparence

### Variables CSS (couleurs)

```css
:root {
  --bg:      #0d1117;   /* fond principal — noir bleuté */
  --surface: #161b22;   /* fond des panneaux */
  --card:    #21262d;   /* fond des cartes */
  --border:  #30363d;   /* bordures */
  --accent:  #58a6ff;   /* bleu accent — couleur principale */
  --gold:    #f0b429;   /* or — scores et titres */
  --green:   #3fb950;   /* vert — bonnes réponses */
  --red:     #f85149;   /* rouge — erreurs */
  --purple:  #bc8cff;   /* violet — devinette */
  --text:    #e6edf3;   /* texte principal */
  --muted:   #7d8590;   /* texte secondaire grisé */
  --radius:  10px;      /* arrondi des coins */
}
```

### Système des écrans

```css
.screen        { display: none }   /* caché par défaut */
.screen.active { display: flex;    /* visible quand JS ajoute 'active' */
                 flex-direction: column;
                 min-height: 100vh }
```

### Classes d'état (ajoutées par JavaScript)

| Classe JS | Effet CSS |
|---|---|
| `.screen.active` | Affiche l'écran (`display: flex`) |
| `.opt.correct` | Bouton vert (bonne réponse) |
| `.opt.wrong` | Bouton rouge (mauvaise réponse) |
| `.opt.reveal-correct` | Vert discret (révèle la bonne) |
| `.puzzle-piece.revealed` | Pièce visible + animation pop |
| `.word-display.found` | Mot en doré avec animation glow |
| `.mode-card.selected` | Carte de mode sélectionnée |
| `.theme-btn.selected` | Bouton de thème sélectionné |
| `.diff-btn.selected` | Bouton de difficulté sélectionné |

### Animations

| Nom | Effet | Utilisé sur |
|---|---|---|
| `fadeUp` | Apparition depuis le bas | `#home`, `#end` |
| `pop` | Rebond élastique | Pièces du puzzle révélées |
| `glow` | Pulsation dorée | Mot mystère trouvé |
| `bounce` | Rebond vertical | Trophée sur l'écran résultats |
| `fall` | Chute avec rotation | Confettis |

---

## 🌐 index.html — La structure

### Les 4 écrans

| ID | Écran | Contenu |
|---|---|---|
| `#home` | Accueil | Choix thème, difficulté, bouton Jouer |
| `#game` | Jeu | HUD, puzzle, question, devinette |
| `#end` | Résultats | Trophée, stats, badges, actions |
| `#review` | Récapitulatif | Toutes les questions et réponses |

### Éléments clés par ID

#### Écran jeu (`#game`)

| ID | Rôle |
|---|---|
| `timer-val` | Affiche les secondes restantes |
| `score-val` | Affiche le score |
| `puzzle-count` | Affiche le nombre de pièces révélées |
| `q-num` | Numéro de question actuelle |
| `prog-bar` | Barre de progression (width changée par JS) |
| `word-display` | Affiche `_ _ _ _` ou le mot trouvé |
| `puzzle-grid` | Contient les 12 pièces (créées par JS) |
| `q-badge` | Badge de catégorie coloré |
| `q-num-label` | "Question X / 12" |
| `q-text` | Texte de la question |
| `options` | Contient les 4 boutons de réponse (créés par JS) |
| `help-btn` | Bouton aide 💡 |
| `help-count` | Info coût de l'aide |
| `next-btn` | Bouton Suivant ▶ (caché jusqu'à réponse) |
| `guess-input` | Champ de saisie de la devinette |
| `guess-fb` | Message feedback (bravo / incorrect) |

#### Écran résultats (`#end`)

| ID | Rôle |
|---|---|
| `end-trophy` | Emoji trophée |
| `end-title` | Message principal |
| `end-sub` | "Mot caché : X - difficulté" |
| `e-score` | Score final |
| `e-pct` | Pourcentage de réussite |
| `e-correct` | Bonnes réponses sur 12 |
| `e-best` | Meilleur score (localStorage) |
| `end-badges` | Zone des badges gagnés |

---

## 💾 localStorage — Données sauvegardées

| Clé | Type | Contenu |
|---|---|---|
| `puzzle_best_easy` | Number | Meilleur score en mode Facile |
| `puzzle_best_medium` | Number | Meilleur score en mode Moyen |
| `puzzle_best_hard` | Number | Meilleur score en mode Difficile |
| `puzzle_lb` | JSON Array | Top 10 scores (toutes difficultés) |

### Structure d'une entrée du classement

```javascript
{
  score:  120,           // score de la partie
  pct:    75,            // pourcentage de réussite
  diff:   'easy',        // difficulté jouée
  answer: 'La Joconde',  // mot caché de cette partie
  date:   '03/07/2026'   // date au format fr
}
```

---

## 🚀 Comment ajouter un nouveau quiz

**1. Ouvrir `data.js`**

**2. Choisir un thème existant ou en créer un nouveau** :
```javascript
// Nouveau thème dans THEMES :
{ id: 'cinema', label: 'Cinéma', icon: '🎬' }

// Nouveau thème dans QUIZZES :
cinema: [ { ... } ]
```

**3. Créer l'objet quiz** en respectant la structure :
```javascript
{
  answer: "Votre mot caché",
  clues: [
    "Indice 1 — très vague",
    "Indice 2",
    // ...
    "Indice 12 — le mot caché lui-même"
  ],
  questions: [
    {
      cat:  "geo",
      q:    "Question avec contexte autonome ?",
      opts: ["Option A", "Option B", "Option C", "Option D"],
      ans:  2   // index de la bonne réponse
    },
    // ... 11 autres questions
  ]
}
```

**4. Règles à respecter** :
- ✅ Questions 1-9 : aucun mot trop proche du mot caché
- ✅ Questions 10-12 : se rapprochent progressivement
- ✅ Chaque question a du contexte sans connaître le mot caché
- ✅ La bonne réponse = l'indice correspondant dans `clues`
- ❌ Ne jamais nommer le mot caché dans les questions 1-9

---

## 🌍 Compatibilité et déploiement

### Prérequis
- Navigateur moderne (Chrome, Firefox, Safari, Edge)
- Aucune installation requise
- Aucun serveur requis — fonctionne en local

### Tester localement
```
Double-clic sur index.html → ouvre dans le navigateur
```

### Tester en ligne
| Plateforme | Comment |
|---|---|
| **W3Schools Tryit** | Coller le fichier unique `.html` |
| **CodePen** | 3 panneaux : HTML / CSS / JS |
| **GitHub Pages** | Upload des 4 fichiers → activer Pages |
| **Netlify** | Glisser-déposer le dossier |

---

*Documentation générée pour le projet Puzzle du Mot Caché — Juillet 2026*
