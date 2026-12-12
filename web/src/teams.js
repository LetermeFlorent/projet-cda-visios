import { app } from '@microsoft/teams-js';

// Vrai si la page est affichée dans Teams (Teams la met dans un cadre, une "iframe").
export const insideTeams = window.parent !== window;

// Dans Teams, la page doit appeler app.initialize() au démarrage, sinon Teams ne l'affiche pas.
// On lit aussi le thème de Teams (clair, sombre, contraste élevé) pour s'y accorder,
// et on suit ses changements. Hors de Teams (navigateur normal), on ne fait rien.
export async function connectToTeams() {
  if (!insideTeams) return;
  await app.initialize();
  const context = await app.getContext();
  applyTheme(context.app.theme);
  app.registerOnThemeChangeHandler(applyTheme);
}

// Le thème est posé sur <body data-theme="dark">, le fichier style.css fait le reste.
function applyTheme(theme) {
  document.body.dataset.theme = theme;
}
