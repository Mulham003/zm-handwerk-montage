// Setzt die GitHub-Pages-DNS-Records in einer Netlify-DNS-Zone.
// Aufruf:  $env:NETLIFY_TOKEN="..."; node scripts/netlify-dns.mjs
// Optional: $env:DNS_ZONE="zm-handwerk-und-montage.de"
//
// GitHub Pages (Apex) braucht genau diese vier A-Records:
//   185.199.108.153 / 185.199.109.153 / 185.199.110.153 / 185.199.111.153
// www zeigt als CNAME auf <user>.github.io

const TOKEN = process.env.NETLIFY_TOKEN;
const ZONE_NAME = process.env.DNS_ZONE || "zm-handwerk-und-montage.de";
const APEX_IPS = ["185.199.108.153", "185.199.109.153", "185.199.110.153", "185.199.111.153"];
const WWW_TARGET = process.env.PAGES_HOST || "mulham003.github.io";

if (!TOKEN) {
  console.error("FEHLER: NETLIFY_TOKEN ist nicht gesetzt.");
  process.exit(1);
}

const api = async (path, init = {}) => {
  const res = await fetch(`https://api.netlify.com/api/v1${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      "Content-Type": "application/json",
      ...(init.headers || {})
    }
  });
  const text = await res.text();
  let body;
  try { body = text ? JSON.parse(text) : null; } catch { body = text; }
  if (!res.ok) throw new Error(`${init.method || "GET"} ${path} → ${res.status}: ${text.slice(0, 300)}`);
  return body;
};

const zones = await api("/dns_zones");
const zone = (Array.isArray(zones) ? zones : []).find((z) => z.name === ZONE_NAME);
if (!zone) {
  console.error(`Zone ${ZONE_NAME} nicht gefunden. Vorhanden: ${(zones || []).map((z) => z.name).join(", ") || "keine"}`);
  process.exit(1);
}
console.log(`Zone: ${zone.name} (${zone.id}), account: ${zone.account_slug}`);

const records = await api(`/dns_zones/${zone.id}/dns_records`);
const list = Array.isArray(records) ? records : (records.records || []);
console.log(`\nAktuell (${list.length} Records):`);
for (const r of list) console.log(`  ${r.type.padEnd(6)} ${(r.hostname || "").padEnd(38)} ${r.value || r.ip || ""}`);

const apex = list.filter((r) => r.type === "A" && (r.hostname === ZONE_NAME || r.hostname === `${ZONE_NAME}.`));
const keep = apex.filter((r) => APEX_IPS.includes(r.value));
const remove = apex.filter((r) => !APEX_IPS.includes(r.value));

for (const r of remove) {
  console.log(`\nLösche alten A-Record ${r.value}`);
  await api(`/dns_zones/${zone.id}/dns_records/${r.id}`, { method: "DELETE" });
}

const existingValues = keep.map((r) => r.value);
for (const ip of APEX_IPS) {
  if (existingValues.includes(ip)) {
    console.log(`A ${ip} ist schon gesetzt`);
    continue;
  }
  console.log(`Lege A ${ip} an`);
  await api(`/dns_zones/${zone.id}/dns_records`, {
    method: "POST",
    body: JSON.stringify({ type: "A", hostname: ZONE_NAME, value: ip, ttl: 3600 })
  });
}

const wwwRecords = list.filter((r) => r.type === "CNAME" && r.hostname.startsWith("www."));
for (const r of wwwRecords) {
  if (r.value === WWW_TARGET) {
    console.log(`CNAME www → ${WWW_TARGET} ist schon gesetzt`);
    continue;
  }
  console.log(`Lösche alten CNAME www → ${r.value}`);
  await api(`/dns_zones/${zone.id}/dns_records/${r.id}`, { method: "DELETE" });
}
if (!wwwRecords.some((r) => r.value === WWW_TARGET)) {
  console.log(`Lege CNAME www → ${WWW_TARGET} an`);
  await api(`/dns_zones/${zone.id}/dns_records`, {
    method: "POST",
    body: JSON.stringify({ type: "CNAME", hostname: `www.${ZONE_NAME}`, value: WWW_TARGET, ttl: 3600 })
  });
}

const after = await api(`/dns_zones/${zone.id}/dns_records`);
console.log("\nNeu:");
for (const r of after.records || after) console.log(`  ${r.type.padEnd(6)} ${(r.hostname || "").padEnd(38)} ${r.value || r.ip || ""}`);
console.log("\nFertig. DNS-Propagation dauert meist 1–5 Minuten.");
