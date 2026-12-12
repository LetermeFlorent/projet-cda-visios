#!/bin/sh
# Fabrique le paquet de l'app Teams (teams/visios-ipms.zip) à installer dans Teams.
# Usage : sh teams/build.sh https://mon-adresse-https
# Le paquet contient le manifeste (avec la vraie adresse de l'app) et les deux icônes.
set -e

APP_URL="${1%/}"
if [ -z "$APP_URL" ]; then
  echo "Usage : sh teams/build.sh https://mon-adresse-https"
  exit 1
fi
# Le domaine seul, sans "https://" : "mon-adresse.exemple.com".
APP_DOMAIN="${APP_URL#https://}"

cd "$(dirname "$0")"
mkdir -p build
# Remplace APP_URL et APP_DOMAIN dans le modèle de manifeste.
sed -e "s|APP_URL|$APP_URL|g" -e "s|APP_DOMAIN|$APP_DOMAIN|g" manifest.template.json > build/manifest.json
cp color.png outline.png build/
rm -f visios-ipms.zip
# Les fichiers doivent être à la racine du zip, sans dossier.
(cd build && zip -q ../visios-ipms.zip manifest.json color.png outline.png)
echo "Paquet prêt : teams/visios-ipms.zip"
