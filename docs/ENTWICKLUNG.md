# Entwicklung

## Technik

| Was | Wahl | Warum |
| --- | --- | --- |
| Framework | [Expo](https://expo.dev) (React Native) mit TypeScript | Ein Code für iOS **und** Android, echte native App, kostenloses Testen mit der App „Expo Go“ |
| Speicherung | AsyncStorage (lokal auf dem Handy) | Funktioniert offline, kein Konto, kein Server, keine Kosten |
| Tests | Jest | Prüft die Zeitberechnung automatisch |

## Ordnerstruktur

```
App.tsx                  Einstieg: Tabs „Heute“ und „Übersicht“
src/logic/time.ts        Alle Berechnungen (Arbeitszeit, Pausen, Tage, Wochen)
src/logic/time.test.ts   Tests dazu
src/screens/             Die beiden Bildschirme
src/components/          Knöpfe, Eintragszeile, Formular zum Nachtragen
src/storage.ts           Speichern und Laden auf dem Handy
src/theme.ts             Farben
```

## App auf dem eigenen Handy ausprobieren

1. [Node.js](https://nodejs.org) (LTS) installieren.
2. Auf dem Handy die App **Expo Go** installieren (App Store / Google Play, kostenlos).
3. Im Projektordner:
   ```bash
   npm install
   npm start
   ```
4. Den QR-Code scannen (iPhone: mit der Kamera, Android: in Expo Go). Die App startet.

Handy und Computer müssen im gleichen WLAN sein.

## Prüfen

```bash
npm test          # Tests der Zeitberechnung
npm run typecheck # TypeScript-Prüfung
```

## Screenshots (Version 0.1)

| Heute | Übersicht | Nachtragen |
| --- | --- | --- |
| ![Heute](screenshots/2-laeuft.png) | ![Übersicht](screenshots/5-uebersicht.png) | ![Nachtragen](screenshots/6-nachtragen.png) |
