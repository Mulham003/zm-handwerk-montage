import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App.jsx'
import '@/index.css'
import { applyRemoteOnBoot } from '@/lib/aiGithub'
import { applyStoredTheme } from '@/lib/theme'

// Design-Theme (von der Admin-KI gesetzt) vor dem ersten Rendern anwenden –
// verhindert Farbaufblinken und gilt auch ohne Admin-Login.
applyStoredTheme()

// Beim App-Start: gepushte Website-Daten nachziehen (Content/Preise/Services
// für Besucher), danach rendern. Bei Fehler/Offline läuft die Seite trotzdem
// mit der letzten lokal vorhandenen Version weiter.
applyRemoteOnBoot()
  .catch(() => {})
  .finally(() => {
    ReactDOM.createRoot(document.getElementById('root')).render(<App />)
    // PWA: Service-Worker global registrieren, damit die Seite auf Android/iOS
    // als App installierbar ist (»Zum Startbildschirm hinzufügen«) und offline läuft.
    if ("serviceWorker" in navigator && import.meta.env.PROD) {
      navigator.serviceWorker.register("/sw.js").catch(() => { /* Offline optional */ });
    }
  })
