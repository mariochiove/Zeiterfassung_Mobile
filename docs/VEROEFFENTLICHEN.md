# App bauen und verteilen

Stand: Dezember 2026. Preise und Regeln der Stores ändern sich, bitte vor dem Veröffentlichen kurz prüfen.

## Was kostet was?

| Weg | Kosten | Für wen |
| --- | --- | --- |
| **Expo Go** (QR-Code scannen) | kostenlos | Zum Testen, iOS und Android |
| **Web-App auf Netlify** (Link / Home-Bildschirm) | kostenlos | iPhone und Android, siehe [WEB-APP-NETLIFY.md](WEB-APP-NETLIFY.md) |
| **Android-APK über GitHub Releases** | kostenlos | Jeder Android-Nutzer kann die Datei laden und installieren |
| **Google Play Store** | einmalig 25 US-Dollar | Offizieller Store für Android |
| **Apple App Store / TestFlight** | 99 US-Dollar pro Jahr | Einziger Weg, die App an andere iPhones zu verteilen |

**Kurz:** Android geht komplett kostenlos (APK). Für iPhones gibt es keinen kostenlosen Weg, die App an andere Leute zu geben. Ohne Bezahlung kann man sie nur selbst testen (Expo Go oder 7 Tage gültige Installation über einen Mac mit Xcode).

Hinweis: Google führt ab 2026/2027 schrittweise eine Entwickler-Verifizierung auch für APKs außerhalb des Play Stores ein. Für das Teilen mit bis zu 20 Geräten gibt es laut Google ein kostenloses Konto ohne Gebühr.

## Android-APK kostenlos bauen (mit EAS, kostenlosem Expo-Konto)

1. Kostenloses Konto auf [expo.dev](https://expo.dev) anlegen (der Free-Plan enthält Builds für Android und iOS).
2. Im Projektordner:
   ```bash
   npm install -g eas-cli
   eas login
   eas build -p android --profile preview
   ```
3. Nach einigen Minuten gibt es einen Link zur fertigen `.apk`-Datei.
4. Die Datei auf GitHub unter **Releases → Draft a new release** hochladen.
5. Nutzer öffnen den Link auf dem Android-Handy und installieren die App („Installation aus unbekannten Quellen“ erlauben).

## Später: in die Stores

- **Google Play:** `eas build -p android --profile production` erzeugt eine `.aab`-Datei für die Play Console.
- **App Store:** Apple Developer Program beitreten, dann `eas build -p ios --profile production` und `eas submit -p ios`.
