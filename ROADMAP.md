# Klingenhort – Wochenplan

Ziel: **Jede Woche ein spürbares Update**, damit Klingenhort nie „durchgespielt“ ist. Jedes Update bekommt eine Versionsnummer, einen Eintrag in den Neuigkeiten im Spiel und einen kurzen Clip für TikTok.

**Automatisch:** Ein geplanter Claude-Auftrag arbeitet diesen Plan jede Woche ab – nach der Anleitung in [`tools/WOCHENUPDATE.md`](tools/WOCHENUPDATE.md). Er nimmt die erste Woche mit Status „offen“, baut und testet sie, stellt sie live und schickt den TikTok-Clip. Reihenfolge ändern: einfach die Tabelle unten umsortieren oder Zeilen umschreiben.

---

## So läuft ein Wochen-Update

Ausführlich für den automatischen Lauf: [`tools/WOCHENUPDATE.md`](tools/WOCHENUPDATE.md). Kurzfassung:

1. **Auswählen:** ein großes Thema aus dem Plan unten plus ein bis zwei Handy-Verbesserungen aus der Liste weiter unten
2. **Bauen und auf dem Handy ansehen:** Hoch- und Querformat, kleines Handy (z. B. iPhone SE) und großes Handy
3. **Testen:** `bash tools/test/run.sh` muss grün sein
4. **Version anheben:** `VERSION` in `js/data.js` und `sw.js` – immer in 0.1-Schritten (Feature: 6.2.0, kleine Korrektur: 6.2.1), keine großen Sprünge
5. **Neuigkeiten schreiben:** oben in `CHANGELOG` (`js/news.js`) einen Eintrag mit `neu` / `besser` / `fix`, dann `COMING` um eine Woche weiterschieben. Alle neuen Texte in die fünf anderen Sprachen übersetzen (`tools/i18n/README.md`)
6. **Live stellen:** auf `main` und `gh-pages` pushen. Die installierte App holt sich das Update selbst, im Titelmenü erscheint „NEU“
7. **Zeigen:** 12–20 Sekunden Clip vom neuen Feature für TikTok (`tools/promo`, Vorlage `tools/promo/update`)

---

## Die fünf Säulen für „endlos“

| Säule | Was es bringt |
|---|---|
| **Wochen-Ereignisse** | Jede Woche andere Regeln – ein Grund, diese Woche zu spielen |
| **Aufträge** | Täglich und wöchentlich kleine Ziele mit Belohnung – ein Grund, *heute* zu spielen |
| **Saisons** | Alle 6 Wochen Neustart-Wettbewerb mit eigenen Belohnungen – ein Grund, *wieder von vorn* zu spielen |
| **Endlos-Modus (Abgrund)** | Keine Obergrenze, Bestwert schlagen – ein Grund, *weiter* zu spielen |
| **Neue Inhalte** | Gebiete, Bosse, Klassen, Gegenstände – ein Grund, *neugierig* zu bleiben |

---

## Plan für 12 Wochen

