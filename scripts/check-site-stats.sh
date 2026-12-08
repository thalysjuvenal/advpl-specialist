#!/usr/bin/env bash
# Confere, no HTML gerado do site, os numeros reais do plugin.
# Uso: bash scripts/check-site-stats.sh <dir-out>
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT_ARG="${1:-}"
if [ -z "$OUT_ARG" ]; then
  echo "uso: check-site-stats.sh <dir-out>" >&2
  exit 2
fi

# resolve o diretorio relativo ao cwd antes de entrar na raiz do repositorio
INDEX="$OUT_ARG/index.html"
case "$INDEX" in /*) ;; *) INDEX="$PWD/$INDEX" ;; esac
if [ ! -f "$INDEX" ]; then
  echo "ERRO: $INDEX nao encontrado (o build do site rodou?)"
  exit 1
fi

cd "$ROOT"
# shellcheck disable=SC2012 # ls only counts plain repository file names
CMD=$(ls commands/*.md | wc -l | tr -d ' ')
# shellcheck disable=SC2012
AG=$(ls agents/*.md | wc -l | tr -d ' ')
# shellcheck disable=SC2012
SK=$(ls -d skills/*/ | wc -l | tr -d ' ')
VER=$(jq -r .version .claude-plugin/plugin.json)

echo "reais: $CMD comandos, $AG agentes, $SK skills, versao $VER"

fail=0

# conteudo da meta og:description (Next pode escapar caracteres em HTML)
OG=$(grep -oE '<meta[^>]*property="og:description"[^>]*>' "$INDEX" | head -1 | sed -E 's/.*content="([^"]*)".*/\1/' || true)
if [ -z "$OG" ]; then
  echo "ERRO: meta og:description nao encontrada em $INDEX"
  fail=1
elif ! printf '%s' "$OG" | grep -qF "$CMD comandos, $AG agentes, $SK skills"; then
  echo "ERRO: og:description sem '$CMD comandos, $AG agentes, $SK skills' (achei: $OG)"
  fail=1
fi

if ! grep -qF "v$VER" "$INDEX"; then
  echo "ERRO: $INDEX nao contem 'v$VER'"
  fail=1
fi

if [ "$fail" -eq 0 ]; then
  echo "OK: numeros do site conferem com o repositorio"
fi
exit "$fail"
