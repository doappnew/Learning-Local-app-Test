'use strict';
// Guide page (#/guide): how to use the platform, in the app's language. On Testnet it also shows the testers' steps.
(() => {
  let C = null;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const TX = {
    en: {
      title: 'Guide', sub: 'Everything you need to start learning, in five steps.', back: 'Back',
      steps: [
        ['Sign in with Pi', 'Open the app in Pi Browser. In the Me tab, tap Sign in. Your Pi name appears and your courses are saved to your account.'],
        ['Pick a course', 'Open Academy. There are 11 fields, each with its own courses and a virtual teacher. Open a course to see its units, then press Start.'],
        ['Choose your plan', 'Pick 2 weeks, 1 month or 3 months, and the part of the day you prefer: morning, afternoon or evening. You pay once in Pi for the whole period.'],
        ['Learn with your teacher', 'Write or speak to the teacher, listen to the lesson, ask your questions, then take a quiz at the end of each unit.'],
        ['Come back every day', 'My courses shows your progress and the time of your next lesson. In the Lesson tab you can read everything the teacher said and download it as a PDF.'],
      ],
      tipsT: 'Good to know',
      tips: ['The first page can take up to a minute to open if the server was asleep.', 'The microphone and voice need your permission in the browser.', 'A message that does not go through is not counted against your daily messages.'],
      testT: 'Testing on Testnet', testSub: 'This version uses Test-Pi, which has no value. Tick every step of the "Testnet test" card in the Me tab:',
      test: ['Sign in, then enrol in a course.', 'Pay a subscription with Test-Pi.', 'Write to the teacher and take a quiz.', 'Choose your daily periods in My courses.', 'Press "Send feedback" and tell us what you saw: the step, the exact message, roughly when.', 'Never share a passphrase or a key.'],
    },
    fr: {
      title: 'Guide', sub: 'Tout pour commencer à apprendre, en cinq étapes.', back: 'Retour',
      steps: [
        ['Se connecter avec Pi', 'Ouvrez l\'application dans le Pi Browser. Dans l\'onglet Moi, appuyez sur Se connecter. Votre nom Pi s\'affiche et vos cours sont enregistrés sur votre compte.'],
        ['Choisir un cours', 'Ouvrez Academy. Il y a 11 domaines, chacun avec ses cours et un professeur virtuel. Ouvrez un cours pour voir ses unités, puis appuyez sur Commencer.'],
        ['Choisir votre formule', 'Prenez 2 semaines, 1 mois ou 3 mois, et le moment de la journée qui vous convient : matin, après-midi ou soir. Vous payez une seule fois en Pi pour toute la période.'],
        ['Apprendre avec votre professeur', 'Écrivez ou parlez au professeur, écoutez la leçon, posez vos questions, puis faites un quiz à la fin de chaque unité.'],
        ['Revenir chaque jour', 'Mes cours montre votre progression et l\'heure de votre prochaine leçon. Dans l\'onglet Leçon, vous relisez tout ce que le professeur a dit et vous le téléchargez en PDF.'],
      ],
      tipsT: 'Bon à savoir',
      tips: ['La première page peut mettre jusqu\'à une minute à s\'ouvrir si le serveur dormait.', 'Le micro et la voix demandent votre autorisation dans le navigateur.', 'Un message qui n\'est pas passé n\'est pas compté dans vos messages du jour.'],
      testT: 'Test sur Testnet', testSub: 'Cette version utilise du Test-Pi, sans aucune valeur. Cochez chaque étape de la carte « Test Testnet » dans l\'onglet Moi :',
      test: ['Connectez-vous, puis inscrivez-vous à un cours.', 'Payez un abonnement en Test-Pi.', 'Écrivez au professeur et faites un quiz.', 'Choisissez vos périodes de la journée dans Mes cours.', 'Appuyez sur « Envoyer un retour » et dites ce que vous avez vu : l\'étape, le message exact, à peu près quand.', 'Ne partagez jamais une phrase secrète ni une clé.'],
    },
  };

  async function page() {
    const x = TX[C.state.lang === 'fr' ? 'fr' : 'en'];
    let testnet = false;
    try { testnet = (await (await fetch('/api/health')).json()).network === 'testnet'; } catch { /* not shown */ }
    C.view().innerHTML = `
      <div class="gd">
        <div class="gd-hero"><i class="gd-glow"></i><h1>${esc(x.title)}</h1><p>${esc(x.sub)}</p></div>
        <ol class="gd-steps">${x.steps.map((s, i) => `<li style="--d:${i}"><span class="gd-n">${i + 1}</span><div><b>${esc(s[0])}</b><p>${esc(s[1])}</p></div></li>`).join('')}</ol>
        <div class="card gd-tips"><h2>${esc(x.tipsT)}</h2><ul>${x.tips.map((tp) => `<li>${esc(tp)}</li>`).join('')}</ul></div>
        ${testnet ? `<div class="card gd-test"><h2>${esc(x.testT)}</h2><p>${esc(x.testSub)}</p><ul>${x.test.map((tp) => `<li>${esc(tp)}</li>`).join('')}</ul></div>` : ''}
        <div class="actions"><a class="btn small alt" href="#/">${esc(x.back)}</a></div>
      </div>`;
  }
  function init(ctx) { C = ctx; }
  window.LLGuide = { init, page };
})();
