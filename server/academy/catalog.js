'use strict';
// Academy curriculum. Each course is a structured syllabus built on widely taught standard curricula.
// The AI tutor teaches from this outline (title + focus of each unit); learners see titles in EN or FR.
// Entry format for units: 'English title|Titre français|focus sent to the tutor (English)'.

const DOMAINS = ['Languages', 'Math & Science', 'Technology & Coding', 'Business & Finance', 'Arts & Music',
  'Trades & Skills', 'Exam Prep', 'Kids & School', 'Health & Wellness', 'Teaching & Mentoring', 'Other'];

const RAW = [
  // ---------------------------------------------------------------- Languages
  ['english-a1', 'Languages', 'beginner', 'English for beginners (A1)|Anglais pour débutants (A1)',
    'First words, greetings and everyday sentences.|Premiers mots, salutations et phrases du quotidien.', [
      'Greetings and introductions|Salutations et présentations|hello, names, countries, polite phrases, the verb to be',
      'Numbers, days and time|Nombres, jours et heure|numbers 0-100, days, months, telling the time',
      'People and family|Les personnes et la famille|family words, possessives, describing people',
      'Daily routine|La routine quotidienne|present simple, daily verbs, frequency adverbs',
      'Food and shopping|Nourriture et achats|countable/uncountable nouns, prices, ordering food',
      'Places and directions|Lieux et directions|there is/are, prepositions of place, asking the way',
      'Likes, abilities and plans|Goûts, capacités et projets|like/love, can/can\'t, going to',
      'Simple conversations|Conversations simples|putting it all together in short dialogues',
    ]],
  ['english-b1', 'Languages', 'intermediate', 'English for everyday life (B1)|Anglais du quotidien (B1)',
    'Speak and write clearly about familiar topics.|Parler et écrire clairement sur des sujets familiers.', [
      'Past experiences|Expériences passées|past simple vs present perfect, narrating events',
      'Future plans and predictions|Projets et prévisions|will, going to, present continuous for plans',
      'Describing and comparing|Décrire et comparer|comparatives, superlatives, adjectives order',
      'Advice, rules and obligations|Conseils, règles et obligations|should, must, have to, might',
      'Conditionals|Les conditionnels|zero, first and second conditional',
      'Reading and summarising|Lire et résumer|reading strategies, main ideas, summarising',
      'Writing emails and messages|Écrire des e-mails et messages|formal vs informal register, structure',
      'Speaking with confidence|Parler avec assurance|opinions, agreeing/disagreeing, fluency practice',
    ]],
  ['french-a1', 'Languages', 'beginner', 'French for beginners (A1)|Français pour débutants (A1)',
    'Basic French for daily situations.|Bases du français pour la vie de tous les jours.', [
      'Bonjour: greetings|Bonjour : salutations|greetings, introductions, être and avoir',
      'Numbers and the alphabet|Nombres et alphabet|numbers, alphabet, spelling names, pronunciation',
      'Articles and gender|Articles et genre|le/la/les, un/une/des, gender and plural',
      'Family and description|Famille et description|adjective agreement, possessives, describing people',
      'Daily life and -er verbs|Vie quotidienne et verbes en -er|regular -er verbs, present tense, negation',
      'Food, shops and prices|Nourriture, magasins et prix|partitive articles, ordering, prices',
      'Places and going out|Lieux et sorties|aller, prepositions, near future',
    ]],

  // ---------------------------------------------------------------- Math & Science
  ['math-foundations', 'Math & Science', 'beginner', 'Math foundations|Fondations des mathématiques',
    'Numbers, fractions, percentages and problem solving.|Nombres, fractions, pourcentages et résolution de problèmes.', [
      'Whole numbers and operations|Nombres entiers et opérations|place value, four operations, order of operations',
      'Fractions|Les fractions|equivalent fractions, adding, subtracting, multiplying, dividing',
      'Decimals|Les nombres décimaux|decimal place value, operations, converting with fractions',
      'Percentages|Les pourcentages|percent of a number, increase/decrease, discounts and interest',
      'Ratio and proportion|Rapports et proportions|ratios, rates, direct proportion, scale',
      'Measurement and units|Mesures et unités|length, mass, volume, time, unit conversions',
      'Word problems|Problèmes à énoncé|translating words to math, strategy, checking answers',
      'Introduction to data|Introduction aux données|tables, bar charts, mean, median, mode',
    ]],
  ['algebra-1', 'Math & Science', 'intermediate', 'Algebra I|Algèbre I',
    'Expressions, equations, functions and graphs.|Expressions, équations, fonctions et graphiques.', [
      'Variables and expressions|Variables et expressions|simplifying, like terms, substitution',
      'Linear equations|Équations linéaires|solving one-variable equations, checking solutions',
      'Inequalities|Inéquations|solving and graphing on a number line',
      'Linear functions and graphs|Fonctions linéaires et graphes|slope, intercept, plotting, equation of a line',
      'Systems of equations|Systèmes d\'équations|substitution, elimination, graphing',
      'Exponents and polynomials|Exposants et polynômes|laws of exponents, adding and multiplying polynomials',
      'Factoring|Factorisation|common factor, trinomials, difference of squares',
      'Quadratic equations|Équations du second degré|factoring, completing the square, quadratic formula',
    ]],
  ['physics-mechanics', 'Math & Science', 'intermediate', 'Physics: motion and forces|Physique : mouvement et forces',
    'Kinematics, Newton\'s laws, energy.|Cinématique, lois de Newton, énergie.', [
      'Measurement and vectors|Mesures et vecteurs|SI units, significant figures, scalars and vectors',
      'Motion in one dimension|Mouvement rectiligne|speed, velocity, acceleration, graphs',
      'Free fall and projectiles|Chute libre et projectiles|g, equations of motion, simple projectile',
      'Newton\'s laws|Lois de Newton|inertia, F=ma, action-reaction, free-body diagrams',
      'Friction and circular motion|Frottement et mouvement circulaire|friction, centripetal force',
      'Work, energy and power|Travail, énergie et puissance|kinetic and potential energy, conservation',
      'Momentum and collisions|Quantité de mouvement et collisions|momentum, impulse, elastic and inelastic collisions',
    ]],
  ['chemistry-basics', 'Math & Science', 'beginner', 'Chemistry basics|Bases de la chimie',
    'Matter, atoms, the periodic table and reactions.|Matière, atomes, tableau périodique et réactions.', [
      'Matter and its states|La matière et ses états|states, physical vs chemical change, mixtures',
      'Atoms and elements|Atomes et éléments|protons, neutrons, electrons, atomic number',
      'The periodic table|Le tableau périodique|groups, periods, trends, metals and non-metals',
      'Chemical bonding|Liaisons chimiques|ionic, covalent, simple molecules',
      'Chemical reactions|Réactions chimiques|writing and balancing equations, types of reaction',
      'The mole and calculations|La mole et les calculs|molar mass, simple stoichiometry',
      'Acids, bases and pH|Acides, bases et pH|pH scale, neutralisation, indicators',
    ]],
  ['biology-basics', 'Math & Science', 'beginner', 'Biology basics|Bases de la biologie',
    'Cells, genetics, body systems and ecology.|Cellules, génétique, systèmes du corps et écologie.', [
      'Characteristics of living things|Caractéristiques du vivant|life processes, classification',
      'The cell|La cellule|plant and animal cells, organelles, microscopes',
      'Cell division and growth|Division et croissance cellulaire|mitosis, growth, specialised cells',
      'Genetics and heredity|Génétique et hérédité|DNA, genes, inheritance, Punnett squares',
      'Human body systems|Systèmes du corps humain|digestive, circulatory, respiratory systems',
      'Ecosystems|Écosystèmes|food chains, energy flow, biodiversity',
      'Evolution and adaptation|Évolution et adaptation|natural selection, adaptation, evidence',
    ]],

  // ---------------------------------------------------------------- Technology & Coding
  ['digital-literacy', 'Technology & Coding', 'beginner', 'Digital literacy|Culture numérique',
    'Use computers, phones and the internet safely.|Utiliser ordinateurs, téléphones et internet en sécurité.', [
      'Devices and basics|Appareils et bases|hardware, software, files and folders',
      'Using the internet|Utiliser internet|browsers, searching well, judging sources',
      'Email and messaging|E-mail et messagerie|writing good emails, etiquette',
      'Passwords and privacy|Mots de passe et vie privée|strong passwords, two-step login, personal data',
      'Online scams and safety|Arnaques et sécurité en ligne|phishing, fake offers, safe habits',
      'Office tools|Outils bureautiques|documents, spreadsheets, presentations basics',
    ]],
  ['python-beginner', 'Technology & Coding', 'beginner', 'Python for beginners|Python pour débutants',
    'Learn to program from zero with Python.|Apprendre à programmer de zéro avec Python.', [
      'What is programming?|Qu\'est-ce que programmer ?|algorithms, running a first program, print',
      'Variables and types|Variables et types|numbers, strings, input, type conversion',
      'Decisions with if|Décisions avec if|booleans, comparison, if/elif/else',
      'Loops|Boucles|for, while, range, loop patterns',
      'Lists and dictionaries|Listes et dictionnaires|indexing, methods, iterating',
      'Functions|Fonctions|defining, parameters, return values, scope',
      'Files and errors|Fichiers et erreurs|reading/writing text files, try/except',
      'A small project|Un petit projet|build a simple program combining everything',
    ]],
  ['web-basics', 'Technology & Coding', 'beginner', 'Web basics: HTML, CSS, JavaScript|Bases du web : HTML, CSS, JavaScript',
    'Build a simple web page from scratch.|Créer une page web simple de zéro.', [
      'How the web works|Comment fonctionne le web|browsers, servers, URLs, HTML/CSS/JS roles',
      'HTML structure|Structure HTML|tags, headings, lists, links, images, forms',
      'CSS styling|Style CSS|selectors, colours, box model, fonts',
      'Layout with Flexbox|Mise en page avec Flexbox|flex container and items, responsive basics',
      'JavaScript basics|Bases de JavaScript|variables, functions, conditions, loops',
      'The DOM and events|Le DOM et les événements|selecting elements, click events, updating the page',
      'A small interactive page|Une petite page interactive|build a mini project (e.g. a to-do list)',
    ]],

  // ---------------------------------------------------------------- Business & Finance
  ['business-startup', 'Business & Finance', 'beginner', 'Starting a small business|Lancer une petite entreprise',
    'From idea to first customers.|De l\'idée aux premiers clients.', [
      'Finding a good idea|Trouver une bonne idée|problems worth solving, local demand',
      'Know your customer|Connaître son client|customer segments, simple interviews',
      'Pricing and costs|Prix et coûts|fixed and variable costs, margin, break-even',
      'A simple business plan|Un plan d\'affaires simple|one-page plan, goals, resources',
      'Marketing basics|Bases du marketing|value proposition, channels, word of mouth',
      'Managing money|Gérer l\'argent|cash flow, separating personal and business money',
      'Records and legal basics|Registres et bases légales|keeping records, registration (general guidance, check local law)',
    ]],
  ['personal-finance', 'Business & Finance', 'beginner', 'Personal finance|Finances personnelles',
    'Budgeting, saving and avoiding debt traps.|Budget, épargne et éviter le piège de la dette.', [
      'Income and spending|Revenus et dépenses|tracking money in and out',
      'Budgeting|Établir un budget|needs vs wants, simple budgeting methods',
      'Saving and emergency funds|Épargne et fonds d\'urgence|goals, how much to save, where to keep it',
      'Debt and interest|Dette et intérêts|simple vs compound interest, good vs bad debt',
      'Protecting your money|Protéger son argent|scams, insurance basics, mobile money safety',
      'Investing basics|Bases de l\'investissement|risk, return, diversification (educational, not advice)',
    ]],
  ['accounting-basics', 'Business & Finance', 'intermediate', 'Accounting basics|Bases de la comptabilité',
    'Record transactions and read simple statements.|Enregistrer les opérations et lire des états simples.', [
      'What accounting does|À quoi sert la comptabilité|purpose, users, assets/liabilities/equity',
      'The accounting equation|L\'équation comptable|assets = liabilities + equity with examples',
      'Debits and credits|Débits et crédits|double entry, journal entries',
      'Ledgers and trial balance|Grand livre et balance|posting, trial balance',
      'Income statement|Compte de résultat|revenue, expenses, profit',
      'Balance sheet|Bilan|reading and building a simple balance sheet',
    ]],

  // ---------------------------------------------------------------- Arts & Music
  ['music-theory', 'Arts & Music', 'beginner', 'Music theory basics|Bases de la théorie musicale',
    'Read, understand and write simple music.|Lire, comprendre et écrire de la musique simple.', [
      'Sound, pitch and rhythm|Son, hauteur et rythme|pitch, beat, tempo, note values',
      'Reading the staff|Lire la portée|clefs, note names, ledger lines',
      'Rhythm and time signatures|Rythme et mesures|2/4, 3/4, 4/4, rests, counting',
      'Scales and keys|Gammes et tonalités|major scale, key signatures',
      'Intervals|Intervalles|measuring distance between notes',
      'Chords and harmony|Accords et harmonie|triads, common progressions',
    ]],
  ['drawing-basics', 'Arts & Music', 'beginner', 'Drawing basics|Bases du dessin',
    'Seeing shapes, light and proportion.|Voir les formes, la lumière et les proportions.', [
      'Seeing and sketching|Observer et esquisser|line, shape, observational drawing',
      'Basic shapes and form|Formes de base et volume|breaking objects into simple forms',
      'Proportion and perspective|Proportions et perspective|measuring, one-point perspective',
      'Light and shadow|Lumière et ombre|value, shading techniques',
      'Drawing people|Dessiner des personnes|proportions of the figure, gesture',
      'Composition|Composition|arranging elements, focal point',
    ]],
  ['creative-writing', 'Arts & Music', 'intermediate', 'Creative writing|Écriture créative',
    'Tell stories that people want to read.|Raconter des histoires qui donnent envie d\'être lues.', [
      'Finding ideas|Trouver des idées|observation, prompts, notebooks',
      'Character|Personnages|desires, flaws, voice',
      'Setting and detail|Cadre et détails|sensory description, show don\'t tell',
      'Plot and structure|Intrigue et structure|beginning, conflict, climax, resolution',
      'Dialogue|Dialogue|natural speech, tags, subtext',
      'Revising|Réviser|editing for clarity, cutting, feedback',
    ]],

  // ---------------------------------------------------------------- Trades & Skills
  ['sewing-basics', 'Trades & Skills', 'beginner', 'Sewing basics|Bases de la couture',
    'Hand and machine sewing for simple garments.|Couture à la main et à la machine pour vêtements simples.', [
      'Tools and materials|Outils et matières|needles, thread, fabrics, safety',
      'Measuring|Prendre les mesures|body measurements, using a tape',
      'Hand stitches|Points à la main|running, back, hem, button sewing',
      'Using a sewing machine|Utiliser la machine à coudre|threading, tension, straight seams',
      'Patterns and cutting|Patrons et coupe|reading a pattern, cutting accurately',
      'Making a simple garment|Confectionner un vêtement simple|assembling, finishing, fitting',
    ]],
  ['cooking-fundamentals', 'Trades & Skills', 'beginner', 'Cooking fundamentals|Fondamentaux de la cuisine',
    'Kitchen safety, techniques and balanced meals.|Sécurité en cuisine, techniques et repas équilibrés.', [
      'Kitchen safety and hygiene|Sécurité et hygiène en cuisine|hand washing, cross-contamination, safe temperatures',
      'Knife skills and prep|Maniement du couteau et préparation|safe cutting, mise en place',
      'Heat and cooking methods|Chaleur et modes de cuisson|boil, steam, fry, roast, grill',
      'Flavour and seasoning|Saveurs et assaisonnement|salt, acid, spices, balancing taste',
      'Staples: grains and legumes|Bases : céréales et légumineuses|cooking rice, beans, cassava, etc.',
      'Planning meals|Planifier les repas|balanced plates, budget, storage',
    ]],
  ['carpentry-basics', 'Trades & Skills', 'beginner', 'Basic carpentry|Menuiserie de base',
    'Measure, cut and join wood safely.|Mesurer, couper et assembler le bois en sécurité.', [
      'Safety first|La sécurité d\'abord|protective gear, safe workspace',
      'Wood types and tools|Types de bois et outils|hardwood/softwood, hand tools',
      'Measuring and marking|Mesurer et tracer|accuracy, square, marking lines',
      'Cutting and planing|Couper et raboter|sawing, planing, sanding',
      'Joining wood|Assembler le bois|nails, screws, glue, simple joints',
      'A first project|Un premier projet|build a simple stool or shelf',
    ]],

  // ---------------------------------------------------------------- Exam Prep
  ['study-skills', 'Exam Prep', 'beginner', 'Study skills and exam technique|Méthodes de travail et technique d\'examen',
    'Learn better, remember more, manage exam stress.|Mieux apprendre, mieux retenir, gérer le stress.', [
      'How learning works|Comment on apprend|attention, memory, myths about studying',
      'Planning your revision|Planifier ses révisions|timetables, priorities, breaks',
      'Active recall and spacing|Rappel actif et répétition espacée|flashcards, self-testing',
      'Note-taking|Prise de notes|summaries, mind maps, Cornell method',
      'Exam technique|Technique d\'examen|reading questions, time management, checking work',
      'Handling stress|Gérer le stress|calming techniques, sleep, routines',
    ]],
  ['exam-math-secondary', 'Exam Prep', 'intermediate', 'Secondary school math revision|Révision de mathématiques (secondaire)',
    'Core secondary topics, with exam-style practice.|Notions clés du secondaire, avec entraînement type examen.', [
      'Arithmetic and fractions|Arithmétique et fractions|core operations, fractions, percentages',
      'Algebra essentials|Essentiels d\'algèbre|expressions, equations, inequalities',
      'Geometry and trigonometry|Géométrie et trigonométrie|angles, triangles, Pythagoras, sin/cos/tan',
      'Functions and graphs|Fonctions et graphes|linear and quadratic functions',
      'Statistics and probability|Statistiques et probabilités|averages, simple probability',
      'Past-paper practice|Entraînement sur anciens sujets|exam-style problems and marking logic',
    ]],
  ['exam-french-writing', 'Exam Prep', 'intermediate', 'French writing for exams|Expression écrite en français pour les examens',
    'Structure, grammar and style for essays.|Structure, grammaire et style pour la rédaction.', [
      'Understanding the question|Comprendre le sujet|analysing prompts, planning',
      'Paragraphs and structure|Paragraphes et structure|introduction, development, conclusion',
      'Grammar essentials|Grammaire essentielle|agreement, tenses, common errors',
      'Vocabulary and style|Vocabulaire et style|precision, connectors, register',
      'Types of text|Types de textes|narrative, argumentative, descriptive',
      'Timed practice|Entraînement chronométré|writing and self-correcting under time',
    ]],

  // ---------------------------------------------------------------- Kids & School
  ['primary-math', 'Kids & School', 'beginner', 'Primary school math|Mathématiques du primaire',
    'Counting, adding, subtracting, shapes — with games.|Compter, additionner, soustraire, formes — par le jeu.', [
      'Counting and numbers|Compter et nombres|counting to 100, comparing numbers',
      'Addition|Addition|adding small numbers, number bonds',
      'Subtraction|Soustraction|taking away, checking with addition',
      'Multiplication tables|Tables de multiplication|skip counting, times tables',
      'Shapes and patterns|Formes et motifs|2D shapes, patterns',
      'Time and money|L\'heure et la monnaie|reading clocks, coins and notes',
    ]],
  ['primary-reading', 'Kids & School', 'beginner', 'Learning to read|Apprendre à lire',
    'Sounds, letters, words and short stories.|Sons, lettres, mots et petites histoires.', [
      'Letters and sounds|Lettres et sons|alphabet, letter sounds',
      'Blending sounds|Assembler les sons|reading simple words',
      'Common words|Mots fréquents|sight words, short sentences',
      'Reading short stories|Lire de courtes histoires|fluency, understanding',
      'Writing words and sentences|Écrire mots et phrases|spelling, capital letters, full stops',
    ]],
  ['kids-science', 'Kids & School', 'beginner', 'Science for curious kids|La science pour enfants curieux',
    'Simple, safe experiments and big questions.|Expériences simples et sûres, et grandes questions.', [
      'Living things|Les êtres vivants|plants, animals, habitats',
      'The human body|Le corps humain|senses, bones, healthy habits',
      'Matter and materials|Matière et matériaux|solid, liquid, gas, properties',
      'Weather and water|Météo et eau|water cycle, weather',
      'Earth and space|La Terre et l\'espace|day and night, seasons, the Moon',
      'Simple experiments|Expériences simples|safe at-home experiments with adult supervision',
    ]],

  // ---------------------------------------------------------------- Health & Wellness
  ['nutrition-basics', 'Health & Wellness', 'beginner', 'Nutrition basics|Bases de la nutrition',
    'General healthy-eating knowledge (not medical advice).|Connaissances générales de nutrition (pas un avis médical).', [
      'Food groups and nutrients|Groupes d\'aliments et nutriments|carbohydrates, protein, fats, vitamins',
      'Balanced meals|Repas équilibrés|plate model, using local foods',
      'Water and hydration|Eau et hydratation|needs, signs of dehydration',
      'Reading food labels|Lire les étiquettes|ingredients, sugar, salt',
      'Food safety|Sécurité alimentaire|storage, hygiene, avoiding contamination',
      'Eating for different ages|Manger selon l\'âge|children, adults, general principles',
    ]],
  ['first-aid-basics', 'Health & Wellness', 'beginner', 'First aid basics|Premiers secours de base',
    'What to do in common emergencies until help arrives.|Que faire dans les urgences courantes avant l\'arrivée des secours.', [
      'Staying safe and calling for help|Rester en sécurité et appeler les secours|scene safety, emergency numbers, calm communication',
      'Bleeding and wounds|Saignements et plaies|pressure, cleaning, dressings',
      'Burns|Brûlures|cool running water, when to seek care',
      'Choking|Étouffement|recognising choking, back blows and abdominal thrusts',
      'Fainting and heat illness|Malaise et coup de chaleur|recognising and responding',
      'CPR overview|Aperçu de la réanimation|why training in person matters, steps overview',
    ]],
  ['mental-wellbeing', 'Health & Wellness', 'beginner', 'Everyday mental wellbeing|Bien-être mental au quotidien',
    'Understanding stress, sleep and healthy habits.|Comprendre le stress, le sommeil et les bonnes habitudes.', [
      'Emotions and stress|Émotions et stress|what stress is, normal reactions',
      'Sleep|Le sommeil|why sleep matters, healthy routines',
      'Movement and routine|Mouvement et routine|activity, daily structure',
      'Connection and support|Liens et soutien|talking to others, asking for help',
      'Calming skills|Techniques d\'apaisement|breathing, grounding, journaling',
      'When to seek help|Quand demander de l\'aide|warning signs, talking to a professional',
    ]],

  // ---------------------------------------------------------------- Added modules
  ['chinese-a1', 'Languages', 'beginner', 'Chinese (Mandarin) for beginners (A1)|Chinois (mandarin) pour débutants (A1)',
    'Pronunciation, tones, first characters and daily phrases.|Prononciation, tons, premiers caractères et phrases du quotidien.', [
      'Pinyin and the four tones|Le pinyin et les quatre tons|initials, finals, tone marks, tone practice with minimal pairs',
      'Greetings and introductions|Salutations et présentations|nihao, names, nationalities, polite phrases, basic sentence order',
      'Numbers, dates and money|Nombres, dates et argent|numbers 1-100, days, months, prices, measure words introduction',
      'Family and people|Famille et personnes|family terms, de for possession, describing people',
      'Food and ordering|Nourriture et commandes|common foods, want/would like, ordering and paying',
      'Places and directions|Lieux et directions|location words, zai, asking and giving simple directions',
      'First characters|Premiers caractères|stroke order, radicals, 30 very common characters and how to remember them',
      'Everyday conversations|Conversations du quotidien|putting phrases together in short dialogues, listening practice',
    ]],
  ['spanish-a1', 'Languages', 'beginner', 'Spanish for beginners (A1)|Espagnol pour débutants (A1)',
    'First words, greetings and everyday sentences.|Premiers mots, salutations et phrases du quotidien.', [
      'Alphabet, sounds and greetings|Alphabet, sons et salutations|pronunciation rules, greetings, names, polite phrases',
      'Ser and estar|Ser et estar|present tense of ser and estar, when to use each',
      'Numbers, days and time|Nombres, jours et heure|numbers 0-100, days, months, telling the time',
      'Family and describing people|Famille et description|gender and number of nouns and adjectives, possessives',
      'Regular verbs in the present|Verbes réguliers au présent|-ar, -er, -ir verbs, daily routine',
      'Food, shopping and prices|Nourriture, achats et prix|ordering food, quantities, prices, gustar',
      'Places and directions|Lieux et directions|hay, prepositions of place, asking the way, ir a + infinitive',
      'Everyday conversations|Conversations du quotidien|short dialogues at a shop, cafe and with new people',
    ]],
  ['ai-literacy', 'Technology & Coding', 'beginner', 'Understanding Artificial Intelligence|Comprendre l\'intelligence artificielle',
    'What AI is, how it works, how to use it well and safely.|Ce qu\'est l\'IA, comment elle fonctionne, comment l\'utiliser bien et en sécurité.', [
      'What is AI?|Qu\'est-ce que l\'IA ?|intelligence vs automation, examples in daily life, a short honest history',
      'How machines learn|Comment les machines apprennent|data, patterns, training, prediction explained without maths',
      'Chatbots and language models|Chatbots et modèles de langage|how they generate text, why they can be wrong, hallucinations',
      'Using AI well: asking good questions|Bien utiliser l\'IA : poser de bonnes questions|clear prompts, giving context, checking answers, iterating',
      'AI for study and work|L\'IA pour étudier et travailler|summarising, drafting, translating, planning, with human review',
      'Risks, privacy and ethics|Risques, vie privée et éthique|bias, personal data, deepfakes, scams, responsible use',
      'AI and jobs|L\'IA et les métiers|tasks that change, skills that remain valuable, how to prepare',
    ]],
  ['office-skills', 'Technology & Coding', 'beginner', 'Computer skills for work (Word, Excel, email)|Informatique au travail (Word, Excel, e-mail)',
    'Documents, spreadsheets and professional email.|Documents, tableurs et e-mail professionnel.', [
      'The computer, files and folders|L\'ordinateur, fichiers et dossiers|operating system basics, saving, organising, backups',
      'Word processing basics|Traitement de texte|typing, formatting, styles, tables, saving as PDF',
      'Writing a professional document|Rédiger un document professionnel|letters, CV, reports, layout and proofreading',
      'Spreadsheets: first steps|Tableur : premiers pas|cells, rows, columns, entering data, simple formatting',
      'Formulas and functions|Formules et fonctions|sum, average, min, max, if, cell references',
      'Charts and simple analysis|Graphiques et analyse simple|making a chart, sorting, filtering, reading results',
      'Email and online safety|E-mail et sécurité en ligne|writing good emails, attachments, spotting phishing, passwords',
      'Presentations|Présentations|slides that communicate, structure, images, delivering a talk',
    ]],
  ['video-editing', 'Arts & Music', 'beginner', 'Video editing (montage) for beginners|Montage vidéo pour débutants',
    'Plan, cut and finish a clear video with sound and titles.|Préparer, couper et finaliser une vidéo claire avec son et titres.', [
      'How video works|Comment fonctionne la vidéo|frames, resolution, aspect ratio, formats, file sizes',
      'Planning and filming|Préparer et filmer|story idea, shot types, light, steady shots, clean audio',
      'The editing workspace|L\'espace de montage|importing, timeline, tracks, playback, saving a project',
      'Cutting and pacing|Couper et rythmer|trimming, cuts, rhythm, removing mistakes, transitions that help',
      'Sound and music|Son et musique|dialogue levels, background music, noise, using only music you have the right to use',
      'Titles, text and colour|Titres, texte et couleur|readable titles, subtitles, simple colour correction',
      'Exporting and sharing|Exporter et partager|export settings for phone and web, compression, thumbnails',
      'A complete mini project|Un mini projet complet|from idea to finished one-minute video',
    ]],
  ['screen-printing', 'Trades & Skills', 'beginner', 'Screen printing (sérigraphie)|Sérigraphie',
    'Design, prepare a screen and print on fabric and paper.|Concevoir, préparer un cadre et imprimer sur tissu et papier.', [
      'What is screen printing?|Qu\'est-ce que la sérigraphie ?|how the process works, products, small business uses',
      'Tools, materials and safety|Outils, matériel et sécurité|screens, mesh count, squeegee, inks, emulsion, ventilation, protective gear, safe waste disposal',
      'Preparing a design|Préparer un motif|simple one-colour designs, contrast, positive film, sizes',
      'Coating and exposing a screen|Enduire et insoler un cadre|emulsion coating, drying, exposure, washing out, common faults',
      'Preparing the print station|Préparer le poste d\'impression|registration, off-contact, ink amount, test prints',
      'Printing technique|Technique d\'impression|pressure, angle, flooding, clean prints, printing on T-shirts and paper',
      'Curing, cleaning and fixing faults|Fixation, nettoyage et défauts|heat curing, washing screens, reclaiming, troubleshooting',
      'Pricing and starting small|Fixer ses prix et démarrer|costing materials and time, pricing, first customers',
    ]],
  ['lesson-planning', 'Teaching & Mentoring', 'intermediate', 'Preparing a course and a lesson|Préparer un cours et une leçon',
    'For teachers: plan clear lessons and a coherent course.|Pour les enseignants : planifier des leçons claires et un cours cohérent.', [
      'Know your learners|Connaître ses apprenants|levels, needs, prior knowledge, motivation',
      'Learning objectives|Objectifs d\'apprentissage|writing clear, measurable objectives, from knowing to applying',
      'Designing a course|Concevoir un cours|course outline, sequencing, pacing over weeks, prerequisites',
      'Structuring a lesson|Structurer une leçon|opening, presentation, practice, check, closing, timing',
      'Explaining well|Bien expliquer|examples, analogies, step by step, questioning, avoiding overload',
      'Activities and practice|Activités et pratique|exercises, group work, feedback, differentiation',
      'Assessment and feedback|Évaluation et retours|quizzes, rubrics, marking fairly, useful comments',
      'Classroom management|Gestion de classe|routines, attention, behaviour, inclusion',
      'Reflecting and improving|Réfléchir et s\'améliorer|learning from results, adjusting the next lesson',
    ]],
  ['learner-mentoring', 'Teaching & Mentoring', 'intermediate', 'Guiding a learner from start to success|Accompagner un élève du début à la réussite',
    'For mentors and coaches: support a learner step by step.|Pour les accompagnateurs : soutenir un élève pas à pas.', [
      'The role of a mentor|Le rôle de l\'accompagnateur|supporting vs doing for them, boundaries, trust',
      'First meeting and diagnosis|Premier entretien et diagnostic|understanding situation, strengths, gaps, expectations',
      'Setting goals and a plan|Fixer des objectifs et un plan|SMART goals, milestones, a weekly routine',
      'Building study habits|Construire de bonnes habitudes d\'étude|time management, focus, revision methods, sleep and health',
      'Motivation and confidence|Motivation et confiance|praise that works, handling failure, growth mindset',
      'Following progress|Suivre les progrès|checkpoints, simple records, adjusting the plan',
      'Working with parents and teachers|Travailler avec parents et enseignants|communication, shared goals, respecting privacy',
      'Safeguarding and ethics|Protection et éthique|protecting learners, confidentiality, knowing your limits, when to refer',
      'Finishing well|Bien terminer|celebrating results, next steps, independence',
    ]],

  // ---------------------------------------------------------------- Other
  ['critical-thinking', 'Other', 'intermediate', 'Critical thinking|Esprit critique',
    'Reason clearly and spot weak arguments.|Raisonner clairement et repérer les arguments faibles.', [
      'What is an argument?|Qu\'est-ce qu\'un argument ?|claims, reasons, evidence',
      'Common fallacies|Sophismes courants|ad hominem, false dilemma, etc.',
      'Evaluating sources|Évaluer les sources|credibility, bias, checking facts',
      'Numbers and statistics|Chiffres et statistiques|misleading graphs, correlation vs causation',
      'Making decisions|Prendre des décisions|weighing options, thinking about risk',
    ]],
  ['public-speaking', 'Other', 'beginner', 'Public speaking|Prise de parole en public',
    'Speak clearly and confidently to any audience.|Parler clairement et avec assurance devant tout public.', [
      'Overcoming nerves|Vaincre le trac|understanding fear, preparation, breathing',
      'Structuring a talk|Structurer un discours|opening, key points, closing',
      'Voice and body language|Voix et langage corporel|pace, volume, posture, eye contact',
      'Storytelling and examples|Récit et exemples|making ideas memorable',
      'Handling questions|Gérer les questions|listening, answering, staying calm',
    ]],
];

