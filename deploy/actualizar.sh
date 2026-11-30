#!/usr/bin/env bash
# Trae los cambios nuevos de GitHub y reinicia la plataforma.  Uso: bash /var/www/ctp-lms/deploy/actualizar.sh
set -e
cd /var/www/ctp-lms && git pull --ff-only && npm install --omit=dev && pm2 restart ctp-lms --update-env && echo "✅ Plataforma actualizada"
