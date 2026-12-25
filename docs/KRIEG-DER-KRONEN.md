# Krieg der Kronen – die große Erweiterung (Bauplan)

Wunsch des Besitzers (15.11.2026): ein Update wie ein DLC – Gebiete im Dauerkrieg (Pfeilhagel, Katapulte, Magiehagel), mehrere verfeindete Königreiche, eine Story, die man auch in 1000 Stunden nicht zu Ende bekommt, bessere Grafik, Premium-Anspruch, eigene Ideen. Arbeitsweise: jedes Kapitel kritisch prüfen, bevor es live geht.

Versionsregel bleibt: jede Woche +0.1. Die Erweiterung kommt deshalb in **Kapiteln** (6.6, dann 6.8 → 7.3; 6.7 ist „Saison 1“). Jedes Kapitel ist für sich spielbar und fertig.

## Die Welt
Fünf Kronen streiten um den **Splitterthron** (das Weltentor hat das alte Reich zerbrochen):

| Reich | Farbe | Stil | Kriegsmaschine | Besonderheit |
|---|---|---|---|---|
| **Aurelien** (Sonnenkrone) | Gold/Weiß | Ritter, Paladine | Katapulte, Schildwälle | starke Verteidigung, Heilung |
| **Nordmark** (Eisenkrone) | Blau/Stahl | Axtkämpfer, Wolfsreiter | Ballisten, Rammböcke | Wucht, Frost |
| **Sylvara** (Dornenkrone) | Grün | Waldläufer, Druiden | Pfeilhagel, Dornenranken | Fernkampf, Gift |
| **Karth** (Aschekrone) | Rot/Schwarz | Feuermagier, Söldner | Magiehagel (Meteore) | Flächenschaden |
| **Das Schattenkonzil** (Hohle Krone) | Violett | Assassinen, Beschwörer | Schattenrisse | Verrat, Hinterhalte – der heimliche Gegenspieler |

Der Spieler ist **Söldner ohne Krone**: Er kann jedem Reich dienen, wechseln, verraten – das hat Folgen (Ruf, Kopfgeld, wer ihn angreift, welche Händler ihn bedienen).

## Kernsysteme
1. **Kriegsgebiete** (neue Raumart und Biome in den Endlosen Landen): laufende Schlacht zweier Heere, die auch ohne den Spieler kämpfen. Angekündigter Beschuss: Pfeilhagel (Schatten am Boden, dann Einschlag), Katapultsteine (großer Kreis, Krater bleibt), Magiehagel (Meteore, brennender Boden), Ballistenbolzen (Linie). Deckung (Schildwälle, Wagen, Gräben) schützt wirklich. Ziele: Linie halten, Katapult erobern/zerstören, Bannerträger schützen, Hauptmann besiegen, Tor aufbrechen.
2. **Die Kriegskarte**: ~60 Provinzen, jede gehört einem Reich. Die Fronten verschieben sich in Echtzeit (auch offline, wie der Basar), abhängig von Stärke – und vom Spieler. Jede gewonnene Schlacht zählt. Kein Reich kann ganz verschwinden (Rückzugsfestung), damit der Krieg nie endet.
3. **Kriegsruf & Ränge** je Reich (Söldner → Hauptmann → Marschall → Kronfeldherr), eigene Ausrüstungs-Sets, Banner, Wappen, Reittier-Kosmetik, Titel. Baut auf den Fraktionen aus 6.3 auf.
4. **Die Chronik** (Story): geschriebene Hauptgeschichte in Akten je Reich + große Wendungen (Verrat des Konzils, der wahre Erbe, das Tor). Danach und dazwischen **Kriegsjahre**: endlose, aus der Kriegslage erzeugte Feldzüge (Belagerung, Entsatz, Überfall, Geleit, Duell der Feldherren) mit steigender Stufe. Ehrlich: 1000 Stunden *geschriebene* Geschichte gibt es nicht – die Dauer kommt aus dem lebendigen Krieg, den Entscheidungen und den fünf Blickwinkeln. Die geschriebene Chronik wächst mit jedem Kapitel.
5. **Entscheidungen mit Folgen**: Gefangene, Verrat, Bündnisse – gespeichert, später aufgegriffen (Figuren erinnern sich).
6. **Eigene Ideen**: Belagerungen in drei Phasen (Mauer, Hof, Thronsaal); **Feldherren** als wiederkehrende Rivalen, die aufsteigen, wenn sie dich besiegen; **Kriegsbeute** (Banner erobern → Trophäen im Versteck); **eigenes Banner** gestalten; **Söldnertrupp** (Begleiter + angeworbene Kämpfer); Wetter und Tageszeit auf dem Schlachtfeld.

