# Zeiterfassung Mobile

**Arbeitszeit erfassen in Sekunden, direkt auf dem Handy, statt auf einem Zettel.**

Zeiterfassung Mobile ist eine einfache App für iOS und Android. Sie hilft Menschen, die draußen oder unterwegs arbeiten, ihre Arbeitszeiten schnell und ohne Aufwand festzuhalten.

**👉 Live-Demo ausprobieren:** [zeiterfassung-mobile.netlify.app](https://zeiterfassung-mobile.netlify.app) (läuft im Browser, auch auf dem Handy)

<p align="center">
  <img src="docs/screenshots/2-laeuft.png" alt="Arbeit läuft: Start/Stopp mit einem Tipp" width="230">
  <img src="docs/screenshots/5-uebersicht.png" alt="Wochenübersicht der Arbeitsstunden" width="230">
  <img src="docs/screenshots/6-nachtragen.png" alt="Arbeitszeit nachtragen" width="230">
</p>

> 🇬🇧 **In English:** A simple, mobile-first **time tracking app** for tradespeople, drivers and warehouse staff. Clock in and out with one tap, track breaks and see your weekly hours. Built with **Expo / React Native** for iOS and Android, plus a free **PWA** web version.

> 🚧 **Status:** In Entwicklung. Dieses Repository dokumentiert den Weg von der Idee bis zur fertigen App.

---

## Warum diese App?

Auf vielen Baustellen, in Werkstätten und in der Logistik wird die Arbeitszeit noch auf Papier notiert. Das ist umständlich, Zettel gehen verloren, und am Monatsende muss alles mühsam zusammengerechnet werden.

Das Handy ist sowieso immer dabei. Warum also nicht die Zeit gleich dort erfassen, mit ein, zwei Fingertipps?

## Für wen ist die App?

- **Handwerker** auf der Baustelle oder beim Kunden
- **Logistiker**, Fahrer und Lagerpersonal
- Alle, die **ohne festen Schreibtisch** arbeiten und ihre Zeit einfach festhalten möchten

## Geplante Funktionen

Die folgenden Funktionen sind **geplant** und werden Schritt für Schritt umgesetzt:

- [ ] **Start / Stopp mit einem Tipp:** Arbeitsbeginn und Feierabend sofort erfassen
- [ ] **Pausen erfassen:** Pausen einfach starten und beenden
- [ ] **Zeiten nachtragen und korrigieren:** falls man das Einstempeln einmal vergessen hat
- [ ] **Übersicht:** Arbeitsstunden pro Tag, Woche und Monat auf einen Blick
- [ ] **Notiz pro Eintrag:** z. B. Kunde, Baustelle oder Tour
- [ ] **Export:** Stunden als Liste weitergeben (z. B. an den Chef oder die Buchhaltung)

## Design-Prinzip

> **Schlicht. Praktisch. Ohne Schnickschnack.**

- **Schnell:** Die wichtigste Aktion (Zeit starten oder stoppen) ist sofort erreichbar.
- **Einfach:** Klare Oberfläche, große Knöpfe, auch mit Arbeitshandschuhen gut bedienbar.
- **Motivierend:** Ein aufgeräumtes Design, das man gerne benutzt.
- **Zweckmäßig:** Nur das, was man im Arbeitsalltag wirklich braucht.

## So funktioniert die App

Alle Bildschirme der ersten Version und wie sie zusammenhängen. Jeder Pfeil zeigt, was beim Antippen passiert.

![App-Ablauf: alle Bildschirme mit Pfeilen](docs/design/app-ablauf.png)

Zum Vergrößern: [Bild öffnen](docs/design/app-ablauf.png) oder die [HTML-Version](docs/design/app-ablauf.html) herunterladen und im Browser öffnen.

## Plattformen

Das Ziel ist eine **echte, installierbare Mobile App** für:

- 📱 iOS (iPhone)
- 🤖 Android

Gebaut mit **Expo (React Native)**: ein Code für beide Systeme. Mehr dazu in [docs/ENTWICKLUNG.md](docs/ENTWICKLUNG.md), zum kostenlosen Verteilen siehe [docs/VEROEFFENTLICHEN.md](docs/VEROEFFENTLICHEN.md).

Bis dahin gibt es eine kostenlose **Web-Version**, die man im Browser öffnet und auf den Home-Bildschirm legen kann: **[zeiterfassung-mobile.netlify.app](https://zeiterfassung-mobile.netlify.app)**. Wie das funktioniert: [docs/WEB-APP-NETLIFY.md](docs/WEB-APP-NETLIFY.md).

## Roadmap

1. ✅ Idee und Ziel festlegen
2. ✅ Funktionen und Design planen
3. ✅ Technik auswählen
4. ✅ Erste Version: Start / Stopp, Pausen, Nachtragen und Wochenübersicht
5. ⬜ Testen mit echten Nutzern aus Handwerk und Logistik
6. ⬜ Veröffentlichung im App Store und Google Play Store

## Mitmachen und Feedback

Ideen, Wünsche oder Erfahrungen aus dem Arbeitsalltag sind herzlich willkommen. Eröffne dazu einfach ein [Issue](../../issues).

## Lizenz

Der Code steht unter der [MIT-0-Lizenz](LICENSE) (MIT No Attribution): Du darfst ihn frei nutzen, ändern und weitergeben, auch ohne Namensnennung. Persönliche Daten des Autors sind nicht Teil der Lizenz und dürfen nicht weiterverbreitet werden.

Für **Jobangebote oder Zusammenarbeit** erreichst du mich über mein [GitHub-Profil](https://github.com/mariochiove).

---

*Entwickelt von [Mario](https://github.com/mariochiove)*
