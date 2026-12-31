<p align="center">
  <img src="../site/img/logo.png" width="120" height="120" alt="Exilewright-Logo">
</p>

<h1 align="center">Exilewright</h1>

<p align="center">
  <b>Ein kostenloser Build-Planer für Path of Exile 2 (PoE2), mit DPS-Rechner und 3D-Simulator, für Windows und macOS.</b><br>
  Plane Passivbaum, Ausrüstung, Gemmen und Unterstützungen mit den Zahlen des Spiels und probiere den Build dann gegen die Monster des Spiels aus. Mit Optimierer, Preisprüfung über dem Spiel und einem Editor für Gegenstandsfilter.
</p>

<p align="center">
  <a href="https://github.com/mrtinotano/Exilewright/releases/latest"><img src="https://img.shields.io/github/v/release/mrtinotano/Exilewright?style=flat-square&label=version&color=d8b46a" alt="Neueste Version"></a>
  <img src="https://img.shields.io/endpoint?url=https%3A%2F%2Fmrtinotano.github.io%2FExilewright%2Fdownloads.json&style=flat-square" alt="Downloads">
  <img src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS-4a4a4a?style=flat-square" alt="Windows und macOS">
  <img src="https://img.shields.io/badge/languages-11-4a4a4a?style=flat-square" alt="Elf Sprachen">
  <a href="../LICENSE"><img src="https://img.shields.io/github/license/mrtinotano/Exilewright?style=flat-square&color=4a4a4a" alt="MIT-Lizenz"></a>
  <a href="https://ko-fi.com/adriamartin"><img src="https://img.shields.io/badge/Ko--fi-support%20the%20project-FF5E5B?style=flat-square&logo=ko-fi&logoColor=white" alt="Auf Ko-fi unterstützen"></a>
</p>

<p align="center">
  <a href="../README.md">English</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.pt.md">Português</a> ·
  <a href="README.fr.md">Français</a> ·
  <b>Deutsch</b> ·
  <a href="README.ru.md">Русский</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.ko.md">한국어</a> ·
  <a href="README.th.md">ไทย</a> ·
  <a href="README.zh.md">繁體中文</a> ·
  <a href="README.tr.md">Türkçe</a>
</p>

<p align="center">
  <a href="https://mrtinotano.github.io/Exilewright/"><b>Website</b></a> ·
  <a href="https://github.com/mrtinotano/Exilewright/releases"><b>Download</b></a> ·
  <a href="https://github.com/mrtinotano/Exilewright/issues/new/choose">Fehler melden</a> ·
  <a href="https://ko-fi.com/adriamartin">Spenden</a>
</p>

<p align="center">
  <img src="../site/media/sim.webp" width="860" alt="Der Simulator: eine Monstergruppe stürmt heran und trifft auf Feuermauer, Komet und Eisnova">
</p>

## Highlights
- **Einen Build planen:** Passivbaum, Aszendenz, Ausrüstung, Fertigkeiten und Unterstützungen, mit den Zahlen, die das Spiel verwendet.
- **Ihn optimieren:** Gib deine Passivpunkte aus, wähle Unterstützungen und finde auf der Handelsseite Ausrüstung für den gewünschten Wert.
- **In 3D ausprobieren:** ein Simulator, der deinen Build gegen die Monster des Spiels antreten lässt, mit den Fertigkeitseffekten des Spiels.
- **Werkzeuge zum Spielen:** ein Ausrüstungsvergleich und eine Preisprüfung über dem Spiel sowie ein Editor für Gegenstandsfilter.
- **In den elf Sprachen des Spiels:** English, Español, Português, Français, Deutsch, Русский, 日本語, 한국어, ไทย,
  繁體中文 und Türkçe, mit den Begriffen des Spiels.
- **Privat:** kein Konto, keine Telemetrie; deine Builds bleiben auf deinem Computer.

Jede Zahl stammt aus den Spieldaten selbst (siehe `poe2_data/README.md`).

Von Fans gemacht, ohne Verbindung zu Grinding Gear Games und nicht von ihnen unterstützt. Path of Exile, seine Daten und Bilder sind (c)
Grinding Gear Games; die Werte der Unterstützungen stammen aus Path of Building Community (MIT). Siehe `LICENSE` und `NOTICE.md`.

