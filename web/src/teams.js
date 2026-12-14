import { app } from '@microsoft/teams-js';

// vrai si on est dans teams
export const insideTeams = window.parent !== window;

// init teams obligatoire, et on suit son thème
export async function connectToTeams() {
  if (!insideTeams) return;
  await app.initialize();
  const context = await app.getContext();
  applyTheme(context.app.theme);
  app.registerOnThemeChangeHandler(applyTheme);
}

function applyTheme(theme) {
  document.body.dataset.theme = theme;
}
