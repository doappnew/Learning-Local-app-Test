'use strict';
/* Extra translations for the v2 features (booking, profiles, geography, disputes). Merged by app.js. */
window.LL_I18N_EXTRA = {
  en: {
    why_title: 'Why Learning Local',
    why1_t: 'Learn close to home', why1_d: 'Find teachers in your city and meet in person or online.',
    why2_t: 'Pay in Pi, track every step', why2_d: 'Each lesson shows its status: pending, paid, confirmed, completed, teacher paid, cancelled or refunded.',
    why3_t: 'Local teachers you can check', why3_d: 'Real profiles with photo, skills, city, ratings and lessons taught.',
    why4_t: 'Private meeting places', why4_d: 'Home addresses are never public. The exact place is shared only with the two people concerned, once the lesson is confirmed.',
    city: 'City', any_city: 'Anywhere', radius: 'Distance', km: 'km', include_online: 'Include online lessons', away: 'km away', near_you: 'Search near a city',
    choose_slot: 'Choose a date and time', no_slots: 'No free slot in the next 3 weeks. Check back soon.', times_local: 'Times are shown in your device time zone.',
    reserve_pay: 'Reserve and pay with Pi', hold_note: 'Your slot is held for 15 minutes while you pay.', selected_slot: 'Selected',
    policy_title: 'Cancellations and refunds',
    policy_text: 'Cancel before the teacher confirms: full refund. Cancel at least 24 h before the lesson: full refund. Cancel less than 24 h before: 50% refund, 50% to the teacher. If the teacher cancels or does not confirm within 24 h: full refund. The teacher is paid after you confirm the lesson, or automatically 48 h after it if nobody reports a problem.',
    manual_note: 'For now, payouts and refunds are sent manually by the Learning Local team and tracked here. No commission is taken.',
    teacher: 'Teacher', learner: 'Student', member_since: 'Member since', lessons_taught: 'lessons taught', pi_verified: 'Signed in with Pi',
    about_teacher: 'About', skills: 'Skills', save_teacher: 'Save teacher', saved_teacher: 'Saved ★', teacher_lessons: 'Lessons', view_profile: 'View profile',
    profile_title: 'My profile', display_name: 'Name or nickname', bio: 'About me', skills_label: 'Skills (comma separated)', photo: 'Photo',
    change_photo: 'Choose a photo', remove_photo: 'Remove photo', save: 'Save', saved_ok: 'Saved.',
    profile_hint: 'Your Pi username stays visible. A nickname is optional. Never write your home address here.',
    edit_profile: 'Edit my profile',
    availability_title: 'My availability', avail_hint: 'Choose the days and hours when you can teach (your local time). Students can book free slots inside these hours.',
    from: 'From', to: 'To', save_avail: 'Save availability', avail_saved: 'Availability saved.',
    booking_title: 'Booking', timeline: 'Timeline', meeting_info: 'Meeting details', meeting_private: 'Shared only with you and the other person, after confirmation.',
    meeting_ph: 'Video link, or the exact place (street, landmark)', accept_lesson: 'Accept this lesson', decline: 'Decline and refund', teacher_cancel: 'Cancel and refund the student',
    report_problem: 'Report a problem', dispute_ph: 'What went wrong?', send: 'Send', dispute_sent: 'Problem reported. The team will review it.',
    track_pending: 'Pending', track_paid: 'Paid', track_confirmed: 'Confirmed', track_completed: 'Completed', track_teacher_paid: 'Teacher paid',
    st_pending: 'Pending payment', st_paid: 'Paid, awaiting teacher', st_confirmed: 'Lesson confirmed', st_completed: 'Completed', st_cancelled: 'Cancelled', st_refunded: 'Refunded', st_disputed: 'In dispute',
    refund_pending: 'Refund on its way', refund_done: 'Refund sent', payout_pending: 'Teacher payout pending', payout_done: 'Teacher paid',
    refund_of: 'Refund', teacher_share: 'Teacher share',
    history_title: 'Learning history', spent: 'Spent', lessons_done: 'Lessons done', upcoming: 'Upcoming', refunded: 'Refunded', reviews_given: 'Reviews',
    active_bookings: 'Current bookings', favorites: 'Favorite teachers', no_favorites: 'No favorite teachers yet.', no_history: 'Your finished lessons will appear here.',
    queue_title: 'Payments queue', payouts_due: 'Teacher payouts', refunds_due: 'Learner refunds', disputes_open: 'Open disputes', no_queue: 'Nothing waiting.',
    resolve_refund: 'Refund learner', resolve_pay: 'Pay teacher', note_ph: 'Note (optional)', sent_to: 'Send to', opened_by: 'Opened by',
    cancel_q_unpaid: 'Cancel this booking?', cancel_q_full: 'Cancel and get a full refund?',
    cancel_q_half: 'The lesson starts in less than 24 h: you will get 50% back and the teacher keeps 50%. Cancel anyway?',
    teacher_cancel_q: 'Cancel this lesson? The student is refunded in full.', accept_ok: 'Lesson confirmed.', declined_ok: 'Cancelled. The student will be refunded.',
    cancelled_refund: 'Cancelled. Refund queued:', slot_lost: 'The slot was taken while you paid. You will be refunded in full.',
    hours_left: 'Teacher has 24 h to confirm; otherwise you are refunded automatically.',
    featured_label: 'Local · Pi',
    testnet_banner: 'TESTNET: test Pi, no real value',
    err_payment_booking_not_updated: 'Your payment was received but the booking could not be updated. Do not pay again: the team has been alerted and will fix it.',
    err_slot_unavailable: 'This slot was just taken. Please choose another one.', err_city_required: 'Choose a city for in-person lessons.',
    err_has_active_bookings: 'You still have bookings, refunds or payouts in progress. Finish them first.',
    err_cannot_cancel: 'This booking can no longer be cancelled.', err_cannot_dispute: 'A problem can be reported only after the lesson starts and within 72 hours.',
    err_too_early: 'You can confirm only after the lesson has started.', err_not_confirmed: 'The teacher has not confirmed this lesson yet.',
    err_photo_invalid: 'This photo is not accepted. Try another one.', err_meeting_info_length: 'Add the meeting details (3 to 300 characters).',
    err_not_completed: 'You can review a lesson once it is completed.', err_slot_invalid: 'Please choose a time slot.', err_reason_length: 'Please describe the problem (5 to 800 characters).',
  },
  fr: {
    why_title: 'Pourquoi Learning Local',
    why1_t: 'Apprenez près de chez vous', why1_d: 'Trouvez des professeurs dans votre ville, en personne ou en ligne.',
    why2_t: 'Payez en Pi, suivez chaque étape', why2_d: 'Chaque cours affiche son statut : en attente, payé, confirmé, terminé, professeur payé, annulé ou remboursé.',
    why3_t: 'Des professeurs locaux vérifiables', why3_d: 'De vrais profils avec photo, compétences, ville, notes et nombre de cours donnés.',
    why4_t: 'Lieux de rencontre privés', why4_d: "Les adresses personnelles ne sont jamais publiques. Le lieu exact n'est partagé qu'avec les deux personnes concernées, une fois le cours confirmé.",
    city: 'Ville', any_city: 'Partout', radius: 'Distance', km: 'km', include_online: 'Inclure les cours en ligne', away: 'km', near_you: 'Chercher près d\'une ville',
    choose_slot: 'Choisissez une date et une heure', no_slots: 'Aucun créneau libre dans les 3 prochaines semaines. Revenez bientôt.', times_local: "Les heures sont affichées dans le fuseau horaire de votre appareil.",
    reserve_pay: 'Réserver et payer avec Pi', hold_note: 'Votre créneau est gardé 15 minutes pendant le paiement.', selected_slot: 'Choisi',
    policy_title: 'Annulations et remboursements',
    policy_text: "Annulation avant la confirmation du professeur : remboursement total. Annulation au moins 24 h avant le cours : remboursement total. Annulation moins de 24 h avant : 50 % remboursés, 50 % pour le professeur. Si le professeur annule ou ne confirme pas sous 24 h : remboursement total. Le professeur est payé après votre confirmation du cours, ou automatiquement 48 h après si personne ne signale de problème.",
    manual_note: "Pour l'instant, les paiements aux professeurs et les remboursements sont envoyés à la main par l'équipe Learning Local et suivis ici. Aucune commission n'est prélevée.",
    teacher: 'Professeur', learner: 'Élève', member_since: 'Membre depuis', lessons_taught: 'cours donnés', pi_verified: 'Connecté avec Pi',
    about_teacher: 'À propos', skills: 'Compétences', save_teacher: 'Enregistrer ce professeur', saved_teacher: 'Enregistré ★', teacher_lessons: 'Cours', view_profile: 'Voir le profil',
    profile_title: 'Mon profil', display_name: 'Nom ou pseudonyme', bio: 'À propos de moi', skills_label: 'Compétences (séparées par des virgules)', photo: 'Photo',
    change_photo: 'Choisir une photo', remove_photo: 'Retirer la photo', save: 'Enregistrer', saved_ok: 'Enregistré.',
    profile_hint: "Votre nom d'utilisateur Pi reste visible. Le pseudonyme est facultatif. N'écrivez jamais votre adresse personnelle ici.",
    edit_profile: 'Modifier mon profil',
    availability_title: 'Mes disponibilités', avail_hint: "Choisissez les jours et heures où vous pouvez enseigner (heure locale). Les élèves peuvent réserver les créneaux libres dans ces plages.",
    from: 'De', to: 'À', save_avail: 'Enregistrer les disponibilités', avail_saved: 'Disponibilités enregistrées.',
    booking_title: 'Réservation', timeline: 'Historique', meeting_info: 'Détails de la rencontre', meeting_private: 'Partagé seulement avec vous et l\'autre personne, après confirmation.',
    meeting_ph: 'Lien vidéo, ou lieu exact (rue, point de repère)', accept_lesson: 'Accepter ce cours', decline: 'Refuser et rembourser', teacher_cancel: "Annuler et rembourser l'élève",
    report_problem: 'Signaler un problème', dispute_ph: "Que s'est-il passé ?", send: 'Envoyer', dispute_sent: "Problème signalé. L'équipe va l'examiner.",
    track_pending: 'En attente', track_paid: 'Payé', track_confirmed: 'Confirmé', track_completed: 'Terminé', track_teacher_paid: 'Professeur payé',
    st_pending: 'En attente de paiement', st_paid: 'Payé, en attente du professeur', st_confirmed: 'Cours confirmé', st_completed: 'Terminé', st_cancelled: 'Annulé', st_refunded: 'Remboursé', st_disputed: 'En litige',
    refund_pending: 'Remboursement en cours', refund_done: 'Remboursement envoyé', payout_pending: 'Paiement du professeur en attente', payout_done: 'Professeur payé',
    refund_of: 'Remboursement', teacher_share: 'Part du professeur',
    history_title: 'Historique d\'apprentissage', spent: 'Dépensé', lessons_done: 'Cours suivis', upcoming: 'À venir', refunded: 'Remboursé', reviews_given: 'Avis',
    active_bookings: 'Réservations en cours', favorites: 'Professeurs favoris', no_favorites: 'Pas encore de professeur favori.', no_history: 'Vos cours terminés apparaîtront ici.',
    queue_title: 'File des paiements', payouts_due: 'Paiements aux professeurs', refunds_due: 'Remboursements aux élèves', disputes_open: 'Litiges ouverts', no_queue: 'Rien en attente.',
    resolve_refund: "Rembourser l'élève", resolve_pay: 'Payer le professeur', note_ph: 'Note (facultatif)', sent_to: 'À envoyer à', opened_by: 'Ouvert par',
    cancel_q_unpaid: 'Annuler cette réservation ?', cancel_q_full: 'Annuler et être remboursé en totalité ?',
    cancel_q_half: "Le cours commence dans moins de 24 h : vous serez remboursé à 50 % et le professeur garde 50 %. Annuler quand même ?",
    teacher_cancel_q: "Annuler ce cours ? L'élève sera remboursé en totalité.", accept_ok: 'Cours confirmé.', declined_ok: "Annulé. L'élève sera remboursé.",
    cancelled_refund: 'Annulé. Remboursement en file :', slot_lost: "Le créneau a été pris pendant votre paiement. Vous serez remboursé en totalité.",
    hours_left: "Le professeur a 24 h pour confirmer ; sinon vous êtes remboursé automatiquement.",
    featured_label: 'Local · Pi',
    testnet_banner: 'TESTNET : Pi de test, aucune valeur réelle',
    err_payment_booking_not_updated: "Votre paiement a été reçu, mais la réservation n'a pas pu être mise à jour. Ne payez pas une deuxième fois : l'équipe est prévenue et va corriger.",
    err_slot_unavailable: 'Ce créneau vient d\'être pris. Choisissez-en un autre.', err_city_required: 'Choisissez une ville pour les cours en personne.',
    err_has_active_bookings: 'Vous avez encore des réservations, remboursements ou paiements en cours. Terminez-les d\'abord.',
    err_cannot_cancel: 'Cette réservation ne peut plus être annulée.', err_cannot_dispute: "Un problème ne peut être signalé qu'après le début du cours et sous 72 h.",
    err_too_early: 'Vous pouvez confirmer seulement après le début du cours.', err_not_confirmed: "Le professeur n'a pas encore confirmé ce cours.",
    err_photo_invalid: "Cette photo n'est pas acceptée. Essayez-en une autre.", err_meeting_info_length: 'Ajoutez les détails de la rencontre (3 à 300 caractères).',
    err_not_completed: 'Vous pouvez noter un cours une fois terminé.', err_slot_invalid: 'Choisissez un créneau.', err_reason_length: 'Décrivez le problème (5 à 800 caractères).',
  },
};