## Grafik (Premium-Schliff, über alle Kapitel)
Dynamisches Licht (Fackeln, Feuer, Zauber werfen Licht), weiche Schatten unter allem, Wetter (Regen, Schnee, Asche, Nebel), Rauch und Glut, Kamera-Wucht bei Einschlägen, Schlachtfeld-Kulissen (Banner im Wind, Zelte, Palisaden, Krater, liegende Schilde), größere Figuren-Vielfalt je Reich (eigene Farben/Wappen), Porträts in Dialogen, neue Titel- und Kartenbilder. Muss auf dem Handy flüssig bleiben – Stufen über die Grafik-Einstellung.

## Kapitel (je eine Woche, Reihenfolge = ROADMAP)
- ✅ **6.6 Kapitel 1 – Die Front**: Kriegsgebiete als Raumart + 3 Kriegs-Biome in den Landen, Beschuss (Pfeil, Katapult, Magie), Deckung, zwei kämpfende Heere (Aurelien vs. Karth), 4 Schlacht-Ziele, Prolog der Chronik, Grafik: Licht, Rauch, Krater, Banner.
- ✅ **6.8 Kapitel 2 – Fünf Kronen**: Nordmark und Sylvara an der Front (Einheiten, Hauptleute Ragna und Eryn, Balliste als neuer Beschuss 'bolzen'), Fronten je Kriegsgebiet (`KR_FRONT`, `krFront`), Seite wählen und wechseln (Kriegsruf-Verlust beim Gegner, `KR_VERRAT`), Rang-Vorteile (`KR_VORTEIL`), Chronik Akt 1 je Reich (`KR_AKT1`, gelesen in `ch`). Noch offen aus dem Plan: Reichs-Sets (Ausrüstung je Reich) – kommen mit Kapitel 6 „Dein Banner“; das Schattenkonzil kämpft ab 7.1.
- **6.9 Kapitel 3 – Die Kriegskarte** ✅: Provinzen, wandernde Fronten (auch offline), Feldzüge, Kriegsjahre (endlos).
- **7.0 Kapitel 4 – Belagerung** ✅: Burgen in drei Phasen, Mauern, Feldherren als Rivalen (Rammbock noch offen).
- **7.1 Kapitel 5 – Verrat** ✅: das Schattenkonzil als Hinterhalt, Entscheidung mit Folgen, Chronik Akt 2, Wetter/Tageszeit (Feldzug gegen das Konzil noch offen).
- ✅ **7.2 Kapitel 6 – Dein Banner**: Söldnertrupp, eigenes Banner, Trophäen, Chronik Akt 3.
- ✅ **7.3 Kapitel 7 – Der Splitterthron**: großes Finale der geschriebenen Chronik (acht Enden), danach Kriegsjahre+.
Die bisher geplanten Themen (Saison, Begleiter-Expeditionen, Abgrund, Nekromant …) rücken dahinter.

## Qualitätsregeln (kritisch bleiben)
- Vor jedem Kapitel: unabhängige Prüfung durch einen zweiten Agenten (spielt es durch, sucht Schwächen: Lesbarkeit des Beschusses auf dem Handy, Fairness, Leistung, Langeweile nach 30 Minuten) – Mängel werden vor dem Live-Stellen behoben oder ehrlich im Bericht genannt.
- Beschuss muss fair sein: immer angekündigt, immer ausweichbar, nie Treffer ohne Vorwarnung.
- Leistung: 60 Bilder/s auf dem Handy mit zwei Heeren (Obergrenze der Einheiten, einfache KI für Statisten).
- Alte Spielstände laden weiter; alle Texte in 6 Sprachen; Handbuch und Tests je Kapitel.

