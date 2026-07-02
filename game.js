/*
  ============================================================
  FICHIER : game.js
  ROLE    : La LOGIQUE du jeu (le cerveau).
  
  STRUCTURE DU FICHIER :
  1. BASE DE DONNÉES (les questions et réponses)
  2. VARIABLES D'ÉTAT (la mémoire du jeu en cours)
  3. FONCTIONS UTILITAIRES (petits outils réutilisables)
  4. FONCTIONS D'INTERFACE (affichage, navigation)
  5. LOGIQUE DU JEU (questions, réponses, score)
  6. SONS ET EFFETS VISUELS
  7. INITIALISATION (code qui s'exécute au démarrage)
  
  CONCEPTS CLÉS DE JAVASCRIPT UTILISÉS :
  - Variables (let, const)
  - Fonctions
  - Objets {} et tableaux []
  - Manipulation du DOM (document.getElementById...)
  - Événements (onclick, onkeydown)
  - Conditions (if/else)
  - Boucles (forEach, for)
  - localStorage (sauvegarde dans le navigateur)
  - setInterval / clearInterval (chronomètre)
  ============================================================
*/


/* ============================================================
   SECTION 1 : BASE DE DONNÉES DES THÈMES
   
   Un tableau [] contient plusieurs objets {}.
   Chaque objet représente un thème du jeu.
   ============================================================ */

/*
  const = constante : la valeur ne change jamais.
  THEMES est un tableau d'objets.
  Chaque objet a : id (identifiant), label (texte affiché), icon (emoji).
*/
const THEMES = [
  { id: 'art',       label: 'Art',         icon: '🎨' },
  { id: 'science',   label: 'Science',     icon: '🔬' },
  { id: 'histoire',  label: 'Histoire',    icon: '📜' },
  { id: 'sport',     label: 'Sport',       icon: '⚽' },
  { id: 'cuisine',   label: 'Cuisine',     icon: '🍽️' },
  { id: 'musique',   label: 'Musique',     icon: '🎵' },
  { id: 'geo',       label: 'Géographie',  icon: '🌍' },
];

/*
  CORRESPONDANCES : catégorie → classe CSS et label affiché
  
  Un objet {} avec des propriétés est comme un dictionnaire :
  on cherche la valeur avec une clé. Ex: CAT_CLS['art'] → 'cat-art'
*/
const CAT_CLS = {
  art:      'cat-art',
  science:  'cat-science',
  histoire: 'cat-histoire',
  geo:      'cat-geo',
  culture:  'cat-culture',
  sport:    'cat-sport',
  cuisine:  'cat-cuisine',
  musique:  'cat-musique',
  general:  'cat-general'
};

const CAT_LABELS = {
  art:      'Art',
  science:  'Science',
  histoire: 'Histoire',
  geo:      'Géographie',
  culture:  'Culture',
  sport:    'Sport',
  cuisine:  'Cuisine',
  musique:  'Musique',
  general:  'Général'
};

/*
  Temps accordé selon la difficulté (en secondes)
  Objet utilisé comme un interrupteur : DIFF_TIME['easy'] → 45
*/
const DIFF_TIME = {
  easy:   45,
  medium: 30,
  hard:   15
};


/* ============================================================
   SECTION 2 : BASE DE DONNÉES DES QUIZ
   
   QUIZZES est un objet avec les thèmes comme clés.
   Chaque thème contient un tableau de quiz possibles.
   Chaque quiz contient :
     - answer   : le mot caché à deviner
     - clues    : 12 mots-indices (un par pièce de puzzle)
     - questions: 12 questions (une par tour)
   
   RÈGLE IMPORTANTE : les questions 1-9 ne contiennent PAS
   de mots trop proches du mot caché. Les questions 10-12
   se rapprochent progressivement.
   ============================================================ */