function build() {
  const bySlug = {};
  const list = RAW.map(([id, domain, level, title, summary, units]) => {
    const [titleEn, titleFr] = title.split('|');
    const [sumEn, sumFr] = summary.split('|');
    const us = units.map((u, i) => {
      const [en, fr, focus] = u.split('|');
      if (!en || !fr || !focus) throw new Error(`catalog: bad unit ${id}#${i}`);
      return { index: i, title: { en, fr }, focus };
    });
    const c = { id, domain, level, title: { en: titleEn, fr: titleFr }, summary: { en: sumEn, fr: sumFr }, units: us };
    if (!DOMAINS.includes(domain)) throw new Error(`catalog: bad domain ${id}`);
    if (bySlug[id]) throw new Error(`catalog: duplicate ${id}`);
    bySlug[id] = c;
    return c;
  });
  return { list, bySlug };
}

const { list: COURSES, bySlug: COURSE_BY_ID } = build();

// Language courses: the language the audio button should speak (BCP-47), used by the app's text-to-speech.
const SPEECH = { 'english-a1': 'en-US', 'english-b1': 'en-US', 'french-a1': 'fr-FR', 'chinese-a1': 'zh-CN', 'spanish-a1': 'es-ES' };
for (const c of COURSES) c.speech = SPEECH[c.id] || null;