## Stand nach Kapitel 1 (6.6) – woran die nächsten Kapitel andocken
Alles in `js/krieg.js` (Kopfkommentar = Schnittstelle), Test `tools/test/krieg.js`.
- `REICHE` enthält alle fünf Reiche (Farben, Wappen `['pa', 'kr_w_<reich>']`, `raenge`, `masch`, `einh`); `aktiv: 0` = noch nicht an der Front. Kapitel 2: Einheiten in `EN` (`ai: 'krieg'`, `kr: [reich, rolle]`, `body`/`dye`), `einh`/`hpt`/`masch` füllen, `aktiv: 1` – Seitenwahl, Chronik und Handbuch lesen aus den Daten.
- Soldaten-KI `krAI` kennt die Rollen `nah`, `fern`, `magier`, `hauptmann`, `banner`; neue Rollen (Reiter, Heiler) dort ergänzen. Sonderangriffe der Hauptleute: `krSonderStart`.
- Beschuss: `krShot(art, x, y, { team })` mit `pfeil`, `katapult`, `magie`, `ring`, `bahn`; neue Arten (Ballistenbolzen = `bahn` ohne Läufer, Schattenriss) in `krShot`, `krImpact`, `krDrawShot`. Regel bleibt: nie unter `KR_WARN_MIN`, Treffer nur in der gezeichneten Fläche (`krIn`).
- Spielstand `SAVE.meta.krieg` (`krFix`): `r[reich] = { ruf, mk, sg, nl }`, `ch` ist frei für Chronik-Entscheidungen, `seite` = zuletzt gewählt. Ränge: `KR_RAENGE` (Schwellen stehen, Vorteile fehlen noch).
- Schlacht-Ziele: `KR_ZIELE`/`KR_ZIEL`, Ablauf in `krStart`/`krUpd`/`krEnd`. Feld-Geometrie `krPos(u, v)` (u = eigenes Ende … Feind).
- Lande: `KR_LANDE` (Biom → Beschuss-Arten), Kulissen `krLandeDeko`.

Ehrlich offen nach Kapitel 1: ein einziges Feld-Layout (nur leicht gewürfelt) und vier Ziele – nach vielen Schlachten wiederholt es sich; das Schlachtfeld steckt noch im Mauer-Rahmen der Kampagnen-Räume; Verbündete kennen keine Formation; Kriegskasse mit nur drei Angeboten; keine eigenen Klänge für Katapult und Meteor; HD-Grafik auf Geräten ohne Grafikkarte teuer (Pixel-Modus ist auf Handys Standard).

## Stand nach Kapitel 2 (6.8)
- `REICHE`: vier aktiv (aurelien, nordmark, sylvara, karth), `konzil` bleibt `aktiv: 0` bis 7.1 (Schattenriss = neue Beschuss-Art dort).
- Gegner einer Schlacht: `G.extra.krFeind` (aus der Front), sonst Erzfeind `KR_RIVAL`. Die Kriegskarte (6.9) ersetzt `krFront` durch echte Provinzen.
- Chronik: `KR_AKT1[reich] = [{ ab: Siege, t, L }]`; Akt 2 (7.1) hängt sich genauso an, Entscheidungen in `krM().ch`.
- Ehrlich offen: Lager in den Kriegs-Biomen der Lande zeigen weiter nur Aurelien und Karth; Druiden werfen Feuer (eigene Giftgeschosse fehlen noch).