const QUIZZES = {

  /* ----- THÈME : ART ----- */
  art: [
    {
      answer: "La Joconde",  /* Le mot mystère à deviner */

      /*
        12 indices qui correspondent aux 12 pièces du puzzle.
        Chaque bonne réponse révèle la pièce suivante.
        Ordre : du plus vague au plus précis.
      */
      clues: [
        "Florence",        /* Indice 1 : ville, très indirect */
        "Renaissance",     /* Indice 2 : époque artistique */
        "Sfumato",         /* Indice 3 : technique picturale */
        "Tableau",         /* Indice 4 : type d'œuvre */
        "Mathématiques",   /* Indice 5 : discipline */
        "Nombre d'or",     /* Indice 6 : concept mathématique */
        "Gherardini",      /* Indice 7 : nom de marque italienne */
        "Madame",          /* Indice 8 : titre de politesse */
        "Louvre",          /* Indice 9 : musée parisien */
        "Léonard de Vinci",/* Indice 10 : artiste (plus proche) */
        "Mona Lisa",       /* Indice 11 : nom anglais du tableau */
        "La Joconde"       /* Indice 12 : révèle le mot caché */
      ],

      /*
        12 questions correspondant aux 12 indices.
        Chaque question a :
          cat  : catégorie (pour la couleur du badge)
          q    : texte de la question
          opts : tableau des 4 réponses possibles
          ans  : index (0,1,2 ou 3) de la BONNE réponse dans opts
        
        RÈGLE : la question doit avoir du contexte même sans
        connaître le mot caché. L'audience peut répondre grâce
        à ses connaissances générales.
      */
      questions: [
        {
          /* Question 1 → révèle l'indice "Florence" */
          cat: 'geo',
          q: "Dans quelle ville italienne se trouve la célèbre sculpture David de Michel-Ange ?",
          opts: ["Rome", "Venise", "Florence", "Naples"],
          ans: 2  /* Florence est à l'index 2 (0-basé) */
        },
        {
          /* Question 2 → révèle "Renaissance" */
          cat: 'histoire',
          q: "Quel mouvement culturel européen a marqué les XVe et XVIe siècles et vu naître de grands artistes italiens ?",
          opts: ["Baroque", "Gothique", "Classicisme", "Renaissance"],
          ans: 3
        },
        {
          /* Question 3 → révèle "Sfumato" */
          cat: 'art',
          q: "Quelle technique picturale consiste à estomper les contours pour créer des transitions douces entre les couleurs ?",
          opts: ["Fresque", "Pointillisme", "Clair-obscur", "Sfumato"],
          ans: 3
        },
        {
          /* Question 4 → révèle "Tableau" */
          cat: 'art',
          q: "Comment appelle-t-on une œuvre réalisée à la peinture sur toile ou panneau de bois ?",
          opts: ["Sculpture", "Gravure", "Mosaïque", "Tableau"],
          ans: 3
        },
        {
          /* Question 5 → révèle "Mathématiques" */
          cat: 'science',
          q: "Quelle discipline étudie les nombres, les figures géométriques et les calculs ?",
          opts: ["Physique", "Chimie", "Biologie", "Mathématiques"],
          ans: 3
        },
        {
          /* Question 6 → révèle "Nombre d'or" */
          cat: 'science',
          q: "Quel concept mathématique est souvent associé à l'harmonie et aux proportions idéales dans l'art et l'architecture ?",
          opts: ["Théorème de Pythagore", "Nombre premier", "Suite de Fibonacci", "Nombre d'or"],
          ans: 3
        },
        {
          /* Question 7 → révèle "Gherardini" */
          cat: 'culture',
          q: "Parmi ces marques, laquelle est une marque de maroquinerie italienne de luxe fondée à Florence ?",
          opts: ["Panzani", "Gherardini", "Aoste", "Massimo Dutti"],
          ans: 1
        },
        {
          /* Question 8 → révèle "Madame" */
          cat: 'culture',
          q: "Quel titre de politesse est traditionnellement utilisé pour une femme adulte en français ?",
          opts: ["Mademoiselle", "Princesse", "Duchesse", "Madame"],
          ans: 3
        },
        {
          /* Question 9 → révèle "Louvre" */
          cat: 'geo',
          q: "Quel musée parisien est le plus visité au monde, accueillant des millions de touristes chaque année ?",
          opts: ["Musée d'Orsay", "Centre Pompidou", "Petit Palais", "Louvre"],
          ans: 3
        },
        {
          /* Question 10 → révèle "Léonard de Vinci" (se rapproche du mot caché) */
          cat: 'histoire',
          q: "Quel artiste de la Renaissance a peint La Cène, conçu des machines volantes et rempli des carnets d'inventions révolutionnaires ?",
          opts: ["Raphaël", "Botticelli", "Michel-Ange", "Léonard de Vinci"],
          ans: 3
        },
        {
          /* Question 11 → révèle "Mona Lisa" (encore plus proche) */
          cat: 'culture',
          q: "Quel mot italien, utilisé comme titre, désigne une femme dans un contexte pictural ou poétique ?",
          opts: ["Signora", "Donna", "Ragazza", "Mona"],
          ans: 3
        },
        {
          /* Question 12 → révèle "La Joconde" (le mot caché lui-même) */
          cat: 'art',
          q: "Parmi ces tableaux tous peints par Léonard de Vinci, lequel est célèbre pour le sourire mystérieux de son modèle féminin ?",
          opts: ["La Cène", "La Vierge aux rochers", "L'Homme de Vitruve", "La Joconde"],
          ans: 3
        }
      ]
    }
  ],

  /* ----- THÈME : SCIENCE ----- */
  science: [
    {
      answer: "Albert Einstein",
      clues: [
        "Physique", "Relativité", "Nobel", "Allemagne", "Suisse",
        "Princeton", "Pacifisme", "Violon", "E=mc²",
        "Photoélectrique", "Bombe atomique", "Albert Einstein"
      ],
      questions: [
        {
          cat: 'science',
          q: "Quelle branche des sciences étudie la matière, l'énergie et les forces fondamentales de l'univers ?",
          opts: ["Chimie", "Biologie", "Physique", "Géologie"],
          ans: 2
        },
        {
          cat: 'science',
          q: "Quelle théorie scientifique affirme que l'espace et le temps sont liés et que la gravité courbe l'espace-temps ?",
          opts: ["Évolution", "Relativité", "Thermodynamique", "Électromagnétisme"],
          ans: 1
        },
        {
          cat: 'culture',
          q: "Quel prix international récompense chaque année des personnes ayant apporté un bénéfice majeur à l'humanité dans les sciences ou la paix ?",
          opts: ["Palme d'Or", "Oscar", "Prix Nobel", "Médaille Fields"],
          ans: 2
        },
        {
          cat: 'geo',
          q: "Quelle est la capitale de l'Allemagne, pays de naissance de nombreux scientifiques et philosophes célèbres ?",
          opts: ["Vienne", "Munich", "Berlin", "Hambourg"],
          ans: 2
        },
        {
          cat: 'geo',
          q: "Quel petit pays d'Europe centrale, connu pour ses banques, ses montres et sa neutralité, est traversé par le Rhin ?",
          opts: ["Autriche", "Belgique", "Suisse", "Luxembourg"],
          ans: 2
        },
        {
          cat: 'geo',
          q: "Quelle ville universitaire du New Jersey abrite l'une des plus prestigieuses universités au monde, fondée en 1746 ?",
          opts: ["Boston", "New Haven", "Princeton", "Cambridge"],
          ans: 2
        },
        {
          cat: 'culture',
          q: "Quelle valeur éthique prône le refus de la guerre et de la violence comme moyen de résoudre les conflits entre nations ?",
          opts: ["Nationalisme", "Libéralisme", "Pacifisme", "Conservatisme"],
          ans: 2
        },
        {
          cat: 'musique',
          q: "Quel instrument à cordes frottées, plus petit que le violoncelle, est souvent associé aux virtuoses comme Paganini ?",
          opts: ["Alto", "Guitare", "Violon", "Mandoline"],
          ans: 2
        },
        {
          cat: 'science',
          q: "Quelle formule révolutionnaire exprime l'équivalence entre masse et énergie, fondement de la physique nucléaire moderne ?",
          opts: ["F=ma", "PV=nRT", "E=mc²", "a²+b²=c²"],
          ans: 2
        },
        {
          cat: 'science',
          q: "Quel phénomène physique explique comment la lumière peut arracher des électrons d'un métal et a valu un Prix Nobel ?",
          opts: ["Effet tunnel", "Effet Compton", "Effet photoélectrique", "Effet Doppler"],
          ans: 2
        },
        {
          cat: 'histoire',
          q: "Quel projet militaire secret américain de la Seconde Guerre mondiale a conduit à la création des premières bombes nucléaires ?",
          opts: ["Projet Paperclip", "Projet Manhattan", "Opération Overlord", "Projet Apollo"],
          ans: 1
        },
        {
          cat: 'culture',
          q: "Quel physicien théoricien, né à Ulm en 1879, a révolutionné la physique avec ses théories sur la relativité ?",
          opts: ["Max Planck", "Niels Bohr", "Werner Heisenberg", "Albert Einstein"],
          ans: 3
        }
      ]
    }
  ],

  /* ----- THÈME : HISTOIRE ----- */
  histoire: [
    {
      answer: "Napoleon Bonaparte",
      clues: [
        "Corse", "Militaire", "Révolution", "Consul",
        "Austerlitz", "Empire", "Moscou", "Waterloo",
        "Sainte-Hélène", "Code civil", "Aigle", "Napoléon Bonaparte"
      ],
      questions: [
        {
          cat: 'geo',
          q: "Quelle grande île méditerranéenne, rattachée à la France en 1768, est connue pour ses maquis et ses montagnes ?",
          opts: ["Sardaigne", "Sicile", "Corse", "Malte"],
          ans: 2
        },
        {
          cat: 'histoire',
          q: "Quelle profession consiste à commander des troupes armées et planifier des opérations de combat ?",
          opts: ["Diplomate", "Militaire", "Juriste", "Marchand"],
          ans: 1
        },
        {
          cat: 'histoire',
          q: "Quel bouleversement politique et social s'est produit en France à partir de 1789, renversant la monarchie ?",
          opts: ["La Réforme", "La Renaissance", "La Révolution française", "La Restauration"],
          ans: 2
        },
        {
          cat: 'histoire',
          q: "Sous la Première République française, quel titre portait le chef du gouvernement exécutif avant l'Empire ?",
          opts: ["Régent", "Consul", "Chancelier", "Président"],
          ans: 1
        },
        {
          cat: 'geo',
          q: "Quelle ville tchèque, ancienne capitale de la Moravie, donna son nom à une bataille de 1805 considérée comme un chef-d'œuvre tactique ?",
          opts: ["Prague", "Brno", "Austerlitz", "Olomouc"],
          ans: 2
        },
        {
          cat: 'histoire',
          q: "Quel régime politique place un souverain héréditaire à la tête d'un État avec un pouvoir étendu sur l'armée et la loi ?",
          opts: ["République", "Démocratie", "Empire", "Fédération"],
          ans: 2
        },
        {
          cat: 'geo',
          q: "Quelle est la capitale de la Russie, traversée par la Moskova et connue pour son Kremlin et sa place Rouge ?",
          opts: ["Saint-Pétersbourg", "Kiev", "Moscou", "Minsk"],
          ans: 2
        },
        {
          cat: 'geo',
          q: "Dans quel pays se trouve la commune de Waterloo, connue pour une bataille décisive de juin 1815 ?",
          opts: ["Pays-Bas", "France", "Luxembourg", "Belgique"],
          ans: 3
        },
        {
          cat: 'geo',
          q: "Quelle île isolée de l'Atlantique Sud, territoire britannique, accueillit un ancien souverain européen en exil jusqu'à sa mort en 1821 ?",
          opts: ["Ascension", "Tristan da Cunha", "Sainte-Hélène", "Falkland"],
          ans: 2
        },
        {
          cat: 'histoire',
          q: "Quel grand texte juridique français, toujours en vigueur, unifia les lois civiles en matière de propriété, famille et contrats ?",
          opts: ["La Déclaration des droits", "Le Code civil", "La Constitution", "L'Édit de Nantes"],
          ans: 1
        },
        {
          cat: 'culture',
          q: "Quel oiseau majestueux, symbole de puissance, figure sur de nombreux emblèmes impériaux et drapeaux nationaux ?",
          opts: ["Colombe", "Aigle", "Faucon", "Condor"],
          ans: 1
        },
        {
          cat: 'culture',
          q: "Quel général corse devenu Premier consul puis Empereur des Français est l'une des figures les plus étudiées de l'histoire militaire ?",
          opts: ["Robespierre", "Louis XVI", "Charles de Gaulle", "Napoléon Bonaparte"],
          ans: 3
        }
      ]
    }
  ],

  /* ----- THÈME : SPORT ----- */
  sport: [
    {
      answer: "Usain Bolt",
      clues: [
        "Jamaïque", "Sprinteur", "100 mètres", "Pékin 2008",
        "9.58 secondes", "La Flèche", "Triple triple", "Puma",
        "Retraite 2017", "Vainqueur", "Foudre", "Usain Bolt"
      ],
      questions: [
        {
          cat: 'geo',
          q: "Quelle île des Caraïbes, indépendante depuis 1962, est réputée pour sa musique reggae et ses athlètes d'élite ?",
          opts: ["Cuba", "Haïti", "Trinidad", "Jamaïque"],
          ans: 3
        },
        {
          cat: 'sport',
          q: "Quelle discipline de l'athlétisme consiste à courir le plus vite possible sur une courte distance en ligne droite ?",
          opts: ["Marathon", "Décathlon", "Sprint", "Triathlon"],
          ans: 2
        },
        {
          cat: 'sport',
          q: "Quelle distance en athlétisme, parcourue en moins de 10 secondes par les meilleurs, est la discipline reine des Jeux Olympiques ?",
          opts: ["200 mètres", "400 mètres", "100 mètres", "110 mètres haies"],
          ans: 2
        },
        {
          cat: 'histoire',
          q: "Dans quelle ville chinoise ont eu lieu les Jeux Olympiques d'été de 2008 ?",
          opts: ["Shanghai", "Canton", "Pékin", "Chengdu"],
          ans: 2
        },
        {
          cat: 'science',
          q: "Quelle valeur numérique représente le record du monde du 100 mètres masculin établi lors des Mondiaux de Berlin 2009 ?",
          opts: ["9.69s", "9.72s", "9.58s", "9.63s"],
          ans: 2
        },
        {
          cat: 'art',
          q: "Quel geste signature, bras tendus vers le ciel en forme de flèche, est associé à un célèbre sprinter lors de ses victoires ?",
          opts: ["Le moonwalk", "La Flèche", "Le salut militaire", "Le dab"],
          ans: 1
        },
        {
          cat: 'sport',
          q: "Quelle expression désigne le fait de remporter les titres olympiques sur 100m, 200m et relais 4x100m lors de trois éditions des JO ?",
          opts: ["Grand Chelem", "Triple double", "Triple triple", "Hat-trick"],
          ans: 2
        },
        {
          cat: 'culture',
          q: "Quelle marque allemande d'équipements sportifs, fondée par Rudolf Dassler, est le rival historique d'Adidas ?",
          opts: ["Nike", "Reebok", "Puma", "New Balance"],
          ans: 2
        },
        {
          cat: 'histoire',
          q: "En quelle année un célèbre sprinter jamaïcain a-t-il officiellement annoncé sa retraite sportive ?",
          opts: ["2015", "2016", "2017", "2018"],
          ans: 2
        },
        {
          cat: 'sport',
          q: "Quel titre est décerné à l'athlète ayant remporté le plus de médailles dans une compétition internationale majeure ?",
          opts: ["Vice-champion", "Finaliste", "Vainqueur", "Demi-finaliste"],
          ans: 2
        },
        {
          cat: 'culture',
          q: "Quel surnom évoquant la rapidité de la nature désigne un phénomène électrique qui frappe avec une vitesse et une intensité extrêmes ?",
          opts: ["Thunder", "Lightning", "Storm", "Flash"],
          ans: 1
        },
        {
          cat: 'culture',
          q: "Quel athlète jamaïcain, multiple champion olympique, est considéré comme l'homme le plus rapide de l'histoire ?",
          opts: ["Carl Lewis", "Asafa Powell", "Yohan Blake", "Usain Bolt"],
          ans: 3
        }
      ]
    }
  ],

  /* ----- THÈME : CUISINE ----- */
  cuisine: [
    {
      answer: "Le Croissant",
      clues: [
        "Viennoiserie", "Beurre", "Feuilletée", "Lune",
        "Autriche", "Paris", "Boulangerie", "Café",
        "Petit-déjeuner", "Croustillant", "Demi-lune", "Le Croissant"
      ],
      questions: [
        {
          cat: 'cuisine',
          q: "Quelle catégorie de pâtisseries, servies souvent au petit-déjeuner, inclut les pains au chocolat et les brioches ?",
          opts: ["Confiseries", "Viennoiseries", "Entremets", "Petits fours"],
          ans: 1
        },
        {
          cat: 'cuisine',
          q: "Quel ingrédient laitier solide à température ambiante est indispensable pour le feuilletage en pâtisserie ?",
          opts: ["Margarine", "Huile", "Beurre", "Crème fraîche"],
          ans: 2
        },
        {
          cat: 'cuisine',
          q: "Quelle technique de pâtisserie consiste à superposer de nombreuses couches de pâte et de matière grasse pour créer une texture croustillante ?",
          opts: ["Pâte brisée", "Pâte sablée", "Pâte feuilletée", "Génoise"],
          ans: 2
        },
        {
          cat: 'art',
          q: "Quelle forme géométrique courbe, rappelant la phase partielle d'un astre, est souvent utilisée comme symbole dans la culture islamique ?",
          opts: ["Étoile", "Spirale", "Lune", "Demi-cercle"],
          ans: 2
        },
        {
          cat: 'geo',
          q: "Dans quel pays européen, autrefois siège d'un vaste empire, est né ce type de pâtisserie qui s'est ensuite répandu dans toute l'Europe ?",
          opts: ["Allemagne", "Hongrie", "Autriche", "Suisse"],
          ans: 2
        },
        {
          cat: 'geo',
          q: "Quelle capitale européenne surnommée 'Ville Lumière' est connue pour ses boulangeries et sa tour de fer construite en 1889 ?",
          opts: ["Madrid", "Rome", "Bruxelles", "Paris"],
          ans: 3
        },
        {
          cat: 'culture',
          q: "Quel type de commerce artisanal produit et vend du pain, des viennoiseries et des pâtisseries chaque matin ?",
          opts: ["Épicerie", "Boulangerie", "Pâtisserie", "Chocolaterie"],
          ans: 1
        },
        {
          cat: 'cuisine',
          q: "Quelle boisson chaude et stimulante, préparée à partir de grains torréfiés et moulus, accompagne le petit-déjeuner dans de nombreux pays ?",
          opts: ["Thé", "Cacao", "Café", "Chicorée"],
          ans: 2
        },
        {
          cat: 'culture',
          q: "Quel repas de la journée, pris le matin au réveil, est considéré comme le plus important selon de nombreux nutritionnistes ?",
          opts: ["Déjeuner", "Goûter", "Dîner", "Petit-déjeuner"],
          ans: 3
        },
        {
          cat: 'cuisine',
          q: "Quel adjectif désigne une texture alimentaire qui produit un son caractéristique lorsqu'on la mord ?",
          opts: ["Fondant", "Moelleux", "Croustillant", "Onctueux"],
          ans: 2
        },
        {
          cat: 'art',
          q: "Quelle forme géométrique représente exactement la moitié d'un cercle, visible dans un amphithéâtre ou la piste d'un stade ?",
          opts: ["Arc de cercle", "Ellipse", "Demi-lune", "Secteur angulaire"],
          ans: 2
        },
        {
          cat: 'cuisine',
          q: "Quelle viennoiserie française en forme de demi-lune, à base de pâte feuilletée et de beurre, est emblématique de la boulangerie parisienne ?",
          opts: ["Pain au chocolat", "Brioche", "Kouign-amann", "Le Croissant"],
          ans: 3
        }
      ]
    }
  ],

  /* ----- THÈME : MUSIQUE ----- */
  musique: [
    {
      answer: "Ludwig van Beethoven",
      clues: [
        "Classique", "Allemagne", "Bonn", "Sourd",
        "Symphonie", "Héroïque", "Neuvième", "Ode à la joie",
        "Piano", "Romantisme", "Destin", "Ludwig van Beethoven"
      ],
      questions: [
        {
          cat: 'musique',
          q: "Quel genre musical, né en Europe aux XVIIe et XVIIIe siècles, regroupe les œuvres de Bach, Mozart ou Haydn ?",
          opts: ["Jazz", "Blues", "Classique", "Baroque tardif"],
          ans: 2
        },
        {
          cat: 'geo',
          q: "Dans quel pays européen ont vécu et composé de nombreux musiciens célèbres comme Bach et Brahms ?",
          opts: ["Autriche", "Suisse", "Pays-Bas", "Allemagne"],
          ans: 3
        },
        {
          cat: 'geo',
          q: "Quelle ville rhénane est connue comme lieu de naissance d'un célèbre compositeur et comme ancienne capitale fédérale allemande ?",
          opts: ["Cologne", "Düsseldorf", "Bonn", "Aix-la-Chapelle"],
          ans: 2
        },
        {
          cat: 'science',
          q: "Quelle condition médicale, entraînant une perte de l'audition, peut survenir progressivement et toucher une ou deux oreilles ?",
          opts: ["Cécité", "Mutisme", "Surdité", "Dyslexie"],
          ans: 2
        },
        {
          cat: 'musique',
          q: "Quelle grande forme musicale pour orchestre, généralement en plusieurs mouvements, est centrale dans le répertoire classique ?",
          opts: ["Sonate", "Concerto", "Opéra", "Symphonie"],
          ans: 3
        },
        {
          cat: 'musique',
          q: "Quel adjectif évoquant le courage d'un guerrier a donné son surnom à la troisième symphonie d'un compositeur allemand ?",
          opts: ["Tragique", "Fantastique", "Héroïque", "Pathétique"],
          ans: 2
        },
        {
          cat: 'musique',
          q: "Quelle numérotation porte la dernière et plus monumentale des symphonies d'un célèbre compositeur, terminée en 1824 avec un chœur final ?",
          opts: ["Septième", "Huitième", "Neuvième", "Sixième"],
          ans: 2
        },
        {
          cat: 'musique',
          q: "Quel célèbre texte mis en musique dans un quatrième mouvement symphonique appelle à la fraternité universelle et à la joie partagée ?",
          opts: ["La Marseillaise", "Ode à la joie", "Le Chant du départ", "L'Hymne à l'amour"],
          ans: 1
        },
        {
          cat: 'musique',
          q: "Quel instrument à clavier, à cordes frappées, est l'instrument soliste par excellence dans les sonates et concertos classiques ?",
          opts: ["Clavecin", "Orgue", "Piano", "Accordéon"],
          ans: 2
        },
        {
          cat: 'musique',
          q: "Quel courant artistique du XIXe siècle, réaction au classicisme, valorise l'expression des émotions et l'individualisme ?",
          opts: ["Impressionnisme", "Expressionnisme", "Romantisme", "Néoclassicisme"],
          ans: 2
        },
        {
          cat: 'culture',
          q: "Quel titre évocateur est souvent attribué au thème initial de la cinquième symphonie d'un compositeur, comme un coup du sort frappant à la porte ?",
          opts: ["L'Appel", "Le Destin", "La Mort", "Le Temps"],
          ans: 1
        },
        {
          cat: 'musique',
          q: "Quel compositeur allemand, devenu sourd, a créé certaines de ses plus grandes œuvres dont la 9e Symphonie sans entendre ?",
          opts: ["Wolfgang Amadeus Mozart", "Johann Sebastian Bach", "Franz Schubert", "Ludwig van Beethoven"],
          ans: 3
        }
      ]
    }
  ],

  /* ----- THÈME : GÉOGRAPHIE ----- */
  geo: [
    {
      answer: "Le Japon",
      clues: [
        "Insulaire", "Pacifique", "Sakura", "Tokyo",
        "Fuji", "Samouraï", "Manga", "Sushi",
        "Hiroshima", "Shintoïsme", "Soleil levant", "Le Japon"
      ],
      questions: [
        {
          cat: 'geo',
          q: "Quel type de pays est entièrement entouré d'eau de mer et ne possède aucune frontière terrestre avec un autre État ?",
          opts: ["Enclavé", "Continental", "Insulaire", "Péninsulaire"],
          ans: 2
        },
        {
          cat: 'geo',
          q: "Quel est le plus grand océan du monde, s'étendant de l'Asie et de l'Australie jusqu'aux Amériques ?",
          opts: ["Atlantique", "Indien", "Arctique", "Pacifique"],
          ans: 3
        },
        {
          cat: 'culture',
          q: "Quel arbre à fleurs roses ou blanches, dont la floraison printanière est très célébrée en Asie, est associé à la beauté éphémère ?",
          opts: ["Cerisier", "Prunier", "Pommier", "Magnolia"],
          ans: 0
        },
        {
          cat: 'geo',
          q: "Quelle grande métropole asiatique, l'une des plus peuplées du monde, est connue pour ses gratte-ciels et ses transports ultramodernes ?",
          opts: ["Séoul", "Pékin", "Tokyo", "Shanghai"],
          ans: 2
        },
        {
          cat: 'geo',
          q: "Quel volcan symbole d'un pays asiatique, culminant à 3 776 mètres, est l'un des plus photographiés au monde ?",
          opts: ["Kilimandjaro", "Vésuve", "Etna", "Fuji"],
          ans: 3
        },
        {
          cat: 'histoire',
          q: "Quel titre désignait autrefois les guerriers aristocrates d'élite dans un pays asiatique, liés à un code d'honneur strict ?",
          opts: ["Ninja", "Shogun", "Samouraï", "Daimyo"],
          ans: 2
        },
        {
          cat: 'culture',
          q: "Quel type de bande dessinée, qui se lit de droite à gauche, est originaire d'un pays asiatique et a une influence mondiale ?",
          opts: ["Comics", "Webtoon", "Manhwa", "Manga"],
          ans: 3
        },
        {
          cat: 'cuisine',
          q: "Quel plat à base de riz vinaigré et de poisson cru, originaire d'Asie, est aujourd'hui consommé dans le monde entier ?",
          opts: ["Ramen", "Tempura", "Miso", "Sushi"],
          ans: 3
        },
        {
          cat: 'histoire',
          q: "Quelle ville asiatique, tristement célèbre, fut la première au monde à subir un bombardement atomique en août 1945 ?",
          opts: ["Osaka", "Nagasaki", "Kyoto", "Hiroshima"],
          ans: 3
        },
        {
          cat: 'culture',
          q: "Quelle religion polythéiste originaire d'Asie, basée sur la vénération des esprits de la nature appelés kami, est encore pratiquée dans des sanctuaires ?",
          opts: ["Bouddhisme", "Taoïsme", "Shintoïsme", "Confucianisme"],
          ans: 2
        },
        {
          cat: 'culture',
          q: "Quelle expression désigne un pays dont l'emblème ou le drapeau représente l'astre du jour, évoquant un lieu où il se lève en premier ?",
          opts: ["Pays de la lune", "Pays du vent", "Pays du soleil levant", "Pays des étoiles"],
          ans: 2
        },
        {
          cat: 'geo',
          q: "Quel pays archipel d'Asie de l'Est, composé de plus de 6 800 îles, est connu pour sa technologie, sa culture pop et ses cerisiers en fleur ?",
          opts: ["La Corée du Sud", "La Chine", "La Thaïlande", "Le Japon"],
          ans: 3
        }
      ]
    }
  ]

}; /* Fin de QUIZZES */


