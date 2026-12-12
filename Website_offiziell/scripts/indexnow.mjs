// IndexNow submission for instant Bing/Yandex indexing
// Run: node scripts/indexnow.mjs

import { readFileSync } from 'fs';
import { join } from 'path';

const API_KEY = '[REDACTED]';
const HOST = 'zm-handwerk-und-montage.de';
const KEY_LOCATION = `https://${HOST}/zmhw-indexnow-key.txt`;

const urls = [
  'https://zm-handwerk-und-montage.de/',
  'https://zm-handwerk-und-montage.de/services/montage-moebelaufbau-berlin.html',
  'https://zm-handwerk-und-montage.de/services/elektro-geraeteservice-berlin.html',
  'https://zm-handwerk-und-montage.de/services/hausmeisterservice-kleinreparaturen-berlin.html',
  'https://zm-handwerk-und-montage.de/services/kuechenmontage-berlin.html',
  'https://zm-handwerk-und-montage.de/services/sanitaerarbeiten-berlin.html',
  'https://zm-handwerk-und-montage.de/services/fenster-tueren-montage-berlin.html',
  'https://zm-handwerk-und-montage.de/services/maler-tapezierarbeiten-berlin.html',
  'https://zm-handwerk-und-montage.de/services/zaun-torbau-berlin.html',
  'https://zm-handwerk-und-montage.de/impressum.html',
  'https://zm-handwerk-und-montage.de/datenschutz.html'
];

async function submitIndexNow() {
  const payload = {
    host: HOST,
    key: API_KEY,
    keyLocation: KEY_LOCATION,
    urlList: urls
  };

  try {
    const response = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify(payload)
    });
    const result = await response.text();
    console.log('IndexNow Response:', response.status, result);
  } catch (e) {
    console.error('IndexNow Error:', e.message);
  }
}

submitIndexNow();