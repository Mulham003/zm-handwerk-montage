import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App.jsx'
import '@/index.css'
import { applyStoredTheme } from '@/lib/theme'

// Design-Theme (von der Admin-KI gesetzt) vor dem ersten Rendern anwenden –
// verhindert Farbaufblinken und gilt auch ohne Admin-Login.
applyStoredTheme()

// Sofort rendern – die Seite darf nicht auf Netzwerkaufrufe warten (LCP).
// Die statische Vorschau in index.html wird hydriert, damit der erste
// Bildschirm sofort sichtbar bleibt und nicht neu aufgebaut werden muss.
const rootEl = document.getElementById('root')
if (rootEl.hasChildNodes()) {
  ReactDOM.hydrateRoot(rootEl, <App />)
} else {
  ReactDOM.createRoot(rootEl).render(<App />)
}

// PWA: Service-Worker global registrieren, damit die Seite auf Android/iOS
// als App installierbar ist (»Zum Startbildschirm hinzufügen«) und offline läuft.
if ("serviceWorker" in navigator && import.meta.env.PROD) {
  navigator.serviceWorker.register("/sw.js").catch(() => { /* Offline optional */ });
}

// Gepushte Website-Daten (falls der Admin neue Inhalte über GitHub
// veröffentlicht hat) nachträglich im Hintergrund laden. Der Code dafür wird
// erst bei Bedarf geladen und blockiert den ersten Seitenaufbau nicht.
if (typeof window !== "undefined") {
  import("@/lib/aiGithub")
    .then(({ applyRemoteOnBoot }) => applyRemoteOnBoot())
    .then((applied) => {
      if (applied) window.location.reload();
    })
    .catch(() => {});
}