/* ============================================================
   SECTION 3 : VARIABLES D'ÉTAT (LA MÉMOIRE DU JEU)
   
   let = variable modifiable (contrairement à const)
   Ces variables stockent l'état actuel de la partie.
   Elles changent à chaque action du joueur.
   ============================================================ */

let selectedMode  = 'theme'; /* Mode choisi : 'theme' ou 'random' */
let selectedTheme = null;    /* Thème sélectionné (ex: 'art') */
let selectedDiff  = 'easy';  /* Difficulté : 'easy', 'medium', 'hard' */
let currentQuiz   = null;    /* Le quiz en cours (objet complet) */
let qIdx          = 0;       /* Index de la question actuelle (0 à 11) */
let score         = 0;       /* Score total accumulé */
let correct       = 0;       /* Nombre de bonnes réponses */
let timerInt      = null;    /* Référence au chronomètre (setInterval) */
let timerVal      = 30;      /* Temps restant en secondes */
let helpUsed      = 0;       /* Nombre d'aides utilisées cette partie */
let helpFree      = true;    /* La première aide est-elle encore gratuite ? */
let piecesRevealed = 0;      /* Nombre de pièces du puzzle révélées */
let mysteryGuessed = false;  /* Le mot caché a-t-il été deviné ? */
let guessAttempts  = 0;      /* Nombre de tentatives de devinette */
let answered       = false;  /* A-t-on déjà répondu à la question en cours ? */
let history        = [];     /* Historique des réponses pour le récapitulatif */


