#!/usr/bin/env bash
# Instala la plataforma CTP en un VPS Ubuntu (Hostinger). Se corre una sola vez como root:
#   bash <(curl -fsSL https://raw.githubusercontent.com/abcbrenes-gif/ctp-lms/main/deploy/instalar-vps.sh) midominio.com
# Sin dominio, la plataforma queda en http://IP-del-VPS
set -euo pipefail
DOMINIO="${1:-}"
DIR=/var/www/ctp-lms
echo "▶ 1/6 Actualizando el sistema e instalando programas..."
export DEBIAN_FRONTEND=noninteractive
apt-get update -y && apt-get upgrade -y
apt-get install -y curl git nginx ufw ca-certificates
if ! command -v node >/dev/null || [ "$(node -v | cut -c2- | cut -d. -f1)" -lt 20 ]; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | bash - && apt-get install -y nodejs
fi
npm install -g pm2
echo "▶ 2/6 Descargando la plataforma..."
if [ -d "$DIR/.git" ]; then git -C "$DIR" fetch -q origin && git -C "$DIR" checkout -q 2027 2>/dev/null || git -C "$DIR" checkout -q -b 2027 origin/2027; git -C "$DIR" pull -q --ff-only origin 2027; else git clone -b 2027 https://github.com/abcbrenes-gif/ctp-lms.git "$DIR"; fi
cd "$DIR" && npm install --omit=dev
echo "▶ 3/6 Archivo de claves (.env)..."
if [ ! -f .env ]; then
  cat > .env <<'ENV'
# Copie aquí los valores de Vercel (Settings → Environment Variables). No los comparta con nadie.
SUPABASE_URL=https://dyulfowcvvmdmwbjhubq.supabase.co
SUPABASE_SERVICE_ROLE_KEY=
ANTHROPIC_API_KEY=
GMAIL_USER=ctpaulacontable@gmail.com
GMAIL_APP_PASSWORD=
PADRES_SECRET=
ASISTENCIA_SECRETO=
BREVO_API_KEY=
BREVO_REMITENTE=
ENV
  chmod 600 .env
fi
echo "▶ 4/6 Iniciando el servidor (se reinicia solo si el VPS se reinicia)..."
pm2 describe ctp-lms >/dev/null 2>&1 && pm2 restart ctp-lms --update-env || pm2 start server.js --name ctp-lms
pm2 save && pm2 startup systemd -u root --hp /root >/dev/null
echo "▶ 5/6 Configurando nginx..."
WWW=""; case "$DOMINIO" in ""|*.hstgr.cloud) ;; *) WWW="www.$DOMINIO";; esac
NOMBRE="${DOMINIO:-_} $WWW"
cat > /etc/nginx/sites-available/ctp-lms <<NG
server {
  listen 80;
  listen [::]:80;
  server_name $NOMBRE;
  client_max_body_size 25m;
  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_http_version 1.1;
    proxy_set_header Host \$host;
    proxy_set_header X-Real-IP \$remote_addr;
    proxy_set_header X-Forwarded-For \$remote_addr;
    proxy_set_header X-Forwarded-Proto \$scheme;
    proxy_read_timeout 300s;
  }
}
NG
ln -sf /etc/nginx/sites-available/ctp-lms /etc/nginx/sites-enabled/ctp-lms
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx
ufw allow OpenSSH >/dev/null; ufw allow 'Nginx Full' >/dev/null; ufw --force enable >/dev/null
echo "▶ 6/6 Certificado HTTPS..."
if [ -n "$DOMINIO" ]; then
  apt-get install -y certbot python3-certbot-nginx
  certbot --nginx -d "$DOMINIO" ${WWW:+-d "$WWW"} --non-interactive --agree-tos --register-unsafely-without-email --redirect || echo "⚠ El certificado falló: revise que el dominio apunte a este VPS y corra: certbot --nginx -d $DOMINIO"
fi
echo "✅ Listo. Falta llenar las claves: nano $DIR/.env   y luego: pm2 restart ctp-lms --update-env"
