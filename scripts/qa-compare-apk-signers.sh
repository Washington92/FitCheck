#!/usr/bin/env bash
# Read-only comparison of an installed-version APK and a candidate APK.
set -euo pipefail
if [[ $# -ne 2 ]]; then
  echo "Usage: bash scripts/qa-compare-apk-signers.sh previous.apk candidate.apk" >&2
  exit 2
fi
signer="${APKSIGNER:-apksigner}"
fingerprints() {
  local report digest
  report=$("$signer" verify --verbose --print-certs "$1") || return 1
  digest=$(printf '%s\n' "$report" | sed -nE 's/^Signer #[0-9]+ certificate SHA-256 digest: ([[:xdigit:]]{64})$/\1/p' | tr 'A-F' 'a-f' | sort -u)
  [[ -n "$digest" ]] || return 1
  printf '%s\n' "$digest"
}
old=$(fingerprints "$1") || { echo "Previous APK signature verification failed" >&2; exit 2; }
new=$(fingerprints "$2") || { echo "Candidate APK signature verification failed" >&2; exit 2; }
if [[ "$old" != "$new" ]]; then
  echo "BLOCKED: certificate fingerprints differ" >&2
  exit 1
fi
echo "PASS: signer fingerprints match; package ID, versionCode and device upgrade still require verification."