/* ============================================================
   SECTION 4 : FONCTIONS UTILITAIRES
   ============================================================ */

/*
  Raccourci pour document.getElementById()
  Permet d'écrire $('timer-val') au lieu de document.getElementById('timer-val')
  C'est une fonction qui retourne un élément HTML.
  
  @param {string} id - L'identifiant de l'élément HTML
  @returns {HTMLElement} L'élément trouvé
*/
function $(id) {
  return document.getElementById(id);
}

/*
  Affiche un écran et cache tous les autres.
  
  COMMENT ÇA MARCHE :
  1. On sélectionne tous les éléments avec la classe 'screen'
  2. On retire la classe 'active' de chacun (→ tous cachés)
  3. On ajoute 'active' à l'écran voulu (→ il devient visible)
  
  @param {string} id - L'id de l'écran à afficher
*/
function show(id) {
  /* querySelectorAll retourne une liste de tous les éléments .screen */
  document.querySelectorAll('.screen').forEach(function(screen) {
    screen.classList.remove('active'); /* Retire 'active' = cache l'écran */
  });
  $(id).classList.add('active'); /* Ajoute 'active' au bon écran */
}

/*
  Revenir à l'écran d'accueil.
  On arrête d'abord le chronomètre pour éviter les bugs.
*/
function goHome() {
  clearInterval(timerInt); /* Arrête le chronomètre en cours */
  show('home');
}

