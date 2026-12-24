# DOSSIER LEARNING LOCAL (à relire au début de toute nouvelle session)

Dernière mise à jour : 24 déc. 2026. Rédigé pour que Claude retrouve tout le contexte sans mémoire automatique.
Aucune clé secrète dans ce fichier (ne jamais en demander ni en accepter : pas de seed S…).

## 1. Propriétaire et règles de travail
- Utilisateur : Donatien G. AGOSSOU, Pi @ADONASGO, Bénin (UTC+1), travaille depuis un téléphone.
- Répondre en FRANÇAIS, court, adapté au mobile, étapes numérotées.
- Testnet d'abord. Mainnet uniquement après validation explicite de l'utilisateur.
- Les clés se gèrent dans Render par l'utilisateur. Ne jamais demander leurs valeurs.
- Ne jamais confirmer un « Rollback » Render (il restaure les anciennes variables).
- Pas de promesse de récompense de staking. La vidéo hackathon de Learning Local doit rester publique et inchangée.
- Les connecteurs Render/Supabase changent parfois de compte : toujours lancer list_workspaces / list_projects d'abord.

## 2. L'application
- Learning Local : académie dans Pi Browser. 11 domaines, 39+ cours, professeurs virtuels (avatars animés), paiement unique en Pi par bloc d'apprentissage.
- Déjà soumise au hackathon. Listing Mainnet : « Under review » (dernier état connu).
- Éditeur : Donatien G. AGOSSOU.

## 3. Dépôts, services et URL
- Testnet : GitHub doappnew/Learning-Local-app-Test (public), branche main, dernier commit connu e661661. URL : https://learning-local-test-vpll.onrender.com. Service Render : voir le tableau de bord Render. Supabase : projet du même nom (voir le tableau de bord).
- Mainnet : GitHub doappnew/Learning-Local-app (privé), main, dernier commit connu 25531e0. URL : https://learning-local.onrender.com. Service Render : voir le tableau de bord Render. Supabase : projet du même nom (voir le tableau de bord).
- 24 déc. 2026 : avatars (11 profs), voix continue, bandeau heure du cours et statistiques propriétaire PDF ont été portés vers le Mainnet (commit 043faef, poussé sur main, tests OK). Déploiement Render Mainnet à faire par l'utilisateur (Manual Deploy). Le code Testnet-only (module de test, test de réception, guide, réseau testnet) n'a PAS été porté.
- Les historiques Git Testnet et Mainnet sont séparés (pas d'ancêtre commun) : pour porter, comparer les fichiers, pas de merge.
- Fichiers clés : public/academy.js (canvas avatar drawFace, runDevice = file de phrases avec watchdog, runServer avec retry), public/styles.css (.av-cv object-fit: cover, animation de respiration supprimée), server/index.js (keep-alive).

## 4. Travaux faits (déc. 2026)
1. Avatars des 11 professeurs : animation des lèvres modélisée sur la vidéo parlée de l'utilisateur (lèvres seulement, dents, formes ronde/large, ~6 syllabes/s, clignement). L'utilisateur a refusé d'intégrer sa vidéo telle quelle : il veut le mouvement appliqué à tous les professeurs.
2. Correction d'instabilité vue sur son téléphone : canvas avec object-fit: cover comme la photo, zoom de respiration retiré, zone mâchoire réduite aux lèvres. Déployé dans e661661 sur Testnet. Stabilité NON encore confirmée par l'utilisateur sur téléphone.
3. Voix continue sur téléphone : speechSynthesis phrase par phrase, avec retry, watchdog, repli sur TTS serveur, « terminé » seulement après la dernière phrase (commit b56b358). Testé avec un mock, pas sur un vrai téléphone.
4. Déploiement Testnet fait via le connecteur Render.
5. Kit vidéo (zip) livré pour une autre session : /home/claude/out/video-kit.zip (peut ne plus exister dans le conteneur).
6. Keep-alive : le code existe dans les deux dépôts (vérifié). Auto-ping toutes les 10 min. L'utilisateur a ajouté UptimeRobot sur /api/health du Testnet (réponse attendue : {"ok":true,"network":"testnet","ai_ready":true,"db":true,...}). Le moniteur était rouge le 15 déc. ; aucune suite reçue.
7. Question token : Pi Launchpad est sur Testnet depuis le 20 mars 2026, Mainnet prévu T1 2027 sans date exacte. Conseil donné : attendre. Une « fiche utilité du token » a été proposée (non demandée).
8. Description de site web en français (courte et longue) rédigée pour Learning Local.
9. YouTube : la vidéo démo de Learning Local reste publique ; la 2e application peut utiliser la même chaîne (lien envoyé séparément).

## 5. Problèmes ouverts
- Plantages signalés les 11-15 déc. : cause jamais expliquée. Testnet sans erreurs dans les logs, pas de migration nécessaire pour les avatars. Il faudrait la capture d'écran de l'erreur ou les logs Render du bon service.
- UptimeRobot : vérifier que le moniteur Testnet est vert ; en créer un pour le Mainnet.
- Vérifier la stabilité des avatars et la voix sur un vrai téléphone après e661661.
- Après le déploiement Mainnet : vérifier avatars, voix et PDF de statistiques dans Pi Browser.
- Optionnel : registre central d'identité des professeurs, fiche utilité du token, description du site en anglais.

## 6. Pièges techniques
- Render gratuit : l'instance s'endort (~50 s au premier appel). Prévenir avant tout test.
- Sandbox : réseau limité (npm, pip, GitHub). Le shell n'atteint pas les apps. WebFetch ne lit que le HTML statique des SPA.
- GitHub MCP a donné 404 sur le dépôt privé ; git ls-remote / git show origin/main fonctionnent.
- `git revert -q` est invalide ; utiliser `git revert --no-edit HEAD`.
- speechSynthesis : pour le mocker, utiliser Object.defineProperty (l'affectation simple échoue en silence).
- Les clones locaux peuvent disparaître : GitHub est la source de vérité.

## 7. Échéance hackathon Pi Next
- Date limite : 5 janv. 2027, 23:59 PST (= 6 janv. 07:59 UTC, 08:59 au Bénin).
- Exigences : démo vidéo publique ≤ 3 min, nom d'app en anglais, logo conforme, description en anglais, images d'aperçu, politique de confidentialité, intégration Pi.
- Critères de jugement : alignement avec les règles de listing Mainnet, utilité réelle, qualité technique et innovation, expérience utilisateur, valeur à long terme, unicité.
- Un seul membre soumet. Une source évoque jusqu'à 3 apps par équipe (non vérifié dans les règles officielles).

## 8. Autre projet en cours (pour contexte seulement)
ORQIVANA (Quiz + jeux, QIVA = carburant interne) : repos doappnew/Token--M (Mainnet) et doappnew/Projet---Token (Testnet). Décision du 24 déc. : Mainnet = Quiz seulement, traduction anglaise en cours sur une copie locale, rien poussé. Ce projet ne doit pas faire oublier Learning Local.
