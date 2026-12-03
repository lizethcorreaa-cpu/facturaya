#!/usr/bin/env bash
set -euo pipefail

app_dir=/opt/facturaya
jar="$app_dir/facturaya.jar"
backup="$app_dir/facturaya.jar.previous"
servicio=facturaya.service

# Mantener el archivo de datos fuera del directorio de publicación.
exec 9>"$app_dir/.deploy.lock"
flock -x 9
staged=$(mktemp "$app_dir/.facturaya.XXXXXX")
trap 'rm -f -- "$staged"' EXIT
cat > "$staged"
/usr/bin/jar tf "$staged" >/dev/null
chmod 0644 "$staged"
cp -- "$jar" "$backup"
mv -f -- "$staged" "$jar"

if systemctl restart "$servicio" &&
  curl -fsS --retry 20 --retry-delay 1 --retry-connrefused --max-time 5 \
    http://127.0.0.1/api/salud | grep -Fq '"estado":"ok"'; then
  echo 'FacturaYa actualizada.'
else
  echo 'La versión nueva no pasó la verificación. Restaurando la anterior.' >&2
  mv -f -- "$backup" "$jar"
  systemctl restart "$servicio"
  exit 1
fi