/* Affiche l'écran des résultats */
function showEnd() {
  show('end');
}

/*
  Joue un son simple avec l'API Web Audio du navigateur.
  Cette API est intégrée dans les navigateurs modernes,
  pas besoin de télécharger une librairie audio.
  
  @param {string} type - 'correct', 'wrong', ou 'end'
*/
function playSound(type) {
  try {
    /* Crée un contexte audio (le "chef d'orchestre" du son) */
    var ctx = new (window.AudioContext || window.webkitAudioContext)();
    
    /* Oscillateur = source de son (génère une onde) */
    var oscillator = ctx.createOscillator();
    
    /* Contrôle du volume */
    var gainNode = ctx.createGain();
    
    /* Connecte : oscillateur → volume → sortie audio */
    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    /* Fréquences pour chaque type de son (en Hz) */
    var frequencies = {
      correct: [523, 659, 784],   /* Do-Mi-Sol = accord joyeux */
      wrong:   [300, 250],         /* Notes descendantes = son triste */
      end:     [523, 659, 784, 1047] /* Mélodie de victoire */
    };
    
    var notes = frequencies[type] || [440];
    oscillator.frequency.value = notes[0];
    gainNode.gain.setValueAtTime(0.25, ctx.currentTime);
    
    oscillator.start();
    
    /* Joue chaque note avec 80ms d'intervalle */
    notes.forEach(function(freq, i) {
      setTimeout(function() {
        oscillator.frequency.value = freq;
      }, i * 80);
    });
    
    /* Arrête le son après toutes les notes */
    var duration = notes.length * 80 + 150;
    setTimeout(function() {
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
      oscillator.stop(ctx.currentTime + 0.5);
    }, duration);
    
  } catch (e) {
    /* Si le navigateur ne supporte pas l'API audio, on ignore l'erreur */
    console.log('Son non supporté:', e);
  }
}

/*
  Crée un effet de confettis colorés qui tombent depuis le haut.
  On crée 50 petits carrés colorés avec une animation CSS.
*/
function confetti() {
  var colors = ['#58a6ff', '#f0b429', '#3fb950', '#f85149', '#bc8cff', '#ffa657'];
  
  for (var i = 0; i < 50; i++) {
    /* Crée un élément div */
    var el = document.createElement('div');
    el.className = 'confetti-p';
    
    /* Position horizontale aléatoire */
    var leftPos   = Math.random() * 100;
    var color     = colors[i % colors.length];
    var delay     = Math.random() * 0.5;  /* Délai aléatoire entre 0 et 0.5s */
    var duration  = 2 + Math.random() * 2; /* Durée entre 2 et 4 secondes */
    
    el.style.cssText = 'left:' + leftPos + 'vw;background:' + color +
                       ';animation-delay:' + delay + 's;animation-duration:' + duration + 's';
    
    document.body.appendChild(el); /* Ajoute au bas du DOM */
    
    /* Supprime l'élément après 4 secondes pour ne pas polluer le DOM */
    setTimeout(function() { el.remove(); }, 4000);
  }
}


/* ============================================================
   SECTION 5 : FONCTIONS D'INTERFACE - PAGE ACCUEIL
   ============================================================ */

/*
  Construit la grille de boutons de thèmes dynamiquement.
  Au lieu d'écrire le HTML à la main, on le génère avec JS.
  Cela rend le code plus maintenable : pour ajouter un thème,
  on modifie juste le tableau THEMES.
*/
function buildThemeGrid() {
  var grid = $('theme-grid');
  grid.innerHTML = ''; /* Vide la grille avant de la reconstruire */
  
  /* forEach parcourt chaque élément du tableau THEMES */
  THEMES.forEach(function(theme) {
    
    /* Crée un bouton HTML */
    var btn = document.createElement('button');
    btn.className = 'theme-btn' + (selectedTheme === theme.id ? ' selected' : '');
    /* L'opérateur ternaire : condition ? si_vrai : si_faux */
    
    btn.innerHTML = theme.icon + ' ' + theme.label;
    
    /* Quand on clique, met à jour le thème et reconstruit la grille */
    btn.onclick = function() {
      selectedTheme = theme.id;
      buildThemeGrid(); /* Reconstruit pour mettre à jour les classes 'selected' */
    };
    
    grid.appendChild(btn); /* Ajoute le bouton à la grille */
  });
}

/*
  Sélectionne un mode de jeu ('theme' ou 'random').
  Met à jour les classes CSS et affiche/cache la section thèmes.
  
  @param {string} mode - 'theme' ou 'random'
*/
function selectMode(mode) {
  selectedMode = mode;
  
  /* classList.toggle(classe, condition) ajoute ou retire selon la condition */
  $('mode-theme').classList.toggle('selected', mode === 'theme');
  $('mode-random').classList.toggle('selected', mode === 'random');
  
  /* Affiche la section thèmes seulement en mode 'theme' */
  $('theme-section').style.display = (mode === 'theme') ? 'flex' : 'none';
}


/* ============================================================
   SECTION 6 : LOGIQUE DU JEU
   ============================================================ */

