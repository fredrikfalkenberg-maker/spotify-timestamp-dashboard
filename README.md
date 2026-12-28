# Spotify Timestamp Dashboard

Et enkelt dashbord med **10 knapper** som spiller Spotify-låter fra et bestemt tidspunkt i sangen.

## Krav
- Spotify Premium (nødvendig for playback control)
- Spotify-appen åpen på en enhet (telefon, PC, etc.)

## Oppsett

### 1. Opprett Spotify-app
1. Gå til [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Logg inn og klikk **Create app**
3. Gi den et navn (f.eks. "Timestamp Dashboard")
4. Sett Redirect URI til:
   - For GitHub Pages: `https://fredrikfalkenberg-maker.github.io/spotify-timestamp-dashboard/`
   - For lokal testing: `http://127.0.0.1:5500/` eller lignende
5. Kopier **Client ID**

### 2. Konfigurer appen
1. Åpne `app.js`
2. Erstatt `DIN_CLIENT_ID_HER` med din Client ID
3. Rediger `BUTTONS`-arrayen med dine ønskede låter og starttider (i sekunder)

### 3. Finn Spotify URI
I Spotify-appen:
- Høyreklikk på låten → Del → Kopier Spotify URI
- Lim inn i `trackUri`

### 4. Deploy
**GitHub Pages:**
1. Gå til repoet → Settings → Pages
2. Source: Deploy from branch → main / root
3. Vent et minutt, så er appen live på `https://fredrikfalkenberg-maker.github.io/spotify-timestamp-dashboard/`

**Lokal:**
Åpne `index.html` i nettleser (bruk en lokal server, f.eks. Live Server i VS Code, for at redirect skal fungere).

## Bruk
1. Klikk **Logg inn med Spotify**
2. Godkjenn tilgang
3. Klikk en knapp → låten starter fra det angitte tidspunktet på din aktive Spotify-enhet

## Tilpasning
Alt du trenger å endre ligger øverst i `app.js` under `BUTTONS`.

Du kan ha så mange knapper du vil – bare legg til flere objekter i arrayen.
