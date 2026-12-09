#!/usr/bin/env bash
# Offline regression tests; fake verifier only, no keys or real APKs.
set -euo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
cat > "$tmp/apksigner" <<'MOCK'
#!/usr/bin/env bash
set -eu
a=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
b=bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb
case "${@: -1}" in
  old.apk) echo "Signer #1 certificate SHA-256 digest: $a";;
  same.apk) echo "Signer #1 certificate SHA-256 digest: ${a^^}";;
  different.apk) echo "Signer #1 certificate SHA-256 digest: $b";;
  extra.apk) echo "Signer #1 certificate SHA-256 digest: $a"; echo "Signer #2 certificate SHA-256 digest: $b";;
  invalid.apk) exit 1;;
  empty.apk) echo "No certificate";;
  *) exit 99;;
esac
MOCK
chmod +x "$tmp/apksigner"
export APKSIGNER="$tmp/apksigner"
check() {
  local expected="$1" actual=0
  shift
  bash "$root/scripts/qa-compare-apk-signers.sh" "$@" > "$tmp/output" 2>&1 || actual=$?
  if [[ "$actual" != "$expected" ]]; then
    cat "$tmp/output" >&2
    echo "Expected $expected, got $actual: $*" >&2
    exit 1
  fi
}
check 0 old.apk same.apk
check 1 old.apk different.apk
check 1 old.apk extra.apk
check 2 old.apk invalid.apk
check 2 invalid.apk same.apk
check 2 old.apk empty.apk
check 2 old.apk
echo "PASS: seven signer comparison regression cases"