/*
  Démarre une nouvelle partie.
  Sélectionne un quiz, remet à zéro toutes les variables,
  construit l'interface et affiche le premier écran de jeu.
*/
function startGame() {
  /* Sélection du quiz selon le mode */
  var pool; /* pool = ensemble de quiz possibles pour ce thème */
  
  if (selectedMode === 'random') {
    /* Mode aléatoire : on prend un thème au hasard */
    var keys = Object.keys(QUIZZES); /* ['art', 'science', 'histoire', ...] */
    var randomKey = keys[Math.floor(Math.random() * keys.length)];
    pool = QUIZZES[randomKey];
  } else {
    /* Mode thème : on prend le thème sélectionné */
    pool = QUIZZES[selectedTheme];
    if (!pool) {
      alert('Veuillez choisir un thème !');
      return; /* Arrête la fonction ici */
    }
  }
  
  /* Choisit un quiz aléatoire dans le pool */
  currentQuiz = pool[Math.floor(Math.random() * pool.length)];
  
  /* REMISE À ZÉRO de toutes les variables d'état */
  qIdx           = 0;
  score          = 0;
  correct        = 0;
  piecesRevealed = 0;
  mysteryGuessed = false;
  guessAttempts  = 0;
  answered       = false;
  helpUsed       = 0;
  helpFree       = true;
  history        = []; /* Tableau vide */
  
  /* Remet les éléments HTML à leur état initial */
  $('guess-input').value    = '';
  $('guess-input').disabled = false;
  $('guess-fb').style.display = 'none';
  
  /* Construit le puzzle vide */
  buildPuzzleGrid();
  
  /* Met à jour l'affichage du mot mystère */
  updateWordDisplay();
  
  /* Affiche l'écran de jeu */
  show('game');
  
  /* Lance la première question */
  renderQuestion();
}

/*
  Crée les 12 pièces du puzzle dans la grille.
  Les pièces sont vides au départ (verrou affiché).
  Elles se révèlent une par une quand on répond bien.
*/
function buildPuzzleGrid() {
  var grid = $('puzzle-grid');
  grid.innerHTML = ''; /* Vide la grille */
  
  /* Crée 12 pièces */
  for (var i = 0; i < 12; i++) {
    var piece = document.createElement('div');
    piece.className = 'puzzle-piece';
    piece.id = 'piece-' + i; /* id unique : piece-0, piece-1, ... piece-11 */
    
    /* innerHTML : le contenu HTML interne de l'élément */
    piece.innerHTML =
      '<div class="piece-inner">' +
        '<div class="piece-num">#' + (i + 1) + '</div>' +
        '<div class="piece-word">' + currentQuiz.clues[i] + '</div>' +
      '</div>' +
      '<span class="piece-lock" id="lock-' + i + '">🔒</span>';
    
    grid.appendChild(piece);
  }
  
  $('puzzle-label').textContent = '';
}

/*
  Révèle la pièce du puzzle à l'index donné.
  Appelée quand le joueur donne une bonne réponse.
  
  @param {number} idx - Index de la pièce à révéler (0-11)
*/
function revealPiece(idx) {
  var piece = $('piece-' + idx);
  if (!piece) return; /* Si la pièce n'existe pas, on sort */
  
  /* Ajoute la classe 'revealed' → déclanche le CSS pour l'afficher */
  piece.classList.add('revealed');
  
  /* Cache le cadenas */
  var lock = $('lock-' + idx);
  if (lock) lock.style.display = 'none';
  
  /* Met à jour le compteur */
  piecesRevealed = idx + 1;
  $('puzzle-count').textContent = piecesRevealed;
  $('puzzle-label').textContent = piecesRevealed + '/12 indices';
}

/*
  Met à jour l'affichage du mot mystère en haut de l'écran.
  Affiche des _ _ _ _ si non trouvé, le mot en or si trouvé.
*/
function updateWordDisplay() {
  var display = $('word-display');
  
  if (mysteryGuessed) {
    /* Mot trouvé : affiche le mot en doré avec animation */
    display.textContent = currentQuiz.answer;
    display.classList.add('found');
  } else {
    /* Mot non trouvé : affiche un _ pour chaque caractère (sauf les espaces) */
    var chars = currentQuiz.answer.split(''); /* Divise en tableau de caractères */
    var hidden = chars.map(function(c) {
      return c === ' ' ? '  ' : '_'; /* Garde les espaces, remplace le reste par _ */
    });
    display.textContent = hidden.join(' '); /* Rejoint avec des espaces */
    display.classList.remove('found');
  }
}

/*
  Affiche la question actuelle.
  Met à jour tous les éléments HTML liés à la question.
*/
function renderQuestion() {
  if (!currentQuiz) return;
  
  var q = currentQuiz.questions[qIdx]; /* Objet question actuel */
  answered = false; /* On peut répondre à nouveau */
  
  /* Arrête le chronomètre précédent (important pour éviter les doublons) */
  clearInterval(timerInt);
  
  /* ---- Met à jour le HUD ---- */
  $('score-val').textContent   = score;
  $('q-num').textContent       = qIdx + 1;
  $('prog-bar').style.width    = ((qIdx / 12) * 100) + '%';
  $('q-num-label').textContent = 'Question ' + (qIdx + 1) + ' / 12';
  
  /* ---- Badge de catégorie ---- */
  var cat = q.cat || 'general';
  var badge = $('q-badge');
  badge.className   = 'q-badge ' + (CAT_CLS[cat] || 'cat-general');
  badge.textContent = CAT_LABELS[cat] || 'Général';
  
  /* ---- Texte de la question ---- */
  $('q-text').textContent = q.q;
  
  /* ---- Création des 4 boutons de réponse ---- */
  var optionsContainer = $('options');
  optionsContainer.innerHTML = ''; /* Vide les anciennes options */
  
  q.opts.forEach(function(optText, index) {
    var btn = document.createElement('button');
    btn.className   = 'opt';
    btn.textContent = optText;
    
    /* 
      Attention à la fermeture (closure) dans les boucles !
      On utilise une fonction pour capturer la valeur de 'index'
      à ce moment précis. Sans ça, tous les boutons auraient
      le même index (la valeur finale de la boucle).
    */
    btn.onclick = (function(i, b) {
      return function() { selectAnswer(i, b); };
    })(index, btn);
    
    optionsContainer.appendChild(btn);
  });
  
  /* Cache le bouton "Suivant" jusqu'à ce qu'on réponde */
  $('next-btn').style.display  = 'none';
  $('guess-fb').style.display  = 'none';
  
  /* ---- Info sur l'aide ---- */
  $('help-btn').disabled = false;
  $('help-count').textContent = helpFree ? '(1ère aide gratuite)' : '(coûte 5 pts)';
  
  /* ---- Chronomètre ---- */
  timerVal = DIFF_TIME[selectedDiff]; /* Durée selon la difficulté */
  $('timer-val').textContent = timerVal;
  $('timer-val').parentElement.style.borderColor = '';
  
  /*
    setInterval(fonction, intervalle_en_ms) :
    Appelle la fonction toutes les 1000ms (1 seconde).
    Retourne un identifiant qu'on stocke dans timerInt
    pour pouvoir l'arrêter plus tard avec clearInterval.
  */
  timerInt = setInterval(function() {
    timerVal--;
    $('timer-val').textContent = timerVal;
    
    /* Met le timer en rouge quand il reste peu de temps */
    if (timerVal <= 5) {
      $('timer-val').parentElement.style.borderColor = 'var(--red)';
    }
    
    /* Temps écoulé ! */
    if (timerVal <= 0) {
      clearInterval(timerInt);
      timeOut();
    }
  }, 1000);
}

