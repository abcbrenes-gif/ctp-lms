#!/usr/bin/env bash
# Activa la actualización automática (una sola vez). Uso: bash /var/www/ctp-lms/deploy/activar-auto.sh
( crontab -l 2>/dev/null | grep -v auto-actualizar.sh; echo "*/2 * * * * bash /var/www/ctp-lms/deploy/auto-actualizar.sh" ) | crontab -
bash /var/www/ctp-lms/deploy/auto-actualizar.sh
echo "✅ Actualización automática activada: la plataforma se pone al día sola cada 2 minutos."
