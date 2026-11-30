#!/usr/bin/env bash
# Guarda la clave de Anthropic en .env sin mostrarla en pantalla y reinicia la plataforma.
cd /var/www/ctp-lms || exit 1
read -s -p "Pegue la clave y presione Enter: " K; echo
[ -z "$K" ] && { echo "No se pegó nada. Intente de nuevo."; exit 1; }
sed -i "s|^ANTHROPIC_API_KEY=.*|ANTHROPIC_API_KEY=$K|" .env
pm2 restart ctp-lms --update-env >/dev/null && echo "GUARDADA ✅"