/*
  Traite la réponse sélectionnée par le joueur.
  
  @param {number} idx - Index de l'option choisie (0-3)
  @param {HTMLElement} btn - Le bouton cliqué
*/
function selectAnswer(idx, btn) {
  /* Empêche de répondre deux fois à la même question */
  if (answered) return;
  answered = true;
  
  clearInterval(timerInt); /* Arrête le chronomètre */
  
  var q    = currentQuiz.questions[qIdx];
  var btns = document.querySelectorAll('.opt');
  
  /* Désactive tous les boutons (on ne peut plus cliquer) */
  btns.forEach(function(b) { b.disabled = true; });
  
  if (idx === q.ans) {
    /* ========== BONNE RÉPONSE ========== */
    btn.classList.add('correct');  /* Style vert */
    score   += 10;                 /* +10 points */
    correct += 1;                  /* Compteur de bonnes réponses */
    
    /* Révèle la prochaine pièce du puzzle */
    revealPiece(qIdx);
    
    /* Met à jour l'affichage du mot (peut changer si c'est la dernière pièce) */
    updateWordDisplay();
    
    /* Son de succès */
    playSound('correct');
    
    /* Met à jour le score affiché */
    $('score-val').textContent = score;
    
    /* Enregistre dans l'historique */
    history.push({
      q:      q.q,
      opts:   q.opts,
      ans:    q.ans,
      chosen: idx,
      result: 'correct'
    });
    
  } else {
    /* ========== MAUVAISE RÉPONSE ========== */
    btn.classList.add('wrong');                 /* Style rouge sur le bouton cliqué */
    btns[q.ans].classList.add('reveal-correct'); /* Révèle la bonne réponse en vert */
    
    score = Math.max(0, score - 10); /* -10 points, minimum 0 */
    $('score-val').textContent = score;
    
    playSound('wrong');
    
    history.push({
      q:      q.q,
      opts:   q.opts,
      ans:    q.ans,
      chosen: idx,
      result: 'wrong'
    });
  }
  
  /* Affiche le bouton "Suivant" */
  $('next-btn').style.display = 'inline-block';
}

/*
  Appelée quand le temps est écoulé sans réponse.
  Révèle la bonne réponse et pénalise le score.
*/
function timeOut() {
  if (answered) return; /* Ne fait rien si déjà répondu */
  answered = true;
  
  var q    = currentQuiz.questions[qIdx];
  var btns = document.querySelectorAll('.opt');
  
  btns.forEach(function(b) { b.disabled = true; });
  btns[q.ans].classList.add('reveal-correct'); /* Montre la bonne réponse */
  
  score = Math.max(0, score - 10);
  $('score-val').textContent = score;
  
  playSound('wrong');
  
  history.push({
    q:      q.q,
    opts:   q.opts,
    ans:    q.ans,
    chosen: -1, /* -1 = aucune réponse choisie */
    result: 'timeout'
  });
  
  $('next-btn').style.display = 'inline-block';
}

/*
  Passe à la question suivante.
  Si c'était la dernière, affiche les résultats.
*/
function nextQ() {
  qIdx++; /* Incrémente l'index */
  
  /* Si on a fait les 12 questions ou deviné le mot → fin */
  if (qIdx >= 12 || mysteryGuessed) {
    endGame();
    return;
  }
  
  renderQuestion(); /* Affiche la prochaine question */
}

/*
  Utilise une aide : élimine une mauvaise réponse.
  La première aide est gratuite, les suivantes coûtent 5 pts.
*/
function useHelp() {
  if (answered) return; /* Pas d'aide si déjà répondu */
  
  var q    = currentQuiz.questions[qIdx];
  var btns = document.querySelectorAll('.opt');
  
  /* Trouve les boutons qui correspondent à de MAUVAISES réponses */
  var wrongBtns = [];
  btns.forEach(function(b, i) {
    if (i !== q.ans && !b.disabled) {
      wrongBtns.push({ btn: b, index: i });
    }
  });
  
  if (wrongBtns.length < 1) return; /* Pas assez de mauvaises réponses à éliminer */
  
  /* Choisit une mauvaise réponse aléatoire à éliminer */
  var toRemove = wrongBtns[Math.floor(Math.random() * wrongBtns.length)];
  toRemove.btn.disabled   = true;
  toRemove.btn.style.opacity = '0.3'; /* Rend le bouton transparent */
  
  /* Gestion du coût */
  if (!helpFree) {
    /* Pas gratuit : coûte 5 points */
    score = Math.max(0, score - 5);
    $('score-val').textContent = score;
  }
  helpFree = false; /* La prochaine aide ne sera plus gratuite */
  helpUsed++;
  
  /* Désactive le bouton aide (une seule aide par question) */
  $('help-btn').disabled       = true;
  $('help-count').textContent  = 'Aide utilisée';
}

/*
  Vérifie la tentative de devinette du mot caché.
  Peut être appelée à tout moment pendant la partie.
*/
function checkGuess() {
  if (mysteryGuessed) return; /* Déjà trouvé */
  
  var val = $('guess-input').value.trim().toLowerCase();
  if (!val) return; /* Champ vide */
  
  var answer = currentQuiz.answer.toLowerCase();
  var fb     = $('guess-fb');
  guessAttempts++;
  
  /*
    Algorithme de correspondance flexible :
    - Correspondance exacte
    - La réponse contient ce que le joueur a tapé
    - Les premiers 70% du mot correspondent (tolérance aux fautes)
  */
  var isMatch = (val === answer) ||
                (answer.includes(val)) ||
                (val.length > 3 && answer.split(' ').some(function(word) {
                  return word.startsWith(val.substring(0, Math.max(3, Math.floor(val.length * 0.7))));
                }));
  
  if (isMatch) {
    /* ========== MOT TROUVÉ ! ========== */
    mysteryGuessed = true;
    
    /* Calcul du bonus : plus on trouve tôt, plus le bonus est grand */
    var bonus = Math.max(0, 80 - (guessAttempts * 15) + (piecesRevealed * 5));
    score += bonus;
    $('score-val').textContent = score;
    
    /* Message de succès */
    fb.className   = 'guess-fb ok';
    fb.textContent = '🎉 Bravo ! C\'est "' + currentQuiz.answer + '" ! +' + bonus + ' pts bonus !';
    
    /* Désactive le champ de saisie */
    $('guess-input').disabled = true;
    
    /* Révèle toutes les pièces restantes */
    for (var i = piecesRevealed; i < 12; i++) {
      revealPiece(i);
    }
    
    updateWordDisplay(); /* Affiche le mot en doré */
    playSound('end');
    confetti(); /* 🎊 */
    
    /* Fin du jeu après un court délai */
    setTimeout(endGame, 2000);
    
  } else {
    /* ========== MOT INCORRECT ========== */
    score = Math.max(0, score - 10); /* Pénalité : -10 pts */
    $('score-val').textContent = score;
    
    fb.className   = 'guess-fb bad';
    fb.textContent = '❌ Incorrect (tentative ' + guessAttempts + ') — -10 pts. Continuez !';
    
    $('guess-input').value = ''; /* Vide le champ */
    $('guess-input').focus();   /* Replace le curseur dans le champ */
    
    playSound('wrong');
  }
}

