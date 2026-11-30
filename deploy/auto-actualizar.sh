#!/usr/bin/env bash
# Revisa cada 2 minutos (cron) si hay cambios nuevos en la rama 2027 de GitHub y, si los hay, actualiza la plataforma.
cd /var/www/ctp-lms || exit 0
git fetch -q origin 2027 || exit 0
[ "$(git rev-parse HEAD)" = "$(git rev-parse origin/2027)" ] && exit 0
bash deploy/actualizar.sh >> /var/log/ctp-auto.log 2>&1