| Woche | Version | Thema | Inhalt | Aufwand | Status |
|---|---|---|---|---|---|
| 1 | 4.2 | **Wochen-Ereignisse** | Automatisch nach Kalenderwoche: *Goldrausch*, *Blutmond*, *Drachenwoche*, *Glückswoche*, *Schmiedewoche*. Banner im Titelmenü und auf der Karte | klein | ✅ 4.2 |
| – | 4.3 | **Sechs Sprachen** | Deutsch, Englisch, Türkisch, Spanisch, Italienisch, Französisch. Sprache des Geräts beim Start, Auswahl im Titelmenü und in den Einstellungen | mittel | ✅ 4.3 |
| – | 5.0 | **Meisterwerk** | Begleiter (6 Arten, Level 1–100, 6 Entwicklungsstufen), Elemente (Schwächen und Resistenzen), Schmiede der Meister (Bauteile Stufe 1–10, Zerlegen, Meisterwerke, Schmiedemeisterschaft 1–100), Fähigkeiten-Meisterschaft (Level 1–50, 6 Ränge mit neuem Aussehen), Tauschen per Code/Link, Tauschhändler, Aussehen tauschen (Sammlung) | sehr groß | ✅ 5.0 |
| – | 6.0 | **Die Verlorenen Lande** | Freiwelt mit Extraktion: zufällige Beute, NPC-Händler mit Tausch, Missionen und Ruf, Rivalen, zufällige Bosse zum Weglaufen, Ausgänge. Wer stirbt, verliert alles Angelegte – nur die Tasche des Begleiters kommt mit heim. Begleiter nur noch aus Eiern mit Pflege (≈ 24 Kreaturen von wertlos bis mythisch). Einzigartige Optik für besondere Gegenstände, Auren am Helden. Schmiede einfach bedienbar. Basar mit Auktionen (offline) | riesig | ✅ 6.0 |
| – | 6.1 | **Die Endlosen Lande** | Eine feste Welt für alle: 24 Stunden Fußmarsch bis zum Rand, 40+ Biome, Brücken und Barrieren nur mit gefundenen Werkzeugen, Leuchtfeuer als Checkpoint (Karte, Startpunkt, Ausgang). 1200 Bosse von leicht bis fast unmöglich mit Boss-Kodex und Trophäen (Rückkehr nach 3 Tagen). 5000 Artefakte in Geschichten, deren Spuren zu Schatzorten führen, mystische Begegnungen. Kreaturen: viel mehr Arten, Zucht, Mutationen, Ausrüstung, Talente, Magie. Gegenstände frei modifizieren: Runen, Glyphen, Essenzen, Kerne, Resonanzen, Umschmieden | riesig | ✅ 6.1 |
| – | 6.2 | **Sammeln & Bauen** | Holz, Stein, Fasern, Federn und seltene Rohstoffe sammeln (Bäume fällen, Steine abbauen, ernten) in den Landen und im Versteck, Felder im Kräutergarten, Bauzeiten mit Beschleunigen gegen Gold/Glücksmünzen, mehr Stufen für alle Gebäude (Schatzkammer 15 = 400 Plätze), Sattlerei (Beutel bis 90, Rucksack bis 40, größere Begleiter-Tasche), Sammelbeutel ohne Platzgrenze, magische Vögel (Vogelhaus), Lager-Zugriff bei Händler, Basar und Werkbank | groß | ✅ 6.2 |
| 2 | 6.3 | **Aufträge & Ruf** | Tages- und Wochenaufträge für Kampagne und Endlose Lande, Fraktionen mit Ruf-Stufen und besseren Tauschangeboten | mittel | ✅ 6.3 |
| – | 6.4 | **Aufstieg** | Helden bis Level 100 (Paragon ab 100), neue Erfahrungs-Kurve ohne Wand bei 35, Meister-Talente bis Level 100 (99 Punkte je Klasse), Belohnung für jedes Level, Begleiter bis Level 150 mit neuer Talent-Stufe und Belohnungen je Level – auf Wunsch des Besitzers vorgezogen | groß | ✅ 6.4 |
| 3 | 6.5 | **Neues Gebiet: Sturmgipfel** | Kampagnen-Gebiet 9 (Gewitter mit angekündigten Blitzeinschlägen) und Blitz-Gegner in den Sturm-Biomen der Endlosen Landen, Boss *Sturmkönig Aerok*, Material *Sturmsilber* | groß | ✅ 6.5 |
| – | 6.6 | **Krieg der Kronen 1 – Die Front** | Kriegsgebiete mit laufender Schlacht, Pfeil-, Katapult- und Magiehagel, Deckung, zwei Heere, Schlacht-Ziele, Prolog der Chronik, neues Licht und Rauch. Bauplan: docs/KRIEG-DER-KRONEN.md | riesig | ✅ 6.6 |
| 4 | 6.7 | **Saison 1** | Saison-Helden ab Level 1, Saison-Rangliste (eigene Helden, offline), kostenloser Saison-Pass mit 30 Stufen, Saison-Kosmetik – vorgezogen, weil fertig | groß | ✅ 6.7 |
| – | 6.8 | **Krieg der Kronen 2 – Fünf Kronen** | Fünf Reiche mit Einheiten und Kriegsmaschinen, Kriegsruf und Ränge, Seite wählen, Chronik Akt 1 – vier Reiche an der Front (Nordmark und Sylvara neu, Balliste), Fronten je Kriegsgebiet, Rang-Vorteile, Chronik Akt 1 je Reich; das Schattenkonzil tritt wie geplant in 7.1 an | riesig | ✅ 6.8 |
| – | 6.9 | **Krieg der Kronen 3 – Die Kriegskarte** | Provinzen, wandernde Fronten (auch offline), Feldzüge, endlose Kriegsjahre | riesig | ✅ 6.9 |
| – | 7.0 | **Krieg der Kronen 4 – Belagerung** | Burgen in drei Phasen, Feldherren als Rivalen | groß | ✅ 7.0 |
| – | 7.1 | **Krieg der Kronen 5 – Verrat** | Schattenkonzil, Entscheidungen mit Folgen, Chronik Akt 2, Wetter | groß | ✅ 7.1 |
| – | 7.2 | **Krieg der Kronen 6 – Dein Banner** | Söldnertrupp, eigenes Banner, Trophäen, Chronik Akt 3 | groß | ✅ 7.2 |
| – | 7.3 | **Krieg der Kronen 7 – Der Splitterthron** | Finale der Chronik mit mehreren Enden, Kriegsjahre+ | groß | ✅ 7.3 |
| 5 | 7.4 | **Begleiter-Expeditionen** | Begleiter allein in die Endlosen Lande schicken (läuft auch offline), bringen Beute, Eier und Artefakte mit; dazu Reisetagebuch und Andenken zum Sammeln | mittel | ✅ 7.4 |
| 6 | 7.5 | **Der Abgrund** | Endlos-Turm mit Bestwert pro Klasse | mittel | offen |
| 7 | 7.6 | **Neue Klasse: Nekromant** | Skelette, Knochenspeer, Leichenexplosion, *Armee der Toten* | groß | offen |
| 8 | 7.7 | **Legendäre Kräfte 2.0** | Neue legendäre und mythische Kräfte, die mit Resonanzen zusammenspielen | mittel | offen |
| 9 | 7.8 | **Element-Reaktionen** | Dampfexplosion, Giftwolke, Frostbruch … wenn Elemente aufeinandertreffen | mittel | offen |
| 10 | 7.9 | **Weltboss der Woche** | Riesiger Boss in den Endlosen Landen, nur diese Woche | mittel | offen |
| 11 | 8.0 | **Versteck 2.0** | Dekorieren, Trophäenhalle für Boss-Trophäen, Zuchtgehege ausbauen, Versteck teilen | mittel | offen |
| 12 | 8.1 | **Online: Konto, Marktplatz, Begegnungen** | Spielstand in der Cloud, echter Basar mit Auktionen zwischen Spielern, Online-Tausch, andere Spieler in den Endlosen Landen treffen, gemeinsam kämpfen oder gegeneinander. **Erst wenn offline alles perfekt ist; braucht einen Server (z. B. Supabase) – Entscheidung des Besitzers** | riesig | offen |

