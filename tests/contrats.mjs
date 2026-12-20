// Contrôles de contenu : chaque décision validée avec Loïc doit rester présente (ou absente) dans le code.
// Rapide (quelques secondes), sans navigateur. Lancé par tests/run.sh avant les parcours.
// Quand une décision change : modifier la ligne ici ET la fiche « comportements-valides » du projet (jamais l'une sans l'autre).
import fs from 'fs';
const app = fs.readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
const reel = fs.readFileSync(new URL('../src/ConnexionReelle.jsx', import.meta.url), 'utf8');
const service = fs.readFileSync(new URL('../src/nettoyageFinService.js', import.meta.url), 'utf8');
const lexiqueUi = fs.readFileSync(new URL('../src/LexiqueReglementaire.jsx', import.meta.url), 'utf8');
const lexiqueMd = fs.readFileSync(new URL('../docs/lexique-haccp.md', import.meta.url), 'utf8');
const lexiqueJs = fs.readFileSync(new URL('../src/lexiqueDonnees.js', import.meta.url), 'utf8');
const controleFin = fs.readFileSync(new URL('../src/controleFinService.js', import.meta.url), 'utf8');
const grille = fs.readFileSync(new URL('../src/grilleInspection.js', import.meta.url), 'utf8');
const css = fs.readFileSync(new URL('../src/index.css', import.meta.url), 'utf8');
const tout = css + '\n' + app + '\n' + reel + '\n' + service + '\n' + lexiqueUi + '\n' + lexiqueMd + '\n' + lexiqueJs + '\n' + controleFin + '\n' + grille;
// [libellé, motif, doit exister (true) ou être absent (false), fichier(s) : 'app' | 'reel' | 'tout']
const R = [
  // Accueil, navigation, libellés (decision-accueil-12-tuiles-24-10, liste-modifications-a-faire-24-10)
  ["Accueil : « Suivi d'huile de friture »", /Suivi d'huile de friture/, true],
  ["Accueil : « Refroidissement rapide et congélation »", /Refroidissement rapide et congélation/, true],
  ["Plus de tuile « Contrôles en cuisine » dans l'accueil", /ACCUEIL_TUILES[^;]{0,3000}Contrôles en cuisine/, false],
  ["Suivi et contrôle : « Alertes, éléments à vérifier et à contrôler »", /Alertes, éléments à vérifier et à contrôler/, true],
  ["Suivi et contrôle : plus de « À traiter — par ordre de priorité »", /À traiter — par ordre de priorité/, false],
  ["Plus d'étiquette « Réservé au chef »", />\s*Réservé au chef\s*</, false],
  ["Traçabilité : question « Faire une étiquette DLC pour ce produit ? »", /Faire une étiquette DLC pour ce produit/, true],
  ["Paramétrage : engrenage", /aria-label="Paramétrage"/, true],
  ["Paramétrage : « Contrôle de la journée » (ex Nettoyages à valider)", /Contrôle de la journée/, true],
  ["Lexique et réglementation visible", /Lexique et réglementation/, true],
  ["Procédure de TIAC", /Procédure de TIAC/, true],
  ["Réception : Livraisons reçues et Notifications fournisseur", /Livraisons reçues[\s\S]*Notifications fournisseur|Notifications fournisseur[\s\S]*Livraisons reçues/, true],
  ["Fiches techniques : Carte du jour et Carte fixe", /Carte du jour[\s\S]*Carte fixe|Carte fixe[\s\S]*Carte du jour/, true],
  ["Code du chef demandé pour les onglets du chef", /verifierCodeChef/, true],
  ["Remplaçant du chef", /Remplaçant du chef/, true],
  // Dossier de contrôle (décisions de Loïc du 27/11) : tout imprimer avec le PMS ; maintien et nettoyage dans le registre du mois ;
  // allergènes = plats de la carte ; les réservations et horaires de l'équipe restent dans le relevé du jour (choix de Loïc).
  ["Dossier de contrôle : « Tout imprimer pour le contrôle (avec le dossier PMS) »", /Tout imprimer pour le contrôle \(avec le dossier PMS\)/, true],
  ["Dossier de contrôle complet : le dossier PMS imprimé sans ses boutons", /<PmsDossierImprimable[^\n]*sansBoutons \/>/, true],
  ["Registre du mois : « 7. Maintien au chaud » et « 8. Plan de nettoyage »", /7\. Maintien au chaud[\s\S]{0,600}8\. Plan de nettoyage/, true],
  ["Dossier de contrôle : allergènes des plats de la carte (platsPourDossier)", /platsPourDossier\(cartes, fiches/, true],
  ["Dossier de contrôle : nettoyage depuis les vraies exécutions (occurrencesDuJour)", /function NettoyageDossier[\s\S]{0,400}occurrencesDuJour/, true],
  // Étiquettes DLC
  ["Étiquettes : « Réimprimer la dernière étiquette faite »", /Réimprimer la dernière étiquette faite/, true],
  ["Étiquettes : « Quantité utilisée »", /Quantité utilisée/, true],
  ["Étiquettes : plus de note « Aperçu des étiquettes qui seront imprimées »", /Aperçu des étiquettes qui seront imprimées/, false],
  // Décision de Loïc du 25/11 : plus de « 3 jours par défaut » (aucun texte). Jour de sortie toujours inclus ; sans durée = étiquette sans DLC + alerte.
  ["Étiquettes : DLC après décongélation = jour de sortie inclus", /addDays\(l\.decongelDate, \(l\.decongelJours\) - 1\)/, true],
  ["Étiquettes : plus de durée de décongélation par défaut (3 jours)", /decongelJours \|\| 3|Vide = 3 jours/, false],
  ["Étiquettes : sans durée fixée, l'étiquette sort sans DLC et le chef est prévenu", /Durée non fixée : \$\{l\.nom\}/, true],
  ["DLC : le tableau des repères n'est plus appliqué tout seul (conseil seulement)", /source: "haccp", repere: r\.repere/, false],
  ["Congélation : plus d'alerte à 4 h 30 imposée", /dureeMaxMin: 270/, false],
  ["Restauration collective : règle des 2 h appliquée automatiquement", /const estRestaurationCollective/, true],
  ["Alarmes de durée réglées par l'établissement, avec le repère officiel en un clic", /Appliquer le repère officiel \(\+63 → \+10 °C en 2 h\)/, true],
  ["Étiquettes : mêmes groupes que le Stock (groupeDuProduit)", /const catDe = \(p\) => \{[\s\S]{0,200}groupeDuProduit\(p, groupesBase\)/, true],
  ["Étiquettes : même ordre que le Stock (ordreStockCmp)", /rangCat\(a\) - rangCat\(b\)\) \|\| ordreStockCmp\(a, b\)/, true],
  ["Étiquettes : le catalogue transmet groupeStock et ordreStock", /groupeStock: c\.groupeStock \|\| "", ordreStock:/, true],
  // Stock
  ["Stock : « Modifier le stock cible »", /Modifier le stock cible/, true],
  ["Stock : plus de petit bouton « Passer ma commande »", /Passer ma commande/, false],
  ["Stock : « Gérer mes groupes »", /Gérer mes groupes/, true],
  ["Stock : glisser-déposer des produits et des groupes", /deposerProduit/, true],
  ["Stock : liste « Tous les produits » dans l'ordre des groupes puis ordre choisi", /rangGroupe\(a\.cat\) - rangGroupe\(b\.cat\) : 0\) \|\| ordreStockCmp/, true],
  ["Fiche produit : cadre « DLC après ouverture » (delai_apres_ouverture_jours)", /delai_apres_ouverture_jours/, true],
  ["Fiche produit : cadre « 4 / À l'inventaire, je le compte »", /4 \/ À l'inventaire, je le compte/, true],
  ["Inventaire : historique des inventaires", /Historique des inventaires/, true],
  // Nettoyage / PMS
  ["Nettoyage : enregistrements en file (les tâches validées ne reviennent pas)", /file\.current = file\.current/, true],
  ["Nettoyage : une seule exécution par tâche/jour/moment", /pms_tache_id,date,moment/, true],
  ["Nettoyage : produits Keystone recommandés", /produits Keystone recommandés/, true],
  ["PMS : historique des passages des prestataires", /Historique des passages/, true],
  ["PMS : historique des modifications", /Historique des modifications/, true],
  // Nettoyage : trois lignes seulement (décision du 10/11)
  ["Nettoyage : ligne « Tâches journalières »", /Tâches journalières/, true],
  ["Nettoyage : ligne « Tâches hebdomadaires et mensuelles »", /Tâches hebdomadaires et mensuelles/, true],
  ["Nettoyage : ligne « Tâches en retard »", /Tâches en retard/, true],
  ["Nettoyage : retard limité à 7 jours", /FENETRE_RETARD_JOURS = 7;/, true, 'service'],
  ["Nettoyage : le fait est barré", /fait \? "text-\[var\(--steel\)\] line-through"/, true],
  // Fiches techniques
  ["Fiches techniques : bouton « Compléter mes fiches »", /Compléter mes fiches/, true],
  // Couleurs : table unique, aucune couleur « à la main » pour les fonctions (valeurs de départ validées le 25/10)
  ["Couleurs : table unique COULEURS_FONCTION", /const COULEURS_FONCTION/, true],
  ["Couleur Tâches du jour #1F8F5F", /#1F8F5F/, true],
  ["Couleur Étiquettes #7C3AED", /#7C3AED/, true],
  ["Couleur Stock #FB923C", /#FB923C/, true],
  ["Couleur Températures #2563EB", /#2563EB/, true],
  ["Couleur Historique #0F766E", /#0F766E/, true],
  ["Couleur Contrôle (ambre) #F59E0B", /#F59E0B/, true],
  // Normes et lexique (relecture du 25/11 : chaque fiche dit si c'est une norme ou non, valeurs alignées sur les textes)
  ["Lexique : étiquette « Norme : obligatoire »", /Norme : obligatoire/, true],
  ["Lexique : filtre « Afficher seulement les normes obligatoires »", /Afficher seulement les normes obligatoires/, true],
  ["Lexique : œufs remis au consommateur sous 28 jours (règlement 2022/2258)", /28 jours après la ponte/, true],
  ["Lexique et logiciel : plus d'œufs « environ 21 jours »", /environ 21 jours/, false],
  ["Huile de friture : limite légale 25 % / 14 % (décret 2008-184)", /décret n° 2008-184/, true],
  ["Huile de friture : plus de « TPM + 24 »", /TPM \+ 24/, false],
  ["Maintien au chaud : +63 °C cité comme norme de l'annexe I", /Température minimale en liaison chaude/, true],
  ["Fiche technique : une DLC au-delà de J+3 ne bloque plus l'enregistrement", /out\.push\(\["r", `DLC J\+/, false],
  ["Températures : surveillance dès 2 °C d'écart (décision du 03/10)", /const MARGE_ANOMALIE_FROID = 2;/, true],
  ["Températures : motif « Ouvertures de porte trop fréquentes »", /Ouvertures de porte trop fréquentes/, true],
  ["Températures : préréglage Saladette +4 °C maximum, sans limite basse imposée (25/11)", /label: "Saladette", min: null, max: 4/, true],
  ["Fiches HACCP : plus de matériel ni de sauces d'un établissement dans les fiches communes", /Méthode — Cuisson au four \(Rational|Sauces concernées au poste chaud/, false],
  // Contrôle du soir (25/11) : enregistré en base, général, relié à la grille officielle
  ["Contrôle du soir : enregistré en base (table controles_soir)", /from\("controles_soir"\)/, true],
  ["Contrôle du soir : bloc « Risques pour l'inspection aujourd'hui »", /Risques pour l'inspection aujourd'hui/, true],
  ["Contrôle du soir : signature enregistrée avec le contrôle", /cle: "__signature__"/, true],
  ["Contrôle du soir : plus de listes d'appareils écrites dans le code", /const (APPAREILS_A_VERIFIER|CONTROLE_POSTE|CONTROLE_OBLIGATOIRE|CONTROLE_GENERAL_FIN) =/, false],
  ["Contrôle du soir : lignes générales avec code de la grille (lave-mains F1)", /code: "F1", texte: "Lave-mains/, true],
  ["Réglages de l'écran rangés par établissement (donnees_cles), plus dans le stockage commun", /from\("donnees_cles"\)/, true],
  ["Cuisson : aucun nom de marque dans la liste des appareils", /const APPAREILS_CUISSON = \[[^\]]*(Rational|Atoll)/, false],
  // Décision Q4 (25/11) : maximum par contenu, alerte > +2 °C, alerte urgente > +3 °C, délai et limite basse réglés par l'établissement
  ["Q4 : maximum de l'appareil déduit du produit le plus fragile qu'il contient", /function maxDepuisContenus\(/, true],
  ["Q4 : viande hachée +2 °C dans les contenus (arrêté du 21/12/2009)", /cle: "hache", label: "Viande hachée", max: 2/, true],
  ["Q4 : au-delà de +3 °C, alerte urgente au chef et au directeur", /plus de 3 °C au-dessus du maximum/, true],
  ["Q4 : délai avant recontrôle réglé par appareil (plus de 30 min imposées)", /const delaiRecontroleMin = /, true],
  ["Q4 : contenus, seuil et délai enregistrés en base", /delai_alerte_min/, true],
  ["Q4 : plus de limite basse à −1 °C à la réception", /min: -1, max/, false],
  // Q5 TIAC, Q6 fiche températures, Q7 cuisson (25/11)
  ["Q5 : TIAC, période exacte indiquée par l'ARS ou la DDPP", /La période exacte vous sera indiquée par l'ARS ou la DDPP/, true],
  ["Q5 : plus de « 3 derniers jours » imposés pour les restes", /3 derniers jours/, false],
  ["Q5 : plats témoins obligatoires seulement en restauration collective", /const collectiveTiac = /, true],
  ["Q6 : plus de 0 à 3 °C / +4 à 8 °C de macuisine dans la fiche commune", /duree: "0°C à 3°C"|duree: "\+4°C à 8°C"/, false],
  ["Q6 : tableau officiel de l'annexe I dans la fiche Températures", /Tableau officiel — arrêté du 21\/12\/2009, annexe I/, true],
  ["Q7 : famille « Général » sans seuil imposé", /id: "general", label: "[^"]*", seuil: null/, true],
  ["Q7 : sous un barème ANSES = avertissement, pas « non conforme »", /avertissement : sous le barème ANSES/, true],
  // Étape 3.4 (25/11) : points manquants de la grille, Alerte rappel, préparation reliée aux contrôles du soir
  ["Grille : remise en température (C403L10), viande hachée (C403L05), parasites (C403L12), œufs", /code: "C403L10"[\s\S]*code: "C403L12"[\s\S]*code: "C3L02 · C401L04"/, true],
  ["Alerte rappel : procédure datée (retrait, étiquette, affichage, cessions)", /function ProcedureAlerteRappel\(/, true],
  ["Alerte rappel : affichage 15 jours (frais) ou 2 mois", /DUREES_AFFICHAGE_RAPPEL = \{ frais: \{[^}]*jours: 15 \}, long: \{[^}]*jours: 61 \}/, true],
  ["Alerte rappel : alerte du fournisseur saisie à la main", /function AjoutAlerteRappelManuelle\(/, true],
  ["Préparation à l'inspection : contrôles du soir des 30 derniers jours", /Contrôles du soir \(30 derniers jours\)/, true],
  // Visuel (25/11) : rapport « Visuel du logiciel : constats et propositions », propositions validées par Loïc
  ["Visuel : chaque écran s'ouvre en haut de page", /useLayoutEffect\(\(\) => \{ try \{ window\.scrollTo\(0, 0\); \} catch \(e\) \{ \/\* ignore \*\/ \} \}, \[tab\]\)/, true],
  ["Visuel : plus de texte de 10 ou 11 pixels", /text-\[1[01]px\]/, false],
  ["Visuel : échelle de texte unique (variables --t-xs…)", /--t-xs: calc\(0\.875rem \* var\(--echelle-texte\)\)/, true],
  ["Visuel : réglage « Taille du texte » par appareil", /function ReglageTailleTexte\(/, true],
  ["Visuel : étiquettes et impressions gardent leur taille", /\.taille-fixe, \.taille-fixe \*/, true],
  ["Visuel : texte des tuiles lisible (encre choisie selon la couleur)", /const encre = encreSur\(fond\);/, true],
  ["Visuel : rectangles « Normes » en bleu information, plus en rouge", /borderColor: "#c0392b", color: "#c0392b", backgroundColor: "#fff5f5"/, false],
  ["Visuel : boutons d'au moins 48 pixels", /px-4 py-2\.5 min-h-\[48px\] rounded-lg text-sm font-medium/, true],
  ["Visuel : Historique de la journée en bas des Tâches du jour", /if \(tab === "taches"\) return <BarreChef bas centre/, true],
  ["Visuel : catégories du Stock et des Étiquettes sur fond blanc avec pastille", /const styleBoutonCategorie = /, true],
  ["Visuel : « En cours » en premier sur téléphone (cuisson)", /enCours\.length \|\| resultatCuisson \? "order-first xl:order-none"/, true],
  // Allergènes des fiches non confirmées (décision de Loïc, 20/12) : affichés « à confirmer », plus jamais cachés.
  ["Allergènes : une fiche non confirmée n'est plus cachée du tableau", /if \(f\.allergenesConfirmes === false\) return;/, false],
  ["Allergènes : plat à confirmer = « ? » au lieu de « ne contient pas »", /x\.aConfirmer \? \{ \.\.\.lu, etats: lu\.etats\.map\(\(e\) => \(e === "n" \? "q" : e\)\) \}/, true],
  ["Allergènes : bouton du chef pour confirmer après lecture des étiquettes", /J'ai vérifié les étiquettes : confirmer ces allergènes/, true],
  ["Allergènes : impression du tableau entier en A4 paysage (14 colonnes, pastilles)", /@page \{ size: A4 landscape; margin: 8mm; \}/, true],
  ["Allergènes : Excel avec une colonne par allergène", /\[libNom, "Catégorie", \.\.\.ALLERGENES_14, "État"\]/, true],
  ["Allergènes : mention « (à confirmer) » dans le dossier de contrôle", /f\.allergenesConfirmes === false && t !== "À renseigner" \? `\$\{t\} \(à confirmer\)`/, true],
];
// Nom de l'ancien exploitant : remplacé par « macuisine » partout (demande de Loïc, 25/11). Écrit en morceaux pour ne pas figurer ici.
{
  const ancien = new RegExp('G' + 'ames[ _-]*F' + 'actory', 'i');
  const lire = (d) => fs.readdirSync(new URL(d, import.meta.url), { withFileTypes: true }).flatMap((f) =>
    f.isDirectory() ? lire(d + f.name + '/') : /\.(jsx?|mjs|json|md|sh|html|css)$/.test(f.name) ? [fs.readFileSync(new URL(d + f.name, import.meta.url), 'utf8')] : []);
  const textes = [...lire('../src/'), ...lire('../tests/'), ...lire('../docs/'), ...lire('../scripts/')].join('\n');
  R.push(["Plus aucun nom de l'ancien exploitant dans le logiciel, les tests et la documentation (remplacé par macuisine)", ancien, false, textes]);
}
let ko = 0;
for (const [lib, re, doit, texte] of R) {
  const present = re.test(typeof texte === 'string' && texte.length > 20 ? texte : tout);
  const ok = present === doit;
  if (!ok) ko++;
  console.log(`${ok ? '✓' : '✗'} ${lib}${ok ? '' : doit ? ' — ABSENT du code' : ' — PRÉSENT alors qu’il doit avoir disparu'}`);
}
console.log(`\n${R.length - ko}/${R.length} contrôles de contenu réussis`);
process.exit(ko ? 1 : 0);
