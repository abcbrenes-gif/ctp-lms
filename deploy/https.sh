#!/usr/bin/env bash
# Pone el candado 🔒 (certificado HTTPS gratis de Let's Encrypt) a tuaulafacil.cloud y www.tuaulafacil.cloud.
# Lo corre solo la actualización automática (cron, cada 2 min). Si el certificado ya existe no hace nada;
# si falla, espera 6 horas antes de reintentar (límite de Let's Encrypt). Certbot lo renueva solo cada 90 días.
# Uso manual: bash /var/www/ctp-lms/deploy/https.sh
DOM="tuaulafacil.cloud"
CONF="/etc/nginx/sites-available/ctp-lms"
MARCA="/var/lib/ctp-https-intento"
[ -d "/etc/letsencrypt/live/$DOM" ] && exit 0
if [ -f "$MARCA" ] && [ $(( $(date +%s) - $(stat -c %Y "$MARCA") )) -lt 21600 ] && [ "$1" != "--ya" ]; then exit 0; fi
touch "$MARCA"
echo "── $(date '+%F %T') · instalando HTTPS para $DOM"
command -v certbot >/dev/null || { apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y -qq certbot python3-certbot-nginx; }
[ -f "$CONF" ] || { echo "No existe $CONF"; exit 1; }
cp -n "$CONF" "$CONF.antes-https" 2>/dev/null
# Que los bloques de nginx respondan al dominio (se conserva lo que ya tenían, p. ej. «_» o la IP).
grep -q "server_name[^;]*$DOM" "$CONF" || sed -i -E "s/server_name[[:space:]]+([^;]*);/server_name $DOM www.$DOM \1;/" "$CONF"
ufw allow 'Nginx Full' >/dev/null 2>&1 || true
nginx -t && systemctl reload nginx || { echo "nginx -t falló; se restaura la configuración"; cp "$CONF.antes-https" "$CONF"; systemctl reload nginx; exit 1; }
certbot --nginx -d "$DOM" -d "www.$DOM" --non-interactive --agree-tos --register-unsafely-without-email --redirect \
  && { systemctl reload nginx; echo "✅ HTTPS listo: https://$DOM"; } \
  || echo "⚠ certbot falló; se reintenta en 6 horas"
