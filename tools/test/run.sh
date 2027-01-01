#!/usr/bin/env bash
# Alle automatischen Tests. Aufruf aus dem Repo: bash tools/test/run.sh
# Startet das Spiel lokal auf Port 8777, prüft Handy (hoch/quer), iPhone, TikTok-Browser,
# PC (Maus, Tastatur, Bildschirm-Erkennung, HD), alte Spielstände, Schmiede, Begleiter, Meisterschaft, Tausch, Auren, Basar, Verlorene Lande, Taschen & Vögel, Sammeln & Bauen, Tausend Bosse, Handbuch (Suche, Pause, Einstellungen), Aufträge & Ruf (Fraktionen, Bestes anlegen, Beute-Filter), Aufstieg (Level 100, Meister-Talente, Level-Belohnungen), Sturmgipfel (Akt 9, Gewitter, Aerok, alte Qual-Helden), Krieg der Kronen (Kriegsgebiete, zwei Heere, Beschuss, Deckung, Ziele, Chronik, Kriegskarte, Belagerung, Verrat: Schattenkonzil, Hinterhalt, Wetter; Dein Banner: Banner, Söldnertrupp, Trophäen, Akt 3, Einhand-Modus; Der Splitterthron: Finale, Enden, Kriegsjahre+), Wisch-Gesten in Menüs, Begleiter-Expeditionen & Seltenheits-Zeichen, Saison (Saison-Pass, Saison-Helden, Leistungs-Modus), alle Sprachen und fotografiert alle Bildschirme nach /tmp/klingenhort-test/screens-*.
# Rückgabe 0 = alles grün, sonst 1.
cd "$(dirname "$0")/../.."
PORT=8777; export BASE="http://localhost:$PORT/"
python3 -m http.server $PORT >/dev/null 2>&1 & SRV=$!
trap 'kill $SRV 2>/dev/null' EXIT
for i in $(seq 1 30); do curl -s -o /dev/null "$BASE" && break; sleep 0.2; done
for f in js/*.js sw.js; do node -e "new Function(require('fs').readFileSync('$f','utf8'))" || { echo "  FAIL Syntaxfehler in $f"; exit 1; }; done
echo "  ok   Syntax aller Skripte"
FAIL=0
# Die Tests hängen nicht voneinander ab: höchstens $1 gleichzeitig, Ausgabe danach in fester Reihenfolge. PAR=1 → einer nach dem anderen.
LOGS=$(mktemp -d); trap 'kill $SRV 2>/dev/null; rm -rf "$LOGS"' EXIT
gruppe() {
  local n=$1 i=0 l; shift; rm -f "$LOGS"/*
  while IFS= read -r l; do [ -n "$l" ] || continue; i=$((i + 1)); printf '%s\n' "$l" > "$LOGS/$(printf %03d $i).cmd"; done
  ls "$LOGS"/*.cmd | xargs -P "$n" -I{} bash -c 'f={}; f=${f%.cmd}; s=$SECONDS; bash "$f.cmd" > "$f.log" 2>&1; r=$?; echo $r > "$f.rc"; echo "fertig ($((SECONDS - s)) s, Ergebnis $r): $(cat "$f.cmd")"'
  for l in "$LOGS"/*.cmd; do echo; echo "== $(cat "$l")"; cat "${l%.cmd}.log"; [ "$(cat "${l%.cmd}.rc" 2>/dev/null)" = 0 ] || FAIL=1; done
}
gruppe "${PAR:-4}" <<'LISTE'
node tools/test/rules.js
node tools/test/flows.js 390 844
node tools/test/flows.js 844 390
node tools/test/flows.js 667 375
node tools/test/iphone.js "iPhone 13"
node tools/test/iphone.js "iPhone 13" tiktok
node tools/test/iphone.js "iPhone SE"
node tools/test/iphone.js "iPhone 13 landscape"
node tools/test/savecompat.js
node tools/test/screens.js 390 844 /tmp/klingenhort-test/screens-hoch
node tools/test/screens.js 844 390 /tmp/klingenhort-test/screens-quer
node tools/test/screens.js 1280 720 /tmp/klingenhort-test/screens-pc pc
node tools/test/pc.js /tmp/klingenhort-test/pc
node tools/test/forge.js /tmp/klingenhort-test/forge
node tools/test/mods.js /tmp/klingenhort-test/mods
node tools/test/pets.js /tmp/klingenhort-test/pets
node tools/test/begleiter-aufstieg.js /tmp/klingenhort-test/begleiter-aufstieg
node tools/test/mastery.js /tmp/klingenhort-test/mastery
node tools/test/trade.js 390 844 /tmp/klingenhort-test/trade
node tools/test/market.js 390 844 /tmp/klingenhort-test/market
node tools/test/lande.js /tmp/klingenhort-test/lande
node tools/test/taschen.js /tmp/klingenhort-test/taschen
node tools/test/bauen.js /tmp/klingenhort-test/bauen
node tools/test/auftraege.js /tmp/klingenhort-test/auftraege
node tools/test/aufstieg.js /tmp/klingenhort-test/aufstieg
node tools/test/sturm.js /tmp/klingenhort-test/sturm
node tools/test/kriegskarte.js /tmp/klingenhort-test/kriegskarte
node tools/test/belagerung.js /tmp/klingenhort-test/belagerung
node tools/test/verrat.js /tmp/klingenhort-test/verrat
node tools/test/banner.js /tmp/klingenhort-test/banner
node tools/test/thron.js /tmp/klingenhort-test/thron
node tools/test/wisch.js /tmp/klingenhort-test/wisch
node tools/test/expedition.js /tmp/klingenhort-test/expedition
node tools/test/saison.js /tmp/klingenhort-test/saison
node tools/i18n/check.js
LISTE
# Diese Tests messen Zeiten (Leistung): einzeln, sonst stören sie sich gegenseitig
gruppe 1 <<'LISTE'
node tools/test/auras.js /tmp/klingenhort-test/auras
node tools/test/bosses.js /tmp/klingenhort-test/bosses
node tools/test/artefakte.js /tmp/klingenhort-test/artefakte
node tools/test/handbuch.js /tmp/klingenhort-test/handbuch
node tools/test/krieg.js /tmp/klingenhort-test/krieg
LISTE
# jede Sprache im Hochformat (gleichzeitig): nichts fehlt, kein Deutsch, nichts abgeschnitten
echo; echo "== Sprachen"
mkdir -p /tmp/klingenhort-test; PIDS=""
for l in en tr es it fr; do KH_LANG=$l node tools/test/screens.js 390 844 /tmp/klingenhort-test/lang-$l > /tmp/klingenhort-test/lang-$l.log 2>&1 & PIDS="$PIDS $!"; done
for j in $PIDS; do wait $j || FAIL=1; done
for l in en tr es it fr; do cat /tmp/klingenhort-test/lang-$l.log; done
echo
if [ $FAIL = 0 ]; then echo "ALLE TESTS GRÜN"; else echo "TESTS FEHLGESCHLAGEN"; fi
exit $FAIL
