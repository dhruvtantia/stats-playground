#!/usr/bin/env bash
# Smoke test for a deployed Stats Playground (J3, D101). Needs only bash, curl and grep.
# Usage: scripts/smoke.sh [base-url] [sitemap-host]
#   base-url      where requests go (default: the production URL)
#   sitemap-host  the origin every sitemap URL, og:image and the robots Sitemap line must use (default: the production URL)
# Checks every page in /sitemap.xml (status 200, <title>, meta description, og:image), robots.txt, the
# permanent redirects of /about, /projects and /resume.pdf to the personal site (M3), and that an unknown tool
# and an unknown page answer 404.
# Prints one line per check and exits 1 if any check fails.
set -u

PROD='https://stats-playground-woad.vercel.app'
PERSONAL='https://personal-site-omega-six-40.vercel.app'
BASE="${1:-$PROD}"
BASE="${BASE%/}"
HOST="${2:-$PROD}"
HOST="${HOST%/}"
CHECKS=0
FAILS=0

pass() { CHECKS=$((CHECKS + 1)); printf 'ok    %s\n' "$1"; }
fail() { CHECKS=$((CHECKS + 1)); FAILS=$((FAILS + 1)); printf 'FAIL  %s\n' "$1"; }

# fetch PATH: sets CODE (HTTP status, 000 if the request failed) and BODY. Text responses only.
fetch() {
  local out
  out=$(curl -s --max-time 20 -w $'\n%{http_code}' "$BASE$1") || out=$'\n000'
  CODE="${out##*$'\n'}"
  BODY="${out%$'\n'*}"
}

# expect_status PATH CODE: status only, body discarded (safe for binary files).
expect_status() {
  local code
  code=$(curl -s -o /dev/null --max-time 20 -w '%{http_code}' "$BASE$1") || code=000
  if [ "$code" = "$2" ]; then pass "$1: $code"; else fail "$1: status $code, expected $2"; fi
}

# expect_redirect PATH LOCATION: a permanent redirect (308) to exactly LOCATION.
expect_redirect() {
  local out code loc
  out=$(curl -s -o /dev/null --max-time 20 -w '%{http_code} %{redirect_url}' "$BASE$1") || out='000 '
  code="${out%% *}"
  loc="${out#* }"
  if [ "$code" = 308 ] && [ "$loc" = "$2" ]; then pass "$1: 308 to $2"; else fail "$1: $code to '$loc', expected 308 to $2"; fi
}

# check_page PATH: 200, a non-empty <title>, a meta description and an og:image on HOST.
check_page() {
  local problems=''
  fetch "$1"
  if [ "$CODE" != 200 ]; then fail "$1: status $CODE, expected 200"; return; fi
  printf '%s' "$BODY" | grep -q '<title>[^<]' || problems="$problems, no <title>"
  printf '%s' "$BODY" | grep -q '<meta name="description" content="[^"]' || problems="$problems, no meta description"
  printf '%s' "$BODY" | grep -qF "<meta property=\"og:image\" content=\"$HOST/" || problems="$problems, no og:image on $HOST"
  if [ -z "$problems" ]; then pass "$1: 200, title, description, og:image"; else fail "$1: 200${problems}"; fi
}

# Sitemap: every URL on HOST, and the two fixed pages present.
PATHS=''
fetch /sitemap.xml
if [ "$CODE" != 200 ]; then
  fail "/sitemap.xml: status $CODE, expected 200"
else
  count=0
  offhost=0
  for line in $(printf '%s' "$BODY" | grep -o '<loc>[^<]*'); do
    url="${line#<loc>}"
    count=$((count + 1))
    case "$url" in
      "$HOST"/*) PATHS="$PATHS ${url#"$HOST"}" ;;
      *) offhost=$((offhost + 1)); fail "/sitemap.xml: $url is not on $HOST" ;;
    esac
  done
  missing=''
  for p in / /lab; do
    case "$PATHS " in *" $p "*) ;; *) missing="$missing $p" ;; esac
  done
  if [ "$count" -eq 0 ]; then fail '/sitemap.xml: no <loc> entries'
  elif [ -n "$missing" ]; then fail "/sitemap.xml: missing$missing"
  elif [ "$offhost" -eq 0 ]; then pass "/sitemap.xml: $count URLs, all on $HOST"
  fi
fi

for p in $PATHS; do check_page "$p"; done

fetch /robots.txt
if [ "$CODE" != 200 ]; then fail "/robots.txt: status $CODE, expected 200"
elif printf '%s' "$BODY" | grep -qF "Sitemap: $HOST/sitemap.xml"; then pass "/robots.txt: 200, Sitemap: $HOST/sitemap.xml"
else fail "/robots.txt: no line Sitemap: $HOST/sitemap.xml"
fi

expect_redirect /about "$PERSONAL/"
expect_redirect /projects "$PERSONAL/#projects"
expect_redirect /resume.pdf "$PERSONAL/resume.pdf"
expect_status /lab/no-such-tool 404
expect_status /no-such-page 404

printf '\n%d checks, %d failed (base %s, sitemap host %s)\n' "$CHECKS" "$FAILS" "$BASE" "$HOST"
if [ "$FAILS" -eq 0 ]; then exit 0; else exit 1; fi