> Faustregel: Wochen mit „groß“ wechseln sich mit kleinen und mittleren ab. Fällt eine Woche aus, lieber ein kleines Update als gar keins – Ereignisse und Aufträge laufen ab Woche 2 auch ohne neue Inhalte weiter.

---

## Handy-Feinschliff (jede Woche ein bis zwei davon)

Schon erledigt in 4.1: Hochformat, klebende Kopf- und Fußleisten, Liste neben Details, größere Ziele, Neuigkeiten-Seite.

- ✅ **Schriftgröße** in den Einstellungen (normal / groß) – 4.2
- **Leistungs-Modus:** ✅ weniger Partikel (Einstellungen) – mit Saison 1; ✅ kein Licht-Effekt – 6.8; ✅ höchstens 30 fps – 6.9 – für ältere Handys und Akku
- ✅ **Einhand-Modus** im Hochformat: Auto-Angriff, wenn ein Gegner in Reichweite ist; nur Joystick und Fähigkeiten – 7.2
- ✅ **Schnell-Ausrüsten:** „Bestes anlegen“-Knopf im Charakter und „Alles Schlechtere verkaufen“ – 6.3
- ✅ **Beute-Filter:** Gewöhnliche Gegenstände automatisch verkaufen oder liegen lassen – 6.3; bis Episch, Wegwerfen und Grenze nach Marktwert – 6.3.1
- **Lange drücken für Infos** auf Fähigkeiten, Materialien und Talente statt Text zu suchen
- ✅ **Wisch-Gesten** zwischen den Reitern – in allen Menüs mit Reitern, abschaltbar – 7.3
- ✅ **Farbenblind-Modus** für Seltenheitsfarben (zusätzliche Symbole, „Seltenheits-Zeichen“) – 7.4
- ✅ **Bildschirm-Wackeln und Blitzen** abschaltbar – 4.2
- ✅ **Haptik-Stärke** einstellbar (aus, leicht, normal, stark) – 6.5
- **Spielstand in der Cloud** (Code per Link teilen statt kopieren)
- ✅ **Sechs Sprachen** (Englisch, Türkisch, Spanisch, Italienisch, Französisch, Deutsch) – 4.3
- ✅ **Auto-Zerlegen:** Beute-Filter „Zerlegen“ (Gewöhnlich bis Episch) – 7.0