## Stand nach Kapitel 3 (6.9)
Alles in `js/kriegskarte.js` (Kopfkommentar = Schnittstelle), Test `tools/test/kriegskarte.js`.
- Karte: 40 Provinzen (Wabenfeld 8 × 5, `KK_NB` Nachbarn, `KK_NAMEN`), Start `KK_START`, Festungen `KK_FEST` fallen nie, zwei Provinzen Nebel (`''`) – dort setzt das Schattenkonzil in 7.1 an (Provinzen dem Konzil geben, `KK_START` nur hinten erweitern).
- Kriegstag alle 3 Stunden (`KK_TICK`), fester Zufall je absolutem Tag (`kkTag`), Nachrechnen höchstens eine Woche (`kkTick`). Kleinere Reiche wehren sich besser (Gummiband), deshalb verschwindet keins.
- Feldzug `krM().karte.fz` = { p, s, f, n, auf }: Fortschritt aus `krEnd` (`kkSchlacht`), Schlachten mit `startRoom('krieg', 3, { …, fz: 1 })` verbrauchen keinen Ort der Weltkarte. Belagerungen (7.0) können als neue Feldzug-Art an Festungs-Nachbarn andocken.
- `krFront` nimmt jetzt echte Grenzen (`kkFront`); `KR_FRONT` bleibt nur als Rückfall.
- Ehrlich offen: Provinzen haben noch keine eigenen Schlachtfelder (alle Feldzug-Schlachten nutzen das Feld der Kriegsgebiete); die Wahl der Provinz ändert nur Front und Lohn. Kriegsjahre zählen, bringen aber noch keine eigenen Ereignisse – das kommt mit den Feldherren (7.0).

## Stand nach Kapitel 4 (7.0)
Alles in `js/belagerung.js` (Kopfkommentar = Schnittstelle), Test `tools/test/belagerung.js`.
- Schlacht-Ziel `belagerung` (`KR_ZIEL`, nicht in `KR_ZIELE` – nur von der Kriegskarte). `krStart` ruft `belStart`, `krUpd` ruft `belUpd`, `krHud` nimmt `belHud`, `krEnd` ruft `belEnd` (Text fürs Ergebnis).
- Phasen in `BEL.ph`: 1 Tor (`kr_tor`, eigener Gegner, nur der Held schlägt es; Mauer = feste Hindernisse `BEL.wall`), 2 Burghof (`BEL.hof`, `BEL_HOF` Sekunden), 3 Feldherr (`KR.hpt`, Kill → Sieg wie beim Hauptmann).
- Feldherren `FELDHERR[reich]`, Spielstand `krM().fh[reich] = { lv, sg, nl }` (`belFix`), +1 Stufe nach jeder Belagerung. 7.1 kann eigene Sprüche und Sonderangriffe je Feldherr ergänzen (`BEL_RUF`).
- Kriegskarte: Feldzug mit `auf: 2` an einer Festung (`ON.kk_bel`), Sieg → `kkBelSieg` (Festung bleibt, Nachbarprovinz wechselt, Bericht `bel`).
- Ehrlich offen: kein Rammbock (das Tor schlägt nur der Held), der Burghof steht auf demselben Feld wie die Mauer (kein eigener Innenhof-Raum), Feldherren kämpfen mit den Sonderangriffen ihres Hauptmanns.

## Stand nach Kapitel 5 (7.1)
Alles in `js/verrat.js` (Kopfkommentar = Schnittstelle), Test `tools/test/verrat.js`.
- `REICHE.konzil`: `schatten: 1`, `aktiv` bleibt 0 (keine Seitenwahl, kein Feldzug, keine Kasse, kein Feldherr). Einheiten `kr_z_assassine`, `kr_z_beschwoerer`, `kr_z_schleier` (Hauptmann „Der Schleier“).
- Hinterhalt: `VR_CHANCE` je normaler Schlacht (nicht Belagerung), sobald Akt 2 offen ist; eigenes Team `'konzil'` – `krTarget`/`krImpact` unterscheiden nur nach Team, so kämpfen alle drei Seiten gegeneinander. `KR_CAP` gilt.
- Chronik `KR_AKT2` (ein gemeinsamer Akt, drei Kapitel nach `krM().sg`), Entscheidung `krM().ch.a2_wahl` (1 Gnade, 2 Urteil). 7.2 kann sie wieder aufgreifen.
- Wetter `VR_WETTER`, Tageszeit `VR_ZEIT` je Schlacht (`VR.w`, `VR.z`).
- Ehrlich offen: kein Feldzug gegen die Konzil-Provinzen (das Konzil müsste dafür Gegner-Reich werden), keine eigene Beschuss-Art „Schattenriss“ (der Schleier nutzt den Flammenring), das Konzil ist auf der Karte schon vor Akt 2 zu sehen; Schatten zählen in der Schlacht als feindliche Soldaten (bei „Linie halten“ auch als Durchbruch).

