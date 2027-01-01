'use strict';
/* =========================================================
   KLINGENHORT – Neuigkeiten: Changelog und Vorschau
   Bei jedem Update oben einen Eintrag ergänzen und VERSION in
   js/data.js sowie sw.js anheben. k: neu | besser | fix
   ========================================================= */

const CHANGELOG = [
  {
    v: '7.4.0', d: '2027-01-01', t: 'Begleiter-Expeditionen', items: [
      ['neu', 'Expeditionen: Schick deine Begleiter allein in die Endlosen Lande – von 30 Minuten bis 12 Stunden. Sie sind auch unterwegs, wenn das Spiel zu ist, und bringen Gold, Material, Ausrüstung, Eier und sogar Artefakte mit. Du findest sie auf der Weltkarte unter „Mehr“.'],
      ['neu', 'Fünf Routen mit echten Zielen, die jeden Tag wechseln. Fühlt sich dein Begleiter in der Gegend wohl, hat er bessere Chancen und mehr Glück. Große Beutel bringen mehr Fundstücke.'],
      ['neu', 'Reisetagebuch: Lies mit, was dein Begleiter unterwegs anstellt.'],
      ['neu', 'Andenken: zwölf völlig nutzlose, aber liebevoll ausgesuchte Mitbringsel zum Sammeln – vom linken Stiefel bis zur Gurke mit Hut.'],
      ['neu', 'Seltenheits-Zeichen (Einstellungen): Jede Seltenheit hat auf Wunsch auch eine eigene Form, nicht nur eine Farbe – hilfreich bei Farbenblindheit.'],
      ['fix', 'Krieg der Kronen: Soldaten und Söldner bleiben nicht mehr an Hindernissen hängen, sondern gehen außen herum.']
    ]
  },
  {
    v: '7.3.0', d: '2026-12-25', t: 'Krieg der Kronen 7 – Der Splitterthron', items: [
      ['neu', 'Das große Finale der Chronik: Akt 4 öffnet sich ab 32 Kriegssiegen, ab 36 Siegen beginnt die Schlacht um den Splitterthron – Schattenheer, der Schleier und der Hohle König, der die Waffen aller vier Kronen trägt.'],
      ['neu', 'Acht Enden: Besteige den Thron, zerschlag ihn, gib ihn einem der vier Reiche – oder geh einen Weg, den nur Gnade oder nur Urteil öffnet. Jedes Ende hat eine eigene Geschichte und eine kleine dauerhafte Wirkung.'],
      ['neu', 'Kriegsjahre+: Nach deinem ersten Ende wählst du, wie hart der Krieg sein soll. Zehn Stufen – stärkere Feinde, mehr Gold, Kriegsruf und Marken. Und du kannst um den Thron neu kämpfen und ein anderes Ende erleben.'],
      ['neu', 'Wisch-Gesten am Handy: In Menüs mit Reitern einfach nach links oder rechts wischen. Abschaltbar unter Einstellungen → Steuerung.'],
      ['besser', 'In der Steuerung werden lange Knopf-Aufschriften am Handy nicht mehr abgeschnitten.'],
      ['neu', 'Saison 2 läuft: „Wintermantel der Zweiten Saison“ bei Stufe 15 und „Aura der Zweiten Saison“ bei Stufe 30.'],
      ['fix', 'Der Saison-Pass zeigte seit Beginn von Saison 2 bei Stufe 15 und 30 keine Kosmetik. Wer die Stufen schon abgeholt hat, bekommt sie jetzt nachträglich.'],
      ['fix', 'Wer in einer Schlacht von der Kriegskarte fällt und zurückgeht, landet wieder auf der Kriegskarte und verliert keinen Schritt mehr auf der Weltkarte.']
    ]
  },
  {
    v: '7.2.0', d: '2026-12-18', t: 'Krieg der Kronen 6 – Dein Banner', items: [
      ['neu', 'Dein eigenes Banner: Grundfarbe, Saum und Wappenzeichen selbst wählen – du trägst es in jeder Kriegsschlacht auf dem Rücken.'],
      ['neu', 'Söldnertrupp: Wirb vor einer Kriegsschlacht bis zu zwei Kämpfer deiner Seite an (Schwertkämpfer oder Fernkämpfer). Sie kämpfen neben dir und deinem Begleiter.'],
      ['neu', 'Trophäen: Besiegst du einen Hauptmann, bringt der Bannerträger das Feldzeichen durch oder gewinnst du eine Belagerung, eroberst du das Banner des Feindes. Jede Trophäe gibt +3 % Kriegsruf auf jeden Sieg (höchstens +15 %). Auch der Schleier hat ein Banner …'],
      ['neu', 'Chronik der Kronen, Akt 3: drei neue Kapitel ab 20, 24 und 28 Kriegssiegen – sie erzählen anders, je nachdem ob du in Akt 2 Gnade oder Urteil gewählt hast.'],
      ['neu', 'Einhand-Modus (Einstellungen → Steuerung): Dein Held greift von selbst an, sobald ein Gegner in Reichweite ist – du brauchst nur Joystick und Fähigkeiten.']
    ]
  },
  {
    v: '7.1.0', d: '2026-12-11', t: 'Krieg der Kronen 5 – Verrat', items: [
      ['neu', 'Das Schattenkonzil greift ein: In Schlachten kann ein Hinterhalt kommen – Assassinen und Beschwörer der Hohlen Krone fallen über beide Heere her, und über dich.'],
      ['neu', 'Chronik der Kronen, Akt 2 „Verrat“: drei neue Kapitel für alle Reiche, freigeschaltet durch deine Kriegssiege.'],
      ['neu', 'Deine Entscheidung zählt: Gnade oder Urteil für die gefangene Maske – je nach Wahl warnt dich ein Flüstern vor Hinterhalten, oder jeder abgewehrte Hinterhalt bringt Kriegsruf. Auch das letzte Kapitel erzählt anders.'],
      ['neu', 'Wetter und Tageszeit auf dem Schlachtfeld: Regen, Nebel oder Ascheregen, am Tag, am Abend oder in der Nacht. Angekündigter Beschuss bleibt immer gut sichtbar.'],
      ['besser', 'Die Kriegskarte zeigt das Gebiet des Schattenkonzils.'],
      ['fix', 'Beim Auto-Zerlegen heißt es jetzt „+1 Bauteil“ statt „+1 Bauteile“.']
    ]
  },
  {
    v: '7.0.0', d: '2026-12-04', t: 'Krieg der Kronen 4 – Belagerung', items: [
      ['neu', 'Belagerungen: Tippe auf der Kriegskarte eine feindliche Festung an, an die eine Provinz deiner Seite grenzt, und belagere sie.'],
      ['neu', 'Drei Phasen in einer Schlacht: Brich das Tor (nur du kannst es einschlagen, von der Mauer regnet es Pfeile), halte den Burghof und besiege den Feldherrn des Reichs.'],
      ['neu', 'Feldherren als Rivalen: Seraphine, Bjarn Eisenfaust, Thalor Dornhand und Vex Aschenzunge erinnern sich an jede Begegnung und werden nach jeder Belagerung stärker.'],
      ['neu', 'Festungen fallen nie – aber eine gewonnene Belagerung plündert sie: viel Gold, Kriegsruf und Marken, und das Reich verliert eine Provinz neben der Festung.'],
      ['besser', 'Die Chronik der Kronen zeigt deine Bilanz gegen jeden Feldherrn.'],
      ['besser', 'Beute-Filter: neue Möglichkeit „Zerlegen“ – Beute wird gleich zu Bauteilen für die Schmiede.'],
      ['fix', 'Ein laufender Feldzug lässt sich nicht mehr aus Versehen durch einen zweiten ersetzen.']
    ]
  },
  {
    v: '6.9.0', d: '2026-11-27', t: 'Krieg der Kronen 3 – Die Kriegskarte', items: [
      ['neu', 'Die Kriegskarte: 40 Provinzen, jede gehört einem der vier Reiche. Zu finden unter Karte → Mehr → Kriegskarte und in der Chronik der Kronen.'],
      ['neu', 'Die Fronten wandern: Alle drei Stunden ist ein Kriegstag, an dem die Reiche an ihren Grenzen angreifen – auch während du nicht spielst. Der Kriegsbericht erzählt, was passiert ist.'],
      ['neu', 'Feldzüge: Wähle eine Provinz an der Grenze und kämpfe drei Schlachten, um sie für ein Reich zu erobern oder zu halten. Direkt von der Kriegskarte oder in den Kriegsgebieten der Weltkarte.'],
      ['neu', 'Jedes Reich hat eine Festung, die nie fällt – der Krieg endet nie. Alle 30 Kriegstage beginnt ein neues Kriegsjahr. In der Mitte der Karte liegt ein Nebel, den noch niemand erklärt hat …'],
      ['besser', 'Die Kriegsgebiete der Weltkarte liegen jetzt an echten Grenzen der Kriegskarte.'],
      ['besser', 'Leistungs-Modus: höchstens 30 Bilder pro Sekunde – schont den Akku auf älteren Handys.'],
      ['fix', 'Eine verlorene Schlacht zu wiederholen behält jetzt immer denselben Gegner.']
    ]
  },
  {
    v: '6.8.0', d: '2026-11-20', t: 'Krieg der Kronen 2 – Fünf Kronen', items: [
      ['neu', 'Zwei neue Reiche ziehen in den Krieg: die Nordmark (Eisenkrone) mit Axtkämpfern, Schildmaiden, Eisjägern und Schildbrecherin Ragna – und Sylvara (Dornenkrone) mit Dornenwächtern, Waldläuferinnen, Druiden und Waldmeisterin Eryn.'],
      ['neu', 'Neue Kriegsmaschine: die Balliste der Nordmark schießt schwere Bolzen entlang einer Linie am Boden – angekündigt wie jeder Beschuss.'],
      ['neu', 'Jedes Kriegsgebiet ist jetzt eine Front zwischen zwei Reichen. Du wählst eine der beiden Seiten – wer gegen ein Reich gewinnt, verliert dort etwas Kriegsruf.'],
      ['neu', 'Ränge bringen Vorteile: als Hauptmann mehr Gold und Kriegsruf, als Marschall zähere Soldaten, als Kronfeldherr feuert deine Kriegsmaschine öfter.'],
      ['neu', 'Chronik Akt 1: Jedes Reich erzählt seine Geschichte in drei Kapiteln – sie öffnen sich nach 1, 3 und 6 Siegen für dieses Reich. Und irgendwo zwischen den Fronten taucht etwas Violettes auf …'],
      ['besser', 'Die Kriegskasse von Nordmark und Sylvara tauscht Saphire und Smaragde.'],
      ['besser', 'Leistungs-Modus: schaltet jetzt auch den Licht-und-Schatten-Effekt ab – noch flüssiger auf älteren Handys.']
    ]
  },
  {
    v: '6.7.0', d: '2026-11-16', t: 'Saison 1', items: [
      ['neu', 'Saison 1 hat begonnen! Jede Saison dauert sechs Wochen. Du findest sie im Titelmenü und auf der Karte unter „Mehr“.'],
      ['neu', 'Kostenloser Saison-Pass mit 30 Stufen: Sammle Saison-Punkte beim Spielen – Gegner, Bosse, Aufträge und die Endlosen Lande zählen. Jede Stufe bringt eine Belohnung: Gold, Material, Bauteile, Glücksmünzen, Eier, einen Legendären und einen Mythischen Gegenstand.'],
      ['neu', 'Nur in dieser Saison: der „Sturmmantel der Ersten Saison“ bei Stufe 15 und die „Aura der Ersten Saison“ bei Stufe 30.'],
      ['neu', 'Saison-Helden: Jeder neue Held tritt in der Saison an (bei der Erstellung abwählbar). Er startet bei Level 1, sammelt 50 % mehr Saison-Punkte und steht in deiner Saison-Rangliste.'],
      ['besser', 'Auch mit deinen bisherigen Helden sammelst du Saison-Punkte – niemand muss neu anfangen.'],
      ['besser', 'Leistungs-Modus in den Einstellungen: deutlich weniger Funken und Splitter – läuft flüssiger auf älteren Handys und schont den Akku.']
    ]
  },
  {
    v: '6.6.0', d: '2026-11-15', t: 'Krieg der Kronen 1 – Die Front', items: [
      ['neu', 'Kriegsgebiete: Ab Akt 3 liegen auf der Weltkarte Schlachtfelder (gekreuzte Banner). Zwei Heere kämpfen dort wirklich gegeneinander – Aurelien in Gold und Weiß gegen Karth in Rot und Schwarz. Du bist Söldner und wählst vor jeder Schlacht deine Seite.'],
      ['neu', 'Beschuss von den Kriegsmaschinen am Feldrand: Pfeilhagel, Katapultsteine (Krater bleibt, wirft dich zurück) und Magiehagel aus Meteoren (der Boden brennt weiter). Jeder Einschlag wird am Boden angekündigt – raus aus der Fläche, bevor sie sich füllt.'],
      ['neu', 'Deckung: Hinter Schildwall und Wagen und im Graben trifft dich Pfeilhagel gar nicht, Katapult und Meteore nur halb. Ein kleiner Schild über deinem Helden zeigt, dass du gedeckt bist.'],
      ['neu', 'Vier Schlacht-Ziele im Wechsel: Linie halten, die Kriegsmaschine des Feindes erobern oder zerstören, den Bannerträger schützen, den feindlichen Hauptmann besiegen. Bricht die Moral deines Heeres, ist die Schlacht verloren.'],
      ['neu', 'Kriegsbeute: Kriegseisen, Bannerstoff, Marken und Kriegsruf beim Reich, für das du gekämpft hast. Marken tauschst du in der Kriegskasse (Karte → Mehr → Chronik der Kronen).'],
      ['neu', 'Chronik der Kronen – Prolog: Wie der Splitterthron zersprang, fünf Kronen daraus wurden und zwei Werber um deine Klinge streiten. Beginnt bei deinem ersten Kriegsgebiet, nachlesen kannst du ihn in der Chronik.'],
      ['neu', 'Drei Kriegs-Biome in den Endlosen Landen: Schildgraben, Verbrannte Mark und Aschefront. Dort bekämpfen sich Soldaten beider Reiche – und beide greifen dich an. Beschuss fällt auch dort nur mit Ankündigung.'],
      ['neu', 'Neue Aufträge an der Auftragstafel („Gewinne eine Schlacht“, „Besiege Soldaten der Kronen“), fünf Erfolge und ein Handbuch-Kapitel „Krieg der Kronen“.'],
      ['besser', 'Schlachtfelder sehen anders aus als alles bisher: Lagerfeuer und Meteore werfen Licht, Rauch und Funken steigen auf, Krater und Brandflecken bleiben liegen, Banner wehen im Wind – dazu Zelte, Palisaden, Pfeile im Boden. Auf dem Handy bleibt es flüssig; „Ruhiges Bild“ dämpft Wackeln, Blitzen und Funken wie gewohnt.']
    ]
  },
  {
    v: '6.5.0', d: '2026-11-06', t: 'Sturmgipfel', items: [
      ['neu', 'Akt 9: die Sturmgipfel. Über den höchsten Gipfeln tobt ein Gewitter, das nie endet – mit eigener Geschichte, Regen, Wetterleuchten und neuem Gebiet.'],
      ['neu', 'Blitze schlagen im Kampf ein: Ein leuchtender Kreis am Boden warnt dich vor, dann trifft der Blitz alle im Kreis – dich und die Gegner. Lock sie hinein!'],
      ['neu', 'Neuer Boss: Sturmkönig Aerok. Er stürmt mit seiner Klinge an, ruft Sturmharpyien und lässt Blitze rund um dich einschlagen – unter halbem Leben noch mehr.'],
      ['neu', 'Vier neue Blitz-Gegner: Sturmharpyie, Sturmrufer, Donnerzwerg und Blitzgolem – im Sturmgipfel und in den Sturm-Gebieten der Endlosen Lande (Sturmklippen, Himmelsklippen, Splittergebirge).'],
      ['neu', 'Neues Material: Sturmsilber – das wertvollste Material der Gegner. Es fällt bei den Blitz-Gegnern und bei Aerok.'],
      ['besser', 'Die Qual beginnt jetzt mit Akt 10. Bist du schon in der Qual, rückst du einen Akt weiter – deine Qual-Stufe bleibt gleich. Den Sturmgipfel triffst du in der Qual alle neun Akte wieder.'],
      ['besser', 'Vibration in vier Stufen: aus, leicht, normal oder stark (Einstellungen → Steuerung). Blitze in deiner Nähe lassen das Handy rütteln.']
    ]
  },
  {
    v: '6.4.0', d: '2026-10-31', t: 'Aufstieg', items: [
      ['neu', 'Helden steigen jetzt bis Level 100 auf. Die letzten Level sind richtig schwer – Level 100 ist eine echte Leistung. Paragon beginnt erst danach; deine bisherigen Paragon-Punkte bleiben.'],
      ['neu', 'Meister-Talente: Jeder Ast bekommt eine neue Stufe mit Talenten ab Level 30 bis 80 und einem Schlussstein bei Level 90, 95 und 100, der eine Fähigkeit spürbar verändert. 99 Punkte je Klasse – voll erst bei Level 100. Punkte, die du bisher nicht ausgeben konntest, kannst du jetzt verteilen.'],
      ['neu', 'Jedes Level bringt eine Belohnung: Gold, Material, Rohstoffe und Bauteile, alle 5 Level Glücksmünzen, alle 10 Level ein Episches oder Legendäres Teil oder ein Ei, dazu Umhang, Titel und Flügel bei Level 60 bis 90 und die „Aura der Hundert“ bei Level 100. Alles im neuen Reiter AUFSTIEG.'],
      ['neu', 'Begleiter steigen bis Level 150 auf: Ab Level 101 sind sie „Aufgestiegen“ und leuchten, ihr Talentbaum wächst um eine neue Stufe bis 150, und jedes Begleiter-Level bringt eine Belohnung – mit Auren und Titeln bei 110, 125 und 150.'],
      ['besser', 'Die Erfahrungs-Kurve ab Level 30 ist flacher: keine Wand mehr bei Level 35. Level 50 erreichst du deutlich schneller als bisher.']
    ]
  },
  {
    v: '6.3.1', d: '2026-10-31', t: 'Beute-Filter mit mehr Auswahl', items: [
      ['neu', 'Beute nach Marktwert: Stell im Beute-Filter eine Grenze ein (50 bis 500.000 Gold) – was weniger wert ist, wird gleich weggeworfen, verkauft oder liegen gelassen.'],
      ['neu', 'Neue Wahl „Wegwerfen“: Der Gegenstand verschwindet, sobald du darüber läufst – kein Gold, kein Platz im Beutel. Gilt auch in den Endlosen Landen.'],
      ['besser', 'Der Beute-Filter gilt jetzt auch für Seltenes und Episches. Legendär, Set und Mythisch hebst du weiterhin immer auf – ebenso alles, was besser ist als deine Ausrüstung.']
    ]
  },
  {
    v: '6.3.0', d: '2026-10-30', t: 'Aufträge & Ruf', items: [
      ['neu', 'Die Auftragstafel im Versteck: Jeden Tag drei neue Aufträge, jede Woche drei größere – von „Besiege 80 Gegner“ über „Sammle 30 Holz“ und „Ernte zwei Beete“ bis „Bring Beute aus den Endlosen Landen heim“ oder „Besiege einen der Tausend Bosse“. Sie passen zu deinem Level und zu dem, was du schon kannst.'],
      ['neu', 'Belohnungen mit Gold, Glücksmünzen, Material und Bauteilen, manchmal ein Mod oder ein Ei. Einmal am Tag darfst du einen Auftrag gratis neu würfeln. Erfüllte Aufträge verfallen nicht.'],
      ['neu', 'Vier Fraktionen mit Rängen: Orden des Weltentors, Kundschafter der Lande, Handelsgilde und Hüter der Wildnis. Jeder Rang bringt einen Vorteil – mehr Erfahrung, bessere Preise, mehr Ertrag beim Sammeln, Eier, die länger warm bleiben, mehr Beute von Bossen.'],
      ['neu', 'Ruf-Marken und Quartiermeister: Jede Woche neue Tauschangebote je Fraktion – seltene Eier, Mods, seltene Rohstoffe, Leuchtfeuersteine, magische Vögel und ein Titel für deinen Helden.'],
      ['neu', 'Bestes anlegen: Ein Knopf im Charakter legt das Beste aus deinem Beutel an – Mods zählen mit. Daneben „Schlechteres verkaufen“ zum Aufräumen.'],
      ['neu', 'Beute-Filter in den Einstellungen: Gewöhnliches und Magisches aufheben, gleich verkaufen oder liegen lassen. Was besser ist als deine Ausrüstung, hebst du immer auf.'],
      ['besser', 'Elwas Aufträge in den Endlosen Landen zählen jetzt als Ruf bei den Kundschaftern der Lande. Das Handbuch hat ein neues Kapitel „Aufträge und Ruf“.']
    ]
  },
  {
    v: '6.2.1', d: '2026-10-26', t: 'Das Handbuch', items: [
      ['neu', 'Handbuch: Tippe im Hauptmenü auf „?“ – über 300 Einträge zu jeder Funktion, jedem Gegenstand, jedem Material, jedem Gebäude, Biom, Gegner und Begleiter, mit Inhaltsverzeichnis und Suche.'],
      ['neu', 'Zu jedem Material steht, wo du es findest und wofür du es brauchst – zum Beispiel: Wie bekomme ich Eisenholz?'],
      ['neu', 'Das Handbuch öffnest du auch aus der Pause und den Einstellungen, ohne die Welt zu verlassen – auch mitten in den Endlosen Landen. Am PC: F1.'],
      ['besser', 'Fehlt dir an der Werkbank oder beim Ausbauen ein Material, zeigt dir ein „?“ daneben, wo es herkommt.']
    ]
  },
  {
    v: '6.2.0', d: '2026-10-26', t: 'Sammeln & Bauen', items: [
      ['neu', 'Holz, Stein, Fasern, Federn und seltene Rohstoffe wie Eisenholz, Sternholz, Marmor und Obsidian: Fälle Bäume, schlag Steine ab und ernte Pflanzen in den Endlosen Landen – und am Holzplatz und Steinbruch deines Verstecks.'],
      ['neu', 'Felder im Kräutergarten: Pflanze Samen von Flachs bis Sternblume, sie wachsen in echter Zeit – auch während das Spiel zu ist.'],
      ['neu', 'Bauen braucht jetzt Zeit: Ausbauten laufen von 10 Sekunden bis zu 20 Stunden. Wer nicht warten will, beschleunigt mit Gold oder Glücksmünzen. Alle Gebäude haben mehr Stufen, die Schatzkammer sogar 15.'],
      ['neu', 'Sattlerei: größere Taschen – Beutel bis 90 Plätze, Rucksack in den Landen bis 40, mehr Platz in der Begleiter-Tasche. Die Schatzkammer fasst bis zu 400 Gegenstände.'],
      ['neu', 'Sammelbeutel: Gold, Materialien, Edelsteine, Bauteile und Mods nehmen in den Landen keinen Rucksack-Platz mehr weg.'],
      ['neu', 'Magische Vögel aus dem Vogelhaus: Spatz, Taube, Rabe, Eule und Phönixfeder fliegen bis zu 10 Dinge aus den Landen sicher nach Hause.'],
      ['besser', 'Händler, Basar, Werkbank, Schmiede und Juwelier können jetzt auch direkt mit Gegenständen aus dem Lager arbeiten.'],
      ['fix', 'Wer seinen ersten Mod im Basar kauft, sieht jetzt zuerst „Gekauft!“.']
    ]
  },
  {
    v: '6.1.2', d: '2026-10-26', t: 'Besser spielen am PC', items: [
      ['neu', 'Steuerung am PC: Linke Maustaste greift an, rechte rollt, 1 2 3 für die Fähigkeiten, 4 für die Ultimative, 5 für den Trank, WASD zum Laufen. Angriffe und Fähigkeiten zielen auf den Mauszeiger.'],
      ['neu', 'HD-Grafik: Am PC werden Schrift, Licht und Effekte in voller Bildschirmauflösung gezeichnet – die Pixel bleiben gestochen scharf, auch bei 125 % oder 150 % Windows-Skalierung und in 4K. Umschalten: Einstellungen → Grafik.'],
      ['besser', 'Auf großen Bildschirmen sind Spielwelt, Anzeigen und Menüs jetzt deutlich größer. Neuer Knopf „Vollbild“.'],
      ['fix', 'Laptops mit Touchscreen: Die Maus funktioniert jetzt immer – die Handy-Knöpfe erscheinen nur, wenn du wirklich tippst.']
    ]
  },
  {
    v: '6.1.1', d: '2026-10-26', t: 'Bis zum Rand der Welt', items: [
      ['neu', 'Die Endlosen Lande sind jetzt bis zum Rand voller Neuem: 20 Grenzen statt 11 und 26 neue Biome – von der Kristallwüste über Uhrwerk-Ruinen und Titanengräber bis zum Ufer des Nichts. 74 Biome insgesamt.'],
      ['neu', 'Meisterwerkzeuge: Hinter der 11. Grenze brauchst du die zweite Stufe deiner Werkzeuge – Seil II, Eishaken II, Feuermantel II und mehr. Sie schützen auch vor den Gefahren der tiefen Biome.'],
      ['neu', 'Das Ende der Welt: Am Rand stehen Monumente mit einem Wächter. Wer als Erstes dort ankommt, wird reich belohnt.'],
      ['besser', 'Tief draußen sind die Gegner stärker und tragen öfter besondere Eigenschaften.'],
      ['fix', 'Entfernungen wie „770 m“ und „450 Schritte“ brechen nicht mehr mitten im Wort um. Werkzeuge aus Artefakt-Schätzen passen jetzt zur Tiefe.']
    ]
  },
  {
    v: '6.1.0', d: '2026-10-26', t: 'Die Endlosen Lande', items: [
      ['neu', 'Die Verlorenen Lande sind jetzt die Endlosen Lande: eine riesige, feste Welt – für alle Spieler gleich. Vom Weltentor bis zum Rand läufst du 24 Stunden. Unterwegs: 48 Biome, Regionen mit eigenen Namen, Wahrzeichen, Ruinen und Außenposten.'],
      ['neu', 'Nicht jeder Weg ist offen: Schluchten, Flüsse, Lava, Eis, Giftnebel und Finsternis überquerst du nur mit Wegwerkzeugen wie Seil, Eishaken oder Feuermantel. Sie liegen in bewachten Horten.'],
      ['neu', 'Leuchtfeuer: Setze bis zu 12 Checkpoints. Sie speichern deine Karte, sind Startpunkt für den nächsten Ausflug und ein sicherer Ausgang. Stirbst du, vergisst du alles, was du seit dem letzten Leuchtfeuer entdeckt hast.'],
      ['neu', '1200 Bosse – von leicht bis fast unmöglich, mit 29 Mechaniken, die sich vorher ankündigen. Der Boss-Kodex sammelt Trophäen, die dich dauerhaft stärker machen. Besiegte Bosse kehren nach 3 Tagen zurück.'],
      ['neu', 'Über 5000 Artefakte in 830 Geschichten: Jedes Fundstück erzählt ein Stück und verrät, wo das nächste liegt. Am Ende wartet ein versiegelter Schatz. Dazu 35 mystische Begegnungen – von der Sphinx bis zum Feenring.'],
      ['neu', 'Kreaturen: 77 Arten, Monster-Eier, Zucht mit Genen, 16 Mischformen und seltene Mutationen. Begleiter bekommen Ausrüstung, Talente und Zauber.'],
      ['neu', 'Mods: Runen, Glyphen, Essenzen, Kerne und Prägungen in den Mod-Plätzen deiner Gegenstände, 36 geheime Resonanzen, dazu Umschmieden, Veredeln und Extrahieren in der Werkbank.'],
      ['besser', 'Tag und Nacht in den Landen statt Zeitdruck: Nachts jagen dich gefährlichere Monster.'],
      ['besser', 'Beim Verschenken reisen Mods und veredelte Werte mit dem Gegenstand.'],
      ['fix', 'Der Countdown am Ausgang läuft jetzt in echter Zeit.']
    ]
  },
  {
    v: '6.0.0', d: '2026-10-25', t: 'Die Verlorenen Lande', items: [
      ['neu', 'Die Verlorenen Lande: Durch das Weltentor in deinem Versteck betrittst du eine riesige, jedes Mal neue Freiwelt. Die beste Beute des Spiels liegt hier – in Truhen, Verstecken, Erzadern und bei gefallenen Abenteurern, immer an anderen Orten.'],
      ['neu', 'Hohes Risiko: Was du findest, gehört dir erst, wenn du durch einen Ausgang entkommst. Stirbst du, ist alles verloren, was du angelegt und im Rucksack hast – du wachst im Versteck auf.'],
      ['neu', 'Dein Begleiter ist ein mystisches Wesen: Was in seiner Tasche liegt, bringt er dir beim Tod nach Hause. Danach ist er verletzt und braucht Ruhe.'],
      ['neu', 'Zufällige Bosse ziehen durch die Lande. Traust du dir den Kampf nicht zu, lauf weg! Dazu Händler, die tauschen, Auftraggeber mit Missionen, Rivalen, die selbst plündern, und Weltstufen bis in den Abgrund.'],
      ['neu', 'Begleiter schlüpfen jetzt aus Eiern: Im Brutnest wärmst, fütterst und streichelst du sie, bis sie schlüpfen – das kann bei seltenen Eiern Tage dauern. 24 Kreaturen in sieben Seltenheiten, von der Feldmaus bis zur Weltenschlange.'],
      ['neu', 'Dein erstes Ei bekommst du vom ersten Boss der Geschichte. Weitere findest du in den Verlorenen Landen, in Truhen, bei Bossen und im Basar.'],
      ['neu', 'Basar: Kaufe Angebote, verkaufe an Händlerin Hedda oder stelle deine Beute in Auktionen ein und biete selbst mit. Jeder Gegenstand zeigt jetzt seinen Marktwert.'],
      ['neu', 'Jeder Gegenstand sieht anders aus: Material und Seltenheit erkennst du auf einen Blick, Legenden, Set-Teile und Mythisches haben eigene Formen und Farben.'],
      ['neu', 'Auren: Legendäre und mythische Gegenstände und volle Sets umgeben deinen Helden mit Leuchten, Flammen, Frost, Blitzen oder Funken.'],
      ['besser', 'Die Schmiede ist aufgeräumt: nur noch vier Bereiche – Verbessern, Schmieden, Zerlegen und Werkstatt. Dein Meisterwerk entsteht Schritt für Schritt, mit Vorschau und Hilfe zu jedem Begriff.'],
      ['besser', 'Bestehende Begleiter bleiben dir erhalten.']
    ]
  },
  {
    v: '5.0.1', d: '2026-10-25', t: 'Die Glücksrolle', items: [
      ['neu', 'Glücksrolle: Wie beim Case-Opening rauscht eine Reihe Belohnungen vorbei, wird langsamer und bleibt auf deinem Gewinn stehen. Antippen überspringt.'],
      ['neu', 'Auch die Schicksalstruhen öffnen sich jetzt mit der Rolle.'],
      ['besser', 'Reiner Zufall: Es gibt keine Garantie nach einer bestimmten Zahl von Drehungen mehr – Mythisch kann bei jedem Dreh kommen. Die Chancen stehen direkt unter der Rolle.'],
      ['besser', 'Glückstempel Stufe 2 macht Glücksmünzen im Münztausch 25 % günstiger.'],
      ['fix', 'Beim Tauschen werden Bauteile mit richtigem Namen und Bild angezeigt.']
    ]
  },
  {
    v: '5.0.0', d: '2026-10-25', t: 'Meisterwerk', items: [
      ['neu', 'Begleiter: Glutdrache, Geisterkatze, Goldkäfer, Frosteule, Giftnatter und Sturmfunke kämpfen an deiner Seite, sammeln Beute ein und wachsen mit dir – von Level 1 bis 100, in sechs Entwicklungsstufen bis zur mythischen Form.'],
      ['neu', 'Jeder bekommt einen Begleiter geschenkt. Weitere schlüpfen aus Eiern von Bossen und aus der Drachentruhe – in vielen Farben und als seltene schillernde Exemplare.'],
      ['neu', 'Elemente: Feuer, Frost, Blitz, Gift, Licht und Schatten. Triff Gegner an ihrer Schwäche für 50 % mehr Schaden – Rüstungen mit Element schützen dich.'],
      ['neu', 'Schmiede der Meister: Sammle Bauteile in zehn Stufen, verbinde drei zu einem besseren und schmiede daraus dein eigenes Meisterwerk. Die Schmiedemeisterschaft wächst bis Level 100.'],
      ['neu', 'Zerlegen: Alte Gegenstände werden zu Bauteilen und Materialien.'],
      ['neu', 'Meisterschaft: Jede Fähigkeit wird durch Benutzen stärker – bis Level 50 mit sechs Rängen. Jeder Rang sieht anders aus, ganz oben golden.'],
      ['neu', 'Tauschen: Verschenke Gegenstände, Materialien und Begleiter per Code oder Link an Freunde. Die Tauschhändlerin hat jeden Tag neue Angebote.'],
      ['neu', 'Aussehen: Am Spiegel wählst du das Aussehen deiner Waffe und Rüstung aus deiner Sammlung – die Werte bleiben gleich.'],
      ['besser', 'Heldenbilder zeigen jetzt auch die Waffe.']
    ]
  },
  {
    v: '4.3.1', d: '2026-10-25', t: 'Langer Weg nach oben', items: [
      ['besser', 'Aufsteigen dauert länger: Alle Talente hast du erst nach dem Ende der Geschichte voll, Level 50 ist ein Ziel für das Endgame.'],
      ['besser', 'Dafür bringt jedes Level mehr Lebenspunkte und Schaden – die Kämpfe unterwegs bleiben fair.'],
      ['besser', 'Seltene Beute ist wieder etwas Besonderes: Selten, Episch, Legendär und Set-Teile fallen deutlich seltener. Bosse, Champions und Truhen bleiben die besten Quellen.']
    ]
  },
  {
    v: '4.3.0', d: '2026-10-25', t: 'Sechs Sprachen', items: [
      ['neu', 'Klingenhort spricht jetzt sechs Sprachen: Deutsch, Englisch, Türkisch, Spanisch, Italienisch und Französisch.'],
      ['neu', 'Das Spiel startet in der Sprache deines Handys. Wechseln geht jederzeit über 🌐 im Titelmenü oder in den Einstellungen – dein Spielstand bleibt erhalten.'],
      ['besser', 'Zahlen und Daten erscheinen im Format deiner Sprache.'],
      ['fix', 'Lange Hinweise rutschen nicht mehr über den Bildschirmrand hinaus.']
    ]
  },
  {
    v: '4.2.0', d: '2026-10-25', t: 'Wochen-Ereignisse', items: [
      ['neu', 'Jede Woche gilt eine neue Regel für alle: Goldrausch, Blutmond, Drachenwoche, Glückswoche oder Schmiedewoche. Wechsel ist immer montags.'],
      ['neu', 'Goldrausch bringt 50 % mehr Gold, im Blutmond tauchen doppelt so viele Elite-Gegner auf – mit 30 % mehr Beute.'],
      ['neu', 'In der Drachenwoche fallen viel mehr Drachenschuppen und Jungdrachen streifen durch die Gebiete.'],
      ['neu', 'In der Glückswoche gibt es jeden Tag einen Gratis-Dreh am Glücksrad, in der Schmiedewoche ist Aufwerten 40 % günstiger.'],
      ['besser', 'Titelmenü und Weltkarte zeigen das aktuelle Ereignis, wie lange es noch läuft und was nächste Woche kommt.'],
      ['besser', 'Einstellungen: große Schrift für alle Menüs, Bildschirm-Wackeln und Blitzen lassen sich abschalten.']
    ]
  },
  {
    v: '4.1.0', d: '2026-10-25', t: 'Das Handy-Update', items: [
      ['neu', 'Hochformat: Klingenhort lässt sich jetzt auch hochkant spielen – Menüs, Weltkarte und Kämpfe. Drehen ist kein Muss mehr.'],
      ['neu', 'Eigene Knopf-Anordnung für Hoch- und Querformat. Der Editor speichert beide getrennt.'],
      ['neu', 'Neuigkeiten: Hier siehst du ab sofort jedes Update und was als Nächstes kommt.'],
      ['besser', 'Wichtige Knöpfe wie Zurück, Betreten oder Aufwerten bleiben immer unten sichtbar – kein Suchen mehr.'],
      ['besser', 'Charakter, Werkbank und Schatzkammer zeigen Gegenstand und Details nebeneinander.'],
      ['besser', 'Größere Knöpfe, Reiter und Farbfelder, besser lesbare Schrift auf kleinen Bildschirmen.'],
      ['besser', 'Weltkarte: Ort antippen zeigt ihn direkt auf der Karte, zweites Antippen betritt ihn.'],
      ['besser', 'Hinweise erscheinen oben und verdecken keine Knöpfe mehr.'],
      ['fix', 'iPhone: Wer das Handy nicht drehen konnte (Ausrichtungssperre oder TikTok-Browser), blieb beim Hinweis „Handy quer drehen“ hängen. Der Hinweis ist weg – es geht jetzt auch hochkant.'],
      ['besser', 'Im TikTok-, Instagram- oder Facebook-Browser erklärt ein Hinweis, wie du Klingenhort im richtigen Browser öffnest.'],
      ['besser', 'Touch-Knöpfe halten auf dem iPhone sicher Abstand zu Notch und Home-Balken.'],
      ['fix', 'Das Spiel hält nicht mehr an, wenn das Handy gedreht wird.']
    ]
  },
  {
    v: '4.0.1', d: '2026-10-25', t: 'Bosse im Rampenlicht', items: [
      ['besser', 'Bosse tragen einen pulsierenden Umriss in ihrer Farbe.'],
      ['fix', 'Todesritter Varkas war auf dunklem Boden kaum zu sehen.']
    ]
  },
  {
    v: '4.0.0', d: '2026-10-25', t: 'Das Versteck', items: [
      ['neu', 'Begehbares Versteck mit 12 Stationen, Händlern und Ausbaustufen.'],
      ['neu', 'Verschmelzen: zwei Gegenstände werden einer – mit Chance auf Mythisch.'],
      ['neu', 'Glückstempel mit Glücksrad, Schicksalstruhen, Flügeln, Auren und Umhängen.'],
      ['neu', 'Charakter-Editor: 11 Körper, Haare, Haut, Umhänge – jederzeit im Spiegel änderbar.'],
      ['neu', '8 Materialien von Eisen bis Ätherium und 27 Waffenformen mit eigener Grafik.'],
      ['neu', '46 Gegner, 8 Bosse mit eigener Geschichte, Ereignisse, Rätsel und Champions.'],
      ['neu', 'Frei verschiebbare Touch-Knöpfe, Joystick fest oder schwebend, Trank-Modus „Halten“.'],
      ['fix', 'Beim Rollen wurde manchmal aus Versehen ein Trank getrunken.']
    ]
  },
  {
    v: '3.0.2', d: '2026-10-25', t: 'Selbst-Update', items: [
      ['besser', 'Die installierte App holt sich neue Versionen jetzt selbst.']
    ]
  },
  {
    v: '3.0.1', d: '2026-10-25', t: 'Sichere Spielstände', items: [
      ['fix', 'Alte Spielstände werden robuster übernommen, klarere Meldung bei Startfehlern.']
    ]
  },
  {
    v: '3.0.0', d: '2026-10-25', t: 'Klassen & Weltkarte', items: [
      ['neu', 'Vier Klassen mit Talentbäumen, Werkbank, Weltkarte mit Wegen und das Endgame mit Qual-Stufen.']
    ]
  },
  {
    v: '1.0.0', d: '2026-10-25', t: 'Der Anfang', items: [
      ['neu', 'Klingenhort als installierbare App – offline spielbar.']
    ]
  }
];