// Virtual teacher persona per domain: a first name only. Always presented as a virtual teacher, never as a real person.
const TEACHERS = {
  'Languages': 'Afi', 'Math & Science': 'Joseph', 'Technology & Coding': 'Jean', 'Business & Finance': 'Koffi',
  'Arts & Music': 'Sènami', 'Trades & Skills': 'Donatien', 'Exam Prep': 'Gildas', 'Kids & School': 'Rosine',
  'Health & Wellness': 'Nadège', 'Teaching & Mentoring': 'Armand', 'Other': 'Florent',
};
for (const c of COURSES) c.teacher = TEACHERS[c.domain] || 'Florent';
// Gender of each virtual teacher (picks the small avatar and matches the voice below): 'f' or 'm'.
const FEMALE_TEACHERS = new Set(['Afi', 'Sènami', 'Rosine', 'Nadège']);
for (const c of COURSES) c.teacherGender = FEMALE_TEACHERS.has(c.teacher) ? 'f' : 'm';
// A steady voice per teacher (names of Gemini prebuilt voices): the learner always hears the same "person" for a given teacher.
const VOICES = { Afi: 'Kore', Joseph: 'Charon', Jean: 'Orus', Koffi: 'Fenrir', 'Sènami': 'Aoede', Donatien: 'Puck', Gildas: 'Orus', Rosine: 'Leda', 'Nadège': 'Zephyr', Armand: 'Charon', Florent: 'Orus' };
const voiceFor = (teacherName) => VOICES[teacherName] || 'Kore';

// Public shape (no tutor-only fields).
function publicCourse(c, withUnits) {
  const base = { id: c.id, domain: c.domain, level: c.level, title: c.title, summary: c.summary, unit_count: c.units.length, speech: c.speech || null, teacher: c.teacher, teacher_gender: c.teacherGender };
  if (withUnits) base.units = c.units.map((u) => ({ index: u.index, title: u.title }));
  return base;
}

module.exports = { DOMAINS, COURSES, COURSE_BY_ID, publicCourse, voiceFor };
