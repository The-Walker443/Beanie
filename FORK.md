# Beanie-Fork

Dieser Fork ([The-Walker443/Beanie](https://github.com/The-Walker443/Beanie)) führt
[giladger/Beanie](https://github.com/giladger/Beanie) weiter und legt eigene
Anpassungen obendrauf. Auf der Maschine läuft er als eigene Skin
**„Beanie (Fork)“** neben dem Original „Beanie“.

## Grundsätze

- **Nah am Original bleiben.** Änderungen aus dem Original werden regelmäßig
  übernommen. Eigene Anpassungen sollen das Mergen so wenig wie möglich stören.
- **Anpassungen klein und isoliert halten.** Fork-Logik gehört in eigene Module
  mit `fork` im Namen (z. B. `src/views/forkShotListRow.ts`). Original-Code wird
  nur an der Aufrufstelle angefasst: Der Original-Code berechnet seine Bausteine
  weiter selbst und reicht sie an das Fork-Modul weiter. Konflikt-Schwerpunkte
  sind `src/app.ts`, `src/styles.css`, `CHANGELOG.md`, die Versionsfelder und
  die Key-Liste in `src/domain/settingsStore.ts`.
- **Jeder Wunsch ist unten als Spezifikation beschrieben**, also das
  Soll-Verhalten und nicht nur der Code. Baut das Original eine betroffene Stelle
  um, lässt sich der Wunsch auf der neuen Grundlage neu umsetzen.
- **Was auch dem Original nützt, wird dort angeboten.** Das gilt nicht für Fixes
  zu Issues, die der Entwickler selbst bearbeitet (z. B. #4). Sobald das
  Original eine Änderung übernimmt, verschwindet die Abweichung.
- **Auf der Maschine keine inhaltlichen Eingriffe.** Bohnen, Shots, Profile,
  Workflows und Einstellungen werden nicht verändert, außer es ist ausdrücklich
  freigegeben. Freigegeben ist nur, die Skin `beanie-fix` zu installieren und zu
  aktualisieren. Lokale Tests laufen im Demo-Modus, nie gegen die echte Maschine.
- Die Regeln aus `CLAUDE.md` und `AGENTS.md` gelten weiter: direkt auf `main`
  committen und vor Architektur-Änderungen den Guard-Test laufen lassen.

## Anpassungswünsche

### A1 – Shot-Zeilen im Verlauf: Dauer · Mahlgrad, darunter Datum Uhrzeit · Profil

**Wunsch (2026-10-18):** In der Shot-Liste des Verlaufs sollen Dauer und
Mahlgrad oben stehen, also z. B. „59s · 4.0“. Darunter sollen Datum, Uhrzeit und
Profilname stehen: „18. Okt 13:08 · Profilname“.

**Soll-Verhalten**

| Zeile        | Original                       | Fork                       |
| ------------ | ------------------------------ | -------------------------- |
| oben         | `18g → 35.6g @ 59s`            | `59s · 4.0`                |
| darunter     | `68d · D-Flow · 18. Okt.`      | `18. Okt. 13:08 · D-Flow`  |

- **Dauer:** wie im Original (`59s`, gerundete Sekunden).
- **Mahlgrad:** `grinderSetting` aus dem Workflow-Kontext des Shots. Reine Zahlen
  bekommen mindestens eine Nachkommastelle (`4` → `4.0`, `3.9` bleibt, `12` →
  `12.0`). Alles andere wird angezeigt wie eingegeben.
- **Fehlende Werte:** Fehlt eine der beiden Angaben, steht nur die andere da.
  Fehlen beide, erscheint die Original-Zeile `18g → 35.6g`.
- **Datum und Uhrzeit:** Das Format folgt der Sprache des Geräts, auf Deutsch
  `18. Okt. 13:08`. Der Punkt nach „Okt“ ist die deutsche Standard-Abkürzung.
- **Profil:** wie im Original, ohne Profil steht „No profile“.
- **Bewusst entfallen** in der Zeile: Dosis → Ertrag und das Bohnenalter
  (`68d`). Das Bewertungs-Badge und die Derek- und Overlay-Markierungen bleiben.
- Nur der Verlauf (Tablet) ist betroffen. Workbench-Liste und Handy-Ansicht
  bleiben wie im Original.

**Umsetzung:** In `src/views/forkShotListRow.ts` steckt die Logik. In
`src/views/historyView.ts` (`renderShotListItem`) gibt es nur den Aufruf und die
zwei Textstellen. Tests liegen in `src/test/forkShotListRow.test.ts`. In
`src/test/historyView.test.ts` prüft der frühere Bohnenalter-Test jetzt die
Fork-Zeile.

**Beim Merge beachten:** Ändert das Original `renderShotListItem` oder die
Zeilen-Bausteine (Dauer, Datum, Freshness), übergibt der Aufruf weiterhin die
Original-Bausteine an `forkShotListRowText`, und das Soll-Verhalten oben gilt.

### A2 – „Heute“ und „Gestern“ statt Datum in den Verlaufszeilen

**Wunsch (2026-10-18):** Das Datum von heute und gestern soll durch die Wörter
„Heute“ und „Gestern“ ersetzt werden.

**Soll-Verhalten** (ergänzt A1, Zeile darunter):

| Shot von      | Anzeige                     |
| ------------- | --------------------------- |
| heute         | `Heute 13:08 · D-Flow`      |
| gestern       | `Gestern 07:23 · D-Flow`    |
| älter         | `16. Okt. 13:50 · D-Flow`   |

- „Heute“ und „Gestern“ richten sich nach dem Kalendertag in der Ortszeit des
  Geräts, nicht nach 24 Stunden. Ein Shot von 23:55 heißt nach Mitternacht
  „Gestern“. Auch an Tagen mit Zeitumstellung stimmt das.
- Die Wörter kommen aus der Sprache des Geräts (`Intl.RelativeTimeFormat`) und
  werden großgeschrieben: auf Deutsch „Heute“ und „Gestern“, auf Englisch
  „Today“ und „Yesterday“.
- Die Uhrzeit bleibt immer dabei.
- Nach Mitternacht werden die Zeilen beim nächsten Neuzeichnen des Verlaufs
  korrigiert. Ein „Heute“ von gestern bleibt also nicht stehen.

**Umsetzung:** Steckt in `src/views/forkShotListRow.ts` (`relativeDayLabel`,
`shotRowDayKey`). In `src/views/historyView.ts` gibt es zusätzlich das Feld
`forkDay` im Zeilen-Cache (`ShotListItemCacheEntry`). Es sorgt dafür, dass
gespeicherte Zeilen beim Tageswechsel neu berechnet werden. Tests liegen in
`src/test/forkShotListRow.test.ts`.

**Beim Merge beachten:** Baut das Original den Zeilen-Cache in
`renderShotListItem` um, muss der Tages-Schlüssel wieder in die Cache-Prüfung.
Sonst bleibt nach Mitternacht „Heute“ stehen.

### A3 – Entkalkungs-Erinnerung mit geführtem Ablauf

**Wunsch (2026-10-18):** Analog zur Backflush-Erinnerung soll Beanie an das
Entkalken erinnern. Man stellt den Zyklus ein und sieht, wann zuletzt entkalkt
wurde. Der geführte Ablauf soll gleich mit eingebaut werden. Die Texte sind
englisch, der Standard sind 12 Monate.

**Soll-Verhalten:** Das vollständige Konzept steht in
[`docs/fork-descale-plan.md`](docs/fork-descale-plan.md). Kurz:

- **Leiste „Descaling“** unter der Backflush-Leiste (Steam · Water · Flush).
  - Statuszeile, z. B. `last descaled 18. März 2026 · overdue by 30 days`;
  - Feld „Last“ mit Datumsdialog („Today“ oder Datum wählen, nicht in der
    Zukunft);
  - Feld „Remind · months“ mit Off/3/6/12/24;
  - Knopf „Run descale“, der „Resume descale“ heißt, solange ein Ablauf
    pausiert ist.
- **Fälligkeit:** Gezählt werden Kalendermonate ab dem letzten Datum. 14 Tage
  vorher wird die Leiste gelb, ab dem Fälligkeitstag eingefärbt, und der
  „Water“-Knopf zeigt das Badge mit dem Tooltip „descaling due“ (oder „cleaning
  and descaling due“). Ohne erfasstes Datum gibt es keine Mahnung.
- **Erfassung:**
  - Automatisch, wenn die Maschine `descaling` nach mindestens 3 Minuten
    verlässt (nicht bei `error`, `booting` oder `fwUpgrade`).
  - Manuell über den Datumsdialog.
  - Beim Abschluss des Assistenten, aber nur, wenn ein Durchgang lief.
  - Pro Tag gibt es einen Eintrag. Gespeichert werden die letzten 10 im
    Gateway-KV `beanie.fork.descale.state`, das Intervall unter
    `beanie.fork.descale.interval`.
- **Assistent** in 6 Schritten plus „Done“, nach Decents Anleitung:
  1. Heizung aus, Steam-Temperatur live bis ≤ 60 °C;
  2. Lösung (80 g Zitronensäure auf 1.540 ml);
  3. Entkalken, bis zu 3 Durchgänge. Start nur bei ausgeschalteter Heizung;
     im Demo wird der Durchgang sofort gezählt;
  4. Heizung wieder an, frisches Wasser;
  5. Brühgruppe spülen, Leerlaufen des Tanks wird gezählt;
  6. Steam spülen, Steam-Zeit vorübergehend 100 s, 5 Durchgänge ≥ 20 s werden
     gezählt.

  Für den Assistenten gilt:
  - **Schließen (X):** pausiert. **Cancel:** beendet und stellt Steam-Zeit und
    Heizung zurück.
  - **Laufende Maschine:** Während `descaling` oder `steam` lässt er sich nicht
    beenden.
  - **Heizung schon vorher aus:** Dann schaltet er sie nicht ein.
  - **Mit GHC:** Bei Maschinen mit GHC zeigt er Hinweise statt der Knöpfe für
    Flush und Steam.
- **Einstellungen → Wartung → Descale:** Der Knopf öffnet den Assistenten statt
  direkt `descaling` anzufordern.

**Umsetzung:** Fork-Module in `src/domain/forkDescale.ts`,
`forkDescaleWizard.ts`, `forkSettingsKeys.ts`,
`src/controllers/forkDescaleFlow.ts` (`ForkDescaleFeature` mit schmalem
Host-Port), `src/views/forkDescaleBar.ts`, `forkDescaleWizardView.ts` und
`src/fork.css`. Tests in `src/test/forkDescale*.test.ts`. Andockstellen im
Original:

| Datei | Änderung |
| ----- | -------- |
| `src/app.ts` | Imports, Konstruktion `forkDescale` (Host: `setMachineWorkflow` für Steam, `machineSettings.requestMachineState('descaling')`, `machineAction` für Flush und Steam), Klick-Gruppe, `onMachineFrame` in `ingestLiveFrame`, `reloadSettings` in `applyLoadedSettings`, `reset` beim Verlassen des Demos, zwei Modals in `renderModal`, `descaleBarHtml`, Badge und Tooltip in `renderWorkbench` |
| `src/controllers/actionContract.ts` | `AppModal` um `'descale-wizard'` und `'descale-date'` ergänzt |
| `src/domain/settingsStore.ts` | `...FORK_SYNCED_SETTING_KEYS` in der Key-Liste |
| `src/views/machineView.ts` | optionales `descaleBarHtml` |
| `src/views/workbenchView.ts` | optionales `maintenanceDueLabel` im Tooltip |
| `src/components/SettingsShell.ts` | Descale-Knopf → `open-descale-wizard` |
| `src/test/pluginSettings.test.ts` | Erwartung für den Descale-Knopf angepasst |
| `src/main.ts` | `import './fork.css'` |
| `src/fork.css` | überschreibt die Höhe der Symbol-Kachel (`minmax(40px, 118px)`) und hängt eine dritte Zeile an `.machine-page` |

**Beim Merge beachten:** Ändert das Original den Steam-Schreibweg
(`setMachineWorkflow`), die Modal-Liste, `renderMachinePage` oder das Layout
der Maschinen-Seite, die Andockstellen oben prüfen und auf 1280×800 und
1340×800 (Tablet der Maschine) im Demo nachmessen. Die Spalten dürfen nicht
abgeschnitten werden.

**Noch offen:** Ob ein DE1 Pro den Entkalkungsmodus per API annimmt und welche
Unterzustände er meldet, ist erst beim echten Entkalken prüfbar, zusammen mit
dem Nutzer.

**Dem Original angeboten** als [giladger/Beanie#8](https://github.com/giladger/Beanie/pull/8)
(2026-11-30), Branch `descale-reminder` auf `origin`, erstellt auf Basis von
v0.3.13. Die PR-Fassung hat den Stil des Originals:
- Module heißen `src/domain/descale.ts`, `descaleWizard.ts`,
  `src/controllers/descaleFlow.ts` (`DescaleFeature`), `src/views/descaleBar.ts`
  und `descaleWizardView.ts`.
- Die Keys `beanie.descale.state` und `beanie.descale.interval` stehen direkt in
  `settingsStore.ts`.
- Die Styles stehen in `styles.css`, dort wird die Symbol-Kachel direkt geändert.
  Es gibt kein `fork.css`.

Die Screenshots in der PR-Beschreibung liegen auf dem Branch `pr-assets` in
`origin`, nicht im PR. Aufgenommen sind sie im Demo-Modus bei 1340×800 mit
Playwright und Edge (`channel: 'msedge'`, `--lang=en-US`). Den Branch erst
löschen, wenn der PR erledigt ist, sonst fehlen die Bilder.

Gilad soll den PR nach Belieben umbauen können. Deshalb bleibt die
Fork-Fassung bis zur Entscheidung unverändert. **Wird der PR gemerged:**
1. Beim nächsten Merge gilt die Fassung des Originals, die `fork*`-Module,
   `forkSettingsKeys.ts` und die A3-Regeln in `fork.css` fallen weg.
2. Eine einmalige Migration ist nötig: `beanie.fork.descale.state` und
   `beanie.fork.descale.interval` werden nach `beanie.descale.*` kopiert, wenn
   die neuen Keys leer sind. Sonst verliert die Maschine das erfasste Datum und
   das Intervall.

**Wird er abgelehnt oder umgebaut:** Die Fork-Fassung bleibt.

### A4 – Schnellere Waagen-Suche mit Fortschrittsanzeige

**Wunsch (2026-12-02):** Die Maschine wird zuerst eingeschaltet, die Waage
(Bookoo Themis Mini, in Decaid „Bookoo Mini Scale“) danach. Bis sie verbunden
ist, dauert es lange, auch nach einem Tipp auf das Waagen-Feld. Gewünscht ist
eine schnellere Suche mit klarer Fortschrittsanzeige. Dass Decaid die Waage
nicht verbindet, solange die Maschine schläft (`scalePowerMode: disconnect`),
ist ausdrücklich in Ordnung und bleibt so.

**Ursache (Recherche 2026-12-02, Decaid 0.9.3):**
- Der Tipp lief über `GET /api/v1/devices/scan?connect=true`. Das ist ein
  fester 15-s-Scan, und erst danach wird verbunden, insgesamt etwa 17 s. Der
  Scan schaltet außerdem Decaids schnellere Hintergrundsuche ab.
- Vorher lud Beanie beim ersten Tipp das ganze Settings-Bundle (10 Anfragen).
- Fortschritt gab es nur als Statuszeile, die auf dem Tablet nicht sichtbar ist.
- Mehrfaches Tippen startete den Scan neu.

**Soll-Verhalten:**
- **Waage verbunden:** Ein Tipp tariert wie im Original.
- **Waage nicht verbunden:** Ein Tipp startet sofort Decaids Scan-and-Connect
  mit `connectPreferredScaleEarly=true`. Decaid beendet den Scan, sobald die
  bevorzugte Waage auftaucht, also nach etwa 1–3 s statt 17 s. Das
  Settings-Bundle wird nicht vorgeladen.
- **Anzeige im Waagen-Feld:**

  | Zustand | Text | Darstellung |
  | ------- | ---- | ----------- |
  | Suche läuft | „Searching…“ | pulsiert in Akzentfarbe |
  | nicht gefunden | „Not found“ | bernstein (`stat-warn`) |
  | Fehler | „Retry“ | bernstein |
  | Maschine schläft im Modus `disconnect` | „Wake first“ | neutral, es wird gar nicht gesucht |

  Der Tooltip erklärt jeweils den nächsten Schritt.
- **Weitere Tipps** während einer laufenden Suche werden ignoriert.
- **Ende der Anzeige:** Verbindet sich die Waage, egal ob durch die Suche oder
  durch Decaids Hintergrundsuche, verschwindet das Ergebnis und das Gewicht
  steht da. „Wake first“ verschwindet, sobald die Maschine wach ist.
- **Auto-connect in den Einstellungen** nutzt jetzt ebenfalls den schnellen Scan.
- **Demo-Modus:** Es wird nicht gesucht, wie bisher.

**Umsetzung:**
- `src/domain/forkScaleSearch.ts`: Zustände, Texte, Sleep-Regel, Rücksetzen.
- `src/controllers/forkScaleSearchFlow.ts`: `ScaleSearchFlow` mit schmalem
  Host-Port.
- `src/fork.css`: das Pulsieren, mit `prefers-reduced-motion` ohne Animation.
- Tests in `src/test/forkScaleSearch.test.ts`.

Andockstellen im Original:

| Datei | Änderung |
| ----- | -------- |
| `src/api/gateway.ts` | `connectPreferredDevices`: URL um `&connectPreferredScaleEarly=true` ergänzt |
| `src/test/gateway.test.ts` | erwartete URL angepasst |
| `src/render/topbarPresentation.ts` | optionales `scaleSearch` im Input, Text, Titel und Klasse des Waagen-Felds |
| `src/app.ts` | Import, `AppState.scaleSearch` (Start und Demo-Reset `'idle'`), `ScaleSearchFlow`-Konstruktion (Scan über `settingsController.connectPreferredDevices`, also die vorhandene `devices`-Lane; Tarieren über `machineSettings.handleScaleStatTap`), `'scale-stat'` → `scaleSearch.tap()`, `nextScaleSearchPhase` in `ingestLiveFrame`, `scaleSearch` in `topbarViewModel` |

**Beim Merge beachten:** Ändert das Original den Waagen-Knopf, die
Topbar-Projektion oder `connectPreferredDevices`, den Ablauf oben auf der
neuen Grundlage wiederherstellen. Das wäre auch ein guter Kandidat für einen PR
ans Original, sofort nutzbar für alle Decaid-Nutzer.

**Nicht auf der Maschine geprüft:** Ob `connectPreferredScaleEarly` mit deiner
Bookoo in der Praxis die erwarteten 1–3 s bringt. Im Demo-Modus sucht Beanie
nicht.

## Fixes, die im Original noch fehlen

Zurzeit keine.

**Erledigt durch das Original:** F1, Bewertungen auf Decaids 0–10-Skala
([giladger/Beanie#4](https://github.com/giladger/Beanie/issues/4)). Gilad hat
das Issue in v0.3.10 selbst behoben (b1cd183, `src/domain/enjoymentScale.ts`).
Die Fork-Variante wurde vor dem Merge von v0.3.13 zurückgenommen (ff2a6aa).

## Sync-Verlauf

| Datum      | Original | Notizen                                                             |
| ---------- | -------- | ------------------------------------------------------------------- |
| 2026-10-18 | v0.3.9   | Fork angelegt                                                        |
| 2026-11-30 | v0.3.13  | F1 zurückgenommen (im Original seit v0.3.10). Merge ohne Konflikte, A1–A3 und T1 unverändert gültig. Tablet-Größe laut Original: 1340×800. |
| 2026-12-22 | v0.3.13 + bd13147 | Ein Commit ohne neues Original-Release: Reinigungsläufe werden nicht mehr als Kaffee-Shot gespeichert. Merge ohne Konflikte, A1–A4 geprüft. Mit Decaid 0.9.5 abgeglichen. |

## Technische Fork-Änderungen

| #  | Änderung                                                          | Dateien                                                                 |
| -- | ----------------------------------------------------------------- | ----------------------------------------------------------------------- |
| T1 | Unit-Tests laufen unter Windows (Import-Pfad, Pfadtrenner, Datumsformat, Release-Test übersprungen); fürs Original geeignet | `src/test/runAll.ts`, `renderGuard`, `historyView`, `phoneView`, `releaseTag` (`*.test.ts`) |
| T2 | Fork-Doku und Hinweis für Agenten                                 | `FORK.md`, `CHANGELOG-FORK.md`, `CLAUDE.md` (Abschnitt „Fork“)          |
| T3 | Skin-Identität `beanie-fix` / „Beanie (Fork)“                     | `public/manifest.json` (nur `id` und `name`)                            |
| T4 | Fork-Releases per Tag `<Original-Version>-fork.<n>`               | `.github/workflows/fork-release.yml`, `scripts/fork-release-version.mjs` |

## Remotes

| Remote     | Ziel                         | Zweck                                         |
| ---------- | ---------------------------- | --------------------------------------------- |
| `origin`   | `The-Walker443/Beanie`       | dieser Fork; `main` trackt `origin/main`      |
| `upstream` | `giladger/Beanie`            | Original, nur lesen (Push-URL ist `DISABLED`) |

## Änderungen aus dem Original übernehmen

```bash
git fetch upstream
git log --oneline main..upstream/main   # was ist neu?
git merge upstream/main                 # Merge, kein Rebase – der Fork ist veröffentlicht
npm ci
npm test
npm run build
git push origin main
```

Bei Konflikten gewinnt im Zweifel das Original. Die eigene Anpassung wird
danach auf der neuen Grundlage wieder eingebaut, nach der Spezifikation oben.
Anschließend jeden Wunsch (A…) und jeden Fix (F…) kurz prüfen, dann ein neues
Fork-Release erstellen.

## Skin auf der Maschine

- **Maschine:** Decaid auf `10.100.100.171`. Die REST-API läuft auf Port 8080,
  der Einstiegspunkt der Skin auf Port 3000. Von außen geht das nur über das
  WireGuard-VPN nach Hause.
- **Skin:** ID `beanie-fix`, Name „Beanie (Fork)“. Daneben bleibt das Original
  `beanie` installiert und wählbar.
- **ID bewusst beibehalten:** Die ID stammt von der früheren Skin „Beanie (0-10
  Fix)“. So bleiben die Standard-Skin-Auswahl und der Browser-Speicher dieser
  Skin erhalten (Theme, Fotos, Scanner-Key). Decaid vergibt den Ursprung (Port)
  pro Skin-ID.
- **Regeln ab Decaid 0.9.4:** Pro GitHub-Quelle ist nur eine Skin-ID erlaubt, und
  eine Skin mit gleicher ID aus einer anderen Quelle wird abgelehnt
  (decentespresso/decaid#1311, #1315). Deshalb muss die ID `beanie-fix`
  bleiben. Mit der ID `beanie` des Originals ließe sich der Fork nicht
  installieren.
- **Geteilte Daten:** Fork und Original nutzen denselben Settings-Namespace
  `beanie` im Gateway. Rezepte und Einstellungen sind also in beiden Skins gleich.
- **Installation und Updates** kommen aus den GitHub-Releases dieses Forks.
  Decaid merkt sich die Quelle `github_release:The-Walker443/Beanie@<tag>` und
  spielt neuere Releases bei seiner regelmäßigen Update-Prüfung selbst ein.
  Gezielt anstoßen lässt sich das so (betrifft nur diese Skin):

  ```bash
  curl -X POST http://10.100.100.171:8080/api/v1/webui/skins/install/github-release -H "Content-Type: application/json" -d '{"repo":"The-Walker443/Beanie"}'
  ```

## Release

1. In `CHANGELOG-FORK.md` einen Abschnitt `## <version> - <datum>` anlegen.
   Die Version ist `<Original-Version>-fork.<n>`, z. B. `0.3.9-fork.1`. `n`
   beginnt nach jedem Original-Update wieder bei 1.
2. Committen und `main` pushen.
3. Den Tag mit genau der Version setzen und pushen, ohne `v` davor:
   `git tag -a 0.3.9-fork.1 -m "Release 0.3.9-fork.1"`, danach
   `git push origin 0.3.9-fork.1`.
4. Ab hier übernimmt `.github/workflows/fork-release.yml`:
   - Es trägt die Version in `package.json` und Manifest ein. Auf `main` bleiben
     diese Felder wie im Original, damit Versionssprünge des Originals
     konfliktfrei gemerged werden.
   - Es lässt Tests und Browser-Tests laufen.
   - Es baut `beanie-v<version>.zip` und veröffentlicht das Release.
5. Danach die Skin auf der Maschine aktualisieren, siehe oben.

`npm run release` und `release.yml` gehören zum Original (Tags `v*`) und werden
im Fork nicht benutzt.

## Lokale Einrichtung (Windows)

- Node 24 (wie in der CI des Originals).
- Das Repo nutzt LF-Zeilenenden: `git config core.autocrlf false` und
  `git config core.eol lf`. Das Original hat keine `.gitattributes`.
- Die npm-Skripte brauchen Bash-Syntax. Eine lokale, nicht eingecheckte `.npmrc`
  (in `.git/info/exclude` eingetragen) setzt dafür
  `script-shell=C:\Program Files\Git\bin\bash.exe`.
- Die Browser-Tests (`npm run test:browser`) brauchen einmalig
  `npx playwright install chromium`. In der CI laufen sie bei jedem Release mit.
- Lokale Vorschau: `beanie-dev` aus `.claude/launch.json`. Ohne erreichbaren
  Gateway (`decent:8080` löst lokal nicht auf) startet Beanie im Demo-Modus.