/* Booking timeline: the server stores each event in English; this gives the text in the user's language. */
(function () {
  const num = (x) => Number(x).toLocaleString('fr', { maximumFractionDigits: 7 });
  const REASON_FR = {
    learner_full_refund: "Annulé par l'élève (remboursement total)",
    learner_late_cancel: "Annulé par l'élève moins de 24 h avant",
    teacher_declined: 'Refusé par le professeur',
    teacher_cancelled: 'Annulé par le professeur',
  };
  const FIXED_FR = {
    'Slot reserved for 15 minutes': 'Créneau réservé pendant 15 minutes',
    'Cancelled before payment': 'Annulé avant le paiement',
    'Teacher confirmed the lesson and shared the meeting details': 'Le professeur a confirmé le cours et partagé les détails de la rencontre',
    'Learner confirmed the lesson took place; payout queued': "L'élève a confirmé que le cours a eu lieu ; paiement du professeur en attente",
    'Unpaid slot hold expired': 'Créneau non payé : la réservation a expiré',
    'Teacher did not confirm in time; full refund queued': "Le professeur n'a pas confirmé à temps ; remboursement total en attente",
    'No objection for 48 h after the lesson; payout queued': 'Aucun problème signalé 48 h après le cours ; paiement du professeur en attente',
    'Slot was no longer available after payment; full refund queued': "Le créneau n'était plus disponible après le paiement ; remboursement total en attente",
    'Teacher paid': 'Professeur payé',
    'Learner refunded': 'Élève remboursé',
  };
  window.LL_EVENT_TEXT = function (lang, e) {
    const d = (e && e.detail) || '';
    if (e && e.kind === 'disputed') return (lang === 'fr' ? 'Problème signalé : ' : 'Problem reported: ') + d;
    if (lang !== 'fr') return d || (e && e.kind) || '';
    if (FIXED_FR[d]) return FIXED_FR[d];
    let m = /^Payment of ([\d.]+) Pi received$/.exec(d);
    if (m) return `Paiement de ${num(m[1])} Pi reçu`;
    m = /^([a-z_]+); refund ([\d.]+) Pi(?:, teacher share ([\d.]+) Pi)?$/.exec(d);
    if (m) return `${REASON_FR[m[1]] || 'Annulé'} ; remboursement ${num(m[2])} Pi${m[3] ? `, part du professeur ${num(m[3])} Pi` : ''}`;
    m = /^(Learner refunded|Teacher paid): ([\s\S]*)$/.exec(d);
    if (m) return `${FIXED_FR[m[1]]} : ${m[2]}`;
    return d || (e && e.kind) || '';
  };
})();