/*
  Termine la partie et affiche les résultats.
  Calcule les statistiques, les badges et sauvegarde le meilleur score.
*/
function endGame() {
  clearInterval(timerInt); /* Arrête le chronomètre */
  
  /* Calcul du pourcentage de réussite */
  var pct = Math.round((correct / 12) * 100);
  
  /* Détermine le trophée et le message selon le score */
  var trophy = '🥉';
  var title  = 'Continuez !';
  
  if (mysteryGuessed)  { trophy = '🎯'; title = 'Détective parfait !'; }
  else if (pct >= 90)  { trophy = '🏆'; title = 'Exceptionnel !'; }
  else if (pct >= 70)  { trophy = '🥇'; title = 'Excellent !'; }
  else if (pct >= 50)  { trophy = '🥈'; title = 'Bien joué !'; }
  
  /* Met à jour les éléments de l'écran de fin */
  $('end-trophy').textContent = trophy;
  $('end-title').textContent  = title;
  $('end-sub').textContent    = 'Mot caché : ' + currentQuiz.answer + ' | Difficulté : ' + selectedDiff;
  $('e-score').textContent    = score;
  $('e-pct').textContent      = pct + '%';
  $('e-correct').textContent  = correct + '/12';
  
  /* 
    localStorage : stockage persistant dans le navigateur.
    Les données restent même après fermeture du navigateur.
    
    localStorage.getItem(clé) → récupère une valeur
    localStorage.setItem(clé, valeur) → sauvegarde une valeur
    Les valeurs sont toujours des strings → parseInt() pour convertir en nombre
  */
  var lsKey = 'puzzle_best_' + selectedDiff;
  var prev  = parseInt(localStorage.getItem(lsKey) || '0');
  var best  = Math.max(prev, score);
  localStorage.setItem(lsKey, best); /* Sauvegarde le nouveau meilleur score */
  $('e-best').textContent = best;
  
  /* Sauvegarde dans le classement */
  var leaderboard = JSON.parse(localStorage.getItem('puzzle_lb') || '[]');
  leaderboard.push({
    score:  score,
    pct:    pct,
    diff:   selectedDiff,
    answer: currentQuiz.answer,
    date:   new Date().toLocaleDateString('fr-FR') /* Date au format français */
  });
  leaderboard.sort(function(a, b) { return b.score - a.score; }); /* Tri décroissant */
  leaderboard.splice(10); /* Garde seulement les 10 meilleurs */
  localStorage.setItem('puzzle_lb', JSON.stringify(leaderboard));
  
  /* Calcule les badges méritées */
  var badges = [];
  if (mysteryGuessed)                        badges.push('🎯 Détective');
  if (pct === 100)                           badges.push('💯 Sans faute');
  if (score > 100)                           badges.push('⭐ 100+ pts');
  if (guessAttempts === 1 && mysteryGuessed) badges.push('🔥 1er essai');
  if (helpUsed === 0)                        badges.push('💪 Sans aide');
  if (selectedDiff === 'hard')               badges.push('🔥 Mode Difficile');
  
  /* Génère le HTML des badges */
  $('end-badges').innerHTML = badges.map(function(b) {
    return '<span class="badge">' + b + '</span>';
  }).join('');
  
  show('end'); /* Affiche l'écran de résultats */
  
  /* Confettis si belle performance */
  if (mysteryGuessed || pct >= 70) confetti();
}

/*
  Affiche le récapitulatif de toutes les questions
  avec les réponses données et les bonnes réponses.
*/
function showReview() {
  var list = $('review-list');
  list.innerHTML = ''; /* Vide la liste */
  
  /* Pour chaque question dans l'historique */
  history.forEach(function(h, i) {
    var div = document.createElement('div');
    div.className = 'review-item';
    
    /* Icône selon le résultat */
    var icon = h.result === 'correct' ? '✅' :
               h.result === 'timeout' ? '⏱' : '❌';
    
    div.innerHTML = '<div class="review-q">' + icon + ' Q' + (i + 1) + ' : ' + h.q + '</div>';
    
    /* Crée la grille des options */
    var optGrid = document.createElement('div');
    optGrid.className = 'review-opts';
    
    h.opts.forEach(function(opt, j) {
      var optDiv = document.createElement('div');
      optDiv.className = 'review-opt';
      
      /* Couleur selon le rôle de cette option */
      if (j === h.ans)    optDiv.classList.add('r-correct'); /* Bonne réponse (toujours vert) */
      if (j === h.chosen && j !== h.ans) optDiv.classList.add('r-wrong'); /* Mauvais choix (rouge) */
      
      optDiv.textContent = opt;
      optGrid.appendChild(optDiv);
    });
    
    div.appendChild(optGrid);
    
    /* Message résumant le résultat */
    var meta = document.createElement('div');
    meta.className = 'review-meta';
    meta.textContent = h.result === 'correct' ? 'Bonne réponse +10 pts' :
                       h.result === 'timeout' ? 'Temps écoulé -10 pts' :
                       'Mauvaise réponse -10 pts';
    div.appendChild(meta);
    
    list.appendChild(div);
  });
  
  show('review');
}


/* ============================================================
   SECTION 7 : INITIALISATION
   
   Ce code s'exécute UNE SEULE FOIS au chargement de la page.
   Il met en place tous les écouteurs d'événements.
   ============================================================ */

/*
  Construit la grille de thèmes au chargement.
  (THEMES est déjà défini au-dessus)
*/
buildThemeGrid();

/*
  Écouteurs d'événements sur les boutons de difficulté.
  querySelectorAll('.diff-btn') retourne TOUS les boutons de difficulté.
  forEach parcourt chaque bouton et lui ajoute un événement de clic.
*/
document.querySelectorAll('.diff-btn').forEach(function(btn) {
  btn.onclick = function() {
    /* dataset.diff lit l'attribut data-diff du bouton HTML */
    selectedDiff = btn.dataset.diff;
    
    /* Retire 'selected' de tous les boutons */
    document.querySelectorAll('.diff-btn').forEach(function(b) {
      b.classList.remove('selected');
    });
    
    /* Ajoute 'selected' au bouton cliqué */
    btn.classList.add('selected');
  };
});

/*
  Bouton "Jouer" : démarre la partie.
*/
$('play-btn').onclick = function() {
  if (selectedMode === 'theme' && !selectedTheme) {
    alert('Veuillez choisir un thème !');
    return;
  }
  startGame();
};

/*
  Touche Entrée dans le champ de devinette.
  addEventListener('keydown', ...) écoute les touches du clavier.
  e.key === 'Enter' vérifie si c'est la touche Entrée.
*/
$('guess-input').addEventListener('keydown', function(e) {
  if (e.key === 'Enter') checkGuess();
});

/*
  Bouton Classement : affiche les meilleurs scores sauvegardés.
*/
$('lb-btn').onclick = function() {
  /* Récupère le classement depuis localStorage */
  var lb = JSON.parse(localStorage.getItem('puzzle_lb') || '[]');
  
  if (!lb.length) {
    alert('Aucun score encore ! Jouez d\'abord une partie.');
    return;
  }
  
  /* Médailles pour le podium */
  var medals = ['🥇', '🥈', '🥉'];
  
  /* Construit le HTML du classement */
  var html = '<div style="max-width:600px;margin:0 auto;padding:1.5rem">' +
             '<h2 style="margin-bottom:1rem;color:#e6edf3">🏆 Classement</h2>';
  
  lb.forEach(function(entry, i) {
    html += '<div style="background:#161b22;border:1px solid #30363d;border-radius:10px;' +
            'padding:.8rem 1rem;margin-bottom:.5rem;display:flex;align-items:center;gap:.8rem">' +
            '<span style="font-size:1.3rem;width:2rem">' + (medals[i] || '#' + (i + 1)) + '</span>' +
            '<div style="flex:1;color:#e6edf3">' +
              '<div style="font-weight:600">"' + entry.answer + '" — ' + entry.diff + '</div>' +
              '<div style="font-size:.75rem;color:#7d8590">' + entry.date + ' · ' + entry.pct + '% réussite</div>' +
            '</div>' +
            '<div style="font-weight:700;color:#f0b429">' + entry.score + ' pts</div>' +
            '</div>';
  });
  
  html += '<button onclick="document.getElementById(\'lb-overlay\').remove()" ' +
          'style="margin-top:1rem;padding:.6rem 1.5rem;background:#21262d;border:1.5px solid #30363d;' +
          'color:#e6edf3;border-radius:10px;cursor:pointer">← Retour</button></div>';
  
  /* Crée un overlay (superposition) par-dessus l'écran actuel */
  var overlay = document.createElement('div');
  overlay.id = 'lb-overlay';
  overlay.style.cssText = 'position:fixed;inset:0;background:#0d1117;z-index:100;overflow-y:auto';
  overlay.innerHTML = html;
  document.body.appendChild(overlay);
};

/*
  On indique dans la console que le script est prêt.
  La console (F12 dans le navigateur) est utile pour déboguer.
*/
console.log('🎮 Puzzle du Mot Caché - Script chargé avec succès !');
console.log('📁 Structure : index.html + style.css + game.js');
