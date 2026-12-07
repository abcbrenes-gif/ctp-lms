#!/usr/bin/env bash
# Copia la base de datos de Aula Fácil (esquema public: tablas, datos, funciones y políticas)
# del proyecto de Supabase VIEJO al proyecto NUEVO, y crea el bucket «materiales» en el nuevo.
# Las contraseñas se escriben aquí en la terminal del VPS y no se muestran ni se guardan.
# Uso (terminal del VPS de Hostinger): bash /var/www/ctp-lms/deploy/mudar-base.sh
set -u
cd /var/www/ctp-lms 2>/dev/null || cd "$(dirname "$0")/.."

echo "== 1/5 Herramientas de PostgreSQL 17 =="
PGBIN=/usr/lib/postgresql/17/bin
if [ ! -x "$PGBIN/pg_dump" ]; then
  apt-get update -qq && apt-get install -y -qq curl ca-certificates gnupg lsb-release >/dev/null
  install -d /usr/share/postgresql-common/pgdg
  curl -fsSL https://www.postgresql.org/media/keys/ACCC4CF8.asc -o /usr/share/postgresql-common/pgdg/apt.postgresql.org.asc
  echo "deb [signed-by=/usr/share/postgresql-common/pgdg/apt.postgresql.org.asc] https://apt.postgresql.org/pub/repos/apt $(lsb_release -cs)-pgdg main" > /etc/apt/sources.list.d/pgdg.list
  apt-get update -qq && apt-get install -y -qq postgresql-client-17 >/dev/null
fi
[ -x "$PGBIN/pg_dump" ] || { echo "❌ No se pudo instalar postgresql-client-17."; exit 1; }
echo "   listo"

cadena() { # $1 = VIEJO / NUEVO  → deja la cadena completa en $URI
  echo
  echo "Proyecto $1: en Supabase toque «Connect» (arriba) → «Session pooler» y copie la cadena"
  echo "que empieza con postgresql://postgres.  (trae el texto [YOUR-PASSWORD] o [YOUR-DATABASE-PASSWORD])"
  read -r -p "   Péguela y presione Enter: " C
  read -r -s -p "   Contraseña de la base de datos del proyecto $1 (no se ve al escribir): " P; echo
  P_ENC=$(python3 -c 'import sys,urllib.parse;print(urllib.parse.quote(sys.argv[1],safe=""))' "$P")
  C="${C/\[YOUR-DATABASE-PASSWORD\]/[YOUR-PASSWORD]}"
  URI="${C/\[YOUR-PASSWORD\]/$P_ENC}"
  case "$URI" in *\?*) URI="$URI&sslmode=require";; *) URI="$URI?sslmode=require";; esac
}

echo; echo "== 2/5 Conexiones =="
cadena VIEJO; VIEJO="$URI"
cadena NUEVO; NUEVO="$URI"
for X in VIEJO NUEVO; do
  U="${!X}"
  if "$PGBIN/psql" "$U" -Atc "select 1" >/dev/null 2>/tmp/mudar-err; then echo "   ✅ Conecta al $X"
  else echo "   ❌ No conecta al $X:"; sed 's/postgresql:[^ ]*/[cadena]/g' /tmp/mudar-err | head -3; exit 1; fi
done

echo; echo "== 3/5 Copiando la base (puede tardar un par de minutos) =="
"$PGBIN/pg_dump" "$VIEJO" --schema=public --no-owner --no-acl --format=custom -f /tmp/aula-facil.dump || { echo "❌ Falló la copia del VIEJO."; exit 1; }
"$PGBIN/pg_restore" --no-owner --no-acl --schema=public -d "$NUEVO" /tmp/aula-facil.dump 2>/tmp/mudar-restore.log
grep -v "already exists" /tmp/mudar-restore.log | grep -i "error" | head -5

echo; echo "== 4/5 Bucket de archivos y permisos =="
"$PGBIN/psql" "$NUEVO" -q -v ON_ERROR_STOP=0 <<'SQL'
insert into storage.buckets (id, name, public) values ('materiales','materiales', true) on conflict (id) do nothing;
do $$ begin
  begin create policy materiales_storage_select on storage.objects for select using (bucket_id = 'materiales'); exception when duplicate_object then null; end;
  begin create policy materiales_storage_insert on storage.objects for insert with check (bucket_id = 'materiales'); exception when duplicate_object then null; end;
  begin create policy materiales_storage_delete on storage.objects for delete using (bucket_id = 'materiales'); exception when duplicate_object then null; end;
end $$;
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to anon, authenticated, service_role;
grant all on all sequences in schema public to anon, authenticated, service_role;
grant all on all functions in schema public to anon, authenticated, service_role;
SQL
echo "   listo"

echo; echo "== 5/5 Comparando cantidades de filas =="
Q="select table_name||'='||(xpath('/row/c/text()', query_to_xml(format('select count(*) as c from public.%I', table_name), false, true, '')))[1]::text from information_schema.tables where table_schema='public' and table_type='BASE TABLE' order by 1"
"$PGBIN/psql" "$VIEJO" -Atc "$Q" > /tmp/conteo-viejo.txt
"$PGBIN/psql" "$NUEVO" -Atc "$Q" > /tmp/conteo-nuevo.txt
if diff -q /tmp/conteo-viejo.txt /tmp/conteo-nuevo.txt >/dev/null; then
  echo "   ✅ Las $(wc -l < /tmp/conteo-nuevo.txt) tablas quedaron con las mismas filas."
else
  echo "   ⚠️ Hay diferencias (tabla=filas). Mándele esta parte a Claude:"; diff /tmp/conteo-viejo.txt /tmp/conteo-nuevo.txt | head -20
fi
REF=$(echo "$NUEVO" | sed -n 's|.*//postgres\.\([a-z0-9]*\):.*|\1|p')
echo; echo "Proyecto nuevo: $REF  — escríbale a Claude «copia lista» y este código: $REF"
rm -f /tmp/aula-facil.dump /tmp/mudar-err
