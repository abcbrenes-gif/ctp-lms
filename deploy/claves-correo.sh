#!/usr/bin/env bash
# Guarda en .env las claves que necesitan la recuperación del PIN y los correos de la plataforma,
# sin mostrarlas en pantalla, y reinicia la plataforma.
# Uso (en la terminal del VPS de Hostinger): bash /var/www/ctp-lms/deploy/claves-correo.sh
cd /var/www/ctp-lms || exit 1
guardar() { # nombre valor
  if grep -q "^$1=" .env 2>/dev/null; then sed -i "s|^$1=.*|$1=$2|" .env; else echo "$1=$2" >> .env; fi
}
echo "1) Clave service_role de Supabase (Project Settings → API Keys → service_role)."
read -s -p "   Péguela y presione Enter: " K; echo
echo "2) Correo de Gmail de la plataforma (ej.: ctpaulacontable@gmail.com)."
read -p "   Escríbalo y presione Enter: " G
echo "3) Contraseña de aplicación de Google de ese Gmail (16 letras)."
read -s -p "   Péguela y presione Enter: " P; echo
[ -n "$K" ] && guardar SUPABASE_SERVICE_ROLE_KEY "$K"
[ -n "$G" ] && guardar GMAIL_USER "$G"
[ -n "$P" ] && guardar GMAIL_APP_PASSWORD "$(echo "$P" | tr -d ' ')"
pm2 restart ctp-lms --update-env >/dev/null && echo "GUARDADAS ✅  Ya puede probar «¿Olvidó su PIN?»."