---

## Langzeitziele – warum Klingenhort Tausende Stunden trägt

| Ziel | Umfang | grob |
|---|---|---|
| Helden-Level 1–50, dann Paragon ohne Obergrenze | 4 Klassen, Wiedergeburt | Hunderte Stunden je Klasse |
| Qual-Stufen | ohne Obergrenze | endlos |
| Begleiter Level 1–100 | 6 Arten × 6 Entwicklungsstufen × Farben, schillernde Varianten | Hunderte Stunden je Begleiter |
| Fähigkeiten-Meisterschaft 1–50 | 16 Fähigkeiten (bald 20), 6 Ränge | Hunderte Stunden je Klasse |
| Schmiedemeisterschaft 1–100 | Bauteile bis Stufe 10 (3 → 1, eine göttliche Klinge = 19 683 rohe) | Tausend Stunden und mehr |
| Sammlung: Aussehen, Bestiarium, Chronik, Erfolge, Kosmetik | Hunderte Einträge | lang |

Jedes System zeigt immer das nächste Ziel und einen Fortschrittsbalken – der Spieler weiß jederzeit, wofür er spielt.

## Ideenspeicher

**Balance (gemessen 01.01.2027):** Kriegsjahre+ Stufe 10 macht die Feinde zäher, aber kaum gefährlicher – in „Linie halten“ steckt ein Held auf LV 40 in 45 s nur 1–2 Treffer mit je etwa 28 Schaden ein (1400 LP). Feinde sollten ab höheren Stufen öfter auf den Helden gehen und härter zuschlagen.

**Kämpfe:** Gegner-Affixe der Woche · Mini-Bosse in normalen Räumen · Fallenräume · Escort-Räume (Gefangenen beschützen) · Kopfgeldjagd auf benannte Gegner · Combo-Finisher mit Zeitlupe

**Beute:** Runen, die Fähigkeiten verändern · Uralte Gegenstände (noch seltener als Mythisch, nur in hohen Qual-Stufen) · Gegenstand der Woche beim Händler

**Versteck:** Kartograph (Karten-Modifikatoren kaufen) · Arena mit Wellen-Herausforderungen · Haustierstall · Brunnen der Wünsche (Münzen opfern)

**Geschichte:** Nebenquests von NPCs im Versteck · Tagebuch-Seiten pro Gebiet · Geheime Räume auf der Karte · Zweites Kapitel nach Pyraxis

**Verlorene Lande:** Schlüssel und verschlossene Schatzkammern · Kopfgeld auf benannte Rivalen · Tageszeit und Wetter (nachts stärkere Monster, bessere Beute) · Karawanen begleiten · Ereignisse mitten in der Welt (Meteoritenfall, Händlerkarawane, Dimensionsriss) · Rangliste „größte Beute nach Hause gebracht“

**Begleiter:** Begleiter-Arena · Begleiter-Kostüme · zweiter Begleiter-Platz ab Paragon 100

**Berufe:** Bergbau, Kräuterkunde und Angeln im Versteck · Kochen (Mahlzeiten als Buffs) · Erbstücke, die mit dem Helden mitwachsen

**Gemeinschaft:** Wochen-Code: alle spielen dieselbe Karte · Bestwerte als Bild teilen (für TikTok) · Fan-Wünsche aus den Kommentaren als „Community-Update“ des Monats

---

## Erfolg messen (ohne Daten zu sammeln)

- **TikTok-Kommentare und Aufrufe** pro Update-Clip – welches Feature kommt am besten an?
- **Kurzumfrage im Spiel** (ein Knopf in den Neuigkeiten: „Was wünschst du dir?“ öffnet eine Vorlage für einen Kommentar)
- Optional später: datensparsame Besucherzählung der Seite, ohne Cookies