// Vorschau: was in den nächsten Wochen kommt (Version, Text – siehe ROADMAP.md)
const COMING = [
  ['7.5', 'Der Abgrund: ein endloser Turm mit Bestwert für jede Klasse'],
  ['7.6', 'Neue Klasse: Nekromant – Skelette, Knochenspeer, Leichenexplosion und die Armee der Toten'],
  ['7.7', 'Legendäre Kräfte 2.0: neue legendäre und mythische Kräfte, die mit Resonanzen zusammenspielen'],
  ['7.8', 'Element-Reaktionen: Dampfexplosion, Giftwolke, Frostbruch – wenn Elemente aufeinandertreffen']
];

const NEWS_KIND = { neu: [_t('NEU'), '#79c24e'], besser: [_t('BESSER'), '#57a7d6'], fix: [_t('BEHOBEN'), '#e8b04a'] };
// Ungesehene Neuigkeiten: Version des Spielstands ist älter als die aktuelle
function newsUnseen() { return !!(SAVE && SAVE.meta.seenVer && SAVE.meta.seenVer !== VERSION); }
function newsSeen() { if (SAVE && SAVE.meta.seenVer !== VERSION) { SAVE.meta.seenVer = VERSION; persist(); } }
function newsHTML() {
  const seen = SAVE.meta.seenVer;
  let h = '';
  CHANGELOG.forEach((E, i) => {
    const fresh = seen && seen !== VERSION && verNewer(E.v, seen);
    const date = new Date(E.d + 'T12:00').toLocaleDateString(LOCALE);
    h += `<details class="news"${i === 0 || fresh ? ' open' : ''}><summary><b>${E.v}</b> ${esc(E.t)}<small>${date}${fresh ? ' · <span style="color:var(--moss)">' + _t('NEU FÜR DICH') + '</span>' : ''}</small></summary><ul>${E.items.map(([k, t]) => `<li><span class="nk" style="--c:${NEWS_KIND[k][1]}">${NEWS_KIND[k][0]}</span>${esc(t)}</li>`).join('')}</ul></details>`;
  });
  return h;
}
function verNewer(a, b) { const x = a.split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); } return false; }
function showNews(back) {
  newsBack = back || 'title';
  const html = `<div class="head"><h2>${_t('NEUIGKEITEN')}</h2><div class="hbtns"><span class="pill dim">${_t('VERSION {v}', { v: VERSION })}</span><button class="btn alt sm" data-act="newsback">${_t('Zurück')}</button></div></div>
  <div class="newsgrid"><div>${newsHTML()}</div>
  <div class="box"><h3 style="margin-top:0">${_t('DEMNÄCHST')}</h3>${COMING.map(([v, t]) => `<div class="soon"><b>${_t('Update {v}', { v })}</b>${esc(t)}</div>`).join('')}<p class="sub" style="font-size:16px;margin-bottom:0">${_t('Klingenhort wird jede Woche erweitert. Die installierte App aktualisiert sich von selbst.')}</p></div></div>`;
  newsSeen();
  showOverlay(html, true);
}
let newsBack = 'title';
