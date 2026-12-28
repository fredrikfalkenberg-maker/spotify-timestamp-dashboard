// ============================================================
// KONFIGURASJON - REDIGER HER
// ============================================================
const CLIENT_ID = '661ac5b7054b45f3a542edff27d3aec4'; // Fra Spotify Developer Dashboard
const REDIRECT_URI = window.location.origin + window.location.pathname; // Automatisk for GitHub Pages / lokal

// 10 knapper. Endre label, trackUri og positionSeconds.
// Finn track URI: Høyreklikk låt i Spotify → Del → Kopier Spotify URI
const BUTTONS = [
  { label: "Blinding Lights", trackUri: "spotify:track:0VjIjW4GlUZAMYd2vXMi3b", positionSeconds: 0 },
  { label: "Shape of You (fra 30s)", trackUri: "spotify:track:7qiZfU4dY1lWllzX7mPBI3", positionSeconds: 30 },
  { label: "Starboy (fra 1:00)", trackUri: "spotify:track:7MXVkk9YMctZqd1Srtv4MB", positionSeconds: 60 },
  { label: "Sunflower", trackUri: "spotify:track:0RiRZpuVRbi7oqRdSMwhQY", positionSeconds: 15 },
  { label: "Someone You Loved", trackUri: "spotify:track:7qEHsqek33rTcFNT9PFqLf", positionSeconds: 45 },
  { label: "Perfect", trackUri: "spotify:track:0tgVpDi06FyKpA1z0VMD4v", positionSeconds: 20 },
  { label: "Closer", trackUri: "spotify:track:7BKLCZ1jbUBVqRi2FVlTVw", positionSeconds: 10 },
  { label: "Believer", trackUri: "spotify:track:0pqnGHJpmpxLKifKRmU6WP", positionSeconds: 5 },
  { label: "Yellow", trackUri: "spotify:track:3AJwUDP919kvQ9QcozQPxg", positionSeconds: 40 },
  { label: "Riptide", trackUri: "spotify:track:7yq4Qj7cqayVTp3FF9CWbm", positionSeconds: 25 }
];

// ============================================================
// IKKE REDIGER UNDER HER (med mindre du vet hva du gjør)
// ============================================================
const SCOPES = 'user-modify-playback-state user-read-playback-state';

const authorizationEndpoint = "https://accounts.spotify.com/authorize";
const tokenEndpoint = "https://accounts.spotify.com/api/token";

let accessToken = localStorage.getItem('spotify_access_token');
let tokenExpiry = parseInt(localStorage.getItem('spotify_token_expiry') || '0');

// PKCE helpers
function generateRandomString(length) {
  const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const values = crypto.getRandomValues(new Uint8Array(length));
  return values.reduce((acc, x) => acc + possible[x % possible.length], "");
}

async function sha256(plain) {
  const encoder = new TextEncoder();
  const data = encoder.encode(plain);
  return crypto.subtle.digest('SHA-256', data);
}

function base64urlencode(a) {
  return btoa(String.fromCharCode.apply(null, new Uint8Array(a)))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function login() {
  const codeVerifier = generateRandomString(64);
  localStorage.setItem('code_verifier', codeVerifier);
  const hashed = await sha256(codeVerifier);
  const codeChallenge = base64urlencode(hashed);

  const params = new URLSearchParams({
    response_type: 'code',
    client_id: CLIENT_ID,
    scope: SCOPES,
    code_challenge_method: 'S256',
    code_challenge: codeChallenge,
    redirect_uri: REDIRECT_URI
  });

  window.location = `${authorizationEndpoint}?${params}`;
}

async function getToken(code) {
  const codeVerifier = localStorage.getItem('code_verifier');
  const response = await fetch(tokenEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: CLIENT_ID,
      grant_type: 'authorization_code',
      code,
      redirect_uri: REDIRECT_URI,
      code_verifier: codeVerifier
    })
  });
  return response.json();
}

async function refreshToken() {
  const refreshToken = localStorage.getItem('spotify_refresh_token');
  if (!refreshToken) return null;
  const response = await fetch(tokenEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: CLIENT_ID,
      grant_type: 'refresh_token',
      refresh_token: refreshToken
    })
  });
  return response.json();
}

async function ensureToken() {
  if (accessToken && Date.now() < tokenExpiry) return accessToken;
  const data = await refreshToken();
  if (data && data.access_token) {
    accessToken = data.access_token;
    tokenExpiry = Date.now() + (data.expires_in * 1000) - 60000;
    localStorage.setItem('spotify_access_token', accessToken);
    localStorage.setItem('spotify_token_expiry', tokenExpiry);
    if (data.refresh_token) localStorage.setItem('spotify_refresh_token', data.refresh_token);
    return accessToken;
  }
  return null;
}

async function playTrack(trackUri, positionMs) {
  const token = await ensureToken();
  if (!token) {
    alert('Ikke innlogget. Logg inn på nytt.');
    return;
  }

  const response = await fetch('https://api.spotify.com/v1/me/player/play', {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      uris: [trackUri],
      position_ms: positionMs
    })
  });

  if (response.status === 204) {
    document.getElementById('status').textContent = 'Spiller...';
  } else if (response.status === 404) {
    alert('Ingen aktiv Spotify-enhet funnet. Åpne Spotify på telefon eller PC og prøv igjen.');
  } else {
    const err = await response.json().catch(() => ({}));
    alert('Feil: ' + (err.error?.message || response.status));
  }
}

function renderButtons() {
  const grid = document.getElementById('buttons-grid');
  grid.innerHTML = '';
  BUTTONS.forEach(btn => {
    const button = document.createElement('button');
    button.className = 'track-btn';
    const mins = Math.floor(btn.positionSeconds / 60);
    const secs = btn.positionSeconds % 60;
    const posText = btn.positionSeconds === 0 ? 'Fra start' : `Fra ${mins}:${secs.toString().padStart(2, '0')}`;
    button.innerHTML = `<span class="label">${btn.label}</span><span class="pos">${posText}</span>`;
    button.onclick = () => playTrack(btn.trackUri, btn.positionSeconds * 1000);
    grid.appendChild(button);
  });
}

function showDashboard() {
  document.getElementById('auth-section').classList.add('hidden');
  document.getElementById('dashboard').classList.remove('hidden');
  document.getElementById('status').textContent = 'Innlogget ✓';
  renderButtons();
}

// Init
async function init() {
  const urlParams = new URLSearchParams(window.location.search);
  const code = urlParams.get('code');

  if (code) {
    const tokenData = await getToken(code);
    if (tokenData.access_token) {
      accessToken = tokenData.access_token;
      tokenExpiry = Date.now() + (tokenData.expires_in * 1000) - 60000;
      localStorage.setItem('spotify_access_token', accessToken);
      localStorage.setItem('spotify_token_expiry', tokenExpiry);
      if (tokenData.refresh_token) localStorage.setItem('spotify_refresh_token', tokenData.refresh_token);
      // Clean URL
      window.history.replaceState({}, document.title, window.location.pathname);
      showDashboard();
    }
  } else if (accessToken && Date.now() < tokenExpiry) {
    showDashboard();
  } else {
    document.getElementById('login-btn').onclick = login;
  }
}

init();
