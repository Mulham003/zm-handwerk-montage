import LegalPage from "@/components/site/LegalPage";
import { SITE_DEFAULTS, phoneHref } from "@/lib/siteDefaults";

export default function Datenschutz() {
  return (
    <LegalPage
      title="Datenschutzerklärung"
      subtitle="Informationen zur Verarbeitung personenbezogener Daten nach Art. 13 und 14 DSGVO"
    >
      <h2>1. Verantwortlicher</h2>
      <p>
        Verantwortlich für die Datenverarbeitung auf dieser Website ist:
        <br />
        <strong>Zakaria Maat</strong> – ZM – Handwerk &amp; Montage
        <br />
        Märkische Zeile, 13439 Berlin, Deutschland
        <br />
        Telefon: <a href={phoneHref(SITE_DEFAULTS.phone)}>{SITE_DEFAULTS.phone}</a>
        <br />
        E-Mail: <a href={`mailto:${SITE_DEFAULTS.email}`}>{SITE_DEFAULTS.email}</a>
      </p>
      <p>
        Ein Datenschutzbeauftragter ist gesetzlich nicht erforderlich und daher nicht bestellt.
      </p>

      <h2>2. Grundsätze</h2>
      <p>
        Wir verarbeiten personenbezogene Daten nur, soweit dies für die Bereitstellung einer
        funktionsfähigen Website und unserer Leistungen erforderlich ist. Diese Website ist bewusst
        datensparsam aufgebaut: Es gibt kein Nutzerkonto für Besucher, keine Werbenetzwerke, keine
        Analyse- oder Tracking-Dienste und keine Cookies zu Marketingzwecken.
      </p>

      <h2>3. Hosting (GitHub Pages)</h2>
      <p>
        Diese Website wird bei GitHub Pages gehostet, einem Dienst der GitHub, Inc., 88 Colin P.
        Kelly Jr. Street, San Francisco, CA 94107, USA (Teil der Microsoft Corporation).
      </p>
      <p>
        Beim Aufruf der Seiten verarbeitet GitHub technisch notwendige Verbindungsdaten. Dazu können
        insbesondere die IP-Adresse, Datum und Uhrzeit des Zugriffs, die aufgerufene Datei, die
        übertragene Datenmenge, Browsertyp und Betriebssystem sowie die zuvor besuchte Seite gehören.
        Diese Verarbeitung ist erforderlich, um die Website auszuliefern und Angriffe abzuwehren.
        Rechtsgrundlage ist unser berechtigtes Interesse an einem sicheren und stabilen Betrieb
        gemäß Art. 6 Abs. 1 lit. f DSGVO.
      </p>
      <p>
        GitHub kann Daten in die USA übermitteln. Die Übermittlung stützt sich auf die
        Standardvertragsklauseln der EU-Kommission bzw. auf eine Zertifizierung nach dem
        EU-US Data Privacy Framework. Weitere Informationen:
        <a href="https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener noreferrer">
          Datenschutzerklärung von GitHub
        </a>.
      </p>
      <p>
        Die Namensauflösung der Domain erfolgt über den DNS-Dienst von Netlify, Inc., 512 2nd Street,
        San Francisco, CA 94107, USA. Dabei werden die Abfragen der aufrufenden Geräte verarbeitet,
        damit die Domain zur Website führt (Art. 6 Abs. 1 lit. f DSGVO).
      </p>

      <h2>4. Schriftarten von Google Fonts</h2>
      <p>
        Zur einheitlichen Darstellung der Typografie werden Schriftarten von Google Fonts geladen,
        einem Dienst der Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland.
      </p>
      <p>
        Beim Laden der Schriften baut Ihr Browser eine Verbindung zu Servern von Google auf. Dabei
        wird unter anderem Ihre IP-Adresse an Google übermittelt; ob Sie diese Website besuchen, kann
        Google demnach technisch nachvollziehen. Rechtsgrundlage ist unser berechtigtes Interesse an
        einer ansprechenden und einheitlichen Darstellung gemäß Art. 6 Abs. 1 lit. f DSGVO.
      </p>
      <p>
        Wenn Sie diese Datenübertragung vermeiden möchten, können Sie in Ihrem Browser das Laden
        externer Schriftarten blockieren oder eine Browser-Erweiterung nutzen. Die Seite bleibt dabei
        lesbar, wird aber mit einer Ersatzschrift angezeigt. Weitere Informationen:
        <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
          Datenschutzerklärung von Google
        </a>.
      </p>

      <h2>5. Cookies und Reichweitenmessung</h2>
      <p>
        Diese Website setzt keine Cookies zu Analyse-, Marketing- oder Profilbildungszwecken ein.
        Es werden keine Dienste wie Google Analytics, Meta-Pixel oder vergleichbare Werkzeuge
        geladen. Aus diesem Grund gibt es auch kein Cookie-Banner.
      </p>

      <h2>6. Kontaktaufnahme</h2>
      <p>
        Wenn Sie uns anrufen, eine E-Mail schreiben oder uns über einen Messenger kontaktieren,
        verarbeiten wir die von Ihnen mitgeteilten Daten (Name, Kontaktdaten, Inhalt der Anfrage,
        Adresse und Terminwünsche), um Ihre Anfrage zu beantworten und einen Auftrag vorzubereiten
        oder durchzuführen.
      </p>
      <p>
        Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO (vorvertragliche Maßnahmen und
        Vertragserfüllung) sowie Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an der
        Beantwortung Ihrer Anfrage). Gesetzliche Aufbewahrungsfristen für Geschäftskorrespondenz
        (§ 147 AO, § 257 HGB) bleiben unberührt; danach löschen wir die Daten.
      </p>
      <p>
        Bitte beachten Sie, dass bei Kontakt über WhatsApp oder soziale Netzwerke die jeweiligen
        Anbieter eigene Daten verarbeiten. Nutzen Sie für vertrauliche Angaben lieber Telefon oder
        E-Mail.
      </p>

      <h2>7. Terminanfrage, Preisrechner und Admin-Bereich</h2>
      <p>
        Diese Website arbeitet ohne Server für Formulardaten. Ihre Eingaben im Preisrechner, in der
        Terminanfrage und im passwortgeschützten Admin-Bereich werden ausschließlich lokal in Ihrem
        Browser gespeichert (sogenannter localStorage, Schlüssel mit dem Präfix „zmhw_“). Es findet
        dabei keine Übertragung dieser Inhalte an uns oder an Dritte statt.
      </p>
      <p>
        Erst wenn Sie nach dem Absenden der Terminanfrage den angebotenen E-Mail-Link verwenden,
        wird die Anfrage über Ihr E-Mail-Programm an uns gesendet. Ab diesem Zeitpunkt gilt Abschnitt 6.
      </p>
      <p>
        Sie können die lokal gespeicherten Daten jederzeit selbst löschen, indem Sie in Ihrem Browser
        die Websitedaten bzw. den Speicher für diese Seite entfernen. Die Daten sind dann
        unwiderruflich weg. Ein Zugriff von anderen Geräten ist nicht möglich.
      </p>

      <h2>8. Verschlüsselung</h2>
      <p>
        Diese Website wird ausschließlich über eine verschlüsselte HTTPS-Verbindung ausgeliefert.
        Daten, die Sie über die Seite übermitteln, können von Dritten daher nicht ohne weiteres
        mitgelesen werden.
      </p>

      <h2>9. Ihre Rechte</h2>
      <p>Ihnen stehen gegenüber uns folgende Rechte hinsichtlich Ihrer personenbezogenen Daten zu:</p>
      <ul>
        <li>Recht auf Auskunft (Art. 15 DSGVO)</li>
        <li>Recht auf Berichtigung (Art. 16 DSGVO)</li>
        <li>Recht auf Löschung (Art. 17 DSGVO)</li>
        <li>Recht auf Einschränkung der Verarbeitung (Art. 18 DSGVO)</li>
        <li>Recht auf Datenübertragbarkeit (Art. 20 DSGVO)</li>
        <li>Widerspruchsrecht gegen Verarbeitungen auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO (Art. 21 DSGVO)</li>
      </ul>
      <p>
        Eine erteilte Einwilligung können Sie jederzeit mit Wirkung für die Zukunft widerrufen.
        Wenden Sie sich dafür an die oben genannten Kontaktdaten.
      </p>

      <h2>10. Beschwerderecht</h2>
      <p>
        Sie haben das Recht, sich bei einer Datenschutz-Aufsichtsbehörde zu beschweren. Für uns
        zuständig ist:
        <br />
        Berliner Beauftragte für Datenschutz und Informationsfreiheit
        <br />
        Alt-Moabit 59–61, 10555 Berlin
        <br />
        <a href="https://www.datenschutz-berlin.de" target="_blank" rel="noopener noreferrer">
          www.datenschutz-berlin.de
        </a>
      </p>

      <h2>11. Aktualität</h2>
      <p>
        Diese Datenschutzerklärung wird angepasst, sobald sich die eingesetzten Dienste oder die
        rechtlichen Rahmenbedingungen ändern. Es gilt die jeweils auf dieser Seite veröffentlichte
        Fassung.
      </p>

      <p className="text-xs">Stand: Dezember 2026</p>
    </LegalPage>
  );
}