## Stand nach Kapitel 6 (7.2)
Alles in `js/banner.js` (Kopfkommentar = Schnittstelle), Test `tools/test/banner.js`; Einhand-Modus in `js/controls.js` (`einhandAuto`, `CTL_DEF.one`).
- Spielstand in `krM()`: `bn = {a, b, z}` (Indizes in `BN_FARBEN`/`BN_ZEICHEN`), `tr = {h: ['klinge'|'schuetze'], g}` (höchstens `BN_MAX` = 2, bezahltes Gold), `tp = {reich: n}` (eroberte Banner), `ch.a3_<i>`. `krFix` → `bnFix` füllt alte Stände auf.
- Söldner: Preis `bnPreis()` = 30 % des Grund-Siegeslohns, `BN_HP` 2,5 / `BN_ATK` 1,3, `KR_CAP` gilt (kein Platz → Gold anteilig zurück); der Hinterhalt (`vrPlatz`) verdrängt nie den Trupp.
- Trophäen bei den Zielen `BN_TP_ZIELE` (hauptmann, banner, belagerung) und für den Schleier; Bonus `BN_TP` 3 % je Reich, Deckel `BN_TP_MAX` 15 %.
- Chronik `KR_AKT3`: ab 20/24/28 Siegen, erst nach `a2_wahl`; Gnade/Urteil mit eigenen Textzweigen. 7.3 (Splitterthron) kann Banner, Trupp und Trophäen fürs Finale aufgreifen.
- Ehrlich offen: Der Bannerträger im Ziel „Bannerträger schützen“ trägt weiter das Reichsbanner; „Schlacht wiederholen“ nach einer Niederlage geht ohne Trupp los (er ist verbraucht); der Trupp ist kontoweit gespeichert, bezahlt wird vom aktiven Helden; Söldner ohne eigene Namen/Bilder; keine Trophäenhalle (kommt mit 8.0); Einhand-Modus ohne HUD-Anzeige.

## Stand nach Kapitel 7 (7.3) – die Erweiterung ist vollständig
Alles in `js/thron.js` (Kopfkommentar = Schnittstelle), Test `tools/test/thron.js`; Einheit `kr_z_koenig` in `js/data.js`.
- Chronik `KR_AKT4` (32/36 Siege, `thOffen`), Schlacht-Ziel `thron` (`ON.th_los`, `thPhase(n)` springt für Tests und Clips), Enden `TH_ENDE`/`thWirk`, Kriegsjahre+ `thStufe()` (0–`TH_MAX`), Spielstand `krM().th = {e, g, w, sg, nl, st, mx}`.
- Gemessen (Bot, Level 30, alle Punkte verteilt): Ritter gut 3 Minuten, Magier und Bogenschütze gut 2, Assassine nur gut 1 Minute (Schattenklone). Helden ohne verteilte Talentpunkte verlieren teils.
- Rückkehr nach jeder Schlacht: `krHeim(fz)` (Thron → Entscheidung/Chronik, Feldzug → Kriegskarte, sonst Weltkarte).
- Ehrlich offen: kein eigener Raum und keine eigene Musik am Thron; im Getümmel verdecken Soldaten den König teils; weiter kein Feldzug gegen das Konzil, kein Rammbock, keine Reichs-Sets.
