#!/usr/bin/env bash
# Trae los cambios de 2027 (rama «2027» de GitHub) y reinicia la plataforma del VPS.
# La página antigua (ctp-lms.vercel.app) sigue con la rama «main» (2026), sin cambios.
# Uso: bash /var/www/ctp-lms/deploy/actualizar.sh
set -e
cd /var/www/ctp-lms
git fetch -q origin
git checkout -q 2027 2>/dev/null || git checkout -q -b 2027 origin/2027
git pull -q --ff-only origin 2027
# La plataforma 2027 usa su propia base de datos (ctp-lms-2027)
sed -i "s|dyulfowcvvmdmwbjhubq|ggtktdjqlfljztabrcia|g; s|ixhjwsysennbboqpfweg|ggtktdjqlfljztabrcia|g" .env 2>/dev/null || true
npm install --omit=dev --silent
pm2 restart ctp-lms --update-env >/dev/null
echo "✅ Plataforma 2027 actualizada ($(git log -1 --format=%h))"