> **Frühe Version.** Exilewright ist ein junges Werkzeug: Manches funktioniert noch nicht ganz richtig und manche Zahlen
> können danebenliegen. Es wird so schnell wie möglich verbessert. Wenn dir etwas falsch vorkommt,
> [eröffne bitte ein Issue](https://github.com/mrtinotano/Exilewright/issues/new/choose).

## Inhalt
- [Installation](#installation)
- [Der Planer](#der-planer)
- [Import und Export](#import-und-export)
- [Optimierer](#optimierer)
- [Build-Ersteller](#build-ersteller)
- [KI-Chat](#ki-chat)
- [Über dem Spiel: Ausrüstungsvergleich und Preisprüfung](#über-dem-spiel-ausrüstungsvergleich-und-preisprüfung)
- [Gegenstandsfilter](#gegenstandsfilter)
- [Simulator](#simulator)
- [Einstellungen](#einstellungen)
- [Datenschutz](#datenschutz)
- [Feedback](#feedback)
- [Für Entwickler](#für-entwickler)
- [Unterstützung](#unterstützung)

## Installation
| Windows | macOS |
|---|---|
| [**Exilewright-setup.exe herunterladen**](https://github.com/mrtinotano/Exilewright/releases) | [**Exilewright.dmg herunterladen**](https://github.com/mrtinotano/Exilewright/releases) |

**Windows**
1. Lade **Exilewright-setup.exe** von den [Releases](https://github.com/mrtinotano/Exilewright/releases/latest) herunter.
2. Führe die Datei aus. Es sind keine Administratorrechte nötig, und Exilewright wird dem Startmenü hinzugefügt.

Windows warnt möglicherweise, die App sei nicht bekannt, weil sie nicht signiert ist: „Weitere Informationen“ → „Trotzdem ausführen“.
Aus demselben Grund solltest du sie nur von den Releases dieses Repositorys herunterladen (die Schaltflächen der [Website](https://mrtinotano.github.io/Exilewright/)
laden dieselben Dateien von dort herunter): Eine Kopie von anderswo lässt sich nicht vom Original unterscheiden
(siehe [SECURITY.md](../SECURITY.md)).

**macOS**
1. Lade **Exilewright.dmg** von den [Releases](https://github.com/mrtinotano/Exilewright/releases/latest) herunter.
2. Öffne die Datei und ziehe Exilewright auf „Programme“. Die App ist von Apple signiert und notarisiert.

Unter macOS liegen deine Builds in `~/Library/Application Support/Exilewright`; das Fenster über dem Spiel, der Start
mit dem System und der Path-of-Building-2-Import deines Kontos gibt es nur unter Windows.

- Die App öffnet sich in einem eigenen Fenster (WebView2, Teil von Windows), in der Größe und an der Stelle, die sie zuletzt hatte.
- Deine Builds und Einstellungen liegen in `%LOCALAPPDATA%\Exilewright`.
- **Updates:** Beim Öffnen und wenn ihr Fenster wieder in den Vordergrund kommt (höchstens alle 30 Sekunden) sucht sie nach einer
  neueren Version. Die obere Leiste weist dann darauf hin, mit einer Schaltfläche, die sie herunterlädt und installiert; die App schließt sich
  und öffnet sich von selbst wieder.

## Der Planer
**Charakterfenster** (links)
- Die Stufe steigt mit dem Baum, ein Passivpunkt pro Stufe. Ein echter Charakter hat zusätzlich die Punkte aus Quests, also
  gib seine Stufe ein (ein aus Path of Building 2 importierter Build bringt seine eigene mit).
- Elementarwiderstände tragen den Malus des Spiels für die Gebietsstufe (anfangs keinen, -60 % ab Stufe 65), angenommen als
  Stufe des Charakters.
- **Kampagnenbelohnungen** listet auf, was Quests dauerhaft an einem Charakter hinterlassen (+100 Wille, Widerstände, die Schrein-Wahl
  ...), gezählt ab der Stufe des jeweiligen Gebiets.
- Aura-Fertigkeiten (die Reinheiten, Disziplin) gewähren ihre Widerstände und ihren Energieschild mit der Stufe ihrer Gemme.

**Passivbaum**: die Klassen- und Aszendenzbäume, mit den Punkten für jedes der beiden Waffensets des Spiels. Fahre mit dem Mauszeiger über ein
Passiv, um zu sehen, was es ändert, bevor du es nimmst; suche eines nach Namen.

<p align="center"><img src="../site/media/tree.webp" width="820" alt="Den Passivbaum durchsuchen und sehen, was ein Passiv hinzufügt"></p>

<p align="center"><img src="../site/media/items.webp" width="820" alt="Einen im Spiel kopierten Gegenstand einfügen und sehen, was er hinzufügt"></p>

**Ausrüstung**: eine Charakterpuppe wie im Inventar des Spiels.
- Im Spiel mit Strg+C kopierte Gegenstände lassen sich einfügen.
- Die zwei Waffensets (Reiter I und II): Die Werte folgen dem Set in der Hand, und eine Zweihandwaffe erscheint in beiden Händen.

<p align="center"><img src="../site/media/skills.webp" width="820" alt="Fertigkeitsgemmen mit ihren Unterstützungen und den Zahlen jeder Fertigkeit"></p>

**Fertigkeiten**: Fertigkeitsgemmen und ihre Unterstützungen, wie im Spiel.
- Unterstützungen gehen nur dorthin, wo das Spiel sie erlaubt (Fertigkeitstypen, je eine pro Familie, Kapazität für Unterstützungsgemmen aus Attributen),
  und jede wirkt auf die Teile einer Gemme, die sie unterstützen kann.
- Gemmenqualität funktioniert wie im Spiel, einschließlich der alternativen Qualitäten des Gemmling-Legionärs.
- Jede Gemme wird mit Waffenset I, II oder beiden benutzt, wie im Spiel bei „Benutzt mit Waffenset:“.
- Dauerhafte Gemmen haben ein Kästchen „Aktiviert“, wie im Spiel.
- Eine Fertigkeit, die die Waffe in der Hand nicht nutzen kann, zeigt ihre Zahlen mit dieser Waffe und den Grund; sie erhält keinen DPS.
- Fertigkeiten, die andere Fertigkeiten auslösen (Schrei der Ahnen, Zaubern bei X ...), bekommen im Detailfenster für jede ausgelöste
  Fertigkeit einen eigenen Reiter.

## Import und Export
Beides findest du in der oberen Leiste.

- **Codes und Links von Path of Building 2:** pobb.in, poe.ninja, Maxroll und poe2db; pastebin und rentry zum Importieren.
- **In Path of Building 2 gespeicherte Builds** auf demselben Computer. Um einen Charakter deines Kontos zu übernehmen, importiere ihn
  dort, speichere ihn und wähle ihn unter „Importieren“ aus.
- Ein Import listet die Fertigkeiten in der Reihenfolge des Fertigkeitsfensters des Spiels auf, mit den Angriffen, die deine Waffen geben (Streitkolben-Schlag,
  die Granate einer Kanone ...), im jeweiligen Waffenset.
- **JSON-Dateien**, um Builds zwischen Computern zu übertragen.
- **.build-Datei für das Spiel** (Exportieren): speichert den Build für den Build-Planer im Spiel (0.5+, in
  `Documents/My Games/Path of Exile 2/BuildPlanner`): Baum, Aszendenz und Gemmen mit Unterstützungen. Gemmenstufen und Ausrüstung
  werden als Notizen übernommen, da das Format dafür keine Felder hat.

## Optimierer
<p align="center"><img src="../site/media/optimizer.webp" width="820" alt="Der Optimierer verteilt die Passivpunkte für den Schaden einer Fertigkeit"></p>

Ein eigener Reiter. Er arbeitet am Build auf dem Bildschirm für ein Ziel: Schaden oder Einsätze pro Sekunde einer Fertigkeit, Widerstandsfähigkeit, Leben,
Energieschild, Rüstung, Ausweichen, Widerstände ...

- **Passivbaum:** gibt die Punkte für die Passive aus, die das Ziel am stärksten verbessern, ausgehend vom aktuellen Baum oder vom
  Start der Klasse. Er findet gute Wege, keinen bewiesen besten, und zählt nur, was der Planer berechnet
  (die zehn Schlüsselsteine, die er ganz berechnen kann, und bedingte Effekte, solange ihre Bedingungen im Reiter
  Fertigkeiten angehakt sind).
- **Unterstützungsgemmen:** probiert jede Unterstützung durch, die die Fertigkeit aufnehmen kann, einzeln und zusammen, im Rahmen der Regeln des Spiels.
- **Ausrüstung auf der Handelsseite:** ermittelt, was jeder Modifikator eines Platzes wert ist, durchsucht die offizielle Handelsseite und
  sortiert die gefundenen Gegenstände danach, was sie am Build ändern.
  - Ohne Anmeldung nimmt die Seite nur einfache Suchen an, daher fragt die App nach den Gegenständen mit dem höchsten Wert bei jedem der
    besten Modifikatoren. Die gewichtete Suche, die Path of Building erzeugt, öffnet sich mit einem Link auf der Seite.
  - Oder **Gewählte Modifikatoren:** Der Gegenstand muss jeden Modifikator haben, den du wählst, jeweils mit mindestens dem eingegebenen Wert. Der
    Reiter „Ausrüstung“ bietet dasselbe unter einem Gegenstand.
  - Die App hält die Anfragegrenzen der Seite ein, daher dauert eine Suche ein paar Sekunden.

## Build-Ersteller
<p align="center"><img src="../site/media/maker.webp" width="820" alt="Der Build-Ersteller baut einen Duellanten um Verbluten und Geladener Schlag"></p>

Ein eigener Reiter. Er erstellt einen ganz neuen Charakter um die Fertigkeiten, die du angibst:

- **Fertigkeiten:** eine oder mehrere, in jeder der elf Sprachen eingegeben. Jede Fertigkeit, die Schaden verursacht,
  bekommt ihre eigenen Unterstützungen; der Passivbaum und die Ausrüstung erhöhen den Schaden aller, gleich gewichtet,
  und die Widerstandsfähigkeit des Charakters.
- **Klasse und Aszendenz:** wähle eine, nur eine Klasse (er probiert jede ihrer Aszendenzen und behält die beste) oder
  überlass es den Fertigkeiten.
- **Der Rest wird berechnet:** die Waffe, mit der alle Fertigkeiten nutzbar sind und die ihnen den meisten Schaden
  bringt, der Passivbaum und die Aszendenzpunkte, Ausrüstung, Juwelen und Geist-Buffs. Reicht
  das Mana einer Fertigkeit nicht, sagt der Build es.
- **Im Simulator getestet:** der Build räumt dort eine Karte voller Monster samt Boss. Was der Test zeigt (wie viel davon
  Laufen ist, welche Beeinträchtigungen seine Treffer wirklich halten), fließt in Baum und Ausrüstung ein, und eine
  Unterstützung, ein Buff oder eine zweite Fertigkeit, mit der er schneller räumt, ohne öfter zu sterben, wird übernommen.
- **Überrasch mich!** macht dasselbe um eine zufällige Fertigkeit, mit der Klasse, die zu ihr passt.
- **Er erklärt den Build:** wie man ihn spielt (die Fertigkeiten, die Dauereffekte, die Bewegung, sein Schaden und
  seine Zahlen) und warum jede Entscheidung: die verglichenen Waffen, jede ausprobierte Aszendenz, die Passiven, die
  am meisten bringen, jede Unterstützung nach dem, was sie hinzufügt. Wird beim Erstellen gezeigt und in den Notizen
  des Builds gespeichert.
- Es dauert ein paar Minuten, mit mehreren Fertigkeiten länger (etwa zehn für zwei). Das Ergebnis ist ein neuer Build,
  gespeichert und geöffnet: dein bisheriger bleibt unverändert.

## KI-Chat
<p align="center"><img src="../site/media/chat.webp" width="820" alt="Claude Code füllt die zwei freien Fassungen von Zerfleischen mit den Unterstützungen, die ihm am meisten Schaden bringen"></p>

Ein eigener Reiter, um mit einer KI deiner Wahl über den geöffneten Build zu sprechen. Mit jeder Nachricht bekommt sie
den Build so, wie ihn der Planer beschreibt: Klasse und Aszendenz, Passive, Fertigkeiten und Unterstützungen, die
Ausrüstung mit ihren Modifikatoren und die Zahlen des Planers.

- **Auf diesem Computer:** ein eigener Modellserver, Ollama oder LM Studio. Nichts verlässt den Computer.
- **Mit einem API-Schlüssel:** Claude (Anthropic), ChatGPT (OpenAI) oder Gemini (Google). Der Anbieter rechnet über
  deinen Schlüssel ab; der Schlüssel wird nur auf diesem Computer gespeichert und nur an diesen Anbieter gesendet.
- **Mit deinem Abo:** Claude Code (Claude Pro / Max / Ultra) oder Codex (ChatGPT Plus / Pro), das eigene Programm des
  Anbieters, das du installierst und bei dem du dich in einem Terminal anmeldest. Die App gibt ihm nur deine
  Nachrichten: Claude Code läuft mit allen Werkzeugen ausgeschaltet, Codex in seiner schreibgeschützten Sandbox in
  einem leeren Ordner.
- **Sie ändert den Build, wenn du sie darum bittest:** Passive mit ihrem Weg von dem, was du hast, Klasse und
  Aszendenz, Fertigkeiten und Unterstützungen, Ausrüstung per Name oder per Text aus dem Spiel. Jede Änderung wird wie
  deine eigenen Klicks geprüft, und jede Runde davon ist ein Schritt von Rückgängig (Strg+Z).
- **Sie stellt Gegenstände her und vergleicht:** einen seltenen oder magischen Gegenstand mit den Modifikatoren, die
  seine Basis haben kann, mit dem besten Wert; zum Auswählen probiert sie eine Änderung aus und liest danach die Zahlen
  des Planers.
- **Was sie verbraucht:** Jede Antwort zeigt ihre Tokens; mit API-Schlüssel ungefähr, was sie zum Listenpreis des
  Anbieters gekostet hat; mit deinem Abo, wie viel der Limits verbraucht ist und wann sie sich erneuern. **Stoppen**
  beendet eine Antwort mittendrin.
- **Verlauf:** Jedes Gespräch wird auf diesem Computer gespeichert, um es wieder zu öffnen und fortzusetzen oder es zu
  löschen, wenn du es nicht mehr brauchst.
- Was die KI über das Spiel weiß, stammt aus ihrem eigenen Training und kann veraltet sein; die Zahlen des Builds
  kommen vom Planer.

**So verbindest du ihn** ([Schritt für Schritt auf der Website](https://mrtinotano.github.io/Exilewright/de/#ai-chat)):
1. **Auf diesem Computer:** installiere Ollama oder LM Studio, lade ein Modell herunter und lass es laufen (in LM Studio
   auch den lokalen Server starten). Wähle es unter **Verbindung**, dann das Modell.
2. **Mit einem API-Schlüssel:** erstelle einen Schlüssel bei Anthropic, OpenAI oder Google AI Studio. Wähle den Anbieter
   unter **Verbindung**, füge den Schlüssel ein und klicke auf **Schlüssel speichern**.
3. **Mit deinem Abo:** installiere Claude Code oder Codex, führe `claude` oder `codex` einmal in einem Terminal aus und
   melde dich an. Starte Exilewright neu und wähle es unter **Verbindung**.

## Über dem Spiel: Ausrüstungsvergleich und Preisprüfung
Beides wird in den Einstellungen eingeschaltet und funktioniert mit dem Spiel im Vollbild-Fenstermodus (über dem exklusiven Vollbild wird
nichts gezeichnet). Das Ergebnis erscheint in einem kleinen Fenster neben dem Mauszeiger.

**Ausrüstungsvergleich**: Ist ein Gegenstand besser als das, was der Charakter trägt?
- Halte den Mauszeiger im Spiel über einen Gegenstand (am Boden, im Inventar oder Lager oder bei einem Händler) und drücke
  Strg+C. Die App legt den Gegenstand in jedem passenden Platz auf den Build und berechnet den Build mit und ohne ihn.
- Der Planer kann nicht lesen, was der Charakter trägt, deshalb geht er von der Ausrüstung des Builds aus; der erste für einen leeren Platz
  kopierte Gegenstand gilt als der getragene. Oder vergleiche stattdessen mit der Ausrüstung des Builds selbst.
- Ohne Fertigkeit im Build werden nur Verteidigung und der eigene Schaden der Waffe bewertet. Modifikatoren, die der Planer nicht
  berechnet, werden als nicht gezählt aufgeführt.

<p align="center"><img src="../site/media/compare.png" width="440" alt="Das Vergleichsfenster: ein Helm gegen den, den der Charakter trägt"></p>

**Preisprüfung**: Halte den Mauszeiger über einen Gegenstand und drücke die Tastenkombination (Strg+D, sofern du sie nicht änderst).
- Die App sendet dem Spiel ein Strg+C und durchsucht die offizielle Handelsseite nach Gegenständen wie deinem, so wie Exiled Exchange 2
  es tut: dasselbe Unikat, dieselbe Art Waffe oder Rüstung oder dieselbe Basis, mit ihren Modifikatoren und ihrem Schaden oder ihren
  Verteidigungswerten, jeweils höchstens 10 % unter deinen (Einstellungen: „Werte bis % darunter“).
- Sie listet, was die 5 günstigsten verlangen (ein Angebot pro Verkäufer), und eine Schaltfläche, die dieselbe Suche auf der Seite öffnet.
- **Währung und Stapelbares** (Runen, Essenzen, Omen, Fragmente ...) wird über den Währungsmarkt des Spiels
  ([poe2scout](https://poe2scout.com)) und den Massentausch der Handelsseite bepreist, samt dem Wert deines Stapels.
- **Nicht identifizierte Gegenstände, Fertigkeitsgemmen und Wegsteine** werden mit ähnlichen verglichen (Basis und Gegenstandsstufe; Stufe und
  Qualität; Stufe und was der Wegstein gibt).
- **Gründliche Suche** (Einstellungen): Wenn nichts gefunden wird, senkt sie das Minimum jeder Zeile selbstständig oder lässt eine Zeile
  weg, um die nächstliegenden Angebote zu finden.

<p align="center"><img src="../site/media/price.png" width="478" alt="Das Fenster der Preisprüfung: zu welchem Preis ein einzigartiger Gegenstand auf der offiziellen Handelsseite angeboten wird"></p>

**Mit einem Controller**: Wähle den Gegenstand mit dem Controller, lass den Mauszeiger über keinem Gegenstand und drücke Strg+C oder die
Tastenkombination auf der Tastatur. Das Fenster erscheint dann oben in der Mitte des Bildschirms.

**Nach den Regeln von GGG gebaut**: ein Tastendruck, ein Gegenstand. Die App liest nie den Speicher oder Bildschirm des Spiels und bewegt nie
die Maus, wie es [die Regeln von GGG für Werkzeuge](https://www.pathofexile.com/developer/docs) verlangen; deshalb gibt es keinen Scan des
gesamten Inventars.

## Gegenstandsfilter
<p align="center"><img src="../site/media/filter.webp" width="820" alt="Eine Regel für einen Gegenstandsfilter erstellen"></p>

Ein eigener Reiter. Baue einen Filter Regel für Regel:
- **Was er erfasst:** Gegenstandsklassen und Basen aus den Daten des Spiels, Seltenheit, Gegenstands- und Gebietsstufe, Qualität, Stapelgröße,
  Wegsteinstufe.
- **Wie er anzeigt:** Text-, Rahmen- und Hintergrundfarben, Textgröße, Ton beim Fallen, Lichtstrahl, Minikarten-Symbol.

Speichere ihn direkt in `Documents/My Games/Path of Exile 2` oder lade ihn herunter. Im Spiel: Optionen → Spiel → Gegenstandsfilter.

## Simulator
Ein eigener Reiter: die Fertigkeiten deines Builds gegen die Monster des Spiels in einem 3D-Raum.

<p align="center"><img src="../site/media/sim2.webp" width="820" alt="Fertigkeiten treffen Monster im Simulator"></p>

### Die Oberfläche
Aufgebaut wie die des Spiels: die Kugel für Leben und Energieschild, Mana, Wille und Rausch, deine Stärkungen und Beeinträchtigungen mit den
Symbolen des Spiels und die Fertigkeitsleiste in der Mitte. Die Infos einer Fertigkeit erscheinen, wenn der Zeiger darüber ist; die Tasten stehen hinter der
Schaltfläche **?**.

Solange er offen ist, zeigt das Seitenfenster nur, was sich beim Spielen ändert (Widerstände, Geschwindigkeit, erlittener Schaden, Regeneration,
Schaden über Zeit ...), grün bei Anstieg und rot bei Abfall, und darunter den Schaden pro Sekunde jeder Fertigkeit, wie er gerade ist.

Schaltflächen in der Szene:
- **Gegner**: das zu platzierende Monster, seine Stufe, die Karte und ein Kästchen, das sie als Attrappen stillstehen lässt.
- **≡**: ein Kampfprotokoll der letzten Treffer, Tötungen und des erlittenen Schadens, mit der Summe jeder Fertigkeit.
- **Pausieren**: Zeit, Gegner und Werte stehen still.

### Steuerung
In den Einstellungen gewählt, wie die zwei Belegungen des Spiels:

| | Klicken zum Bewegen | W A S D |
|---|---|---|
| Bewegen | Klick (Bewegen liegt anfangs auf der linken Maustaste) | W A S D |
| Fertigkeitsleiste | Linke, mittlere und rechte Maustaste, Q W E R T | Maustasten, Q E R T F |

- Jeder Platz hat die Fertigkeit, die du per Klick darauf legst.
- **Strg+Klick** platziert einen Gegner, **Alt+Ziehen** dreht die Kamera.
- Die Fläschchen für Leben und Mana liegen auf **1** und **2**, und der Wechsel der Waffensets nutzt die Taste des Spiels.
- **Controller:** Der linke Stick bewegt, der rechte zielt (sonst ist der nächste Gegner das Ziel), A X Y RB RT LB LT
  und der Klick des rechten Sticks bedienen die Leiste, B rollt und das Steuerkreuz trinkt die Fläschchen. Das Spiel hält seine Controller-Belegung
  in seinem Programm, daher ist diese Belegung die des Simulators.

### Gegner und Karten
- Gegner sind die Monster des Spiels mit ihrer eigenen Stufe, ihrem Leben, ihren Verteidigungswerten und ihrer Geschwindigkeit. Sie kommen auf dich zu, sobald du in
  ihrer Aggro-Reichweite bist oder sie triffst, und greifen an, sobald du in ihrer Reichweite bist.
- **Karte:** Füge einen Wegstein aus dem Spiel ein (Strg+C darauf, in jeder Sprache des Spiels) oder wähle seine Stufe und
  Modifikatoren von Hand. Die Stufe bestimmt die Stufe der Monster; die Modifikatoren der Monster liegen auf jedem Gegner und die der Spieler
  auf deinem Charakter. Sein entzündeter, unterkühlter und geschockter Boden ist eine Fläche im Raum, die dir das antut.
- Nicht simuliert: die Belohnungen einer Karte und die Flüche, die ein Gebiet von Zeit zu Zeit auf Spieler legt (ihre Werte stehen nicht in
  den Tabellen des Spiels).

### Dein Charakter
- **Fertigkeiten:** Die von Hand benutzten liegen auf der Leiste. Dauerhafte (Auren, Herolde, Stärkungen, reservierte Kreaturen, Zaubern bei X)
  sind aktiv, solange dein Wille sie deckt, in der Reihenfolge des Builds, und eine Fertigkeit in einer Metagemme wird von ihr benutzt.
- **Bewegen beim Einsatz einer Fertigkeit:** Eine Fertigkeit, die dich festwurzelt, tut das für ihre gesamte Einsatzzeit; eine, die es nicht tut, verlangsamt dich um
  ihren eigenen Malus.
- **Mana und Rausch:** Jeder Einsatz kostet sein Mana, so wie Path of Building 2 es berechnet, und Mana regeneriert sich mit der
  Rate des Builds. Rausch wird gewonnen, wie der Build es angibt, erhöht den Angriffsschaden und geht nach 4 s ohne Gewinn verloren.
- **Fläschchen und Phiolen:** Ein Schluck verbraucht Ladungen und erholt sich über seine Zeit, und Tötungen füllen sie je nach Seltenheit des Monsters
  wieder auf. Phiolen werden von selbst benutzt, wenn ihre Bedingung eintritt (eingefroren, entzündet, betäubt ...).
- **Was dich trifft:** Monstertreffer bringen die Beeinträchtigungen des Spiels (Entzünden, Schock, Unterkühlen, Einfrieren, Schwere Betäubung, Bluten, Gift)
  gegen deine Schwellen, Vermeidung und Verringerungen. Rüstung, Ausweichen, Abwenden, Block und Widerstände zählen.

### Deine Treffer
- Treffer verursachen den eigenen Schaden der Fertigkeit nach den Verteidigungswerten des Monsters: Rüstung, Ausweichen, Widerstände und Durchdringung.
- **Beeinträchtigungen und Zustände** folgen den Regeln des Spiels und den Schwellen jedes Monsters: Schock, Entzünden, Unterkühlen, Einfrieren, Betäuben,
  Bluten, Gift, Rüstungsbruch, Elektrisiert, Festgesetzt, Verstümmeln, Blenden, Lähmen, Anfälligkeit ...
- **Flüche und Male** wenden die Effekte ihrer Gemme an (weniger bei selteneren Monstern).
- **Bedingungen zählen:** die Boni von Baum und Ausrüstung gegen einen Gegner in einem Zustand (eingefroren, bei vollem Leben, selten ...) und
  solange du selbst in einem bist (kürzlich getötet, bei niedrigem Leben, umzingelt ...).

### Fertigkeiten mit eigenen Mechaniken
Jede Fertigkeit folgt den eigenen Zahlen ihrer Gemme: Verkettungen, Projektile, Zündschnüre, Verzögerungen von Flüchen, Dauer, Abklingzeiten, Ladungen. Viele
haben auch eigene Mechaniken, zum Beispiel:
- **Totems und Kreaturen:** das Monster des Spiels, das jede Gemme beschwört, auf seiner Stufe, mit eigenem Angriff oder Zauber, eigenem Leben und
  deinen Modifikatoren für Kreaturen. Gegner, die näher an einer Kreatur sind als an dir, greifen sie an.
- **Stärkungen am Boden:** Banner, Runen, Geweihter Boden, Ley-Linien.
- **Energie und Auslöser:** Zaubern bei X und die Beschwörungen gewinnen Energie pro Monster-Stärkegrad des Gegners und lösen ihren Zauber aus.
- **Boden und Zurückgelassenes:** Eiskristalle, Wirbelwinde (auch die von Wirbelwind), Zerklüfteter Boden, Spalten, die
  Speere von Speerfeld, Knochenkäfig, die Pusteln von Toxisches Wachstum, Leichenkerne.
- **Verbrauch eines Zustands oder einer Ladung:** Elementare Entzweiung, Explodierende Verhexung, Scharfschuss, Knochenbrechen, Beeinträchtigungen entziehen, die Wogen.
- **Explosionen beim Tod oder bei Detonation:** Leichenexplosion, Lebendenexplosion, Herold des Blutes, Zermalmende Angst, Abstoßung.

Wo die Daten des Spiels einen Wert auslassen (eine Zeit, eine Anzahl), steht das im Code in einem `note:`-Kommentar. Eine Zahl, die
einen eigenen Wert des Simulators statt des Spielwerts verwendet, wird mit „~“ dargestellt.

### Fertigkeiten sehen aus wie im Spiel
Über neunzig Fertigkeiten verwenden die Effekte, Farben, Zeitabläufe und Formen des Spiels, entnommen aus seinen Effektdateien und geprüft
an den Fertigkeitsvideos des Spiels. Noch nicht umgesetzte Fertigkeiten verwenden einen einfacheren Effekt ihres Elements.

## Einstellungen
Ein eigener Reiter:
- Die Tastenkombination der Preisprüfung, Liga, Verkäufer und ±%, und der Ausrüstungsvergleich.
- Die Tasten des Simulators.
- Allgemein: mit Windows starten, nur ein Symbol im Infobereich (keine Schaltfläche in der Taskleiste) und die Sprache.

## Datenschutz
- Keine Konten, keine Telemetrie, keine Analysen.
- Deine Builds und Einstellungen bleiben auf deinem Computer (`%LOCALAPPDATA%\Exilewright`). Die dortige `log.txt` enthält, was beim
  letzten Start schiefgegangen ist, und verlässt nie deinen Computer.
- Sie prüft bei GitHub, ob es eine neuere Version gibt, und lädt sie nur herunter, wenn du dich für das Update entscheidest.
- Alles andere wird nur gesendet, wenn du es veranlasst: ein Build, der über die von dir gewählte Seite importiert oder geteilt wird (pobb.in,
  poe.ninja, Maxroll, poe2db, pastebin, rentry), die offizielle Handelsseite, wenn du einen Gegenstand bepreist oder Ausrüstung suchst,
  und poe2scout, wenn du Währung oder Stapelbares bepreist.
- Der KI-Chat sendet deine Nachrichten und den geöffneten Build nur an die KI, die du verbindest: einen Modellserver auf
  deinem Computer, den Anbieter, dessen API-Schlüssel du gespeichert hast (Anthropic, OpenAI, Google; der Schlüssel bleibt
  auf deinem Computer und geht nur an diesen Anbieter), oder das eigene Programm des Anbieters, bei dem du dich mit deinem
  Abo angemeldet hast (Claude Code, Codex).

## Feedback
Einen Fehler gefunden, eine Zahl, die nicht zum Spiel passt, oder eine Idee?
[Eröffne ein Issue](https://github.com/mrtinotano/Exilewright/issues/new/choose) (für jedes gibt es ein Formular).

Das Projekt nimmt keine Pull Requests an: Sie werden von selbst geschlossen, schreib also bitte stattdessen ein Issue.

## Für Entwickler
### Aus dem Quellcode starten
- `python serve.py` stellt den Planer unter http://127.0.0.1:8765 für einen Browser bereit (`start.cmd` oder
  `python serve.py open` öffnet ihn dort ebenfalls).
- `python serve.py app` öffnet ihn in einem eigenen Fenster (braucht `pip install pywebview`).
- Im Browser erstellte Builds bleiben im Browser: Übertrage sie mit Exportieren und Importieren.
- Die Daten, die die App braucht (`poe2_data/available/`, Bilder eingeschlossen), liegen im Repository, sie läuft also direkt nach dem Klonen.
- Das Overlay über dem Spiel braucht ein Python mit tkinter; außerhalb von Windows starte den Server mit
  `python3 serve.py overlay`.

### Das Release bauen
`packaging/build_app.py` erzeugt `dist/Exilewright/Exilewright.exe`, ein portables Zip und den Installer (`packaging/installer.iss`, der
Inno Setup 6 braucht). Es braucht Python 3.14 (python.org) und pywebview, in den Versionen von `packaging/requirements.txt` (siehe den Anfang von
`packaging/build_app.py`). Unter macOS erzeugt es `dist/Exilewright.app` und `dist/Exilewright.dmg`, mit
`packaging/requirements-mac.txt`: Der von Hand gestartete Workflow `.github/workflows/mac.yml` baut, signiert und notarisiert sie. Die Version ist `VERSION` in
`serve.py`: Fenstertitel, Update-Prüfung und Installer übernehmen sie von dort.

### Die Daten nach einem Spiel-Patch neu erzeugen
Braucht ein installiertes Path of Exile 2.
```
cd poe2_data/_tool
npm i
node extract.mjs "C:/Program Files (x86)/Steam/steamapps/common/Path of Exile 2" ..
python -I available.py
python -I uniques.py
python -I mutated.py
python images.py "C:/Program Files (x86)/Steam/steamapps/common/Path of Exile 2"   # needs Pillow
python -I pob2.py
```
- Alles stammt aus den eigenen Tabellen des Spiels, in seinen elf Sprachen: Gemmen mit ihren Werten pro Stufe, Gegenstände, Unikate,
  der Passivbaum und die Monster des Simulators.
- `available.py` endet mit einer Selbstprüfung, die fehlschlägt, wenn ein Patch eine benötigte Spalte umbenennt.
- `pob2.py` liest aus Path of Building 2 die zwei Dinge, die die Tabellen nicht sagen: was die Werte jeder Unterstützung in der
  Berechnung bewirken (`pob2.json`) und die Nummer der Handelsseite für jeden Gegenstandsmodifikator (`trade_mods.json`).

`AGENTS.md` beschreibt den Aufbau des Projekts und seine Regeln, für Coding-Assistenten.

## Unterstützung
Exilewright ist kostenlos. Wenn es dir hilft und du dich für die Arbeit bedanken möchtest, kannst du
[mir einen Kaffee auf Ko-fi spendieren](https://ko-fi.com/adriamartin). Danke!

<a href="https://ko-fi.com/adriamartin"><img src="https://img.shields.io/badge/Buy%20me%20a%20coffee-Ko--fi-FF5E5B?style=for-the-badge&logo=ko-fi&logoColor=white" alt="Spendiere mir einen Kaffee auf Ko-fi"></a>
