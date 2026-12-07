# Web-App auf Netlify (kostenlos)

Aus demselben Code baut Expo auch eine **Web-Version** der App. Die läuft im Browser und lässt sich auf dem Handy wie eine App auf den Home-Bildschirm legen (eine sogenannte **PWA**). Das ist kostenlos und funktioniert auf iPhone und Android, ohne App Store.

Die echte iOS- und Android-App bleibt das Ziel (siehe [VEROEFFENTLICHEN.md](VEROEFFENTLICHEN.md)). Die Web-Version ist der schnelle Weg, die App heute schon mit Leuten zu teilen.

## Was ist schon eingerichtet?

| Datei | Wozu |
| --- | --- |
| `netlify.toml` | Sagt Netlify, wie gebaut wird (`npx expo export --platform web`) und welcher Ordner online geht (`dist`) |
| `public/index.html` | Startseite: Deutsch, Home-Bildschirm-Icon für iPhone, App-Modus ohne Browserleiste |
| `public/manifest.json` | Name, Farben und Icons, damit Android/Chrome die App „installieren“ kann |
| `public/sw.js` | Service Worker: Die App startet auch **ohne Internet** (z. B. im Keller oder Funkloch) |
| `public/icons/` | App-Icon (grüne Uhr) in allen nötigen Größen |

Nach dem Einrichten baut Netlify bei **jedem Push auf `main` automatisch** eine neue Version.

## Einmalig: Netlify mit GitHub verbinden (Klick für Klick)

1. Öffne [app.netlify.com](https://app.netlify.com) und melde dich an (am einfachsten mit **„Log in with GitHub“**).
2. Klicke auf **„Add new project“** (früher hieß es „Add new site“) und dann auf **„Import an existing project“**.
3. Wähle **GitHub**. Falls GitHub fragt, ob Netlify Zugriff bekommen darf: **„Authorize“** bzw. **„Install“** klicken. Du kannst dort **„Only select repositories“** wählen und nur `Zeiterfassung_Mobile` freigeben.
4. Wähle in der Liste das Repository **`Zeiterfassung_Mobile`**.
5. Netlify liest die Einstellungen aus `netlify.toml` und füllt sie selbst aus. Prüfe nur kurz:
   - **Branch to deploy:** `main`
   - **Build command:** `npx expo export --platform web`
   - **Publish directory:** `dist`
6. Gib dem Projekt einen Namen (z. B. `zeiterfassung`). Daraus wird die Adresse, z. B. `https://zeiterfassung.netlify.app`. Ist der Name vergeben, probiere einen anderen.
7. Klicke auf **„Deploy“**. Nach 1 bis 3 Minuten ist die App unter dem Link erreichbar.

Den Namen kannst du später ändern unter **Project configuration → General → Change project name**.

## So legen Nutzer die App auf den Home-Bildschirm

**iPhone (Safari):**
1. Link in **Safari** öffnen.
2. Unten auf das **Teilen-Symbol** (Quadrat mit Pfeil nach oben) tippen.
3. **„Zum Home-Bildschirm“** wählen und **„Hinzufügen“** tippen.

**Android (Chrome):**
1. Link in **Chrome** öffnen.
2. Oben rechts auf **⋮** tippen.
3. **„App installieren“** oder **„Zum Startbildschirm hinzufügen“** wählen.

Danach startet die App mit dem grünen Uhr-Icon, ohne Browserleiste.

## Gut zu wissen

- **Daten bleiben auf dem Handy**, im Speicher des Browsers. Wer den Browser-Verlauf/Website-Daten löscht oder das Handy wechselt, verliert die Einträge. Online-Speicherung (z. B. mit Supabase) kommt später.
- Auf dem iPhone sind die Daten der Home-Bildschirm-App und der Safari-Seite **getrennt**. Am besten immer über das Icon öffnen.
- Updates kommen automatisch: Beim nächsten Öffnen mit Internet lädt die App die neue Version.
- Kosten: Der Free-Plan von Netlify reicht für dieses Projekt locker.

## Selbst lokal testen

```bash
npm run build:web          # baut die Web-Version in den Ordner dist/
npx serve dist             # zeigt sie unter http://localhost:3000
```
