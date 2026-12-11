'use strict';
// Learning Local Academy: catalog, course subscriptions paid in Pi, daily lesson reminders, AI tutor chat, unit quizzes and progress.
// Loaded before app.js; app.js calls LLAcademy.init(ctx) and merges LLAcademy.routes() into its router.
(function () {
  const S = {
    en: {
      title: 'Academy', sub: 'Subscribe to a course, pay once in Pi, and an AI teacher guides you every day until you finish.',
      ai_note: 'Your tutor is an AI. It teaches slowly, checks your understanding and can make mistakes: use "Report" if something looks wrong.',
      buying: 'Opening Pi…',
      my_courses: 'My courses', units: 'units', level_beginner: 'Beginner', level_intermediate: 'Intermediate', level_advanced: 'Advanced',
      start: 'Start learning', continue: 'Continue', syllabus: 'Course outline', back_academy: '← Academy',
      type_here: 'Write your answer or question…', send: 'Send', tutor_thinking: 'Your tutor is thinking…',
      begin_unit: 'Start this unit', begin_msg: 'Hello! I am ready to start this unit.',
      quiz: 'Unit quiz', quiz_cost: 'costs', quiz_title: 'Unit quiz', submit_quiz: 'Check my answers', score: 'Your score', passed: 'Unit mastered. Well done!',
      not_yet: 'Not yet. Review the unit with your tutor, then try again.', next_unit: 'Next unit', try_again: 'Back to the lesson',
      report: 'Report', report_ask: 'What is wrong with this answer? (optional)', reported: 'Thank you. We will review this answer.',
      sign_in_needed: 'Sign in with Pi to study with the tutor.', sign_in: 'Sign in',
      course_done: 'Course completed. Congratulations!',
      open_in_pi: 'Open this app in Pi Browser to pay.', paid_ok: 'Payment received.', pay_cancelled: 'Payment cancelled.', pay_error: 'The payment could not be completed.',
      no_credits: 'Your subscription has ended or is not active. Choose a plan to continue.',
      profile_t: 'About you', level_q: 'Your level in this subject', age_q: 'Your age', goal_q: 'Your goal (optional)', goal_ph: 'Example: get a job, pass an exam…',
      choose_plan: 'Choose my plan', plans_t: 'Choose your plan', plans_sub: 'One payment, paid in full before you start. The same course is spread over the period you choose.',
      plan_intensive: 'Intensive', plan_steady: 'Steady', plan_relaxed: 'Relaxed', weeks2: '2 weeks', month1: '1 month', months3: '3 months',
      per_day: 'messages per day', pay_pi: 'Pay', one_payment: 'one payment', price_note: 'Launch pricing in Pi, subject to change. The value of Pi is not yet fixed.', about_day: 'about', pi_day: 'per day',
      notice_t: 'Learning Local', notice_body: (l) => `Before choosing your field or your course, please choose the language in which you will follow the course. The current app language (${l === 'fr' ? 'Français' : 'English'}) will be used for your tutor. To change it, use EN | FR at the top of the screen. Thank you.`,
      course_lang: 'Course language', lang_changing: 'Changing the course language…', lang_failed: 'Could not change the course language. Try again.',
      sub_until: 'Subscribed until', days_left: 'days left', today_used: 'Messages today', pace_t: 'Your pace', pace_ahead: 'Ahead of schedule', pace_on_track: 'On track', pace_behind: 'A little behind', pace_done: 'Course completed',
      day_of: 'Day', of: 'of', sched_t: 'Daily lesson time', sched_d: 'Pick the hour you are available. You get a reminder every day at that time.', sched_save: 'Save', sched_off: 'Turn off', sched_ok: 'Reminder saved.', sched_next: 'Next reminder',
      today_lesson: 'Start today\'s lesson', today_msg: 'Hello! I am ready for today\'s lesson.', lesson_time: 'It is time for your lesson', open_lesson: 'Open', expired: 'Subscription ended', renew: 'Renew',
      sub_active: 'Active', notif_off_note: 'Reminders appear when the app is open. Phone notifications are not guaranteed in Pi Browser.',
      err_no_subscription: 'Your subscription is not active. Choose a plan.', err_daily_limit: 'You reached today\'s message limit for your plan. Come back tomorrow.', err_age_invalid: 'Please enter a valid age.',
      paid_sub: 'Payment received. Your course starts now!', enroll_first: 'Fill in your level and age first.',
      mine_title: 'My courses', mine_empty: 'You have no course yet. Choose one to start.', all_modules: 'All modules', n_courses: 'courses', back_modules: '← All modules',
      search_ph: 'Search a course…', no_match: 'No course matches your search.', all_fields: 'All fields of study', see_course: 'See the course',
      pay_auth_failed: 'Pi did not authorise payments. Accept the permission in Pi Browser, then try again.', pay_auth_mismatch: 'The Pi account in Pi Browser is not the one signed in here. Sign out and sign in again with the same account.', pay_sdk_error: 'Pi reported an error',
      audio_loading: 'Preparing the audio… (long answers take a few seconds)',
      mic_start: 'Speak', mic_stop: 'Stop', mic_unavailable: 'The microphone is not available in this browser. Type your question instead.', mic_denied: 'Microphone access was refused. Allow it in the browser, or type your question.',
      mic_too_short: 'The recording was too short. Press the microphone, speak, then press Stop.', mic_transcribing: 'Listening to your question…', mic_nothing: 'I could not hear any speech. Try again, closer to the microphone.', stt_failed: 'Your voice message could not be processed. Try again or type your question.',
      voice_on: 'Spoken answers: on', voice_off: 'Spoken answers: off',
      listen: 'Listen',
      sec_mic: 'Speak to the teacher', sec_mic_h: 'Press the microphone, ask your question aloud, then press Stop.', sec_ask: 'Write a question', sec_ask_h: 'Type your answer or question, then send.', sec_quick: 'Quick requests', sec_quick_h: 'One tap to ask the teacher.', sec_text_h: '(optional)',
      sched3_s: 'One lesson a day, in the morning, the afternoon or the evening.', sched3_rules: 'How it works',
      pick_d: 'Choose now the three times of day when you can follow your lesson: one in the morning, one in the afternoon, one in the evening. You need only one of them each day.', to_set: 'to set', see_periods: 'My periods', set_periods: 'Set my periods',
      sched3_t: 'My 3 lesson periods', sched3_d: 'One lesson per day. Choose a time in the morning, one in the afternoon and one in the evening, and make yourself available in ONE of them: each period stays open for 2 hours. Once you have had your lesson in one period, the other two are cancelled. If you miss all three, the day is lost. You get a reminder 10 minutes before each period.', per_morning: 'Morning', per_afternoon: 'Afternoon', per_evening: 'Evening', att_hit: 'Today\'s lesson is done', att_cancel: 'The other periods of today are cancelled.', att_next: 'Next period', att_lost: 'Day lost: none of your three periods was respected today.', att_lost_days: 'Days lost',
      chapter_now: 'Chapter being taught', lesson_said_t: 'What your teacher taught', lesson_said_none: 'Nothing yet for this unit. Start the lesson and everything the teacher says will be kept here.', pdf_dl: 'Download this lesson as PDF', pdf_making: 'Preparing the PDF…', pdf_open: 'Open the PDF', pdf_ready: 'PDF ready.', pdf_failed: 'The PDF could not be prepared. Try again.',
      stage_empty: 'The board is ready. Press the button and your teacher starts the lesson.',
      stage_title: 'Classroom', stage_cd: 'The teacher is preparing the lesson. Ready in about', stage_cd_late: 'Almost ready, one more moment…', stage_fs: 'Full screen', stage_fs_close: 'Close', stage_audio_cd: 'Preparing the voice, about', stage_start: 'Start the course', stage_listen: 'Listen to the lesson', stage_pause: 'Pause', stage_resume: 'Resume', stage_replay: 'Replay', stage_text: 'All text', stage_prep: 'The teacher is preparing the lesson…', stage_loading: 'Preparing the voice…', stage_wait: 'The voice is busy, trying again in a few seconds…', stage_live: 'Speaking…', stage_paused: 'Paused — press Resume', stage_done: 'Lesson finished. Ask a question or continue.', stage_hist: 'Written conversation',
      tab_lesson: 'Lesson', tab_teacher: 'Teacher', tab_practice: 'Practice',
      q_explain: 'Explain again', q_example: 'Another example', q_exercise: 'Give me an exercise', q_correct: 'Correct my answer', q_weak: 'Where do I struggle?',
      m_explain: 'Please explain this again in a simpler way.', m_example: 'Please give me another example.', m_exercise: 'Please give me one exercise adapted to my level.',
      m_correct: 'Please check and correct my last answer, and explain my mistake.', m_weak: 'Based on our exchanges, where do I struggle most, and what should I work on?',
      ai_caution: 'Your teacher is an AI. It can make mistakes: check important facts with a trusted source or a qualified person.',
      notes_t: 'Lesson notes', notes_ai: 'Written by the AI for this unit. Check important points.', notes_none: 'The lesson notes appear once you have started this unit with your teacher.',
      notes_load: 'Load the notes', start_teacher: 'Start with the teacher', my_sub: 'My subscription',
      unit_goal: 'Goal: understand and use this topic, then pass the unit quiz (', unit_goal_end: '% or more).',
      practice_t: 'Practice this unit', practice_d: 'A 5-question quiz with explained corrections. It counts as 2 of your daily messages.', best_score: 'Best score',
      c_overview: 'Overview', c_level_req: 'Required level', c_duration: 'Estimated study time', c_hours: 'about', c_hours_u: 'h in total (estimate: about 45 min per unit)',
      c_objectives: 'Learning objectives', c_o1: 'Understand and practise the topics of the outline, one unit at a time.', c_o2: 'Check each unit with a quiz and explained corrections.', c_o3: 'Progress at your own pace with a virtual teacher who adapts to your level.',
      c_prereq: 'Prerequisites', c_pre_beginner: 'None: you can start from zero.', c_pre_intermediate: 'The basics of this field (beginner level).', c_pre_advanced: 'A good intermediate level in this field.',
      c_skills: 'Skills you will work on', c_assess: 'Exercises and assessment', c_assess_d: 'Practice with the teacher in every unit, then a 5-question quiz. A unit is validated at 70% or more.',
      c_program: 'Detailed programme', c_pace: 'Your pace by plan', c_per_week: 'units per week', pay_busy: 'A payment is already in progress. Please wait a few seconds.', pay_opening: 'Opening payment…', pay_retry: 'The payment did not open. Tap again to retry.', pay_stuck: 'The payment window did not open. Open this app in Pi Browser, sign in again, then retry.',
      stop_audio: 'Stop', no_audio: 'Audio is unavailable right now: this phone has no voice and the server voice did not answer. Try again in a moment.',
      virtual_teacher: 'virtual teacher',
      loading_err: 'Could not load this page.', retry: 'Retry', mastered: 'mastered', unit: 'Unit', home_card_t: 'Learning Local Academy',
      home_card_d: '31 courses. Subscribe once, learn daily with an AI teacher.', explore: 'Explore', preview_note: 'You can read the outline for free. Studying with the teacher needs a subscription.',
      err_ai_unavailable: 'The tutor is unavailable right now. You were not charged. Please try again.', err_ai_busy: 'The tutor is very busy right now. You were not charged. Try again in a few seconds.', err_rate_limited: 'You are sending messages very fast. Wait a few seconds, then try again.',
      err_ai_not_configured: 'The AI tutor is not switched on yet.', err_generic: 'Something went wrong. Please try again.',
      correct: 'Correct', wrong: 'Wrong', answer_was: 'Right answer',
    },
    fr: {
      title: 'Académie', sub: 'Abonnez-vous à un cours, payez une seule fois en Pi, et un enseignant IA vous accompagne chaque jour jusqu\'à la fin.',
      ai_note: 'Votre tuteur est une IA. Il enseigne lentement, vérifie votre compréhension et peut se tromper : utilisez « Signaler » si quelque chose semble faux.',
      buying: 'Ouverture de Pi…',
      my_courses: 'Mes cours', units: 'unités', level_beginner: 'Débutant', level_intermediate: 'Intermédiaire', level_advanced: 'Avancé',
      start: 'Commencer', continue: 'Continuer', syllabus: 'Programme du cours', back_academy: '← Académie',
      type_here: 'Écrivez votre réponse ou question…', send: 'Envoyer', tutor_thinking: 'Votre tuteur réfléchit…',
      begin_unit: 'Commencer cette unité', begin_msg: 'Bonjour ! Je suis prêt à commencer cette unité.',
      quiz: 'Quiz de l\'unité', quiz_cost: 'coûte', quiz_title: 'Quiz de l\'unité', submit_quiz: 'Vérifier mes réponses', score: 'Votre score', passed: 'Unité maîtrisée. Bravo !',
      not_yet: 'Pas encore. Revoyez l\'unité avec votre tuteur, puis réessayez.', next_unit: 'Unité suivante', try_again: 'Retour à la leçon',
      report: 'Signaler', report_ask: 'Qu\'est-ce qui est faux dans cette réponse ? (facultatif)', reported: 'Merci. Nous allons examiner cette réponse.',
      sign_in_needed: 'Connectez-vous avec Pi pour étudier avec le tuteur.', sign_in: 'Se connecter',
      course_done: 'Cours terminé. Félicitations !',
      open_in_pi: 'Ouvrez cette application dans Pi Browser pour payer.', paid_ok: 'Paiement reçu.', pay_cancelled: 'Paiement annulé.', pay_error: 'Le paiement n\'a pas pu être terminé.',
      no_credits: 'Votre abonnement est terminé ou inactif. Choisissez une formule pour continuer.',
      profile_t: 'À propos de vous', level_q: 'Votre niveau dans cette matière', age_q: 'Votre âge', goal_q: 'Votre objectif (facultatif)', goal_ph: 'Exemple : trouver un emploi, réussir un examen…',
      choose_plan: 'Choisir ma formule', plans_t: 'Choisissez votre formule', plans_sub: 'Un seul paiement, réglé en totalité avant de commencer. Le même cours est étalé sur la durée choisie.',
      plan_intensive: 'Intensif', plan_steady: 'Régulier', plan_relaxed: 'Tranquille', weeks2: '2 semaines', month1: '1 mois', months3: '3 mois',
      per_day: 'messages par jour', pay_pi: 'Payer', one_payment: 'un seul paiement', price_note: 'Tarifs de lancement en Pi, susceptibles d\'évoluer. La valeur du Pi n\'est pas encore fixée.', about_day: 'environ', pi_day: 'par jour',
      notice_t: 'Learning Local', notice_body: (l) => `Avant de choisir votre filière ou votre cours, veuillez choisir la langue dans laquelle vous suivrez le cours. La langue actuelle de l\'application (${l === 'fr' ? 'Français' : 'English'}) sera celle de votre tuteur. Pour la changer, utilisez EN | FR en haut de l\'écran. Merci.`,
      course_lang: 'Langue du cours', lang_changing: 'Changement de la langue du cours…', lang_failed: 'Impossible de changer la langue du cours. Réessayez.',
      sub_until: 'Abonné jusqu\'au', days_left: 'jours restants', today_used: 'Messages aujourd\'hui', pace_t: 'Votre rythme', pace_ahead: 'En avance', pace_on_track: 'Dans les temps', pace_behind: 'Un peu en retard', pace_done: 'Cours terminé',
      day_of: 'Jour', of: 'sur', sched_t: 'Heure de la leçon quotidienne', sched_d: 'Choisissez l\'heure où vous êtes disponible. Vous recevez un rappel chaque jour à cette heure.', sched_save: 'Enregistrer', sched_off: 'Désactiver', sched_ok: 'Rappel enregistré.', sched_next: 'Prochain rappel',
      today_lesson: 'Commencer la leçon du jour', today_msg: 'Bonjour ! Je suis prêt pour la leçon du jour.', lesson_time: 'C\'est l\'heure de votre leçon', open_lesson: 'Ouvrir', expired: 'Abonnement terminé', renew: 'Renouveler',
      sub_active: 'Actif', notif_off_note: 'Les rappels s\'affichent quand l\'application est ouverte. Les notifications du téléphone ne sont pas garanties dans Pi Browser.',
      err_no_subscription: 'Votre abonnement n\'est pas actif. Choisissez une formule.', err_daily_limit: 'Vous avez atteint la limite de messages du jour pour votre formule. Revenez demain.', err_age_invalid: 'Entrez un âge valide.',
      paid_sub: 'Paiement reçu. Votre cours commence maintenant !', enroll_first: 'Renseignez d\'abord votre niveau et votre âge.',
      mine_title: 'Mes cours', mine_empty: 'Vous n\'avez pas encore de cours. Choisissez-en un pour commencer.', all_modules: 'Tous les modules', n_courses: 'cours', back_modules: '← Tous les modules',
      search_ph: 'Chercher une filière…', no_match: 'Aucun cours ne correspond à votre recherche.', all_fields: 'Toutes les filières', see_course: 'Voir le cours',
      pay_auth_failed: 'Pi n\'a pas autorisé les paiements. Acceptez la permission dans Pi Browser, puis réessayez.', pay_auth_mismatch: 'Le compte Pi de Pi Browser n\'est pas celui connecté ici. Déconnectez-vous puis reconnectez-vous avec le même compte.', pay_sdk_error: 'Pi a signalé une erreur',
      audio_loading: 'Préparation de l\'audio… (les longues réponses prennent quelques secondes)',
      mic_start: 'Parler', mic_stop: 'Arrêter', mic_unavailable: 'Le micro n\'est pas disponible dans ce navigateur. Écrivez votre question.', mic_denied: 'L\'accès au micro a été refusé. Autorisez-le dans le navigateur, ou écrivez votre question.',
      mic_too_short: 'L\'enregistrement était trop court. Appuyez sur le micro, parlez, puis appuyez sur Arrêter.', mic_transcribing: 'J\'écoute votre question…', mic_nothing: 'Je n\'ai entendu aucune parole. Réessayez, plus près du micro.', stt_failed: 'Votre message vocal n\'a pas pu être traité. Réessayez ou écrivez votre question.',
      voice_on: 'Réponses parlées : activées', voice_off: 'Réponses parlées : désactivées',
      listen: 'Écouter',
      sec_mic: 'Parler à l\'enseignant', sec_mic_h: 'Appuyez sur le micro, posez votre question à voix haute, puis sur Stop.', sec_ask: 'Écrire une question', sec_ask_h: 'Tapez votre réponse ou votre question, puis envoyez.', sec_quick: 'Demandes rapides', sec_quick_h: 'Un appui pour demander à l\'enseignant.', sec_text_h: '(facultatif)',
      sched3_s: 'Une leçon par jour : le matin, l\'après-midi ou le soir.', sched3_rules: 'Comment ça marche',
      pick_d: 'Choisissez dès maintenant les trois moments de la journée où vous pouvez suivre votre leçon : un le matin, un l\'après-midi, un le soir. Il vous suffit d\'en tenir un chaque jour.', to_set: 'à régler', see_periods: 'Mes périodes', set_periods: 'Régler mes périodes',
      sched3_t: 'Mes 3 périodes de cours', sched3_d: 'Une seule leçon par jour. Choisissez une heure le matin, une l\'après-midi et une le soir, puis rendez-vous disponible dans UNE d\'elles : chaque période reste ouverte 2 heures. Dès que vous suivez votre leçon dans une période, les deux autres sont annulées. Si vous manquez les trois, la journée est perdue. Vous recevez un rappel 10 minutes avant chaque période.', per_morning: 'Matin', per_afternoon: 'Après-midi', per_evening: 'Soir', att_hit: 'La leçon du jour est faite', att_cancel: 'Les autres périodes d\'aujourd\'hui sont annulées.', att_next: 'Prochaine période', att_lost: 'Journée perdue : aucune de vos trois périodes n\'a été respectée aujourd\'hui.', att_lost_days: 'Jours perdus',
      chapter_now: 'Chapitre en cours', lesson_said_t: 'Ce que l\'enseignant a enseigné', lesson_said_none: 'Rien pour le moment dans cette unité. Démarrez la leçon : tout ce que dit l\'enseignant sera conservé ici.', pdf_dl: 'Télécharger cette leçon en PDF', pdf_making: 'Préparation du PDF…', pdf_open: 'Ouvrir le PDF', pdf_ready: 'PDF prêt.', pdf_failed: 'Le PDF n\'a pas pu être préparé. Réessayez.',
      stage_empty: 'Le tableau est prêt. Appuyez sur le bouton et l\'enseignant commence la leçon.',
      stage_title: 'Salle de classe', stage_cd: 'Le tuteur prépare la leçon. Prête dans environ', stage_cd_late: 'Presque prêt, encore un instant…', stage_fs: 'Plein écran', stage_fs_close: 'Fermer', stage_audio_cd: 'Préparation de la voix, environ', stage_start: 'Démarrer le cours', stage_listen: 'Écouter la leçon', stage_pause: 'Pause', stage_resume: 'Reprendre', stage_replay: 'Réécouter', stage_text: 'Tout le texte', stage_prep: 'L\'enseignant prépare la leçon…', stage_loading: 'Préparation de la voix…', stage_wait: 'La voix est très sollicitée, nouvel essai dans quelques secondes…', stage_live: 'Parle…', stage_paused: 'En pause — appuyez sur Reprendre', stage_done: 'Leçon terminée. Posez une question ou continuez.', stage_hist: 'Conversation écrite',
      tab_lesson: 'Leçon', tab_teacher: 'Professeur', tab_practice: 'S\'exercer',
      q_explain: 'Réexpliquer', q_example: 'Un autre exemple', q_exercise: 'Donne-moi un exercice', q_correct: 'Corrige ma réponse', q_weak: 'Où ai-je du mal ?',
      m_explain: 'Peux-tu m\'expliquer cela à nouveau, plus simplement ?', m_example: 'Peux-tu me donner un autre exemple ?', m_exercise: 'Peux-tu me donner un exercice adapté à mon niveau ?',
      m_correct: 'Peux-tu vérifier et corriger ma dernière réponse, et m\'expliquer mon erreur ?', m_weak: 'D\'après nos échanges, où ai-je le plus de difficultés et que dois-je travailler ?',
      ai_caution: 'Votre enseignant est une IA. Il peut se tromper : vérifiez les informations importantes auprès d\'une source fiable ou d\'une personne qualifiée.',
      notes_t: 'Notes de cours', notes_ai: 'Rédigées par l\'IA pour cette unité. Vérifiez les points importants.', notes_none: 'Les notes de cours apparaissent quand vous avez commencé cette unité avec votre enseignant.',
      notes_load: 'Charger les notes', start_teacher: 'Commencer avec l\'enseignant', my_sub: 'Mon abonnement',
      unit_goal: 'Objectif : comprendre et savoir utiliser ce thème, puis réussir le quiz de l\'unité (', unit_goal_end: ' % ou plus).',
      practice_t: 'S\'exercer sur cette unité', practice_d: 'Un quiz de 5 questions avec corrections expliquées. Il compte pour 2 de vos messages du jour.', best_score: 'Meilleur score',
      c_overview: 'Aperçu', c_level_req: 'Niveau requis', c_duration: 'Temps d\'étude estimé', c_hours: 'environ', c_hours_u: 'h au total (estimation : environ 45 min par unité)',
      c_objectives: 'Objectifs pédagogiques', c_o1: 'Comprendre et pratiquer les thèmes du programme, une unité à la fois.', c_o2: 'Valider chaque unité par un quiz avec corrections expliquées.', c_o3: 'Progresser à votre rythme avec un enseignant virtuel qui s\'adapte à votre niveau.',
      c_prereq: 'Prérequis', c_pre_beginner: 'Aucun : vous pouvez partir de zéro.', c_pre_intermediate: 'Les bases de ce domaine (niveau débutant).', c_pre_advanced: 'Un bon niveau intermédiaire dans ce domaine.',
      c_skills: 'Compétences travaillées', c_assess: 'Exercices et évaluation', c_assess_d: 'Pratique avec l\'enseignant dans chaque unité, puis un quiz de 5 questions. Une unité est validée à 70 % ou plus.',
      c_program: 'Programme détaillé', c_pace: 'Votre rythme selon la formule', c_per_week: 'unités par semaine', pay_busy: 'Un paiement est déjà en cours. Patientez quelques secondes.', pay_opening: 'Ouverture du paiement…', pay_retry: 'Le paiement ne s\'est pas ouvert. Touchez à nouveau pour réessayer.', pay_stuck: 'La fenêtre de paiement ne s\'est pas ouverte. Ouvrez l\'application dans Pi Browser, reconnectez-vous, puis réessayez.',
      stop_audio: 'Arrêter', no_audio: 'L\'audio n\'est pas disponible sur ce téléphone pour cette langue. Installez la voix de cette langue dans les réglages du téléphone (synthèse vocale).',
      virtual_teacher: 'enseignant virtuel',
      loading_err: 'Impossible de charger cette page.', retry: 'Réessayer', mastered: 'maîtrisées', unit: 'Unité', home_card_t: 'Académie Learning Local',
      home_card_d: '31 cours. Abonnez-vous une fois, apprenez chaque jour avec un enseignant IA.', explore: 'Découvrir', preview_note: 'Le programme se lit gratuitement. Étudier avec l\'enseignant demande un abonnement.',
      err_ai_unavailable: 'Le tuteur est indisponible pour le moment. Vous n\'avez pas été débité. Réessayez.', err_ai_busy: 'Le tuteur est très sollicité en ce moment. Vous n\'avez pas été débité. Réessayez dans quelques secondes.', err_rate_limited: 'Vous envoyez vos messages très vite. Patientez quelques secondes puis réessayez.',
      err_ai_not_configured: 'Le tuteur IA n\'est pas encore activé.', err_generic: 'Une erreur est survenue. Réessayez.',
      correct: 'Correct', wrong: 'Faux', answer_was: 'Bonne réponse',
    },
  };
  const ICON = {
    'Languages': '🗣️', 'Math & Science': '🧮', 'Technology & Coding': '💻', 'Business & Finance': '📈', 'Arts & Music': '🎨',
    'Trades & Skills': '🛠️', 'Exam Prep': '📝', 'Kids & School': '🎒', 'Health & Wellness': '🌿', 'Teaching & Mentoring': '🎓', 'Other': '✨',
  };
  const DOMAIN_IMG = {
    'Languages': 'languages', 'Math & Science': 'math-science', 'Technology & Coding': 'technology', 'Business & Finance': 'business',
    'Arts & Music': 'arts-music', 'Trades & Skills': 'trades', 'Exam Prep': 'exam-prep', 'Kids & School': 'kids-school',
    'Health & Wellness': 'health', 'Teaching & Mentoring': 'teaching', 'Other': 'other',
  };
  const PHOTO = new Set(['languages', 'math-science', 'technology', 'business', 'arts-music', 'trades', 'exam-prep', 'kids-school', 'health', 'teaching', 'other']); // all supplied pictures
  const domImg = (d) => {
    const k = DOMAIN_IMG[d] || 'other';
    const v = cache.catalog && cache.catalog.images && cache.catalog.images[k];
    return v ? `/api/academy/domain-image/${k}?v=${v}` : `/img/modules/${k}.jpg`;
  };
  const DOM_COLOR = { 'Languages': '#0ea5e9', 'Math & Science': '#14b8a6', 'Technology & Coding': '#2563eb', 'Business & Finance': '#f59e0b', 'Arts & Music': '#ec4899', 'Trades & Skills': '#f97316', 'Exam Prep': '#0284c7', 'Kids & School': '#22c55e', 'Health & Wellness': '#10b981', 'Teaching & Mentoring': '#eab308', 'Other': '#64748b' };
  const DOMAIN_FR = {
    'Languages': 'Langues', 'Math & Science': 'Maths et sciences', 'Technology & Coding': 'Technologie et programmation',
    'Business & Finance': 'Commerce et finance', 'Arts & Music': 'Arts et musique', 'Trades & Skills': 'Métiers et savoir-faire',
    'Exam Prep': 'Préparation aux examens', 'Kids & School': 'Enfants et école', 'Health & Wellness': 'Santé et bien-être', 'Teaching & Mentoring': 'Enseigner et accompagner', 'Other': 'Autres',
  };

  let C = null; // context from app.js
  const tr = (k) => (S[C.state.lang] && S[C.state.lang][k]) || S.en[k] || k;
  const lg = (o) => (o && (o[C.state.lang] || o.en)) || '';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (s) => document.querySelector(s);
  const fmtPi = (n) => `${Number(n).toLocaleString(C.state.lang, { maximumFractionDigits: 4 })} Pi`;
  const errMsg = (e) => {
    const code = e && e.code;
    if (code && S.en['err_' + code]) return tr('err_' + code);
    return tr('err_generic');
  };
  let cache = { catalog: null };
  let studying = null; // study session state

  // Safe, minimal formatting of tutor replies: escape first, then allow bold, code, lists and paragraphs.
  // Tutor drawings: the SVG is rebuilt element by element from a whitelist (no scripts, links, images, styles or events).
  const SVG_TAGS = new Set(['svg', 'g', 'line', 'rect', 'circle', 'ellipse', 'polyline', 'polygon', 'path', 'text', 'tspan']);
  const SVG_ATTRS = new Set(['viewBox', 'x', 'y', 'x1', 'y1', 'x2', 'y2', 'cx', 'cy', 'r', 'rx', 'ry', 'width', 'height', 'd', 'points', 'fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'stroke-linecap', 'stroke-linejoin', 'opacity', 'fill-opacity', 'transform', 'font-size', 'font-weight', 'text-anchor', 'dx', 'dy']);
  function safeSvg(src) {
    try {
      const doc = new DOMParser().parseFromString(String(src).slice(0, 12000), 'image/svg+xml');
      const root = doc.documentElement;
      if (!root || root.nodeName.toLowerCase() !== 'svg' || doc.getElementsByTagName('parsererror').length) return '';
      let count = 0;
      const clean = (n) => {
        if (n.nodeType === 3) return document.createTextNode(n.nodeValue.slice(0, 200));
        if (n.nodeType !== 1) return null;
        const name = n.localName.toLowerCase();
        if (!SVG_TAGS.has(name) || ++count > 300) return null;
        const el = document.createElementNS('http://www.w3.org/2000/svg', name);
        for (const at of Array.from(n.attributes)) {
          const k = at.name; const v = at.value;
          if (!SVG_ATTRS.has(k) || /url\(|javascript:|data:|<|&#/i.test(v) || v.length > 2000) continue;
          el.setAttribute(k, v);
        }
        for (const c of Array.from(n.childNodes)) { const cc = clean(c); if (cc) el.appendChild(cc); }
        return el;
      };
      const out = clean(root);
      if (!out) return '';
      out.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      if (!out.getAttribute('viewBox')) out.setAttribute('viewBox', '0 0 400 300');
      out.removeAttribute('width'); out.removeAttribute('height');
      out.setAttribute('role', 'img');
      return `<div class="ac-draw">${new XMLSerializer().serializeToString(out)}</div>`;
    } catch (e) { return ''; }
  }
  function renderText(text) {
    const blocks = String(text).split(/```/);
    return blocks.map((b, i) => {
      if (i % 2 === 1 && /^svg\s/i.test(b)) { const s = safeSvg(b.replace(/^svg\s*/i, '')); if (s) return s; }
      if (i % 2 === 1) return `<pre>${esc(b.replace(/^[a-z]*\n/i, '').trimEnd())}</pre>`;
      const lines = esc(b).split('\n');
      let out = ''; let list = null;
      const close = () => { if (list) { out += `</${list}>`; list = null; } };
      for (const raw of lines) {
        const line = raw.trimEnd();
        const bullet = /^\s*[-*•]\s+(.*)$/.exec(line);
        const num = /^\s*\d+[.)]\s+(.*)$/.exec(line);
        const inl = (s) => s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/(^|[\s(])\*([^*\s][^*]*?)\*(?=[\s).,;:!?]|$)/g, '$1<em>$2</em>');
        if (bullet) { if (list !== 'ul') { close(); out += '<ul>'; list = 'ul'; } out += `<li>${inl(bullet[1])}</li>`; }
        else if (num) { if (list !== 'ol') { close(); out += '<ol>'; list = 'ol'; } out += `<li>${inl(num[1])}</li>`; }
        else if (!line.trim()) { close(); }
        else { close(); out += `<p>${inl(line)}</p>`; }
      }
      close();
      return out;
    }).join('');
  }

  async function loadCatalog() {
    if (!cache.catalog) cache.catalog = await C.api('/academy/catalog');
    return cache.catalog;
  }
  const levelName = (l) => tr('level_' + l);
  const domainName = (d) => (C.state.lang === 'fr' ? DOMAIN_FR[d] || d : d);

  function courseCard(c, extra) {
    return `<a class="card ac-course" href="#/academy/course/${esc(c.id)}">
      <img class="ac-thumb" src="${esc(domImg(c.domain))}" alt="" loading="lazy" width="96" height="54">
      <div class="ac-course-body"><div class="lesson-top"><h3>${esc(lg(c.title))}</h3><span class="tag">${esc(levelName(c.level))}</span></div>
      <p class="muted">${esc(lg(c.summary))}</p>
      <div class="meta"><span>${esc(c.unit_count)} ${esc(tr('units'))}</span>${extra || ''}</div></div></a>`;
  }
  // Module (domain) card with its illustration; used on the home page and the module list.
  function moduleCard(d) {
    return `<article class="module-card">
      <a href="#/academy?domain=${encodeURIComponent(d.domain)}"><img src="${esc(domImg(d.domain))}" alt="" loading="lazy" width="400" height="225"></a>
      <div class="module-body"><a class="module-title" href="#/academy?domain=${encodeURIComponent(d.domain)}"><b>${esc(domainName(d.domain))}</b><span>${esc(d.courses.length)} ${esc(tr('n_courses'))}</span></a>
      <ul class="module-list">${d.courses.map((c) => `<li><a href="#/academy/course/${esc(c.id)}">${esc(lg(c.title))}</a></li>`).join('')}</ul></div></article>`;
  }
  const courseRow = (c) => `<a class="course-row" href="#/academy/course/${esc(c.id)}" data-search="${esc((c.title.en + ' ' + c.title.fr + ' ' + c.summary.en + ' ' + c.summary.fr + ' ' + c.domain + ' ' + (DOMAIN_FR[c.domain] || '')).toLowerCase())}">
    <div><b>${esc(lg(c.title))}</b><span class="muted">${esc(lg(c.summary))}</span></div><div class="row-meta"><span class="tag lvl-${esc(c.level)}">${esc(levelName(c.level))}</span><small>${esc(c.unit_count)} ${esc(tr('units'))}</small></div></a>`;

  const planName = (p) => tr('plan_' + p.id);
  const planLen = (p) => (p.days <= 14 ? tr('weeks2') : p.days <= 31 ? tr('month1') : tr('months3'));
  function planCards(plans, enrollmentId, aiReady) {
    const off = aiReady === false;
    if (!off) setTimeout(() => warmUp(enrollmentId, plans), 0);
    return `${off ? `<div class="card"><p class="muted">${esc(tr('err_ai_not_configured'))}</p></div>` : ''}${periodsPicker(enrollmentId)}<div class="ac-plans">${plans.map((p) => `<div class="card ac-plan">
      <div class="lesson-top"><h3>${esc(planName(p))} · ${esc(planLen(p))}</h3><div class="price">${esc(fmtPi(p.price_pi))}</div></div>
      <p class="muted">${esc(tr('one_payment'))} · ${esc(p.daily_cap)} ${esc(tr('per_day'))} · ${esc(tr('about_day'))} ${esc(fmtPi(p.price_pi / p.days))} ${esc(tr('pi_day'))}</p>
      <button class="btn block"${off ? ' disabled' : ''} data-action="ac-buy" data-plan="${esc(p.id)}" data-enrollment="${esc(enrollmentId)}">${esc(tr('pay_pi'))} ${esc(fmtPi(p.price_pi))}</button></div>`).join('')}</div><p class="price-note">${esc(tr('price_note'))}</p>`;
  }

  // ---------------------------------------------------------------- Pi payment: one block payment for the whole plan
  // The payments permission must be granted in THIS page: a restored session does not have it, and then
  // Pi.createPayment never calls back. So we authenticate with "payments" right before paying.
  let payAuthed = false;
  async function ensurePayAuth() {
    if (payAuthed) return;
    let incomplete = null;
    let auth;
    try { auth = await window.Pi.authenticate(['username', 'payments'], (p) => { incomplete = p; }); } catch (e) {
      console.error('Pi.authenticate failed:', e && e.message ? e.message : 'unknown');
      throw Object.assign(new Error('pay_auth_failed'), { code: 'pay_auth_failed' });
    }
    if (!auth || !auth.accessToken) throw Object.assign(new Error('pay_auth_failed'), { code: 'pay_auth_failed' });
    const piName = auth.user && auth.user.username; const me = C.state.user && C.state.user.username;
    if (piName && me && String(piName).toLowerCase() !== String(me).toLowerCase()) throw Object.assign(new Error('pay_auth_mismatch'), { code: 'pay_auth_mismatch' });
    if (incomplete) { try { await C.api('/payments/incomplete', { method: 'POST', body: { payment: incomplete } }); } catch { /* the payment is retried at the next attempt */ } }
    payAuthed = true;
  }

  const sdkText = (e) => { const m = e && (typeof e === 'string' ? e : e.message); return m ? String(m).replace(/[\u0000-\u001f]/g, ' ').slice(0, 160) : ''; };

  // ---- Fast payment. The payments permission is asked at sign-in, the pending booking is prepared before the tap,
  // and the tap itself calls Pi.createPayment with no await before it (the Pi window opens at once).
  const PREP_TTL = 15 * 60 * 1000; // an unused pending booking is dropped by the server after 30 minutes
  const prepared = new Map();
  const prepKey = (eid, pid) => `${eid}|${pid}`;
  function prepareSub(enrollmentId, planId) {
    const k = prepKey(enrollmentId, planId); const cur = prepared.get(k);
    if (cur && Date.now() - cur.at < PREP_TTL) return cur.p;
    const entry = { at: Date.now(), sub: null };
    entry.p = C.api(`/academy/enrollments/${encodeURIComponent(enrollmentId)}/subscribe`, { method: 'POST', body: { planId } })
      .then((r) => { entry.sub = r.subscription; return entry.sub; })
      .catch((e) => { if (prepared.get(k) === entry) prepared.delete(k); throw e; });
    prepared.set(k, entry); return entry.p;
  }
  function warmUp(enrollmentId, plans) { // quiet, in the background, one plan after the other
    if (!C.state.user || !C.isPiBrowser() || !C.initPi()) return;
    (async () => {
      try { await ensurePayAuth(); } catch { return; }
      for (const pl of plans) { try { await prepareSub(enrollmentId, pl.id); } catch { return; } }
    })();
  }
  const takePrepared = (eid, pid) => { const k = prepKey(eid, pid); const e = prepared.get(k); if (e && e.sub && Date.now() - e.at < PREP_TTL) { prepared.delete(k); return e.sub; } return null; };

  async function buyPlan(enrollmentId, planId, btn) {
    if (!C.state.user) { C.toast(tr('sign_in_needed'), true); return; }
    if (!C.isPiBrowser() || !C.initPi()) { C.toast(tr('open_in_pi'), true); return; }
    if (C.state.paying) { C.toast(tr('pay_busy'), true); return; }
    // the three daily periods are chosen together with the plan; they are saved once the payment is complete
    const pick = document.querySelector(`.ac-pick[data-eid="${enrollmentId}"]`);
    if (pick) { let tz = 'UTC'; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || tz; } catch { /* keep */ } try { localStorage.setItem(SLOT_KEY(enrollmentId), JSON.stringify({ slots: readTimes(pick), tz })); } catch { /* storage unavailable */ } }
    C.state.paying = true;
    const label = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = tr('pay_opening'); }
    const restore = () => { if (btn && btn.isConnected !== false) { btn.disabled = false; btn.textContent = label; } };
    const free = () => { C.state.paying = false; restore(); };
    // fast path: permission already given and booking already prepared -> nothing to wait for
    let sub = payAuthed ? takePrepared(enrollmentId, planId) : null;
    if (!sub) {
      // slow path (first tap before the background preparation finished)
      try { await Promise.race([ensurePayAuth(), new Promise((_, rej) => setTimeout(() => rej(Object.assign(new Error('pay_auth_timeout'), { code: 'pay_auth_timeout' })), 10000))]); }
      catch (e) { payAuthed = false; free(); C.toast(tr(e && e.code === 'pay_auth_mismatch' ? 'pay_auth_mismatch' : e && e.code === 'pay_auth_timeout' ? 'pay_retry' : 'pay_auth_failed'), true); return; }
      try { await prepareSub(enrollmentId, planId); sub = takePrepared(enrollmentId, planId); } catch (e) { free(); C.toast(errMsg(e), true); return; }
      if (!sub) { free(); C.toast(tr('pay_error'), true); return; }
    }
    // safety net: if Pi has not taken over after 5 s, free the button and let the person retry
    let progressed = false;
    const watchdog = setTimeout(() => { if (!progressed && C.state.paying) { payAuthed = false; free(); C.toast(tr('pay_retry'), true); C.api('/academy/payments/abandon', { method: 'POST', body: { subscriptionId: sub.id } }).catch(() => {}); } }, 5000);
    const release = () => { clearTimeout(watchdog); free(); C.api('/academy/payments/abandon', { method: 'POST', body: { subscriptionId: sub.id } }).catch(() => {}); };
    window.Pi.createPayment({
      amount: Number(sub.price_pi), memo: 'Learning Local Academy: course subscription', metadata: { subscriptionId: sub.id },
    }, {
      onReadyForServerApproval: (paymentId) => { progressed = true; clearTimeout(watchdog); return C.api('/academy/payments/approve', { method: 'POST', body: { paymentId, subscriptionId: sub.id } }).catch((e) => { C.toast(errMsg(e), true); }); },
      onReadyForServerCompletion: (paymentId, txid) => C.api('/academy/payments/complete', { method: 'POST', body: { paymentId, txid } })
        .then(async () => { clearTimeout(watchdog); C.state.paying = false; restore(); await applyPendingSlots(enrollmentId); C.toast(tr('paid_sub')); C.refresh(); })
        .catch((e) => { clearTimeout(watchdog); free(); C.toast(errMsg(e), true); }),
      onCancel: () => { console.error('Pi payment cancelled'); release(); C.toast(tr('pay_cancelled')); },
      onError: (error) => { const m = sdkText(error); console.error('Pi payment error:', m || 'unknown'); payAuthed = false; release(); C.toast(m ? `${tr('pay_sdk_error')}: ${m}` : tr('pay_error'), true); },
    });
    setTimeout(restore, 1500); // the button is clickable again at once; a second tap is stopped by state.paying, not by a frozen button
  }

  // ---------------------------------------------------------------- Pages
  async function pageAcademy(domainParam) {
    studying = null;
    const my = C.state.rid;
    C.loading();
    try {
      const cat = await loadCatalog();
      if (my !== C.state.rid) return;
      const dom = domainParam ? cat.domains.find((d) => d.domain === decodeURIComponent(domainParam)) : null;
      C.view().innerHTML = `
        <section class="ac-hero"><h1>🎓 ${esc(tr('title'))}</h1><p>${esc(tr('sub'))}</p></section>
        ${dom ? `<a href="#/academy" class="muted">${esc(tr('back_modules'))}</a>
          <div class="module-head"><img src="${esc(domImg(dom.domain))}" alt="" width="400" height="225"><h2>${esc(ICON[dom.domain] || '')} ${esc(domainName(dom.domain))}</h2></div>
          ${dom.courses.map((c) => courseCard(c)).join('')}`
    : `<input id="ac-search" class="ac-search" type="search" placeholder="${esc(tr('search_ph'))}" aria-label="${esc(tr('search_ph'))}">
        <nav class="mod-grid" aria-label="${esc(tr('all_fields'))}">${cat.domains.map((d) => `<button class="mod-tile" style="--dc:${DOM_COLOR[d.domain] || '#0ea5e9'}" data-action="ac-jump" data-domain="${esc(d.domain)}"><img src="${esc(domImg(d.domain))}" alt="" loading="lazy" width="200" height="112"><span><b>${esc(domainName(d.domain))}</b><small>${esc(d.courses.length)} ${esc(tr('n_courses'))}</small></span></button>`).join('')}</nav>
        <div id="ac-fields">${cat.domains.map((d) => `<section class="field-sec" data-domain="${esc(d.domain)}" style="--dc:${DOM_COLOR[d.domain] || '#0ea5e9'}">
          <div class="field-head"><img src="${esc(domImg(d.domain))}" alt="" width="400" height="160"><h2>${esc(ICON[d.domain] || '')} ${esc(domainName(d.domain))} <small>${esc(d.courses.length)}</small></h2></div>
          ${d.courses.map(courseRow).join('')}</section>`).join('')}</div>
        <p id="ac-nomatch" class="muted" hidden>${esc(tr('no_match'))}</p>`}
        <p class="hint">${esc(tr('ai_note'))}</p>`;
    } catch { if (my === C.state.rid) C.failed(); }
  }

  async function pageMine() {
    studying = null;
    const my = C.state.rid;
    if (!C.state.user) { C.view().innerHTML = `<div class="empty"><p>${esc(tr('sign_in_needed'))}</p><button class="btn" data-action="sign-in">${esc(tr('sign_in'))}</button></div>`; return; }
    C.loading();
    try {
      let me = await C.api('/academy/me');
      if (my !== C.state.rid) return;
      let moved = false; for (const e of me.enrollments) if (e.subscription && !e.sched_slots && await applyPendingSlots(e.id)) moved = true;
      if (moved) { me = await C.api('/academy/me'); if (my !== C.state.rid) return; }
      const daysLeft = (sub) => Math.max(0, Math.ceil((new Date(sub.ends_at) - Date.now()) / 86400000));
      C.view().innerHTML = `<h1>${esc(tr('mine_title'))}</h1>
        ${me.enrollments.length ? me.enrollments.map((e) => `<div class="card ac-mine"><a class="ac-course" href="#/academy/study/${esc(e.id)}">
          <img class="ac-thumb" src="${esc(domImg(e.domain))}" alt="" loading="lazy" width="96" height="54">
          <div class="ac-course-body"><div class="lesson-top"><h3>${esc(lg(e.title))}</h3><span class="tag ${e.subscription ? 'ok' : ''}">${e.subscription ? esc(daysLeft(e.subscription)) + ' ' + esc(tr('days_left')) : esc(tr('expired'))}</span></div>
          <div class="ac-bar"><i style="width:${esc(e.percent)}%"></i></div>
          <div class="meta"><span>${esc(e.mastered)}/${esc(e.unit_count)} ${esc(tr('mastered'))}</span><span>${esc(e.subscription ? tr('continue') : tr('choose_plan'))} →</span></div></div></a>${mineDetails(e)}</div>`).join('')
    : `<div class="empty"><p>${esc(tr('mine_empty'))}</p><a class="btn" href="#/academy">${esc(tr('all_modules'))}</a></div>`}`;
    } catch { if (my === C.state.rid) C.failed(); }
  }

  // A small WhatsApp-style message that slides in, stays a few seconds and disappears.
  let noticeTimer = null;
  function chatNotice() {
    try { if (localStorage.getItem('ll_notice_off')) return; } catch { /* storage unavailable */ }
    const old = document.getElementById('ll-notice'); if (old) old.remove();
    clearTimeout(noticeTimer);
    const d = new Date(); const hm = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    const el = document.createElement('div'); el.id = 'll-notice'; el.className = 'll-notice'; el.setAttribute('role', 'status');
    el.innerHTML = `<img src="/img/logo-mark.png" alt="" width="36" height="36"><div class="ll-bubble"><b>${esc(tr('notice_t'))}</b><p>${esc(tr('notice_body')(C.state.lang))}</p><span class="ll-time">${hm} ✓✓</span></div>`;
    el.addEventListener('click', () => el.remove());
    document.body.appendChild(el);
    noticeTimer = setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 400); }, 6500);
  }

  async function pageCourse(id) {
    studying = null;
    const my = C.state.rid;
    C.loading();
    try {
      const { course, plans } = await C.api(`/academy/courses/${encodeURIComponent(id)}`);
      if (my !== C.state.rid) return;
      const lv = (k) => `<option value="${k}">${esc(tr('level_' + k))}</option>`;
      C.view().innerHTML = `
        <a href="#/academy" class="muted">${esc(tr('back_academy'))}</a>
        <section class="ac-hero small"><span class="tag">${esc(domainName(course.domain))}</span><h1>${esc(lg(course.title))}</h1><p>${esc(lg(course.summary))}</p>
          <div class="meta"><span>${esc(levelName(course.level))}</span><span>${esc(course.unit_count)} ${esc(tr('units'))}</span></div></section>
        <div class="card ac-facts"><h3>${esc(tr('c_overview'))}</h3>
          <dl><div><dt>${esc(tr('c_level_req'))}</dt><dd>${esc(levelName(course.level))}</dd></div>
          <div><dt>${esc(tr('units'))}</dt><dd>${esc(course.unit_count)}</dd></div>
          <div><dt>${esc(tr('c_duration'))}</dt><dd>${esc(tr('c_hours'))} ${esc(Math.round(course.unit_count * 0.75 * 10) / 10)} ${esc(tr('c_hours_u'))}</dd></div></dl></div>
        <div class="card"><h3>${esc(tr('c_objectives'))}</h3><ul class="ac-list"><li>${esc(tr('c_o1'))}</li><li>${esc(tr('c_o2'))}</li><li>${esc(tr('c_o3'))}</li></ul></div>
        <div class="card"><h3>${esc(tr('c_prereq'))}</h3><p>${esc(tr('c_pre_' + course.level))}</p></div>
        <div class="card"><h3>${esc(tr('c_skills'))}</h3><ul class="ac-list">${course.units.map((u) => `<li>${esc(lg(u.title))}</li>`).join('')}</ul></div>
        <div class="card"><h3>${esc(tr('c_program'))}</h3><ol class="ac-syl">${course.units.map((u) => `<li><b>${esc(lg(u.title))}</b><br><span class="muted">${esc(tr('tab_lesson'))} · ${esc(tr('tab_teacher'))} · ${esc(tr('tab_practice'))}</span></li>`).join('')}</ol>
          <p class="hint">${esc(tr('preview_note'))}</p></div>
        <div class="card"><h3>${esc(tr('c_assess'))}</h3><p>${esc(tr('c_assess_d'))}</p></div>
        ${(plans || []).length ? `<div class="card"><h3>${esc(tr('c_pace'))}</h3>${plans.map((p) => `<div class="meta"><span>${esc(planName(p))} · ${esc(planLen(p))}</span><b>≈ ${esc(Math.round((course.unit_count / (p.days / 7)) * 10) / 10)} ${esc(tr('c_per_week'))}</b></div>`).join('')}</div>` : ''}
        <div class="card"><h3>${esc(tr('profile_t'))}</h3>
          <label>${esc(tr('level_q'))}<select id="ac-level">${lv('beginner')}${lv('intermediate')}${lv('advanced')}</select></label>
          <label>${esc(tr('age_q'))}<input id="ac-age" type="number" inputmode="numeric" min="4" max="100"></label>
          <label>${esc(tr('goal_q'))}<input id="ac-goal" type="text" maxlength="200" placeholder="${esc(tr('goal_ph'))}"></label>
          <div class="ac-plans-preview">${(plans || []).map((p) => `<div class="meta"><span>${esc(planName(p))} · ${esc(planLen(p))}</span><b>${esc(fmtPi(p.price_pi))}</b></div>`).join('')}</div>
          <p class="price-note">${esc(tr('price_note'))}</p>
          <button class="btn block" data-action="ac-enroll" data-course="${esc(course.id)}">${esc(tr('choose_plan'))}</button></div>
        <p class="hint">${esc(tr('ai_note'))}</p>`;
      if (C.state.user) chatNotice();
    } catch { if (my === C.state.rid) C.failed(); }
  }

  async function enroll(courseId) {
    if (!C.state.user) { C.toast(tr('sign_in_needed'), true); return; }
    const age = parseInt(($('#ac-age') || {}).value, 10);
    if (!Number.isInteger(age) || age < 4 || age > 100) { C.toast(tr('err_age_invalid'), true); return; }
    let tz = 'UTC'; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch { /* default */ }
    try {
      const r = await C.api('/academy/enroll', { method: 'POST', body: { courseId, lang: C.state.lang, level: ($('#ac-level') || {}).value, age, goal: (($('#ac-goal') || {}).value || '').trim(), tz } });
      location.hash = '#/academy/study/' + r.id;
    } catch (e) { C.toast(errMsg(e), true); }
  }

  // ---------------------------------------------------------------- Study session
  async function pageStudy(id, unitParam) {
    const my = C.state.rid;
    if (!C.state.user) { C.view().innerHTML = `<div class="empty"><p>${esc(tr('sign_in_needed'))}</p><button class="btn" data-action="sign-in">${esc(tr('sign_in'))}</button></div>`; return; }
    C.loading();
    try {
      const url = `/academy/enrollments/${encodeURIComponent(id)}${unitParam != null ? '?unit=' + encodeURIComponent(unitParam) : ''}`;
      let d = await C.api(url);
      if (my !== C.state.rid) return;
      if (d.subscription && !d.enrollment.sched_slots && await applyPendingSlots(id)) { d = await C.api(url); if (my !== C.state.rid) return; }
      studying = { tab: 'teacher', notes: {}, id, course: d.course, unit: d.unit, recommended: d.recommended_unit, progress: d.progress, messages: d.messages, sub: d.subscription, pace: d.pace, attendance: d.attendance || null, plans: d.plans, enrollment: d.enrollment, costs: d.costs, passPercent: d.pass_percent, busy: false, quiz: null, result: null };
      renderStudy();
      markRead(id);
    } catch { if (my === C.state.rid) C.failed(); }
  }

  const statusOf = (s, i) => { const p = s.progress.find((x) => x.unit_index === i); return p ? p.status : 'none'; };
  const hhmm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

  const PERIOD_DEF = { morning: { min: '00:00', max: '11:59', def: '08:00', ic: '🌅' }, afternoon: { min: '12:00', max: '17:59', def: '14:00', ic: '☀️' }, evening: { min: '18:00', max: '23:59', def: '19:00', ic: '🌙' } };
  const windowEnd = (k, start) => Math.min(start + 120, { morning: 720, afternoon: 1080, evening: 1440 }[k]);
  const timeInputs = (slots) => Object.keys(PERIOD_DEF).map((k) => `<label class="ac-per per-${k}"><span>${PERIOD_DEF[k].ic} ${esc(tr('per_' + k))}</span><input class="ac-tt" data-per="${k}" type="time" min="${PERIOD_DEF[k].min}" max="${PERIOD_DEF[k].max}" value="${slots && slots[k] != null ? hhmm(slots[k]) : PERIOD_DEF[k].def}"></label>`).join('');
  const readTimes = (root) => {
    const out = {};
    for (const k of Object.keys(PERIOD_DEF)) {
      const el = root && root.querySelector(`.ac-tt[data-per="${k}"]`); const v = ((el && el.value) || PERIOD_DEF[k].def).split(':').map(Number);
      out[k] = v[0] * 60 + v[1];
    }
    return out;
  };
  const SLOT_KEY = (eid) => `ll_slots_${eid}`;
  // Before paying: the learner picks the plan length AND the three daily periods in the same step.
  const periodsPicker = (eid) => `<div class="card ac-pick" data-eid="${esc(eid)}"><h3>🗓️ ${esc(tr('sched3_t'))}</h3><p class="hint">${esc(tr('pick_d'))}</p><div class="ac-pers">${timeInputs(null)}</div>
    <details class="ac-rules"><summary>${esc(tr('sched3_rules'))}</summary><p class="hint">${esc(tr('sched3_d'))}</p></details></div>`;
  async function applyPendingSlots(eid) {
    let raw = null; try { raw = localStorage.getItem(SLOT_KEY(eid)); } catch { /* storage unavailable */ }
    if (!raw) return false;
    try {
      const v = JSON.parse(raw);
      await C.api(`/academy/enrollments/${encodeURIComponent(eid)}/schedule`, { method: 'POST', body: { slots: v.slots, tz: v.tz } });
      try { localStorage.removeItem(SLOT_KEY(eid)); } catch { /* ignore */ }
      return true;
    } catch { return false; }
  }
  // "My courses": subscription details + the three periods (configure, today's status, lost days)
  function mineDetails(e) {
    const sub = e.subscription; if (!sub) return '';
    const left = Math.max(0, Math.ceil((new Date(sub.ends_at) - Date.now()) / 86400000)); const a = e.attendance; const sl = e.sched_slots;
    let status = '';
    if (a && sl) {
      const t = a.today;
      status = t.status === 'hit' ? `<p class="ac-att ok">✔ ${esc(tr('att_hit'))} (${esc(tr('per_' + t.slot))}). ${esc(tr('att_cancel'))}</p>`
        : t.status === 'pending' ? `<p class="ac-att wait">⏳ ${esc(tr('att_next'))}: <b>${esc(tr('per_' + t.next.key))} ${esc(hhmm(t.next.start))}–${esc(hhmm(t.next.end % 1440))}</b></p>`
        : `<p class="ac-att lost">✖ ${esc(tr('att_lost'))}</p>`;
      status += `<p class="muted">${esc(tr('att_lost_days'))}: <b>${esc(a.lost_days)}</b></p>`;
    }
    return `<details class="ac-mydet" data-eid="${esc(e.id)}"${sl ? '' : ' open'}><summary>🗓️ ${esc(tr('sched3_t'))} ${sl ? '' : `<span class="tag">${esc(tr('to_set'))}</span>`}</summary>
      <p class="muted">${esc(planName({ id: sub.plan_id }))} · ${esc(planLen(sub))} · ${esc(tr('sub_until'))} ${esc(new Date(sub.ends_at).toLocaleDateString(C.state.lang))} · ${esc(left)} ${esc(tr('days_left'))} · ${esc(tr('today_used'))}: ${esc(sub.used_today)}/${esc(sub.daily_cap)}</p>
      <div class="ac-pers">${timeInputs(sl)}</div>
      <div class="ac-sched-actions"><button class="btn small" data-action="ac-sched" data-eid="${esc(e.id)}">${esc(tr('sched_save'))}</button>${sl ? `<button class="btn small alt" data-action="ac-sched-off" data-eid="${esc(e.id)}">${esc(tr('sched_off'))}</button>` : ''}</div>
      ${status}<details class="ac-rules"><summary>${esc(tr('sched3_rules'))}</summary><p class="hint">${esc(tr('sched3_d'))}</p></details><p class="hint">${esc(tr('notif_off_note'))}</p></details>`;
  }


  function practiceHome(s, locked) {
    const p = s.progress.find((x) => x.unit_index === s.unit);
    return `<div class="card"><h3>${esc(tr('practice_t'))}</h3><p>${esc(tr('practice_d'))}</p>
      ${p && p.best_score ? `<p class="muted">${esc(tr('best_score'))}: <b>${esc(p.best_score)}%</b></p>` : ''}
      <div class="ac-actions"><button class="btn" data-action="ac-quiz"${locked || s.busy ? ' disabled' : ''}>📝 ${esc(tr('quiz'))}</button>
      <button class="btn alt" data-action="ac-quick" data-q="exercise"${locked || s.busy ? ' disabled' : ''}>✏️ ${esc(tr('q_exercise'))}</button></div></div>`;
  }

  function renderLessonTab(s, locked) {
    const n = s.notes[s.unit]; const items = s.lesson && s.lesson[s.unit];
    const u = s.course.units[s.unit];
    if (items === undefined || n === undefined) return `<div class="card"><p class="muted">…</p></div>`;
    const url = s.pdfUrl && s.pdfUrl[s.unit];
    const said = items && items.length
      ? `<section class="ac-sec sec-lesson"><header><span class="ic" aria-hidden="true">📖</span><div><h4>${esc(tr('lesson_said_t'))}</h4><p>${esc(lg(u.title))}</p></div></header>
          <div class="ac-notes ac-said">${items.map((x) => `<div class="ac-said-part">${renderText(x.content)}</div>`).join('')}</div>
          <div class="ac-pdf"><button class="btn" data-action="ac-pdf"${s.pdfBusy ? ' disabled' : ''}>📄 ${esc(tr(s.pdfBusy ? 'pdf_making' : 'pdf_dl'))}</button>
          ${url ? `<a class="chip" href="${esc(url)}" download="learning-local-unit-${esc(s.unit + 1)}.pdf" target="_blank" rel="noopener">⬇ ${esc(tr('pdf_open'))}</a>` : ''}</div></section>`
      : `<section class="ac-sec sec-lesson"><header><span class="ic" aria-hidden="true">📖</span><div><h4>${esc(tr('lesson_said_t'))}</h4><p>${esc(tr('lesson_said_none'))}</p></div></header>
          <button class="btn" data-action="ac-quick" data-q="begin"${locked || s.busy ? ' disabled' : ''}>🎓 ${esc(tr('start_teacher'))}</button></section>`;
    const notes = n ? `<div class="card ac-notes"><h3>${esc(tr('notes_t'))}</h3><p class="hint">${esc(tr('notes_ai'))}</p>${renderText(n)}</div>` : '';
    return said + notes;
  }
  async function loadLesson() {
    const s = studying; if (!s) return; const unit = s.unit;
    s.lesson = s.lesson || {};
    if (!s.sub) { s.lesson[unit] = []; return renderStudy(); }
    try { s.lesson[unit] = (await C.api(`/academy/enrollments/${encodeURIComponent(s.id)}/lesson?unit=${unit}`)).items || []; } catch { s.lesson[unit] = []; }
    if (studying === s && s.unit === unit) renderStudy();
  }
  async function downloadPdf() {
    const s = studying; if (!s || s.pdfBusy) return; const unit = s.unit;
    s.pdfBusy = true; renderStudy();
    try {
      const res = await fetch(`/api/academy/enrollments/${encodeURIComponent(s.id)}/lesson.pdf?unit=${unit}`, { headers: { Authorization: 'Bearer ' + C.state.token } });
      if (!res.ok) throw new Error('pdf_' + res.status);
      const url = URL.createObjectURL(await res.blob());
      s.pdfUrl = s.pdfUrl || {}; s.pdfUrl[unit] = url;
      const a = document.createElement('a'); a.href = url; a.download = `learning-local-unit-${unit + 1}.pdf`; document.body.appendChild(a); a.click(); a.remove();
      C.toast(tr('pdf_ready'));
    } catch (e) { console.error('PDF failed:', e && e.message ? e.message : 'unknown'); C.toast(tr('pdf_failed'), true); }
    s.pdfBusy = false; if (studying === s) renderStudy();
  }

  function renderTeacherTab(s, locked) {
    const u = s.course.units[s.unit];
    const capped = s.sub && s.sub.used_today >= s.sub.daily_cap;
    const off = locked || s.busy ? ' disabled' : '';
    const sec = (cls, icon, title, help, inner) => `<section class="ac-sec ${cls}"><header><span class="ic" aria-hidden="true">${icon}</span><div><h4>${esc(tr(title))}</h4><p>${esc(tr(help))}</p></div></header>${inner}</section>`;
    return `${stageHtml(s, locked)}
      ${capped ? `<div class="card"><p>${esc(tr('err_daily_limit'))}</p></div>` : ''}
      ${sec('sec-mic', '🎤', 'sec_mic', 'sec_mic_h', `<div class="ac-voicebar"><button class="btn" id="ac-mic" data-action="ac-mic"${locked ? ' disabled' : ''}>🎤 ${esc(tr('mic_start'))}</button>
        <button class="chip${s.voiceMode !== false ? ' on' : ''}" data-action="ac-voice" aria-pressed="${s.voiceMode !== false ? 'true' : 'false'}">🎧 ${esc(tr(s.voiceMode !== false ? 'voice_on' : 'voice_off'))}</button></div>`)}
      ${sec('sec-ask', '✍️', 'sec_ask', 'sec_ask_h', `<div class="ac-input"><textarea id="ac-text" rows="3" maxlength="1500" placeholder="${esc(tr('type_here'))}"${off}></textarea>
        <button class="btn" data-action="ac-send"${off}>${esc(tr('send'))}</button></div>`)}
      ${sec('sec-quick', '⚡', 'sec_quick', 'sec_quick_h', `<div class="ac-quick">${['explain', 'example', 'exercise', 'correct', 'weak'].map((k) => `<button class="chip" data-action="ac-quick" data-q="${k}"${off}>${esc(tr('q_' + k))}</button>`).join('')}</div>`)}
      <section class="ac-sec sec-text"><details class="ac-history"><summary><span class="ic" aria-hidden="true">💬</span> ${esc(tr('stage_hist'))} <small>${esc(tr('sec_text_h'))}</small></summary><div class="ac-chat" id="ac-chat">
        ${s.messages.length ? s.messages.map((m) => bubble(m)).join('') : `<div class="ac-empty"><p>${esc(lg(u.title))}</p></div>`}
        ${s.busy ? `<div class="ac-bubble ai typing"><span class="dots"><i></i><i></i><i></i></span> ${esc(tr('tutor_thinking'))}</div>` : ''}
      </div></details></section>`;
  }

  function renderStudy() {
    const s = studying; if (!s) return;
    const u = s.course.units[s.unit];
    const mastered = s.progress.filter((p) => p.status === 'mastered').length;
    const active = !!s.sub;
    const capped = active && s.sub.used_today >= s.sub.daily_cap;
    const locked = !active || capped;
    const tab = s.tab || 'teacher';
    let body;
    if (tab === 'lesson') body = renderLessonTab(s, locked);
    else if (tab === 'practice') body = s.result ? renderResult(s) : s.quiz ? renderQuiz(s) : practiceHome(s, locked);
    else body = renderTeacherTab(s, locked);
    const left = active ? Math.max(0, Math.ceil((new Date(s.sub.ends_at) - Date.now()) / 86400000)) : 0;
    const prog = s.progress.find((p) => p.unit_index === s.unit);
    C.view().innerHTML = `
      <a href="#/academy" class="muted">${esc(tr('back_academy'))}</a>
      <section class="ac-room-head"><h2>${esc(lg(s.course.title))}</h2>
        <div class="meta"><span>🎓 ${esc(s.course.teacher || '')} · ${esc(tr('virtual_teacher'))}</span><span>${esc(mastered)}/${esc(s.course.units.length)} ${esc(tr('mastered'))}</span></div>
        <div class="ac-bar"><i style="width:${Math.round((mastered / s.course.units.length) * 100)}%"></i></div></section>
      <div class="ac-langbar" role="group" aria-label="${esc(tr('course_lang'))}"><span class="muted">🌐 ${esc(tr('course_lang'))}</span>${['en', 'fr'].map((l) => `<button class="chip${s.enrollment.lang === l ? ' on' : ''}" data-action="ac-course-lang" data-lang="${l}" aria-pressed="${s.enrollment.lang === l ? 'true' : 'false'}"${s.busy ? ' disabled' : ''}>${l === 'fr' ? 'Français' : 'English'}</button>`).join('')}</div>
      ${active ? `<p class="ac-slim"><span>🗓️ <b>${esc(left)} ${esc(tr('days_left'))}</b> · ${esc(s.sub.used_today)}/${esc(s.sub.daily_cap)}</span><a href="#/academy/mine">${esc(s.enrollment.sched_slots ? tr('see_periods') : '⚠ ' + tr('set_periods'))}</a></p>`
        : `<div class="card"><h3>${esc(tr('plans_t'))}</h3><p class="muted">${esc(tr('no_credits'))}</p><p class="hint">${esc(tr('plans_sub'))}</p></div>${planCards(s.plans, s.id, s.ai_ready)}`}
      <div class="days ac-units">${s.course.units.map((x) => `<button class="chip${x.index === s.unit ? ' on' : ''}" data-action="ac-unit" data-unit="${x.index}" aria-label="${esc(tr('unit'))} ${esc(x.index + 1)}">${statusOf(s, x.index) === 'mastered' ? '✓ ' : ''}${esc(x.index + 1)}</button>`).join('')}</div>
      <div class="ac-chapter"><span class="ac-wave" aria-hidden="true"><i></i><i></i><i></i></span><div><small>${esc(tr('chapter_now'))} · ${esc(tr('unit'))} ${esc(s.unit + 1)}/${esc(s.course.units.length)}</small><h3 class="ac-unit-t">${esc(lg(u.title))}</h3></div></div>
      <p class="muted ac-goal">${esc(tr('unit_goal'))}${esc(s.passPercent || 70)}${esc(tr('unit_goal_end'))}${prog && prog.best_score ? ` · ${esc(tr('best_score'))}: ${esc(prog.best_score)}%` : ''}</p>
      <div class="ac-tabs" role="tablist">${['lesson', 'teacher', 'practice'].map((k) => `<button role="tab" aria-selected="${tab === k}" class="${tab === k ? 'on' : ''}" data-action="ac-tab" data-tab="${k}">${esc(tr('tab_' + k))}</button>`).join('')}</div>
      ${body}
      <p class="hint">${esc(tr('ai_caution'))}</p>`;
    const chat = $('#ac-chat'); if (chat) chat.scrollTop = chat.scrollHeight;
    const ta = $('#ac-text');
    if (ta) ta.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); send(); } });
    if (tab === 'lesson' && s.notes[s.unit] === undefined) loadNotes();
    if (tab === 'lesson' && (!s.lesson || s.lesson[s.unit] === undefined)) loadLesson();
    updateMicBtn(); updateStage();
  }

  async function loadNotes() {
    const s = studying; if (!s || !s.sub) { if (s) { s.notes[s.unit] = null; renderStudy(); } return; }
    const unit = s.unit;
    try {
      const r = await C.api(`/academy/enrollments/${encodeURIComponent(s.id)}/material?unit=${unit}`);
      s.notes[unit] = r.material || null;
    } catch { s.notes[unit] = null; }
    if (studying === s && s.unit === unit) renderStudy();
  }

  const QUICK = { explain: 'm_explain', example: 'm_example', exercise: 'm_exercise', correct: 'm_correct', weak: 'm_weak' };
  function quick(kind) {
    const s = studying; if (!s || s.busy) return;
    s.tab = 'teacher'; s.result = null;
    if (kind === 'begin') { send(tr('today_msg')); return; }
    if (QUICK[kind]) send(tr(QUICK[kind]));
  }

  async function saveSchedule(off, eid) {
    const root = document.querySelector(`.ac-mydet[data-eid="${eid}"]`);
    const slots = off ? null : readTimes(root);
    let tz = 'UTC'; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || tz; } catch { /* keep */ }
    try {
      const r = await C.api(`/academy/enrollments/${encodeURIComponent(eid)}/schedule`, { method: 'POST', body: { slots, tz } });
      if (!off && 'Notification' in window && Notification.permission === 'default') { try { Notification.requestPermission(); } catch { /* optional */ } }
      C.toast(off ? tr('sched_off') : tr('sched_ok') + (r.next_due_at ? ' ' + new Date(r.next_due_at).toLocaleTimeString(C.state.lang, { hour: '2-digit', minute: '2-digit' }) : ''));
      pageMine();
    } catch (e) { C.toast(errMsg(e), true); }
  }

  // ---------------------------------------------------------------- Lesson-time reminders
  let pollTimer = null; let shown = new Set();
  async function markRead(enrollmentId) { if (C.state.user) await C.api('/academy/notifications/read', { method: 'POST', body: { enrollmentId } }).catch(() => {}); hideBanner(); }
  function hideBanner() { const b = document.getElementById('ac-banner'); if (b) b.remove(); }
  function showBanner(n) {
    hideBanner();
    const b = document.createElement('a');
    b.id = 'ac-banner'; b.className = 'ac-banner'; b.href = `#/academy/study/${n.enrollment_id}`;
    b.innerHTML = `<span class="ac-bell">🔔</span><span class="ac-bn-txt"><small>${esc(tr('lesson_time'))}</small><b>${esc(lg(n.title))}</b></span><span class="ac-bn-go">${esc(tr('open_lesson'))} →</span>`;
    document.body.appendChild(b);
    if (!shown.has(n.id)) {
      shown.add(n.id);
      try { if (navigator.vibrate) navigator.vibrate([200, 100, 200]); } catch { /* optional */ }
      try { if ('Notification' in window && Notification.permission === 'granted') new Notification(tr('lesson_time'), { body: lg(n.title) }); } catch { /* optional */ }
    }
  }
  async function pollNotifications() {
    if (!C || !C.state.user || document.hidden) return;
    try { const r = await C.api('/academy/notifications'); if (r.notifications.length) showBanner(r.notifications[0]); else hideBanner(); } catch { /* offline: try later */ }
  }
  function startPolling() {
    if (pollTimer) return;
    pollTimer = setInterval(pollNotifications, 60_000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) pollNotifications(); });
    setTimeout(pollNotifications, 4000);
  }

  const bubble = (m) => (m.role === 'user'
    ? `<div class="ac-bubble me">${esc(m.content).replace(/\n/g, '<br>')}</div>`
    : `<div class="ac-bubble ai">${renderText(m.content)}<div class="ac-bubble-tools"><button class="ac-speak" data-action="ac-speak" data-mid="${esc(m.id)}">🔊 ${esc(tr('listen'))}</button><button class="ac-report" data-action="ac-report" data-mid="${esc(m.id)}">⚑ ${esc(tr('report'))}</button></div></div>`);

  // ---------------------------------------------------------------- Audio (device text-to-speech, no server cost)
  const plainText = (t) => String(t).replace(/```[\s\S]*?```/g, ' ').replace(/[*_`#>]/g, '').replace(/\s+/g, ' ').trim();
  const stripCode = (t) => String(t).replace(/```[\s\S]*?```/g, ' ');
  const chunkText = (t, max = 380, limit = 8) => { const out = []; let cur = ''; for (const w of String(t).split(/(?<=[.!?。！？])\s+/)) { if (cur && (cur + ' ' + w).length > max) { out.push(cur); cur = w.slice(0, max); } else cur = (cur ? cur + ' ' : '') + w.slice(0, max); } if (cur) out.push(cur); return out.slice(0, limit); };
  // The WHOLE answer, in order, for the phone's own voice: words of the language being taught (in bold) are spoken in that
  // language, the explanations in the learner's language. Drawings and code are skipped.
  function speechParts(msg, course, uiLang) {
    const ui = uiLang === 'fr' ? 'fr-FR' : 'en-US';
    const text = stripCode(msg.content);
    const out = [];
    if (course.speech) {
      for (const piece of text.split(/(\*\*.+?\*\*)/g)) {
        const bold = /^\*\*(.+)\*\*$/.exec(piece);
        const clean = plainText(bold ? bold[1] : piece);
        if (/\p{L}/u.test(clean)) out.push({ text: clean, lang: bold ? course.speech : ui });
      }
      if (out.length) return out;
    }
    const clean = plainText(text);
    return clean ? [{ text: clean, lang: ui }] : [];
  }
  function pickVoice(lang) {
    const vs = (window.speechSynthesis && speechSynthesis.getVoices()) || [];
    const base = lang.split('-')[0].toLowerCase();
    return vs.find((v) => v.lang && v.lang.replace('_', '-').toLowerCase() === lang.toLowerCase()) || vs.find((v) => v.lang && v.lang.toLowerCase().startsWith(base)) || null;
  }
  function warmVoices() {
    try { if ('speechSynthesis' in window) { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => speechSynthesis.getVoices(); } } catch { /* optional */ }
  }
  // ---------------------------------------------------------------- Classroom stage: the teacher speaks, the words appear as they are said
  const RATES = [0.9, 1, 1.15];
  let L = null; // current lecture: { sid, mid, mode, units, i, frac, status, rate, token, showAll, groups }
  const splitLong = (t, max) => { if (t.length <= max) return [t]; const out = []; let cur = ''; for (const w of t.split(' ')) { if (cur && (cur + ' ' + w).length > max) { out.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w; } if (cur) out.push(cur); return out; };
  const sentencesOf = (t, max) => String(t).split(/(?<=[.!?。！？])\s+/).map((x) => x.trim()).filter(Boolean).flatMap((x) => splitLong(x, max));
  function lectureUnits(msg, course, mode) {
    if (mode === 'device') return speechParts(msg, course, C.state.lang).flatMap((p) => sentencesOf(p.text, 220).map((text) => ({ text, lang: p.lang })));
    return String(msg.content).split(/```[\s\S]*?```/).flatMap((p, pi) => sentencesOf(plainText(p), 380).map((text) => ({ text, piece: pi })));
  }
  // Few, long requests (about 1100 characters each, sent as parts of at most 380) keep us inside the free voice quota.
  function groupUnits(units) {
    const groups = []; let cur = null;
    units.forEach((u, i) => {
      if (cur && cur.piece === u.piece && cur.len + 1 + u.text.length <= 1100 && (cur.parts[cur.parts.length - 1].length + 1 + u.text.length <= 380 || cur.parts.length < 8)) {
        const last = cur.parts.length - 1;
        if (cur.parts[last].length + 1 + u.text.length <= 380) cur.parts[last] += ' ' + u.text; else cur.parts.push(u.text);
        cur.len += 1 + u.text.length; cur.to = i;
      } else { cur = { from: i, to: i, piece: u.piece, parts: [u.text], len: u.text.length }; groups.push(cur); }
    });
    return groups.slice(0, 12);
  }
  const stageEls = () => ({ cap: document.getElementById('ac-captions'), st: document.getElementById('ac-stage-status') });
  function captionsHtml() {
    if (!L) return '';
    if (L.showAll) return L.units.map((u, i) => `<span class="${i === L.i && L.status === 'playing' ? 'now' : ''}">${esc(u.text)}</span>`).join(' ');
    // The text follows the voice: the words appear as they are spoken, never before (the teacher's next words stay hidden).
    const shown = L.units.slice(Math.max(0, L.i - 1), L.i + 1);
    return shown.map((u, k) => {
      const idx = Math.max(0, L.i - 1) + k;
      if (idx < L.i) return `<span class="past">${esc(u.text)}</span>`;
      const words = u.text.split(' '); const n = L.status === 'done' ? words.length : Math.max(1, Math.round(words.length * Math.min(1, L.frac || 0)));
      return `<span class="now">${esc(words.slice(0, n).join(' '))}</span>${n < words.length ? `<span class="soon"> ${esc(words.slice(n).join(' '))}</span>` : ''}`;
    }).join(' ');
  }
  function updateStage() {
    const { cap, st } = stageEls();
    if (cap && L) cap.innerHTML = captionsHtml();
    if (st) st.textContent = !L ? '' : tr(L.status === 'waiting' ? 'stage_wait' : L.status === 'loading' ? 'stage_loading' : L.status === 'playing' ? 'stage_live' : L.status === 'paused' ? 'stage_paused' : 'stage_done');
    const av = document.getElementById('ac-avatar'); if (av) av.classList.toggle('speaking', !!(L && L.status === 'playing'));
    const t = document.getElementById('ac-lec-toggle');
    if (t && L) t.textContent = L.status === 'playing' || L.status === 'loading' ? `⏸ ${tr('stage_pause')}` : L.status === 'done' ? `↺ ${tr('stage_replay')}` : `▶ ${tr('stage_resume')}`;
  }
  function stopAudio() {
    if (L) L.token = (L.token || 0) + 1;
    try { if (L && L.audio) { L.audio.pause(); L.audio = null; } } catch { /* ignore */ }
    try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch { /* ignore */ }
    if (L && L.timer) { clearInterval(L.timer); L.timer = null; }
    if (L && L.wd) { clearInterval(L.wd); L.wd = null; }
  }
  function stopLecture() { stopAudio(); L = null; }
  function lastTeacherMsg(s) { for (let k = s.messages.length - 1; k >= 0; k -= 1) if (s.messages[k].role === 'assistant' && s.messages[k].id !== 'tmp') return s.messages[k]; return null; }
  function startLecture(mid, mode) {
    const s = studying; if (!s) return;
    const msg = s.messages.find((m) => String(m.id) === String(mid)); if (!msg) return;
    stopAudio();
    const m = mode || (('speechSynthesis' in window) && typeof SpeechSynthesisUtterance !== 'undefined' ? 'device' : 'server');
    const units = lectureUnits(msg, s.course, m).slice(0, 80);
    if (!units.length) return;
    L = { sid: s.id, mid: msg.id, mode: m, units, i: 0, frac: 0, status: 'loading', rate: (L && L.rate) || 1, token: (L ? L.token : 0) + 1, showAll: !!(L && L.showAll && L.mid === msg.id) };
    if (m === 'device') runDevice(s, msg, 0); else runServer(s, msg, 0);
    s.tab = 'teacher'; updateStage();
  }
  // Phone voice: ONE sentence at a time (a long queue makes Chrome/Android go silent after ~15 s), each sentence retried once,
  // and a watchdog moves on if the voice goes quiet. "Finished" is only shown after the last sentence really ended.
  function runDevice(s, msg, from) {
    const lec = L; const token = lec.token; lec.mode = 'device'; lec.status = 'loading';
    const alive = () => L && L.token === token;
    const total = lec.units.length; let started = false; let switched = false; let cur = -1; let curStart = 0; let tries = 0;
    const toServer = (idx) => { if (switched || !alive()) return; switched = true; try { speechSynthesis.cancel(); } catch { /* ignore */ } if (lec.timer) { clearInterval(lec.timer); lec.timer = null; } lec.units = lectureUnits(msg, s.course, 'server'); lec.i = 0; runServer(s, msg, Math.min(lec.units.length - 1, Math.round(idx / Math.max(1, total) * lec.units.length))); };
    const finish = () => { if (!alive()) return; if (lec.timer) { clearInterval(lec.timer); lec.timer = null; } if (lec.wd) { clearInterval(lec.wd); lec.wd = null; } lec.status = 'done'; lec.i = total - 1; lec.frac = 1; updateStage(); };
    const speak = (idx) => {
      if (!alive() || switched) return; if (idx >= total) { finish(); return; }
      const x = lec.units[idx]; cur = idx; curStart = Date.now(); lec.frac = 0;
      const u = new SpeechSynthesisUtterance(x.text); lec.utt = u; // keep a reference: an unreferenced utterance can be collected and never end
      u.lang = x.lang; u.rate = (s.course.speech ? 0.85 : 0.92) * lec.rate;
      const v = pickVoice(x.lang); if (v) u.voice = v;
      u.onstart = () => {
        if (!alive()) return; started = true; tries = 0; lec.i = idx; lec.frac = 0; lec.status = 'playing'; const t0 = Date.now(); const est = Math.max(1200, x.text.length * 70 / lec.rate);
        if (lec.timer) clearInterval(lec.timer);
        lec.timer = setInterval(() => { if (!alive()) { clearInterval(lec.timer); return; } lec.frac = Math.min(0.98, (Date.now() - t0) / est); updateStage(); }, 200);
        updateStage();
      };
      u.onboundary = (ev) => { if (alive()) lec.wordAt = performance.now(); if (alive() && lec.i === idx && ev && ev.charIndex > 0) lec.frac = Math.min(1, ev.charIndex / x.text.length); };
      u.onend = () => { if (!alive() || cur !== idx) return; lec.frac = 1; cur = -1; speak(idx + 1); };
      u.onerror = (ev) => {
        if (!alive() || cur !== idx || (ev && (ev.error === 'canceled' || ev.error === 'interrupted'))) return;
        tries += 1; cur = -1;
        if (tries <= 1) { try { speechSynthesis.cancel(); } catch { /* ignore */ } setTimeout(() => speak(idx), 350); } else if (!started) toServer(idx); else { tries = 0; speak(idx + 1); }
      };
      try { speechSynthesis.speak(u); } catch { toServer(idx); }
    };
    // Watchdog: the voice went silent without telling us (known browser bug): try again, then skip the sentence.
    lec.wd = setInterval(() => {
      if (!alive()) { clearInterval(lec.wd); return; }
      if (switched || cur < 0 || lec.status === 'paused') return;
      const limit = Math.max(9000, lec.units[cur].text.length * 160 / lec.rate);
      if (!started && Date.now() - curStart > 3500) { toServer(cur); return; }
      if (started && Date.now() - curStart > limit && !(speechSynthesis.speaking && Date.now() - curStart < limit * 2)) { const i = cur; cur = -1; try { speechSynthesis.cancel(); } catch { /* ignore */ } tries = 0; speak(i + 1); }
    }, 1000);
    speak(from);
  }
  async function fetchChunk(s, msg, g, k, onWait) {
    s.audioCache = s.audioCache || {};
    const key = `${msg.id}:${k}`;
    if (s.audioCache[key]) return s.audioCache[key];
    let lastErr;
    for (const wait of [0, 6000, 15000, 30000]) {
      if (wait) { if (onWait) onWait(); await new Promise((r) => setTimeout(r, wait)); }
      try {
        const res = await fetch(`/api/academy/enrollments/${encodeURIComponent(s.id)}/tts`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + C.state.token }, body: JSON.stringify({ messageId: msg.id, parts: g.parts }) });
        if (!res.ok) { const e = new Error('tts_' + res.status); e.status = res.status; throw e; }
        const url = URL.createObjectURL(await res.blob()); s.audioCache[key] = url; return url;
      } catch (e) { lastErr = e; if (![429, 502, 503, 504].includes(e.status) && e.status) throw e; }
    }
    throw lastErr;
  }
  async function runServer(s, msg, fromUnit) {
    const lec = L; const token = lec.token; lec.mode = 'server'; lec.status = 'loading'; updateStage();
    const groups = groupUnits(lec.units); lec.groups = groups;
    const alive = () => L && L.token === token;
    let k = Math.max(0, groups.findIndex((g) => fromUnit >= g.from && fromUnit <= g.to));
    const pre = {};
    try {
      for (; k < groups.length; k += 1) {
        const g = groups[k];
        pre[k] = pre[k] || fetchChunk(s, msg, g, k, () => { if (alive() && lec.status !== 'playing') { lec.status = 'waiting'; updateStage(); } });
        if (k + 1 < groups.length) pre[k + 1] = pre[k + 1] || fetchChunk(s, msg, groups[k + 1], k + 1, null).catch(() => null);
        const url = await pre[k]; if (!url) throw new Error('tts_missing');
        if (!alive()) return;
        const el = new Audio(url); el.playbackRate = lec.rate; lec.audio = el; envFor(url).then((e) => { if (e) el._env = e; });
        const lens = lec.units.slice(g.from, g.to + 1).map((x) => x.text.length + 1); const total = lens.reduce((a, b) => a + b, 0);
        el.ontimeupdate = () => {
          if (!alive() || !el.duration || !isFinite(el.duration)) return;
          let pos = (el.currentTime / el.duration) * total; let idx = g.from;
          for (let n = 0; n < lens.length; n += 1) { if (pos < lens[n] || n === lens.length - 1) { idx = g.from + n; lec.frac = Math.min(1, pos / lens[n]); break; } pos -= lens[n]; }
          lec.i = idx; updateStage();
        };
        const ended = new Promise((resolve, reject) => { el.onended = resolve; el.onerror = () => reject(new Error('audio_error')); });
        lec.i = g.from; lec.frac = 0;
        try { await el.play(); } catch (e) { lec.status = 'paused'; lec.resumeUnit = g.from; updateStage(); console.error('Audio play blocked:', e && e.name ? e.name : 'unknown'); return; }
        lec.status = 'playing'; updateStage();
        await ended;
        if (!alive()) return;
      }
      lec.status = 'done'; lec.i = lec.units.length - 1; lec.frac = 1; lec.audio = null; updateStage();
    } catch (e) {
      if (!alive()) return;
      console.error('Server audio failed:', e && e.message ? e.message : 'unknown');
      if (e && e.message === 'audio_error' && (lec.retry = (lec.retry || 0) + 1) <= 2) { const at = Math.max(0, lec.i || 0); L.token += 1; lec.status = 'loading'; updateStage(); setTimeout(() => runServer(s, msg, at), 800); return; }
      lec.status = 'paused'; lec.showAll = true; updateStage(); C.toast(tr('no_audio'), true);
    }
  }
  function toggleLecture() {
    const s = studying; if (!s) return;
    if (!L) { const m = lastTeacherMsg(s); if (m) startLecture(m.id); return; }
    if (L.status === 'playing' || L.status === 'loading') {
      L.resumeUnit = L.i; stopAudioKeep(); L.status = 'paused'; updateStage(); return;
    }
    const msg = s.messages.find((m) => String(m.id) === String(L.mid)); if (!msg) return;
    if (L.status === 'done') { startLecture(L.mid, L.mode); return; }
    const from = L.resumeUnit || 0; L.token += 1; L.status = 'loading';
    if (L.mode === 'device') runDevice(s, msg, from); else runServer(s, msg, from);
    updateStage();
  }
  function stopAudioKeep() { const keep = L; stopAudio(); L = keep; }
  function cycleRate() { if (!L) { return; } const n = RATES[(RATES.indexOf(L.rate) + 1) % RATES.length]; L.rate = n; if (L.audio) L.audio.playbackRate = n; const b = document.getElementById('ac-lec-rate'); if (b) b.textContent = `⏱ ×${n}`; }
  // Teacher portraits (own artwork, plain SVG: no download, instant). One look per domain; the mouth moves and the eyes blink while the teacher speaks.
  const LOOKS = {
    'Languages': { g: 'f', skin: '#8a5a3a', hair: '#15110f', style: 'fbun', shirt: '#e8478c', outfit: 'scarf', badge: '🗣️', bg: '#29b6f6' },
    'Math & Science': { g: 'm', skin: '#6b4429', hair: '#15110f', style: 'mshort', shirt: '#f4f7fb', outfit: 'coat', glasses: true, badge: '🧮', bg: '#1de9b6' },
    'Technology & Coding': { g: 'm', skin: '#7a4d2e', hair: '#15110f', style: 'mfade', shirt: '#33415c', outfit: 'hoodie', glasses: true, badge: '💻', bg: '#5c7cfa' },
    'Business & Finance': { g: 'm', skin: '#5a3a24', hair: '#0f0d0c', style: 'mshort', shirt: '#243b6b', outfit: 'tie', beard: true, badge: '📈', bg: '#ffb300' },
    'Arts & Music': { g: 'f', skin: '#9a6a44', hair: '#1a1210', style: 'fafro', shirt: '#7a4fd6', outfit: 'scarf', badge: '🎨', bg: '#ff4081' },
    'Trades & Skills': { g: 'm', skin: '#6e472b', hair: '#15110f', style: 'mbald', shirt: '#c96a1b', outfit: 'apron', beard: true, badge: '🛠️', bg: '#ff6d00' },
    'Exam Prep': { g: 'm', skin: '#8a5a3a', hair: '#15110f', style: 'mshort', shirt: '#6a4bc4', outfit: 'tie', glasses: true, badge: '📝', bg: '#b388ff' },
    'Kids & School': { g: 'f', skin: '#80522f', hair: '#15110f', style: 'flong', shirt: '#2fb36b', outfit: 'plain', badge: '🎒', bg: '#69f0ae' },
    'Health & Wellness': { g: 'f', skin: '#6b4429', hair: '#15110f', style: 'fshort', shirt: '#f4f7fb', outfit: 'coat', badge: '🌿', bg: '#ff5a5f' },
    'Teaching & Mentoring': { g: 'm', skin: '#7a4d2e', hair: '#1a1a1a', style: 'mfade', shirt: '#b48a12', outfit: 'tie', badge: '🎓', bg: '#ffd740' },
    'Other': { g: 'm', skin: '#6e472b', hair: '#15110f', style: 'mshort', shirt: '#4a5a86', outfit: 'plain', glasses: true, badge: '✨', bg: '#9fb0ff' },
  };
  const LOOK_DEFAULT = { g: 'm', skin: '#7a4d2e', hair: '#15110f', style: 'mshort', shirt: '#33415c', outfit: 'plain', badge: '🎓', bg: '#5c7cfa' };
  function shade(hex, k) { const n = parseInt(hex.slice(1), 16); const f = (v) => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; }
  const HAIR_BACK = {
    fbun: (c) => `<circle cx="60" cy="14" r="11" fill="${c}"/>`,
    fafro: (c) => `<circle cx="60" cy="44" r="40" fill="${c}"/>`,
    flong: (c) => `<path d="M30 52C26 22 44 12 60 12s34 10 30 40c-1 20 4 34 8 46H22c4-12 9-26 8-46z" fill="${c}"/>`,
    fshort: (c) => `<path d="M31 56C27 26 44 14 60 14s33 12 29 42c-1 10 2 18 4 22H27c2-4 5-12 4-22z" fill="${c}"/>`,
  };
  const HAIR_FRONT = {
    mshort: (c) => `<path d="M33 52C30 26 44 17 60 17s30 9 27 35c-6-10-15-15-27-15s-21 5-27 15z" fill="${c}"/>`,
    mfade: (c) => `<path d="M34 50C32 28 46 21 60 21s28 7 26 29c-5-8-14-12-26-12s-21 4-26 12z" fill="${c}"/>`,
    mbald: (c) => `<path d="M33 60c-1-6 0-10 2-13 1 7 2 11 3 14z M87 60c1-6 0-10-2-13-1 7-2 11-3 14z" fill="${c}" opacity=".9"/>`,
    fbun: (c) => `<path d="M34 54C32 28 46 20 60 20s28 8 26 34c-5-12-14-18-26-18s-21 6-26 18z" fill="${c}"/>`,
    fafro: (c) => `<path d="M33 52C32 30 46 22 60 22s28 8 27 30c-6-10-15-14-27-14s-21 4-27 14z" fill="${c}"/>`,
    flong: (c) => `<path d="M33 54C31 28 45 20 60 20s29 8 27 34c-3-10-9-16-14-18-9 6-23 6-30 2-5 3-8 9-10 16z" fill="${c}"/>`,
    fshort: (c) => `<path d="M33 54C31 28 45 20 60 20s29 8 27 34c-5-12-14-17-27-17s-22 5-27 17z" fill="${c}"/>`,
  };
  function teacherSvg(course) {
    const L = LOOKS[course && course.domain] || LOOK_DEFAULT;
    const skin = L.skin; const dark = shade(skin, 0.78);
    const body = `<path d="M8 134C10 106 32 97 60 97s50 9 52 37z" fill="${L.shirt}"/>`;
    const outfit = {
      tie: `<path d="M50 97l10 12 10-12z" fill="#fff"/><path d="M57 106h6l3 24h-12z" fill="#c8312b"/>`,
      coat: `<path d="M8 134C10 106 32 97 60 97s50 9 52 37z" fill="${L.shirt}"/><path d="M60 97v37" stroke="#cfd6e2" stroke-width="2"/><path d="M48 97l12 14 12-14" fill="#e3e9f2"/><rect x="82" y="112" width="14" height="4" rx="2" fill="#1d6fe8" opacity=".85"/>`,
      hoodie: `<path d="M44 97c4 12 28 12 32 0" fill="none" stroke="${shade(L.shirt, 0.7)}" stroke-width="5" stroke-linecap="round"/>`,
      scarf: `<path d="M38 98c8 12 36 12 44 0l4 12c-12 12-40 12-52 0z" fill="${L.bg}"/>`,
      apron: `<path d="M44 100h32l6 34H38z" fill="#7a4a1d"/><path d="M44 100l-4-4M76 100l4-4" stroke="#7a4a1d" stroke-width="3"/>`,
      plain: `<path d="M48 97c4 8 20 8 24 0" fill="none" stroke="${shade(L.shirt, 0.75)}" stroke-width="3" stroke-linecap="round"/>`,
    }[L.outfit] || '';
    const back = (HAIR_BACK[L.style] || (() => ''))(L.hair);
    const front = (HAIR_FRONT[L.style] || (() => ''))(L.hair);
    const beard = L.beard ? `<path d="M36 66c2 18 12 26 24 26s22-8 24-26c-4 8-10 12-24 12S40 74 36 66z" fill="${L.hair}" opacity=".95"/>` : '';
    const glasses = L.glasses ? `<g fill="none" stroke="#1b1b1f" stroke-width="2.2"><circle cx="48" cy="58" r="9"/><circle cx="72" cy="58" r="9"/><path d="M57 58h6M39 57l-5-2M81 57l5-2"/></g>` : '';
    return `<svg viewBox="0 0 120 134" aria-hidden="true">
      <g class="av-all">${back}
      <rect x="52" y="84" width="16" height="18" rx="7" fill="${dark}"/>
      ${body}${outfit}
      <g class="av-head"><circle cx="34" cy="62" r="5.5" fill="${dark}"/><circle cx="86" cy="62" r="5.5" fill="${dark}"/>
      <ellipse cx="60" cy="58" rx="26" ry="30" fill="${skin}"/>
      ${front}
      <path d="M41 49c4-3 9-3 13-1M66 48c4-2 9-2 13 1" stroke="${L.hair}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <g class="av-eyes"><ellipse cx="48" cy="58" rx="4.4" ry="4.8" fill="#fff"/><ellipse cx="72" cy="58" rx="4.4" ry="4.8" fill="#fff"/><circle cx="48.6" cy="58.6" r="2.6" fill="#1b1210"/><circle cx="72.6" cy="58.6" r="2.6" fill="#1b1210"/><circle cx="49.4" cy="57.6" r=".9" fill="#fff"/><circle cx="73.4" cy="57.6" r=".9" fill="#fff"/></g>
      ${glasses}
      <path d="M58 62c-1 5-2 8 0 9 1 .6 3 .6 4 0" stroke="${dark}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      ${beard}
      <path class="av-m-closed" d="M50 76c5 4.5 15 4.5 20 0" stroke="${L.beard ? '#f3d9c8' : '#5b2a1c'}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <g class="av-m-open"><ellipse cx="60" cy="77" rx="8" ry="6" fill="#4a1410"/><ellipse cx="60" cy="80" rx="5" ry="2.4" fill="#d9605a"/><path d="M53 73.5h14" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></g>
      </g></g></svg>`;
  }
  // Robot-style teachers (own artwork): a white humanoid android with a glowing, domain-coloured look. Same animated mouth and blink.
  function teacherRobot(course) {
    const L = LOOKS[course && course.domain] || LOOK_DEFAULT; const a = L.bg; const f = L.g === 'f';
    return `<svg viewBox="6 4 108 118" aria-hidden="true"><defs>
      <radialGradient id="rbh" cx=".38" cy=".28" r=".85"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#e3e9f1"/><stop offset="1" stop-color="#a9b5c4"/></radialGradient>
      <linearGradient id="rbb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f9fc"/><stop offset="1" stop-color="#aab6c6"/></linearGradient></defs>
      <g class="av-all">
      <path d="M6 134C8 106 30 97 60 97s52 9 54 37z" fill="url(#rbb)"/><path d="M60 98v36M34 104c-5 8-8 18-9 30M86 104c5 8 8 18 9 30" stroke="#8d99aa" stroke-width="1.4" fill="none"/>
      <rect x="51" y="82" width="18" height="19" rx="6" fill="#4d586a"/><path d="M52 88h16M52 93h16M52 98h16" stroke="#2f3846" stroke-width="1.6"/>
      <circle cx="60" cy="118" r="6.5" fill="#fff" stroke="#9aa7b8" stroke-width="1.5"/><circle class="av-core" cx="60" cy="118" r="4" fill="${a}"/>
      <g class="av-head">
        <path d="M33 56C33 20 87 20 87 56" stroke="#2a3140" stroke-width="4.5" fill="none" stroke-linecap="round"/>
        ${f ? '' : `<path d="M60 22v-8" stroke="#8d99aa" stroke-width="2.2"/><circle cx="60" cy="12" r="3" fill="${a}"/>`}
        <ellipse cx="60" cy="56" rx="25" ry="${f ? 28 : 29}" fill="url(#rbh)"/>
        <path d="M38 40c6-8 38-8 44 0" stroke="#c4cdd9" stroke-width="1.4" fill="none"/><path d="M60 28v7" stroke="#c4cdd9" stroke-width="1.4"/>
        <ellipse cx="33.5" cy="60" rx="7.5" ry="12" fill="#2a3140"/><ellipse cx="33.5" cy="60" rx="4" ry="8" fill="none" stroke="${a}" stroke-width="2"/>
        <ellipse cx="86.5" cy="60" rx="7.5" ry="12" fill="#2a3140"/><ellipse cx="86.5" cy="60" rx="4" ry="8" fill="none" stroke="${a}" stroke-width="2"/>
        <path d="M34 70c0 14 8 17 20 16" stroke="#2a3140" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="55" cy="86" r="2.4" fill="${a}"/>
        <ellipse cx="48" cy="56" rx="7" ry="6.6" fill="#1b2230"/><ellipse cx="72" cy="56" rx="7" ry="6.6" fill="#1b2230"/>
        <g class="av-eyes"><circle cx="48" cy="56" r="4.6" fill="${a}"/><circle cx="72" cy="56" r="4.6" fill="${a}"/><circle cx="48" cy="56" r="2.1" fill="#0b1220"/><circle cx="72" cy="56" r="2.1" fill="#0b1220"/><circle cx="49.4" cy="54.4" r="1.2" fill="#fff"/><circle cx="73.4" cy="54.4" r="1.2" fill="#fff"/></g>
        ${f ? '<path d="M41 49c2-2 6-2 9-1M70 48c3-1 7-1 9 1" stroke="#2a3140" stroke-width="2" fill="none" stroke-linecap="round"/>' : '<path d="M40 48h12M68 48h12" stroke="#7d8999" stroke-width="2.4" stroke-linecap="round"/>'}
        <path d="M59 62c-1 4-1 6 1 6.5" stroke="#aab6c6" stroke-width="1.5" fill="none" stroke-linecap="round"/>
        <path class="av-m-closed" d="M51 75c5 4 13 4 18 0" stroke="${f ? '#d67a95' : '#7d8999'}" stroke-width="${f ? 3.2 : 2.6}" fill="none" stroke-linecap="round"/>
        <g class="av-m-open"><ellipse cx="60" cy="76" rx="7.5" ry="5.5" fill="#1b2230"/><ellipse cx="60" cy="78.5" rx="4.6" ry="2" fill="${a}" opacity=".9"/><path d="M53.5 73h13" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g>
      </g></g></svg>`;
  }
  const TEACHER_STYLE = 'photo'; // 'photo' (AI-generated android portraits in /teachers), 'robot' (drawn android) or 'human' (illustrated portrait)
  const teacherSlug = (n) => String(n || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, '');
  // MOUTH-BEGIN
  // Where the lips meet and the middle of the mouth, as a share of the portrait (the lower face is lowered from this line while the teacher speaks).
  const MOUTH = { afi: [52, 50], joseph: [51, 50], jean: [56.5, 53], koffi: [48.5, 55], senami: [51.5, 51], donatien: [50, 52], gildas: [55, 56], rosine: [54, 55], nadege: [57, 50], armand: [54, 53], florent: [60, 50] };
  const teacherPhoto = (course) => { const sl = teacherSlug(course && course.teacher); const src = `/teachers/${esc(sl)}.webp`;
    return `<span class="av-photo-wrap"><img class="av-photo" src="${src}" alt="" decoding="async" onerror="this.style.display='none'"><canvas class="av-cv" width="256" height="256" data-face="${esc(sl)}"></canvas></span>`; };
  // Eyes: left x, right x, y (share of the portrait): used to blink.
  const EYES = { afi: [40.6, 59.4, 35.8], joseph: [41.7, 60, 33], jean: [43.7, 63, 36.5], koffi: [44.8, 62.5, 31.7], senami: [42.7, 60.4, 35.4], donatien: [43.7, 63.5, 32.3], gildas: [45.8, 64.6, 37.5], rosine: [46.9, 65.6, 36.5], nadege: [41.7, 60.4, 37.5], armand: [39.6, 61.5, 34.4], florent: [40.6, 60.4, 37.5] };
  const faceAssets = {};
  function faceAsset(sl) {
    if (faceAssets[sl]) return faceAssets[sl];
    const A = faceAssets[sl] = { img: new Image(), ready: false, patch: null, skin: null }; const m = MOUTH[sl] || [54, 50];
    A.img.onload = () => {
      const S = 256; const P = document.createElement('canvas'); P.width = P.height = S; const c = P.getContext('2d'); c.drawImage(A.img, 0, 0, S, S);
      const my = m[0] / 100; const cx = m[1] / 100; c.globalCompositeOperation = 'destination-in';
      let g = c.createLinearGradient(0, 0, S, 0);
      g.addColorStop(Math.max(0, cx - 0.27), 'rgba(0,0,0,0)'); g.addColorStop(cx - 0.12, 'rgba(0,0,0,1)'); g.addColorStop(cx + 0.12, 'rgba(0,0,0,1)'); g.addColorStop(Math.min(1, cx + 0.27), 'rgba(0,0,0,0)');
      c.fillStyle = g; c.fillRect(0, 0, S, S);
      g = c.createLinearGradient(0, 0, 0, S);
      g.addColorStop(Math.max(0, my - 0.002), 'rgba(0,0,0,0)'); g.addColorStop(my, 'rgba(0,0,0,1)'); g.addColorStop(Math.min(1, my + 0.022), 'rgba(0,0,0,1)'); g.addColorStop(Math.min(1, my + 0.065), 'rgba(0,0,0,0)');
      c.fillStyle = g; c.fillRect(0, 0, S, S);
      A.patch = P; A.ready = true;
      try { const e = EYES[sl] || [42, 60, 35]; const q = document.createElement('canvas'); q.width = q.height = S; const x = q.getContext('2d'); x.drawImage(A.img, 0, 0, S, S);
        A.skin = [e[0], e[1]].map((ex) => { const d = x.getImageData(Math.round(ex / 100 * S) - 3, Math.round((e[2] + 7.5) / 100 * S) - 3, 6, 6).data; let r = 0; let g2 = 0; let b2 = 0; for (let k = 0; k < d.length; k += 4) { r += d[k]; g2 += d[k + 1]; b2 += d[k + 2]; } const n = d.length / 4; return `rgb(${Math.round(r / n * 0.93)},${Math.round(g2 / n * 0.93)},${Math.round(b2 / n * 0.93)})`; });
      } catch { A.skin = null; }
    };
    A.img.src = `/teachers/${sl}.webp`; return A;
  }
  function drawFace(cv, j, bl, shp) {
    const sl = cv.dataset.face; const A = faceAsset(sl); const c = cv.getContext('2d'); const S = cv.width;
    if (!A.ready) return;
    if (j < 0.02 && bl < 0.03) { if (cv._drawn) { c.clearRect(0, 0, S, S); cv._drawn = false; } return; }
    c.clearRect(0, 0, S, S); c.drawImage(A.img, 0, 0, S, S);
    if (j >= 0.02) {
      j = Math.min(j, 0.9); shp = Math.max(-1, Math.min(1, shp || 0)); const m = MOUTH[sl] || [54, 50]; const my = m[0] / 100 * S; const cx = m[1] / 100 * S;
      // Measured on real talking faces: the lips part by a modest amount (teeth show on loud syllables), the mouth narrows on rounded sounds and stretches on open ones.
      const shift = j * 0.034 * S; const hw = S * 0.052 * (1 + 0.28 * shp) * (1 - 0.12 * j);
      c.save(); c.translate(cx, my + shift * 0.5); c.scale(hw / (S * 0.062), Math.max(0.18, (shift * 0.62 + 1.0) / (S * 0.062)));
      const g = c.createRadialGradient(0, 0, 0, 0, 0, S * 0.062); g.addColorStop(0, '#5a1d20'); g.addColorStop(0.7, '#2a0b0e'); g.addColorStop(1, 'rgba(42,11,14,0)');
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, S * 0.062, 0, 6.2832); c.fill(); c.restore();
      if (j > 0.3 && shift > 1.4) { // upper teeth, just under the upper lip
        const th = Math.min(shift * 0.5, S * 0.016) * Math.min(1, (j - 0.3) / 0.35); const tw = hw * (0.8 + 0.15 * shp);
        c.save(); c.beginPath(); c.ellipse(cx, my + shift * 0.5, hw * 0.88, shift * 0.5 + 0.6, 0, 0, 6.2832); c.clip();
        const tg = c.createLinearGradient(0, my, 0, my + th); tg.addColorStop(0, 'rgba(245,240,230,.95)'); tg.addColorStop(1, 'rgba(225,215,205,.75)');
        c.fillStyle = tg; c.beginPath(); c.moveTo(cx - tw, my - 0.5); c.lineTo(cx + tw, my - 0.5); c.quadraticCurveTo(cx + tw * 0.7, my + th, cx, my + th * 1.1); c.quadraticCurveTo(cx - tw * 0.7, my + th, cx - tw, my - 0.5); c.fill(); c.restore();
      }
      c.drawImage(A.patch, 0, shift);
    }
    if (bl >= 0.03 && A.skin) {
      const e = EYES[sl] || [42, 60, 35]; const ey = e[2] / 100 * S; const rx = S * 0.062; const ry = S * 0.036;
      [e[0], e[1]].forEach((px, k) => {
        const ex = px / 100 * S; c.save(); c.beginPath(); c.ellipse(ex, ey, rx, ry, 0, 0, 6.2832); c.clip();
        c.fillStyle = A.skin[k]; c.fillRect(ex - rx, ey - ry, rx * 2, ry * 2 * bl);
        c.strokeStyle = 'rgba(20,10,8,.75)'; c.lineWidth = Math.max(1, S * 0.006); c.beginPath(); c.moveTo(ex - rx * 0.9, ey - ry + ry * 2 * bl); c.quadraticCurveTo(ex, ey - ry + ry * 2 * bl + ry * 0.35 * bl, ex + rx * 0.9, ey - ry + ry * 2 * bl); c.stroke(); c.restore();
      });
    }
    cv._drawn = true;
  }
  // The portrait talks: the jaw follows the real voice level (server audio, decoded to a level curve) or the rhythm of the words (device voice).
  let jaw = 0; let mouthRaf = 0; const envCache = {};
  function envFor(url) {
    if (envCache[url]) return envCache[url];
    envCache[url] = (async () => {
      try {
        const AC = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!AC) return null;
        const buf = await (await fetch(url)).arrayBuffer(); const ctx = new AC(1, 16000, 16000);
        const dec = await new Promise((res, rej) => { const r = ctx.decodeAudioData(buf, res, rej); if (r && r.then) r.then(res, rej); });
        const d = dec.getChannelData(0); const step = 0.033; const w = Math.floor(dec.sampleRate * step); const n = Math.floor(d.length / w); const env = new Float32Array(n);
        for (let i = 0; i < n; i += 1) { let sum = 0; for (let k = 0; k < w; k += 1) { const v = d[i * w + k]; sum += v * v; } env[i] = Math.sqrt(sum / w); }
        const sorted = Array.from(env).sort((x, y) => x - y); const ref = Math.max(0.01, sorted[Math.floor(sorted.length * 0.92)] || 0.05);
        for (let i = 0; i < n; i += 1) env[i] = Math.min(1, Math.max(0, (env[i] / ref - 0.12) * 1.25));
        return { env, step };
      } catch { return null; }
    })();
    return envCache[url];
  }
  function voiceLevel() {
    const lec = L; if (!lec || lec.status !== 'playing') return 0;
    const el = lec.audio;
    if (lec.mode === 'server' && el && el._env) { const i = Math.floor(el.currentTime / el._env.step); const e = el._env.env; if (i >= 0 && i < e.length) return Math.max(e[i], i + 1 < e.length ? e[i + 1] * 0.8 : 0); }
    const t = performance.now() / 1000; const syll = Math.pow(0.5 + 0.5 * Math.sin(t * 6.28 * 6.1 + Math.sin(t * 2.3) * 1.2), 0.8); const gate = 0.5 + 0.5 * Math.sin(t * 6.28 * 1.1 + Math.sin(t * 0.9) * 2);
    const word = lec.wordAt && performance.now() - lec.wordAt < 140 ? 1 : 0;
    return Math.min(1, Math.max(word * 0.9, syll * gate * 0.95));
  }
  let nextBlink = 0; let blinkStart = 0; let blinkAgain = false;
  function blinkLevel(now) {
    if (!nextBlink) nextBlink = now + 1200 + Math.random() * 1800;
    if (!blinkStart && now >= nextBlink) { blinkStart = now; }
    if (!blinkStart) return 0;
    const u = (now - blinkStart) / 180;
    if (u >= 1) { blinkStart = 0; blinkAgain = !blinkAgain && Math.random() < 0.2; nextBlink = now + (blinkAgain ? 120 : 2200 + Math.random() * 3200); return 0; }
    return Math.sin(Math.PI * u);
  }
  // Mouth shape drifts between rounded (-1) and wide (+1) from one syllable to the next.
  let shp = 0; let shpTarget = 0; let shpNext = 0;
  function shapeTick(now) { if (now >= shpNext) { shpTarget = Math.random() * 2 - 1; shpNext = now + 110 + Math.random() * 120; } shp += (shpTarget - shp) * 0.3; return shp; }
  function mouthTick() {
    const target = voiceLevel(); jaw += (target - jaw) * (target > jaw ? 0.65 : 0.4);
    const cv = document.querySelector('#ac-avatar canvas.av-cv'); if (cv) drawFace(cv, jaw, blinkLevel(performance.now()), shapeTick(performance.now()));
    mouthRaf = requestAnimationFrame(mouthTick);
  }
  function ensureMouth() { if (!mouthRaf) mouthRaf = requestAnimationFrame(mouthTick); }
  // MOUTH-END
  const avatarFor = (course) => (TEACHER_STYLE === 'photo' ? teacherPhoto(course) : TEACHER_STYLE === 'robot' ? teacherRobot(course) : teacherSvg(course));
  // Countdown while the teacher or the voice is being prepared: the estimate comes from the last times it really took.
  const prepTimes = { reply: [], voice: [] };
  const typical = (kind, dflt) => { const a = prepTimes[kind]; return a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : dflt; };
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const mmss = (ms) => { const t = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
  function countdownText(kind, since) {
    const est = clamp(typical(kind, kind === 'reply' ? 30000 : 8000), kind === 'reply' ? 25000 : 4000, 5 * 60000); // the teacher's answer takes 25 to 30 s in practice
    const left = est - (Date.now() - since);
    return left > 0 ? `${tr(kind === 'reply' ? 'stage_cd' : 'stage_audio_cd')} ${mmss(left)}` : tr('stage_cd_late');
  }
  let cdTimer = null; let cdWas = { busy: false, since: 0, loading: false, lsince: 0 };
  function tickCountdown() {
    const s = studying;
    if (!s || !s.fs) document.body.classList.remove('ac-fs-open');
    const busy = !!(s && s.busy); const loading = !!(L && L.status === 'loading');
    if (busy && !cdWas.busy) cdWas.since = Date.now();
    if (!busy && cdWas.busy) { prepTimes.reply.push(clamp(Date.now() - cdWas.since, 1500, 5 * 60000)); prepTimes.reply = prepTimes.reply.slice(-5); }
    if (loading && !cdWas.loading) cdWas.lsince = Date.now();
    if (!loading && cdWas.loading && L && L.status !== 'waiting') { prepTimes.voice.push(clamp(Date.now() - cdWas.lsince, 800, 5 * 60000)); prepTimes.voice = prepTimes.voice.slice(-5); }
    cdWas.busy = busy; cdWas.loading = loading;
    const el = document.getElementById('ac-countdown'); if (el && busy) el.textContent = countdownText('reply', cdWas.since);
    const st = document.getElementById('ac-stage-status'); if (st && loading && !busy) st.textContent = countdownText('voice', cdWas.lsince);
  }
  function ensureCountdown() { if (!cdTimer) cdTimer = setInterval(tickCountdown, 500); }

  function stageHtml(s, locked) {
    const msgs = s.messages.filter((m) => m.role === 'assistant' && m.id !== 'tmp');
    const last = msgs[msgs.length - 1];
    const who = `${esc(s.course.teacher || '')} · ${esc(tr('virtual_teacher'))}`;
    const title = lg(s.course.units[s.unit].title);
    let face; let ctl = '';
    ensureCountdown(); ensureMouth();
    if (s.busy) face = `<p class="ac-stage-msg"><span class="dots"><i></i><i></i><i></i></span> ${esc(tr('stage_prep'))}</p><p class="ac-countdown" id="ac-countdown" aria-live="polite">${esc(countdownText('reply', cdWas.busy ? cdWas.since : Date.now()))}</p>`;
    else if (!last) { face = `<p class="ac-stage-msg">${esc(tr('stage_empty'))}</p>`; ctl = `<button class="btn" data-action="ac-begin"${locked ? ' disabled' : ''}>▶ ${esc(tr('stage_start'))}</button>`; }
    else if (L && L.mid === last.id && L.sid === s.id) {
      face = `<div class="ac-captions" id="ac-captions">${captionsHtml()}</div>`;
      ctl = `<button class="btn" id="ac-lec-toggle" data-action="ac-lec-toggle"></button>
        <button class="chip" data-action="ac-lec-replay">↺ ${esc(tr('stage_replay'))}</button><button class="chip" id="ac-lec-rate" data-action="ac-lec-rate">⏱ ×${esc(L.rate)}</button>
        <button class="chip${L.showAll ? ' on' : ''}" data-action="ac-lec-showall">📄 ${esc(tr('stage_text'))}</button>`;
    } else {
      face = `<div class="ac-captions" id="ac-captions"><span class="past">${esc(sentencesOf(plainText(stripCode(last.content)), 380).slice(0, 2).join(' '))}</span></div>`;
      ctl = `<button class="btn ac-attn" data-action="ac-lec-play">▶ ${esc(tr('stage_listen'))}</button><button class="chip" data-action="ac-begin"${locked || s.busy ? ' disabled' : ''}>⏭ ${esc(tr('today_lesson'))}</button>`;
    }
    ctl += `<button class="chip" data-action="ac-fs">${s.fs ? '✕ ' + esc(tr('stage_fs_close')) : '⛶ ' + esc(tr('stage_fs'))}</button>`;
    return `<section class="ac-stage${s.fs ? ' ac-fs' : ''}" aria-label="${esc(tr('stage_title'))}"><div class="ac-board">
      <div class="ac-stage-top"><span class="ac-avatar ac-teacher" id="ac-avatar" aria-hidden="true" style="--tbg:${esc((LOOKS[s.course.domain] || LOOK_DEFAULT).bg)}">${avatarFor(s.course)}<i class="ac-badge">${(LOOKS[s.course.domain] || LOOK_DEFAULT).badge}</i></span><div class="ac-who"><b>${who}</b><small id="ac-stage-status"></small><span class="ac-wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span></div></div>
      <div class="ac-board-title">${esc(title)}</div>${face}</div>
      <div class="ac-tray"><span class="ac-chalk" aria-hidden="true"></span>${ctl}</div></section>`;
  }

  // ---------------------------------------------------------------- Voice input: the learner speaks, the teacher answers aloud
  let rec = null;
  const blobToBase64 = (blob) => new Promise((resolve, reject) => { const fr = new FileReader(); fr.onload = () => resolve(String(fr.result).split(',')[1] || ''); fr.onerror = reject; fr.readAsDataURL(blob); });
  function updateMicBtn() {
    const b = document.getElementById('ac-mic'); if (!b) return;
    if (rec) { const sec = Math.floor((Date.now() - rec.t0) / 1000); b.textContent = `⏹ ${tr('mic_stop')} ${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`; b.classList.add('rec'); }
    else { b.textContent = `🎤 ${tr('mic_start')}`; b.classList.remove('rec'); }
  }
  async function toggleMic() {
    const s = studying; if (!s || s.busy) return;
    if (rec) { if (rec.r.state !== 'inactive') rec.r.stop(); return; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) { C.toast(tr('mic_unavailable'), true); return; }
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { console.error('Microphone refused:', e && e.name ? e.name : 'unknown'); C.toast(tr('mic_denied'), true); return; }
    const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'].find((m) => window.MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) || '';
    let r;
    try { r = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined); } catch { stream.getTracks().forEach((t) => t.stop()); C.toast(tr('mic_unavailable'), true); return; }
    rec = { r, stream, chunks: [], t0: Date.now(), mime: (r.mimeType || mime || 'audio/webm') };
    rec.timer = setInterval(() => { updateMicBtn(); if (rec && Date.now() - rec.t0 > 60000 && rec.r.state !== 'inactive') rec.r.stop(); }, 500);
    r.ondataavailable = (ev) => { if (ev.data && ev.data.size) rec.chunks.push(ev.data); };
    r.onstop = () => finishMic();
    r.start(); updateMicBtn();
  }
  async function finishMic() {
    const cur = rec; if (!cur) return;
    rec = null; clearInterval(cur.timer); cur.stream.getTracks().forEach((t) => t.stop()); updateMicBtn();
    const s = studying; if (!s) return;
    const blob = new Blob(cur.chunks, { type: cur.mime });
    if (blob.size < 800 || Date.now() - cur.t0 < 700) { C.toast(tr('mic_too_short'), true); return; }
    C.toast(tr('mic_transcribing'));
    try {
      const r = await C.api(`/academy/enrollments/${encodeURIComponent(s.id)}/stt`, { method: 'POST', body: { mime: cur.mime, data: await blobToBase64(blob) } });
      const t = document.getElementById('toast'); if (t) t.hidden = true;
      if (!r.text) { C.toast(tr('mic_nothing'), true); return; }
      s.autoSpeakNext = true;
      send(r.text);
    } catch (e) { C.toast(e && e.code === 'no_subscription' ? errMsg(e) : tr('stt_failed'), true); }
  }

  async function send(textOverride) {
    const s = studying; if (!s || s.busy) return;
    const ta = $('#ac-text');
    const text = (textOverride || (ta ? ta.value : '')).trim();
    if (!text) return;
    s.messages.push({ id: 'tmp', role: 'user', content: text });
    s.busy = true; renderStudy();
    let speakId = null;
    try {
      const r = await C.api(`/academy/enrollments/${encodeURIComponent(s.id)}/chat`, { method: 'POST', body: { unitIndex: s.unit, message: text } });
      s.messages[s.messages.length - 1].id = r.user_message_id;
      s.messages.push(r.message); s.sub.used_today = r.used_today; if (r.attendance) s.attendance = r.attendance; if (s.lesson) delete s.lesson[s.unit]; if (s.pdfUrl) delete s.pdfUrl[s.unit];
      if (s.autoSpeakNext || s.voiceMode !== false) speakId = r.message.id;
      if (!s.progress.find((p) => p.unit_index === s.unit)) s.progress.push({ unit_index: s.unit, status: 'learning', best_score: 0 });
    } catch (e) {
      s.messages.pop();
      if (e && e.code === 'daily_limit') s.sub.used_today = s.sub.daily_cap;
      if (e && e.code === 'no_subscription') s.sub = null;
      C.toast(errMsg(e), true);
    } finally { s.busy = false; s.autoSpeakNext = false; renderStudy(); }
    if (speakId && studying === s) startLecture(speakId);
  }

  async function startQuiz() {
    const s = studying; if (!s || s.busy) return;
    s.tab = 'practice';
    s.busy = true; C.toast(tr('tutor_thinking'));
    try {
      const r = await C.api(`/academy/enrollments/${encodeURIComponent(s.id)}/quiz`, { method: 'POST', body: { unitIndex: s.unit } });
      s.quiz = r.quiz; s.sub.used_today = r.used_today; s.picks = new Array(r.quiz.questions.length).fill(-1);
    } catch (e) { C.toast(errMsg(e), true); } finally { s.busy = false; renderStudy(); const tz = document.getElementById('toast'); if (tz && !tz.classList.contains('err')) tz.hidden = true; }
  }

  function renderQuiz(s) {
    return `<div class="card"><h3>${esc(tr('quiz_title'))}</h3>${s.quiz.questions.map((q, i) => `<fieldset class="ac-q"><legend>${i + 1}. ${esc(q.q)}</legend>
      ${q.options.map((o, k) => `<label class="ac-opt"><input type="radio" name="q${i}" value="${k}" data-q="${i}" ${s.picks[i] === k ? 'checked' : ''}> ${esc(o)}</label>`).join('')}</fieldset>`).join('')}
      <button class="btn block" data-action="ac-submit"${s.picks.includes(-1) ? ' disabled' : ''}>${esc(tr('submit_quiz'))}</button></div>`;
  }

  async function submitQuiz() {
    const s = studying; if (!s || !s.quiz || s.picks.includes(-1)) return;
    try {
      const r = await C.api(`/academy/quizzes/${encodeURIComponent(s.quiz.id)}/submit`, { method: 'POST', body: { answers: s.picks } });
      s.result = r; s.resultQuestions = s.quiz.questions;
      const prev = s.progress.find((p) => p.unit_index === s.unit);
      if (prev) { prev.best_score = Math.max(prev.best_score, r.score); if (r.passed) prev.status = 'mastered'; } else s.progress.push({ unit_index: s.unit, status: r.passed ? 'mastered' : 'learning', best_score: r.score });
      s.quiz = null; renderStudy();
    } catch (e) { C.toast(errMsg(e), true); }
  }

  function renderResult(s) {
    const r = s.result;
    return `<div class="card"><h3>${esc(tr('score'))}: ${esc(r.score)}%</h3>
      <p class="${r.passed ? 'ok-text' : 'muted'}">${esc(r.course_done ? tr('course_done') : r.passed ? tr('passed') : tr('not_yet'))}</p>
      ${r.results.map((x, i) => { const q = s.resultQuestions[i]; return `<div class="ac-res ${x.correct ? 'good' : 'bad'}"><b>${i + 1}. ${esc(q.q)}</b>
        <div>${x.correct ? '✓ ' + esc(tr('correct')) : '✗ ' + esc(tr('wrong')) + ' · ' + esc(tr('answer_was')) + ': ' + esc(q.options[x.answer])}</div>
        ${x.explanation ? `<div class="muted">${esc(x.explanation)}</div>` : ''}</div>`; }).join('')}
      <div class="actions">${r.next_unit != null ? `<button class="btn" data-action="ac-unit" data-unit="${r.next_unit}">${esc(tr('next_unit'))}</button>` : ''}
      <button class="btn alt" data-action="ac-back-lesson">${esc(tr('try_again'))}</button></div></div>`;
  }

  function reportMessage(mid) {
    C.openModal(`<h3>${esc(tr('report'))}</h3><p class="muted">${esc(tr('report_ask'))}</p>
      <textarea id="ac-report-note" rows="3" maxlength="500"></textarea>
      <div class="actions"><button class="btn" data-action="ac-report-send" data-mid="${esc(mid)}">${esc(tr('report'))}</button>
      <button class="btn alt" data-action="close-modal">OK</button></div>`);
  }
  async function sendReport(mid) {
    const el = $('#ac-report-note');
    try { await C.api(`/academy/messages/${encodeURIComponent(mid)}/report`, { method: 'POST', body: { note: el ? el.value.trim() : '' } }); C.closeModal(); C.toast(tr('reported')); } catch (e) { C.toast(errMsg(e), true); }
  }

  // ---------------------------------------------------------------- Wiring
  function init(ctx) {
    C = ctx; warmVoices();
    const a = C.actions;
    a['ac-enroll'] = (el) => enroll(el.dataset.course);
    a['ac-buy'] = (el) => buyPlan(el.dataset.enrollment, el.dataset.plan, el);
    a['ac-sched'] = (el) => saveSchedule(false, el.dataset.eid);
    a['ac-sched-off'] = (el) => saveSchedule(true, el.dataset.eid);
    a['ac-begin'] = () => send(tr('today_msg'));
    a['ac-send'] = () => send();
    a['ac-quiz'] = () => startQuiz();
    a['ac-quick'] = (el) => quick(el.dataset.q);
    a['ac-mic'] = () => toggleMic();
    a['ac-course-lang'] = async (el) => {
      if (!studying || studying.busy) return;
      const lang = el.dataset.lang === 'fr' ? 'fr' : 'en';
      if (studying.enrollment.lang === lang) return;
      const id = studying.id, unit = studying.unit;
      stopLecture();
      C.toast(tr('lang_changing'));
      try { await C.api(`/academy/enrollments/${encodeURIComponent(id)}/lang`, { method: 'POST', body: { lang } }); await pageStudy(id, unit); }
      catch { C.toast(tr('lang_failed'), true); }
    };
    a['ac-voice'] = () => { if (studying) { studying.voiceMode = studying.voiceMode === false; if (studying.voiceMode === false) stopLecture(); renderStudy(); } };
    a['ac-jump'] = (el) => { chatNotice(); const t = [...document.querySelectorAll('.field-sec')].find((x) => x.dataset.domain === el.dataset.domain); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    a['ac-pdf'] = () => downloadPdf();
    a['ac-lec-toggle'] = () => toggleLecture();
    a['ac-fs'] = () => { if (studying) { studying.fs = !studying.fs; document.body.classList.toggle('ac-fs-open', !!studying.fs); renderStudy(); updateStage(); } };
    a['ac-lec-play'] = () => { const m = studying && lastTeacherMsg(studying); if (m) { startLecture(m.id); renderStudy(); updateStage(); } };
    a['ac-lec-replay'] = () => { if (L) startLecture(L.mid, L.mode); };
    a['ac-lec-rate'] = () => cycleRate();
    a['ac-lec-showall'] = () => { if (L) { L.showAll = !L.showAll; renderStudy(); updateStage(); } };
    a['ac-tab'] = (el) => { if (!studying) return; studying.tab = el.dataset.tab; renderStudy(); };
    a['ac-submit'] = () => submitQuiz();
    a['ac-back-lesson'] = () => { if (studying) { studying.result = null; studying.quiz = null; studying.tab = 'teacher'; renderStudy(); } };
    a['ac-unit'] = (el) => {
      if (!studying) return;
      const id = studying.id; studying.result = null; studying.quiz = null;
      if (Number(el.dataset.unit) === studying.unit) { renderStudy(); return; }
      location.hash = `#/academy/study/${id}?unit=${el.dataset.unit}`;
    };
    a['ac-speak'] = (el) => { startLecture(el.dataset.mid); renderStudy(); updateStage(); };
    a['ac-report'] = (el) => reportMessage(el.dataset.mid);
    a['ac-report-send'] = (el) => sendReport(el.dataset.mid);
    startPolling();
    document.addEventListener('input', (ev) => {
      if (!ev.target || ev.target.id !== 'ac-search') return;
      const qv = ev.target.value.trim().toLowerCase();
      let any = false;
      document.querySelectorAll('#ac-fields .field-sec').forEach((sec) => {
        let n = 0;
        sec.querySelectorAll('.course-row').forEach((r) => { const ok = !qv || r.dataset.search.includes(qv); r.hidden = !ok; if (ok) n += 1; });
        sec.hidden = n === 0; if (n) any = true;
      });
      const nm = document.getElementById('ac-nomatch'); if (nm) nm.hidden = any;
    });
    document.addEventListener('change', (ev) => {
      const el = ev.target;
      if (el && el.dataset && el.dataset.q !== undefined && el.type === 'radio' && studying && studying.quiz) {
        studying.picks[Number(el.dataset.q)] = Number(el.value);
        const btn = document.querySelector('[data-action="ac-submit"]');
        if (btn) btn.disabled = studying.picks.includes(-1);
      }
    });
  }

  function routes() {
    return [
      [/^#\/academy(?:\?domain=([^&]+))?$/, (m) => pageAcademy(m[1]), 'academy'],
      [/^#\/academy\/mine$/, () => pageMine(), 'mine'],
      [/^#\/academy\/course\/([a-z0-9-]{3,60})$/, (m) => pageCourse(m[1]), 'academy'],
      [/^#\/academy\/study\/([0-9a-f-]{36})(?:\?unit=(\d{1,2}))?$/i, (m) => pageStudy(m[1], m[2]), 'academy'],
    ];
  }

  function homeCard() {
    if (!C) return '';
    return `<a class="card ac-promo" href="#/academy"><div class="ic">🎓</div><div><h3>${esc(tr('home_card_t'))}</h3><p class="muted">${esc(tr('home_card_d'))}</p></div><span class="btn small alt">${esc(tr('explore'))}</span></a>`;
  }

  window.LLAcademy = { _pay: { buyPlan, ensurePayAuth, resetPayAuth: () => { payAuthed = false; }, setPayAuthed: () => { payAuthed = true; }, prepareSub }, init, routes, homeCard, moduleCard, resetCache: () => { cache = { catalog: null }; }, setCatalog: (cat) => { cache.catalog = cat; }, tr: (k) => (C ? tr(k) : k) };
})();
