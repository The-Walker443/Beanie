# Changelog (Fork)

Änderungen dieses Forks gegenüber [giladger/Beanie](https://github.com/giladger/Beanie).
Die Änderungen des Originals stehen in `CHANGELOG.md`. Jede Überschrift ist
ein Release-Tag (siehe `FORK.md`, Abschnitt „Release“).

## 0.3.13-fork.3 - 2026-12-22

Holt eine Korrektur aus dem Original herein, für die es dort noch kein Release
gibt (bd13147, Stand bleibt v0.3.13):

- **Reinigungsläufe landen nicht mehr als Kaffee-Shot im Verlauf.** Beanie stellt
  das Rezept nach dem Backflush erst wieder her, wenn Decaid den Lauf
  abgeschlossen hat. Solange das aussteht, startet kein neuer Reinigungslauf.
- **Der Reinigungslauf stoppt nicht mehr vorzeitig,** wenn etwas auf die Waage
  drückt. Das Zielgewicht ist dabei jetzt 0.

Die Anpassungen des Forks sind unverändert.

## 0.3.13-fork.2 - 2026-12-02

- **Schnellere Waagen-Suche.** Ein Tipp auf das Waagen-Feld („Connect“) bittet
  Decaid jetzt, den Scan zu beenden, sobald deine Waage auftaucht. Das dauert
  nur noch Sekunden statt rund 17 Sekunden. Die Einstellungen werden vorher
  nicht mehr geladen. Auch „Auto-connect“ in den Einstellungen nutzt den
  schnellen Scan.
- **Klare Anzeige im Waagen-Feld:**
  - „Searching…“ pulsiert, während gesucht wird.
  - Danach steht das Gewicht da oder „Not found“ bzw. „Retry“.
  - Schläft die Maschine, steht dort „Wake first“, und es wird nicht gesucht.
    Decaid verbindet die Waage ohnehin erst, wenn die Maschine wach ist.
  - Mehrfaches Tippen startet die Suche nicht mehr neu.

## 0.3.13-fork.1 - 2026-11-30

Basiert jetzt auf Beanie v0.3.13. Die Neuerungen des Originals seit v0.3.9
stehen in `CHANGELOG.md`, die wichtigsten:
- **v0.3.10:** Bewertungen funktionieren mit Decaid 0.8.7, die Lösung des
  Originals für Issue #4.
- **v0.3.11:**
  - Kaffees mit Name, Icon und Foto;
  - Ein-Tipp-Shortcuts für Beutel;
  - optionales Café-Schild;
  - besser lesbarer Shot-Graph im Querformat;
  - Android-Bildschirmschoner;
  - realistischere Demo-Shots.
- **v0.3.12:** „Shot“ startet das Rezept, das auf dem Bildschirm steht.
- **v0.3.13:** Der Kopf der Workbench ist wieder einzeilig.

Im Fork:
- Der eigene Bewertungs-Fix entfällt, es gilt die Lösung des Originals.
- Verlaufszeilen (A1, A2) und die Entkalkungs-Erinnerung (A3) sind unverändert
  dabei.
- Die Entkalkungs-Erinnerung wurde dem Original als Pull Request angeboten
  (giladger/Beanie#8).

## 0.3.9-fork.3 - 2026-10-18

- **Entkalkungs-Erinnerung.** Auf der Steam · Water · Flush-Seite gibt es unter
  der Backflush-Leiste eine Leiste „Descaling“.
  - Man wählt den Zyklus (Off / 3 / 6 / 12 / 24 Monate, Standard 12) und sieht,
    wann zuletzt entkalkt wurde und wann es wieder fällig ist.
  - Das letzte Datum lässt sich nachtragen oder korrigieren.
  - Ist das Entkalken fällig, wird die Leiste eingefärbt, und der „Water“-Knopf
    bekommt ein Badge.
  - Läuft ein Entkalkungszyklus der Maschine fertig durch, merkt Beanie sich das
    Datum selbst.
- **Geführtes Entkalken** nach Decents Anleitung, über „Run descale“ oder
  Einstellungen → Wartung → Descale. Die Schritte:
  - Steam-Heizung ausschalten und bis 60 °C abkühlen lassen;
  - Zitronensäure-Lösung ansetzen;
  - bis zu 3 Entkalkungsdurchgänge;
  - Heizung wieder an und frisches Wasser;
  - Brühgruppe spülen;
  - Steam-Leitung mit 5 × 100 s spülen.

  Steam-Zeit und Heizung stellt der Ablauf am Ende zurück. Schließen pausiert
  ihn, „Cancel“ bricht ab.

## 0.3.9-fork.2 - 2026-10-18

- Im Verlauf stehen bei Shots von heute und gestern die Wörter „Heute“ und
  „Gestern“ statt des Datums, z. B. „Heute 13:08 · D-Flow“. Ältere Shots zeigen
  weiter das Datum. Maßgeblich ist der Kalendertag; nach Mitternacht werden die
  Zeilen beim nächsten Neuzeichnen korrigiert.

## 0.3.9-fork.1 - 2026-10-18

Basiert auf Beanie v0.3.9 und ersetzt die bisherige Skin „Beanie (0-10 Fix)“.
Die Skin-ID `beanie-fix` bleibt gleich.

- Bewertungen funktionieren wieder mit Decaid 0.8.7 und neuer. Decaid speichert
  den Genuss-Wert seit 0.8.7 auf einer Skala von 0 bis 10. Beanie erwartete noch
  0 bis 100: Jede Bewertung wurde als „Bad“ angezeigt, und neue Bewertungen
  lehnte der Gateway ab. Beanie liest und schreibt jetzt 2/4/6/8/10. Werte über
  10 von älteren Gateways rechnet Beanie um, wie es die Decaid-Migration tut.
  Das Original-Issue dazu ist giladger/Beanie#4.
- Neue Darstellung der Shot-Zeilen im Verlauf. Oben stehen Dauer und Mahlgrad
  („59s · 4.0“), darunter Datum, Uhrzeit und Profil („18. Okt. 13:08 · D-Flow“).
  Numerische Mahlgrade werden mit mindestens einer Nachkommastelle angezeigt.
- Die Skin heißt „Beanie (Fork)“ und lässt sich neben dem Original „Beanie“
  auswählen.
