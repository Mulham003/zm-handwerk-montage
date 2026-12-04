// Zentrale Anzeige-Übersetzung Deutsch → Arabisch (Weltkugel-Button im Admin).
//
// Architektur: Die Daten (Buchungen, Services, Preise, Inhalte) bleiben IMMER
// Deutsch – nur das gerenderte DOM der Seiten-Vorschau wird für die Ansicht
// übersetzt. Das Wörterbuch greift auf exakte Textknoten, dynamische Muster
// (z. B. "Montage & Möbelaufbau × 2 h", "Schritt 1 von 5", Wochentage) und
// Satz-Zusammensetzung zurück. Zurück auf Deutsch = Reload der Seite, damit
// keine veränderten Texte zurückbleiben.
//
// Ablauf:
//   عربي-Button    → enableArabic(): <html dir="rtl" lang="ar">, Observer startet
//   Deutsch-Button → Reload (Zustand via localStorage zmhw_preview_lang)
//
// Der Observer hört nur auf den [data-zm-preview]-Container (die Seiten-
// Vorschau). Admin-Werkzeuge (Termine, Bewertungen, Teilen, Passwort,
// Super-Assistent) liegen außerhalb des Containers und bleiben Deutsch.

const AR_CORE = {
  // ---------- Navbar ----------
  "Leistungen": "الخدمات",
  "Ablauf": "طريقة العمل",
  "Preise": "الأسعار",
  "Preisrechner": "حاسبة الأسعار",
  "Termin": "موعد",
  "Kontakt": "تواصل",
  "Anrufen": "اتصال",
  "Menü": "القائمة",
  "– Handwerk & Montage": "– خدمة ومونتاج",

  // ---------- Hero ----------
  "ZM – Handwerk & Montage": "ZM – خدمة ومونتاج",
  "Handwerk mit": "حرفية و",
  "Präzision": "دقة عالية",
  "& fairem Preis.": "بأسعار عادلة.",
  "Termin buchen": "احجز موعداً",
  "Preis berechnen": "احسب السعر",
  "Zuverlässig & versichert": "موثوق ومؤمَّن",
  "Anfahrt kostenlos (Berlin)": "الوصول مجاناً (برلين)",
  "Montage, Hausmeister-Service, Elektro & Geräteservice, Küchenmontage, Maler & Spachtelarbeiten, Zäune.\nFaire Tarife: Montage 70 €/h · Hausmeister 60 €/h · Elektro 85 €/h · Anfahrt kostenlos.":
    "المونتاج، خدمة الحارس، الكهرباء وخدمة الأجهزة، تركيب المطابخ، الصباغة والمعجون، الأسوار.\nأسعار عادلة: مونتاج 70 €/س · حارس 60 €/س · كهرباء 85 €/س · وصول مجاناً.",

  // ---------- Services ----------
  "Leistungsspektrum": "خدماتنا",
  "Montage, Elektro, Küchen & mehr – alles aus einer Hand": "مونتاج، كهرباء، مطابخ والمزيد – كل شيء من جهة واحدة",
  "Klare Leistungen, klare Preise. Jeder Bereich hat seinen fairen Tarif – Mindestbuchung 1 h, danach je angefangene 15 Minuten.":
    "خدمات واضحة وأسعار واضحة. لكل مجال سعره العادل – الحد الأدنى للحجز ساعة واحدة، وبعدها لكل 15 دقيقة مبدوءة.",
  "Anfahrt kostenlos!": "الوصول مجاناً!",
  "Termin anfragen": "طلب موعد",

  // Service-Karten (Seeds)
  "Montage & Möbelaufbau": "المونتاج وتجميع الأثاث",
  "Möbel, Regale, Schränke, TV-Halter, Deko und Installationsarbeiten aller Art – sauber und schnell.":
    "أثاث، رفوف، دواليب، حوامل تلفزيون، ديكور وأعمال تركيب من كل نوع – نظيفة وسريعة.",
  "je Monteur, Mindestbuchung 1 h": "لكل فني – الحد الأدنى ساعة",
  "Hausmeister-Service": "خدمة الحارس",
  "Kleinere Reparaturen, Instandhaltung und zuverlässige Betreuung von Haus & Wohnung.":
    "إصلاحات صغيرة، صيانة، وعناية موثوقة بالمنزل والشقة.",
  "nach Aufwand": "حسب الجهد",
  "Elektro & Geräteservice": "الكهرباء وخدمة الأجهزة",
  "Lampen, Steckdosen, Wasch-/Spülmaschine, Elektroherd-Anschluss (100 €) – Elektrofachkraft.":
    "فني كهرباء – مصابيح، بريزات، غسالة/غسالة صحون، توصيل فرن (100 €).",
  "Geräteanschlüsse ab 80 €": "توصيل الأجهزة من 80 €",
  "Küchen- & Arbeitsplattenmontage": "تركيب المطابخ ووسطوح العمل",
  "Alle Küchen 200 €/lfm, Anschlusspaket Wasser + Elektro 100 €, Platten ab 80 €/lfm.":
    "كل المطابخ 200 €/م.ط، باقة الماء والكهرباء 100 €، السطوح من 80 €/م.ط.",
  "200 €/lfm": "200 €/م.ط",
  "alle Küchen · Anfahrt kostenlos": "كل المطابخ · الوصول مجاناً",
  "Maler- & Spachtelarbeiten": "أعمال الصباغة والمعجون",
  "Wände & Decken streichen und spachteln, Raufasertapeten anbringen oder überarbeiten – deckend und sauber.":
    "صباغة ومعجون الجدران والأسقف، تركيب ورق الجدران الخشن أو تجديده – تغطية جيدة وعمل نظيف.",
  "60 €/h": "60 €/س",
  "inkl. Raufaser-Montage, Material extra": "شامل تركيب الورق الخشن، المواد إضافية",
  "Zäune & Bodenrückbau": "الأسوار وفك الأرضيات",
  "Zaun demontieren inkl. Entsorgung 40 €/lfm, Zaunaufbau 70 €/h, Bodenbelag entfernen ab 8 €/m².":
    "فك السور مع التخلص من المخلفات 40 €/م.ط، بناء سور 70 €/س، إزالة الأرضية من 8 €/م².",
  "ab 40 €/lfm": "من 40 €/م.ط",
  "Montage 70 €/h": "مونتاج 70 €/س",
  "Alarm- & Sicherheitstechnik": "أجهزة الإنذار والتقنية الأمنية",
  "Alarm- und Sicherheitsanlagen montieren, einrichten und reparieren – Fachtechniker-Tarif.":
    "تركيب وإعداد وإصلاح أجهزة الإنذار والمراقبة – سعر فني متخصص.",
  "Material & Komponenten extra": "المواد والمكونات إضافية",
  "70 €/h": "70 €/س",
  "85 €/h": "85 €/س",
  "105 €/h": "105 €/س",

  // ---------- Ablauf ----------
  "So arbeiten wir": "هكذا نعمل",
  "In drei Schritten zum fertigen Auftrag": "في ثلاث خطوات إلى إنجاز العمل",
  "Anfrage & Kalkulation": "الاستفسار والحساب",
  "Sie beschreiben Ihr Vorhaben – per Formular oder Preisrechner. Sie erhalten sofort eine faire Vorkalkulation nach der Preisliste.":
    "تصف ما تريد – عبر النموذج أو حاسبة الأسعار، وتحصل فوراً على حساب مبدئي عادل حسب قائمة الأسعار.",
  "Termin & Besichtigung": "الموعد والمعاينة",
  "Wir vereinbaren einen Termin. Bei Bedarf folgt eine Vor-Ort-Besichtigung: 50 € inkl. Anfahrt für die ersten 30 min – jede weitere angefangene 10 min +5 €.":
    "نحدد معك موعداً. وعند الحاجة نأتي للمعاينة: 50 € شاملة الوصول لأول 30 دقيقة – وكل 10 دقائق مبدوءة إضافية +5 €.",
  "Ausführung & Abnahme": "التنفيذ والتسليم",
  "Saubere, termingerechte Ausführung. Übergabe und Abnahme erst, wenn Sie zufrieden sind.":
    "تنفيذ نظيف ودقيق في الموعد. التسليم والاستلام بعد أن ترضى تماماً.",

  // ---------- Bewertungen ----------
  "Kundenstimmen": "آراء العملاء",
  "Was meine Kunden sagen": "ماذا يقول عملائي",
  "Bewertungen": "تقييمات",

  // ---------- Preisliste ----------
  "Preisliste": "قائمة الأسعار",
  "Transparent kalkuliert – faire Tarife": "حساب شفاف – أسعار عادلة",
  "Alle Preise sind Endpreise – gemäß § 19 UStG wird keine Umsatzsteuer berechnet – und orientieren sich an aktuellen Berliner Marktpreisen. Ihren exakten Preis berechnet der Rechner unten oder ein Festpreisangebot nach kurzer Prüfung.":
    "كل الأسعار أسعار نهائية – حسب § 19 UStG لا تُحسب ضريبة القيمة المضافة – وتتماشى مع أسعار برلين الحالية. السعر الدقيق في الحاسبة بالأسفل أو في عرض سعر ثابت بعد فحص سريع.",
  "Auftragsart": "نوع العمل",
  "Richtpreis": "سعر إرشادي",
  "Hinweis": "ملاحظة",
  "Mindestbuchung 1 h – danach je angefangene 15 Minuten.": "الحد الأدنى للحجز ساعة – وبعدها لكل 15 دقيقة مبدوءة.",
  "Anfahrt kostenlos je Auftrag – nur Besichtigung oder Anfahrt ohne Auftrag: 50 €.":
    "الوصول مجاناً مع كل عمل – فقط المعاينة أو الوصول دون عمل: 50 €.",
  "Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.": "حسب § 19 UStG لا تُحسب ضريبة القيمة المضافة.",
  "Eilaufträge +20 %; Festpreis nach Besichtigung möglich.": "الأعمال المستعجلة +20%؛ وسعر ثابت ممكن بعد المعاينة.",
  "Anfahrt kostenlos – mit einer Ausnahme:": "الوصول مجاناً – مع استثناء واحد:",
  "Reine": "فقط",
  "Besichtigung": "معاينة",
  " oder Anfahrt ohne Auftrag: ": " أو وصول دون عمل: ",
  "50 € Pauschale inkl. Anfahrt": "50 € بلوغ شامل الوصول",
  ". Besichtigung: 50 € bis 30 min, je weitere angefangene 10 min +5 €.":
    ". المعاينة: 50 € حتى 30 دقيقة، وكل 10 دقائق مبدوءة إضافية +5 €.",
  "Einsatzgebiet Berlin und nahes Umland. Für Orte außerhalb Berlins klären wir die Anfahrt kurz telefonisch – gerne unter":
    "منطقة العمل برلين وضواحيها القريبة. للمدن خارج برلين نتفق على الوصول سريعاً هاتفياً – وبكل سرور على الرقم",
  "Vollständige Preisliste anzeigen": "عرض قائمة الأسعار الكاملة",
  "Tarifbasis: eigene Kalkulation nach Berliner Marktniveau (Stand 10/2026, gerundete glatte Werte). Material, Fahrtzeit und Sonderarbeiten werden gesondert berechnet.":
    "أساس الأسعار: حساب خاص وفق مستوى أسعار برلين (10/2026، أرقام مقرّبة). المواد ووقت الطريق والأعمال الخاصة تُحسب منفصلة.",

  // ---------- Preisrechner ----------
  "Preis-Assistent": "مساعد الأسعار",
  "Rückfragen, Foto-Check & Sofort-Schätzung": "أسئلة توضيحية، فحص الصور وتقدير فوري",
  "Der Assistent stellt je Leistung gezielte Rückfragen und bittet um Fotos, die direkt in Ihrem Browser analysiert werden – daraus entsteht live eine aufgeschlüsselte Schätzung nach der Preisliste (Mindestbuchung 1 h, dann je angefangene 15 Minuten).":
    "المساعد يطرح لكل خدمة أسئلة توضيحية دقيقة ويطلب صوراً تُحلَّل مباشرة في متصفحك – ومنها يظهر تقدير مفصّل حسب قائمة الأسعار (الحد الأدنى للحجز ساعة، وبعدها لكل 15 دقيقة مبدوءة).",
  "Anfahrt kostenlos innerhalb Berlins.": "الوصول مجاناً داخل برلين.",
  "Ausnahme: Reine Besichtigung bzw. Anfahrt ohne Auftrag pauschal 50 € – Besichtigung 50 € bis 30 min, je weitere 10 min +5 €.":
    "استثناء: معاينة فقط أو وصول دون عمل بلوغ 50 € – المعاينة 50 € حتى 30 دقيقة، وكل 10 دقائق إضافية +5 €.",
  "Schritt": "خطوة",
  "von": "من",
  "Was soll gemacht werden?": "ما العمل المطلوب؟",
  "Eine oder mehrere Leistungen auswählen – der Assistent stellt dazu Rückfragen.":
    "اختر خدمة أو أكثر – وسيطرح المساعد أسئلة توضيحية عنها.",
  "Rückfrage · ": "سؤال توضيحي · ",
  "Zurück": "رجوع",
  "Fast fertig": "اقتربنا من النهاية",
  "Weiter": "التالي",
  "Ihre Schätzung – live": "تقديرك – مباشر",
  "geschätzter Gesamtpreis · gemäß § 19 UStG wird keine Umsatzsteuer berechnet":
    "السعر الإجمالي التقديري · حسب § 19 UStG لا تُحسب ضريبة القيمة المضافة",
  "✓ Anfahrt": "✓ الوصول",
  "kostenlos": "مجاناً",
  "Foto-Check (": "فحص الصور (",
  "Die Analyse hilft bei der Vorbereitung – der Preis bleibt nach der Preisliste kalkuliert.":
    "التحليل يساعد في التحضير – ويبقى السعر محسوباً حسب قائمة الأسعار.",
  "Termin buchen – Angaben übernehmen": "احجز موعداً – اعتماد البيانات",
  "Kopiert!": "تم النسخ!",
  "Angaben kopieren": "نسخ البيانات",
  "Wählen Sie links Leistungen aus – der Assistent stellt Rückfragen, prüft Ihre Fotos und die Schätzung entsteht live nach der Preisliste.":
    "اختر الخدمات من الجانب الآخر – يطرح المساعد الأسئلة ويفحص الصور، ويظهر التقدير مباشرة حسب قائمة الأسعار.",
  "Zum Schluss: Ort & Dringlichkeit": "وأخيراً: الموقع والاستعجال",
  "Dringlichkeit": "الاستعجال",
  "Normal": "عادي",
  "Eilig (+20 %)": "مستعجل (+20%)",
  "Ihr Ort / PLZ": "منطقتك / الرمز البريدي",
  "z. B. Reinickendorf, Berlin": "مثال: راينيكندورف، برلين",
  "Materialkosten (optional, Ihre Schätzung)": "تكلفة المواد (اختياري، تقديرك)",
  "0 € – sonst nach Verbrauch": "0 € – وإلا حسب الاستهلاك",
  "Photo": "صورة",
  "Foto-Check – 1 bis ": "فحص الصور – من 1 إلى ",
  " Fotos": " صور",
  "Der Assistent bittet um Fotos: ": "المساعد يطلب الصور: ",
  ". Jedes Foto wird sofort geprüft (Helligkeit, Schärfe) – ": ". كل صورة تُفحص فوراً (الإضاءة، الوضوح) – ",
  "Analyse läuft lokal, Bilder verlassen Ihr Gerät nicht.": "التحليل يعمل محلياً، والصور لا تترك جهازك أبداً.",
  "Auftragsfoto": "صورة العمل",
  "Foto entfernen": "إزالة الصورة",
  "Analysiere…": "جاري التحليل…",
  "Foto hinzufügen": "إضافة صورة",
  "Kurz beschreiben …": "وصف قصير …",

  // Foto-Hinweise (Interview)
  "Gesamtansicht der Küchenzeile + Nahbild von Spüle/Anschlüssen": "منظر عام لصف المطبخ + لقطة قريبة للحوض/التوصيلات",
  "Nahbild der Anschlüsse (Spüle, Dosen, Ventile)": "لقطة قريبة للتوصيلات (حوض، بريزات، صمامات)",
  "Wände im Tageslicht + Nahaufnahme von Rissen/Löchern": "الجدران في ضوء النهار + لقطة قريبة للشقوق/الثقوب",
  "Raumübersicht + Nahbild vom Belag/Rand": "منظر عام للغرفة + لقطة قريبة للأرضية/الحواف",
  "Zaunverlauf von der Seite": "مسار السور من الجانب",
  "Grundstücksgrenze/Untergrund": "حدود الأرض/القاعدة",
  "Installationsort (z. B. Sicherungskasten, Decke)": "مكان التركيب (مثلاً لوحة الفيوزات، السقف)",
  "Das Möbelstück + die Montagefläche (Wand)": "القطعة الأثاثية + سطح التركيب (الجدار)",
  "Die betroffene Stelle (Nahbild + Übersicht)": "المكان المعني (لقطة قريبة + منظر عام)",
  "Übersicht des Auftragsorts": "منظر عام لمكان العمل",
  "Gesamtansicht + ein Detailbild": "منظر عام + صورة تفصيلية",

  // Foto-Check-Tags (vision.js)
  "dunkel – bitte besser ausleuchten": "داكنة – يُرجى إضاءة أفضل",
  "überstrahlt (Fenster/Blitz?)": "مفرطة الإضاءة (نافذة/فلاش؟)",
  "gut beleuchtet": "إضاءة جيدة",
  "wenig Kontraste – evtl. unscharf": "تباينات ضعيفة – قد تكون غير واضحة",
  "viele Details erkennbar": "تفاصيل واضحة",
  "Details ausreichend": "تفاصيل كافية",
  "Analyse nicht möglich": "لا يمكن التحليل",
  "geprüft": "تم الفحص",

  // ---------- Preispositionen ----------
  "Besichtigung / Kostenvoranschlag vor Ort": "معاينة / عرض تقديري في الموقع",
  "Hausmeister- & Kleinreparaturen": "الحارس والإصلاحات الصغيرة",
  "Maler- & Spachtelarbeiten (inkl. Raufasertapeten)": "صباغة ومعجون (شامل روفايزر)",
  "Küchenmontage (alle Küchen)": "تركيب المطابخ (كل المطابخ)",
  "Anschlusspaket Wasser + Elektro": "باقة توصيل الماء والكهرباء",
  "Arbeitsplatte montieren (ab 2,40 m)": "تركيب سطح عمل (من 2،40 م)",
  "HPL/Laminat-Arbeitsplatte austauschen": "استبدال سطح HPL/لامينات",
  "Massivholz-Arbeitsplatte austauschen": "استبدال سطح خشب مصمت",
  "Altküche abbauen und entsorgen": "فك المطبخ القديم والتخلص منه",
  "Elektroarbeiten (Stundensatz)": "أعمال كهربائية (بالساعة)",
  "Waschmaschine anschließen": "توصيل غسالة ملابس",
  "Waschmaschine ein-/unterbauen": "غسالة مدمجة/تحت اللوح",
  "Geschirrspüler anschließen": "توصيل غسالة صحون",
  "Geschirrspüler ein-/unterbauen": "غسالة صحون مدمجة/تحت اللوح",
  "Elektroherd anschließen": "توصيل فرن كهربائي",
  "Alten Zaun demontieren + entsorgen": "فك السور القديم + التخلص منه",
  "Zaun aufbauen / austauschen": "بناء سور / استبداله",
  "Bodenbelag aufnehmen und entsorgen": "رفع الأرضية والتخلص منها",
  "Sonstiges / nicht aufgeführt": "أخرى / غير مذكورة",
  "Waschmaschine / Geschirrspüler anschließen": "توصيل غسالة ملابس أو صحون",
  "Bodenbelag entfernen + entsorgen": "إزالة الأرضية + التخلص منها",
  "ab 8 €/m²": "من 8 €/م²",

  // Preislisten-Hinweisfragmente
  "bis 30 min · jede weitere 10 min +5 € · Anfahrt inklusive": "حتى 30 دقيقة · وكل 10 دقائق إضافية +5 € · الوصول مشمول",
  "inkl. Anfahrt · unterbauen 100 €": "شامل الوصول · التركيب تحت اللوح 100 €",
  "an vorhandener Dose": "على بريزة موجودة",
  "je nach Belag und Zugängigkeit": "حسب نوع الأرضية وسهولة الوصول",
  "50 € bis 30 min": "50 € حتى 30 دقيقة",
  "70 €/h je Monteur": "70 €/س لكل فني",
  "60 €/h · Raufaser inklusive": "60 €/س · شامل الورق الخشن",
  "200 €/lfm inkl. örtlicher Anfahrt": "200 €/م.ط شامل الوصول المحلي",
  "100 € je Küchenauftrag": "100 € لكل عمل مطبخ",
  "80 €/lfm": "80 €/م.ط",
  "80 €/lfm inkl. Entsorgung": "80 €/م.ط شامل التخلص",
  "120 €/lfm inkl. Entsorgung": "120 €/م.ط شامل التخلص",
  "80 € inkl. Anfahrt": "80 € شامل الوصول",
  "100 € inkl. Anfahrt": "100 € شامل الوصول",
  "100 € an vorhandener Dose": "100 € على بريزة موجودة",
  "40 €/lfm inkl. Entsorgung": "40 €/م.ط شامل التخلص",
  "70 €/h, Material extra": "70 €/س – المواد إضافية",
  "ab 8 €/m², je nach Belag": "من 8 €/م² حسب النوع",
  "70 €/h Montageansatz": "70 €/س مونتاج",

  // ---------- Interview ----------
  "Was soll montiert werden?": "ما الذي يجب تركيبه؟",
  "Hängeschrank": "دولاب معلق",
  "Boden-/Hochschrank": "دولاب سفلي/علوي",
  "Regal / Bord": "رف / ستارة علوية",
  "TV an Wandhalterung": "تلفزيون على حامل حائط",
  "Spiegel / Bild / Gardinenstange": "مرآة / لوحة / عارضة ستائر",
  "Sonstiges": "أخرى",
  "Wie viele Stück?": "كم قطعة؟",
  "Die Zeit rechnet der Assistent automatisch hoch.": "المساعد يحسب الوقت تلقائياً.",
  "Ist das Stück sehr schwer oder breiter als 120 cm?": "هل القطعة ثقيلة جداً أو أعرض من 120 سم؟",
  "Ja – zweite Person nötig": "نعم – يلزم شخص ثانٍ",
  "Nein": "لا",
  "Welche Kleinreparatur ist es?": "ما هذا الإصلاح الصغير؟",
  "Allgemeine Kleinreparatur": "إصلاح صغير عام",
  "Silikon-/Dichtungsarbeiten": "أعمال سيليكون/عزل",
  "Tür / Schloss / Beschlag": "باب / قفل / مفصلات",
  "Möbel reparieren / justieren": "إصلاح أثاث / ضبطه",
  "Leuchtmittel / Halterungen": "لمبة / حوامل",
  "Wie viele Stellen / Stück?": "كم مكاناً / قطعة؟",
  "Wie groß ist die Fläche (Wand + Decke)?": "ما مساحة الجدار (جدار + سقف)؟",
  "Richtwert: Streichen ≈ 10 m² pro Stunde.": "مرجع: الصباغة ≈ 10 م² في الساعة.",
  "Müssen Risse/Löcher vorher gespachtelt werden?": "هل يجب معجون الشقوق/الثقوب مسبقاً؟",
  "Ja – Vorbereitung nötig": "نعم – يلزم تحضير",
  "Nein, Untergrund in Ordnung": "لا، السطح سليم",
  "Wie lang ist die Küchenzeile?": "ما طول صف المطبخ؟",
  "Einfach mit Zollstock entlang der Unterschränke messen.": "قس ببساطة بالمتر على طول الدواليب السفلية.",
  "Sollen Wasser- und Elektroanschlüsse angeschlossen werden?": "هل يجب توصيل وصلات الماء والكهرباء؟",
  "Ja – Anschlusspaket +100 €": "نعم – باقة التوصيل +100 €",
  "Nein, Anschlüsse sind fertig": "لا، التوصيلات جاهزة",
  "Gibt es eine Altküche?": "هل يوجد مطبخ قديم؟",
  "Nein / bleibt stehen": "لا / يبقى مكانه",
  "Ja – abbauen + entsorgen (+120 €/lfm)": "نعم – فك + تخلص (+120 €/م.ط)",
  "Wird eine neue Arbeitsplatte benötigt?": "هل يلزم سطح عمل جديد؟",
  "Nein, vorhandene bleibt": "لا، الموجود يبقى",
  "HPL/Laminat – 80 €/lfm": "HPL/لامينات – 80 €/م.ط",
  "Massivholz – 120 €/lfm": "خشب مصمت – 120 €/م.ط",
  "Welche Elektroarbeit ist es?": "ما هذا العمل الكهربائي؟",
  "Lampe / Leuchte montieren": "تركيب مصباح / ثريا",
  "Steckdose / Schalter tauschen": "استبدال بريزة / مفتاح",
  "Zusätzliche Dose setzen": "إضافة بريزة جديدة",
  "Neue Leitung verlegen": "جر سلك جديد",
  "Wie viele Stellen?": "كم مكاناً؟",
  "Um welche Art Gerät handelt es sich?": "ما نوع الجهاز؟",
  "Freistehend aufstellen + anschließen (80 €)": "جهاز حر + توصيل (80 €)",
  "Ein-/Unterbaugerät (100 €)": "جهاز مدمج/تحت اللوح (100 €)",
  "Freistehend anschließen (80 €)": "جهاز حر – توصيل (80 €)",
  "Ist eine passende Herd-Dose (400 V) vorhanden?": "هل توجد بريزة فرن مناسبة (400 فولت)؟",
  "Ja, Dose vorhanden": "نعم، البريزة موجودة",
  "Nein / unbekannt – bitte prüfen": "لا / غير معروفة – يُرجى الفحص",
  "Was soll installiert werden?": "ما الذي يجب تثبيته؟",
  "Rauchwarnmelder": "كاشف دخان",
  "Video-/Tüklingel": "جرس باب بالفيديو",
  "Alarmanlage montieren": "تركيب جهاز إنذار",
  "Kamera-/Überwachungssystem": "كاميرا / نظام مراقبة",
  "Wie viele Stück / Geräte?": "كم قطعة / جهازاً؟",
  "Wie lang ist der Zaun?": "ما طول السور؟",
  "40 €/lfm inkl. Entsorgung.": "40 €/م.ط شامل التخلص من المخلفات.",
  "Welche Zaunlänge soll gebaut werden?": "أي طول سور يُبنى؟",
  "≈ 45 min je lfm · Material extra.": "≈ 45 دقيقة لكل متر طولي · المواد إضافية.",
  "Wer stellt das Material?": "من يوفّر المواد؟",
  "Ich selbst (Kunde)": "بنفسي (العميل)",
  "Bitte mitliefern / beschaffen": "يُرجى توفيرها / شراؤها",
  "Wie groß ist die Fläche?": "ما المساحة؟",
  "Welcher Belag soll aufgenommen werden?": "أي أرضية تُرفع؟",
  "Teppichboden (8 €/m²)": "سجاد (8 €/م²)",
  "PVC / Vinyl (9 €/m²)": "PVC / فلين (9 €/م²)",
  "Laminat / Parkett schwimmend (10 €/m²)": "لامينات / باركيه عائم (10 €/م²)",
  "Parkett vernagelt (14 €/m²)": "باركيه مسمّر (14 €/م²)",
  "Fliesen / Platten (16 €/m²)": "فيليات (16 €/م²)",
  "Wie lange wird die Besichtigung voraussichtlich dauern?": "كم تُقدَّر مدة المعاينة؟",
  "50 € bis 30 min · jede weitere 10 min +5 €.": "50 € حتى 30 دقيقة · وكل 10 دقائق إضافية +5 €.",
  "Was genau soll gemacht werden? (kurz beschreiben)": "ما العمل بالضبط؟ (وصف قصير)",
  "Zeitaufwand (geschätzt)?": "الوقت المطلوب (تقدير)؟",
  "Ungewiss? Nach Veröffentlichtem Tarif 70 €/h – tatsächlich wird 15-Minuten-taktgerecht abgerechnet.":
    "غير متأكد؟ حسب السعر المنشور 70 €/س – والفوترة فعلياً بدقة 15 دقيقة.",

  // Einheiten
  "Stunden": "ساعات",
  "Stück": "قطعة",
  "Minuten": "دقائق",
  "lfm": "م.ط",
  "m²": "م²",
  "Uhr": "ساعة",
  " Uhr": " ساعة",
  " Uhr.": " ساعة.",

  // Schätz-Notizen (Einzelsätze, werden zusammengesetzt)
  "Unverbindliche Schätzung auf Basis der veröffentlichten Preisliste.":
    "تقدير غير ملزم على أساس قائمة الأسعار المنشورة.",
  "Mindestberechnung 1 h, danach je angefangene 15 Minuten.": "الحساب الأدنى ساعة واحدة، وبعدها لكل 15 دقيقة مبدوءة.",
  "Materialkosten sind nur enthalten, wenn Sie oben eine Schätzung eingetragen haben – andernfalls nach Verbrauch.":
    "تكلفة المواد مشمولة فقط إذا أدخلت تقديراً أعلاه – وإلا حسب الاستهلاك.",
  "Anfahrt innerhalb des Berliner Einsatzgebiets kostenlos – ausgenommen reine Besichtigungen bzw. Anfahrten ohne Auftragserledigung (pauschal 50 € inkl. Anfahrt).":
    "الوصول مجاناً داخل منطقة العمل ببرلين – باستثناء المعاينة أو الوصول دون تنفيذ عمل (بلغ 50 € شامل الوصول).",
  "Einsatzort außerhalb Berlins: Anfahrt nach Absprache – bitte telefonisch kurz klären.":
    "موقع العمل خارج برلين: الوصول حسب الاتفاق – يُرجى التفاهم سريعاً هاتفياً.",
  "Verbindlichen Festpreis erhalten Sie nach kurzer Auftragsprüfung.":
    "تحصل على سعر ثابت ملزم بعد فحص سريع للعمل.",
  "Eilauftrag (+20 %)": "عمل مستعجل (+20%)",
  "Material (Kundenschätzung)": "المواد (تقدير العميل)",

  // ---------- Terminbereich ----------
  "Terminkalender": "تقويم المواعيد",
  "Freien Termin auswählen": "اختر موعداً متاحاً",
  "Wählen Sie im Kalender ein freies Zeitfenster (täglich 08:00–19:00 Uhr). Belegte Termine sind durchgestrichen. Nach dem Absenden erhalten Sie sofort eine Schätzung nach der Preisliste – die Bestätigung erfolgt anschließend telefonisch oder per E-Mail.":
    "اختر في التقويم فترة زمنية حرة (يومياً 08:00–19:00). المواعيد المحجوزة مشطوبة. بعد الإرسال تحصل فوراً على تقدير حسب قائمة الأسعار – ثم التأكيد هاتفياً أو بالبريد الإلكتروني.",
  "Termin reserviert": "تم حجز الموعد",
  "Bitte senden Sie uns die Buchung mit dem Button unten – so erreichen Sie uns sicher.":
    "يُرجى إرسال الحجز عبر الزر بالأسفل – ليصل إلينا بأمان.",
  "Buchung per E-Mail senden": "إرسال الحجز بالبريد الإلكتروني",
  "Die E-Mail enthält die Auftrags-Details auf Deutsch und Arabisch (بالعربية أيضاً).":
    "البريد يحوي تفاصيل العمل بالألمانية والعربية (بالعربية أيضاً).",
  "Unverbindliche Kostenschätzung": "تقدير التكلفة (غير ملزم)",
  "ca. ": "تقريباً ",
  " h Arbeit · ": " ساعة عمل · ",
  "Anfahrt kostenlos": "الوصول مجاناً",
  "Preis nach Auftragsprüfung – wir melden uns mit einem fairen Festpreis.":
    "السعر بعد فحص العمل – سنتواصل معك بسعر ثابت عادل.",
  "Bitte notieren Sie sich diesen Termin oder machen Sie einen Screenshot dieser Seite.":
    "يُرجى حفظ هذا الموعد أو أخذ لقطة شاشة لهذه الصفحة.",
  "Über den folgenden Link können Sie Ihren Termin jederzeit einsehen oder stornieren (gilt in diesem Browser):":
    "بهذا الرابط يمكنك في أي وقت عرض موعدك أو إلغائه (يعمل في هذا المتصفح):",
  "Weiteren Termin buchen": "حجز موعد آخر",
  "Bitte wählen Sie oben ein freies Zeitfenster aus.": "يُرجى اختيار فترة حرة بالأعلى.",
  "Ihre Anfrage wird geprüft und der Preis berechnet…": "جاري فحص طلبك وحساب السعر…",
  "Vorherige": "السابق",
  "Nächste": "التالي",
  "Keine Termine verfügbar": "لا مواعيد متاحة",
  "· belegt": "· محجوز",
  "· vorbei": "· مضى",
  "frei": "متاح",
  "belegt": "محجوز",
  "ausgewählt": "مختار",
  "Dieses Zeitfenster ist nicht verfügbar. Bitte wählen Sie ein anderes.": "هذه الفترة غير متاحة. اختر فترة أخرى.",
  "Buchung fehlgeschlagen. Bitte telefonisch anfragen.": "فشل الحجز. يُرجى التقدم هاتفياً.",
  "Hinweis: Stornierungen bitte spätestens 24 Stunden vor dem Termin – danach fällt eine Gebühr von 25 € an, bei unnötigem Erscheinen die volle Stundengebühr.":
    "ملاحظة: يُرجى الإلغاء قبل 24 ساعة على الأقل من الموعد – وإلا تُحسب رسوم 25 €، وعند الحضور دون داعٍ كامل المقابل بالساعة.",

  // ---------- Buchungsformular ----------
  "Name *": "الاسم *",
  "Telefon *": "الهاتف *",
  "E-Mail (für Bestätigung)": "البريد الإلكتروني (للتأكيد)",
  "Leistung *": "الخدمة *",
  "Leistung wählen": "اختر الخدمة",
  "Umfang (z. B. 3 lfm, 2 h, 1 Gerät)": "الحجم (مثلاً 3 م.ط أو ساعة أو جهاز)",
  "Einsatzadresse *": "عنوان العمل *",
  "Beschreibung des Auftrags": "وصف العمل",
  "Fotos hochladen": "رفع الصور",
  "Termin verbindlich anfragen": "طلب موعد ملزم",
  "Angaben aus dem Preis-Assistenten übernommen – Sie können sie hier noch anpassen.":
    "تم اعتماد البيانات من مساعد الأسعار – يمكنك تعديلها هنا.",
  "Bitte Name, Telefon, Leistung und Einsatzadresse angeben.": "يُرجى إدخال الاسم والهاتف والخدمة وعنوان العمل.",
  "Ihr Name": "اسمك",
  "z. B. 3 lfm": "مثلاً 3 م.ط",
  "Straße, PLZ Berlin": "شارع، رمز برلين",
  "Was soll gemacht werden? Besonderheiten, Zugang, Dringlichkeit…": "ما المطلوب؟ خصوصيات، مدخل، استعجال…",
  "Foto": "صورة",
  "Lädt…": "جاري التحميل…",
  "Fotos helfen bei der Aufwandseinschätzung am Telefon (max. ": "تساعد الصور في تقدير الجهد هاتفياً (حتى ",

  // Storno-Bedingungen
  "Stornierungsbedingungen": "شروط الإلغاء",
  "Bitte bestätigen Sie vor der Buchung unsere Bedingungen:": "يُرجى تأكيد شروطنا قبل الحجز:",
  "• Termine müssen ": "• يجب إلغاء الموعد ",
  "spätestens 24 Stunden vorher": "قبل 24 ساعة على الأقل",
  " storniert werden.": ".",
  "• Bei kurzfristigerer Absage wird eine Gebühr von ": "• عند الإلغاء المتأخر تُحسب رسوم ",
  " berechnet.": ".",
  "• Ist vor Ort niemand anzutreffen oder liegt kein Auftrag vor, wird eine ": "• إذا لم يوجد أحد بالعنوان أو لم يكن هناك عمل، تُقتضى ",
  "Anfahrtspauschale von 50 €": "رسوم وصول بلغ 50 €",
  " fällig (die Anfahrt ist bei Aufträgen kostenlos).": " (الوصول مجاني مع الأعمال).",
  "Die Stornierung ist bequem über Ihren Termin-Link möglich – bitte informieren Sie uns zusätzlich kurz telefonisch oder per E-Mail.":
    "يمكنك الإلغاء بسهولة عبر رابط موعدك – ويُرجى إخبارنا إضافياً هاتفياً أو بالبريد.",
  "Wird gesendet…": "جاري الإرسال…",
  "Akzeptieren & verbindlich buchen": "موافقة وحجز ملزم",

  // ---------- Footer ----------
  "Handwerk, auf das Sie sich": "حرفية تعتمد عليها",
  "verlassen können.": "بثقة.",
  "Montage · Hausmeister · Elektro & Geräteservice · Küchenmontage · Maler & Spachtel · Zäune.\nTransparente Tarife, Anfahrt kostenlos innerhalb Berlins. Jetzt Termin anfragen.":
    "مونتاج · حارس · كهرباء وأجهزة · مطابخ · صباغة ومعجون · أسوار.\nأسعار شفافة، الوصول مجاناً داخل برلين. اطلب موعداً الآن.",
  "Hinweis: ": "ملاحظة: ",
  "Anfahrt innerhalb Berlins kostenlos": "الوصول داخل برلين مجاناً",
  " – ausgenommen Besichtigung bzw. Anfahrt ohne Auftrag (pauschal 50 €); außerhalb nach Absprache.":
    " – باستثناء المعاينة أو الوصول دون عمل (بلغ 50 €)؛ وخارجه حسب الاتفاق.",
  "Termin vereinbaren": "تحديد موعد",
  " ZM – Handwerk & Montage. Alle Rechte vorbehalten.": " ZM – خدمة ومونتاج. جميع الحقوق محفوظة.",
  "Faire Preise · Saubere Ausführung · Termintreue": "أسعار عادلة · تنفيذ نظيف · التزام بالمواعيد",

  // ---------- Wochentage ----------
  "Sonntag": "الأحد",
  "Montag": "الاثنين",
  "Dienstag": "الثلاثاء",
  "Mittwoch": "الأربعاء",
  "Donnerstag": "الخميس",
  "Freitag": "الجمعة",
  "Samstag": "السبت"
};

// ================= Dynamische Muster =================
const UNIT_AR = {
  h: "س", min: "د", lfm: "م.ط", "m²": "م²",
  Stück: "قطعة", Stunden: "ساعات", Minuten: "دقائق"
};
const DAY_AR = {
  Sonntag: "الأحد", Montag: "الاثنين", Dienstag: "الثلاثاء", Mittwoch: "الأربعاء",
  Donnerstag: "الخميس", Freitag: "الجمعة", Samstag: "السبت"
};

// Teilübersetzung: nur exakter Wörterbuch-Treffer oder null
function trOr(part) {
  const t = core(part);
  return t ? (D[t] || null) : null;
}

const RULES = [
  // "Menge angeben (Stunden)" → Einheit übersetzen
  { re: /^Menge angeben \((.+)\)$/, fn: (m) => `حدد الكمية (${UNIT_AR[core(m[1])] || m[1]})` },
  // "Ausgewählt: 14:00–16:00 Uhr."
  { re: /^Ausgewählt: (\d{1,2}:\d{2}–\d{1,2}:\d{2}) Uhr\.$/, fn: (m) => `المحدد: ${m[1]} ساعة.` },
  // "Foto 2: gut beleuchtet, Details ausreichend"
  { re: /^Foto (\d+): (.+)$/, fn: (m) => {
      const parts = m[2].split(",").map((s) => trOr(s));
      return parts.every(Boolean) ? `صورة ${m[1]}: ${parts.join(", ")}` : null;
    } },
  // "Mittwoch, 28.10.2026" (formatDateDe)
  { re: /^(Sonntag|Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Samstag)([\s,.\d:–/-]*)$/, fn: (m) => DAY_AR[m[1]] + m[2] },
  // "… × 2 h" / "… × 3 Stück" (Schätz-Posten)
  { re: /^(.*) × ([0-9]+(?:[.,][0-9]+)?) (h|min|lfm|Stück|m²|Stunden|Minuten)$/, fn: (m) => {
      const label = trOr(m[1]);
      return label ? `${label} × ${m[2]} ${UNIT_AR[m[3]] || m[3]}` : null;
    } },
  { re: /^(.*) × ([0-9]+(?:[.,][0-9]+)?)$/, fn: (m) => {
      const label = trOr(m[1]);
      return label ? `${label} × ${m[2]}` : null;
    } },
  // "Elektroherd anschließen (30 min · +5 € je 10 min)" bzw. "(24 min)"
  { re: /^(.*) \((\d+) min( · \+5 € je 10 min)?\)$/, fn: (m) => {
      const label = trOr(m[1]);
      return label ? `${label} (${m[2]} دقيقة${m[3] ? " · +5 € لكل 10 دقائق" : ""})` : null;
    } },
  // "… – …" (z. B. "Elektroherd anschließen – Herd-Dose vorhanden")
  { re: /^(.*) – (.*)$/, fn: (m) => {
      const a = trOr(m[1]);
      const b = trOr(m[2]);
      return a && b ? `${a} – ${b}` : null;
    } },
  // "14:00–16:00 Uhr." / "08:00 Uhr"
  { re: /^(\d{1,2}:\d{2}(?:[–-]\d{1,2}:\d{2})?) Uhr\.?$/, fn: (m) => `${m[1]} ساعة.` }
];

// ================= Engine =================
const D = AR_CORE;

function core(s) {
  return String(s || "").replace(/\u00A0/g, " ").replace(/\s+/g, " ").trim();
}

function lookup(raw) {
  const text = core(raw);
  if (!text) return null;
  // 1) exakter Treffer
  if (D[text]) return D[text];
  // 2) Satzweise zusammensetzen (für Schätz-Notizen / lange Absätze)
  const sentences = text.split(/(?<=[.!؟\n])\s+/);
  if (sentences.length > 1) {
    const parts = sentences.map((s) => D[s]);
    if (parts.every(Boolean)) return parts.join(" ");
  }
  // 3) dynamische Muster
  for (const r of RULES) {
    const m = text.match(r.re);
    if (m) {
      const out = r.fn(m);
      if (out) return out;
    }
  }
  return null;
}

function trAttrNode(el) {
  for (const a of ["placeholder", "title", "aria-label", "alt"]) {
    const v = el.getAttribute && el.getAttribute(a);
    if (!v) continue;
    const t = lookup(v);
    if (t && t !== v) el.setAttribute(a, t);
  }
}

function translateElement(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const p = node.parentElement;
      if (!p) return NodeFilter.FILTER_REJECT;
      const tag = p.tagName;
      if (tag === "SCRIPT" || tag === "STYLE" || tag === "CODE" || tag === "PRE") return NodeFilter.FILTER_REJECT;
      if (p.closest("[data-zm-ltr]")) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    const raw = node.nodeValue;
    const t = lookup(raw);
    if (!t || t === core(raw)) continue;
    // umgebende Leerzeichen erhalten (inline-Abstände zwischen Spann)
    const m = String(raw).match(/^(\s*)(.*?)(\s*)$/s);
    node.nodeValue = (m ? m[1] : "") + t + (m ? m[3] : "");
  }
  // Attribute (Platzhalter, Labels) der Wurzel + Nachfahren
  const els = [root, ...root.querySelectorAll("input, textarea, img, [aria-label], [title]")];
  for (const el of els) trAttrNode(el);
}

let observer = null;

export function isArabicPreview() {
  return document.documentElement.getAttribute("data-zm-lang") === "ar";
}

export function enableArabic() {
  const html = document.documentElement;
  html.setAttribute("data-zm-lang", "ar");
  html.setAttribute("dir", "rtl");
  html.setAttribute("lang", "ar");
  const container = document.querySelector("[data-zm-preview]");
  if (container) translateElement(container);
  if (container && window.MutationObserver) {
    if (observer) observer.disconnect();
    observer = new MutationObserver(() => {
      // eigene Änderungen nicht doppelt verarbeiten
      observer.takeRecords();
      const c = document.querySelector("[data-zm-preview]");
      if (c && isArabicPreview()) translateElement(c);
    });
    observer.observe(container, { childList: true, subtree: true, characterData: true });
  }
}

export function disableArabic() {
  if (observer) { observer.disconnect(); observer = null; }
  const html = document.documentElement;
  html.removeAttribute("data-zm-lang");
  html.removeAttribute("dir");
  html.removeAttribute("lang");
}

export function getPreviewLang() {
  try {
    return localStorage.getItem("zmhw_preview_lang") === "ar" ? "ar" : "de";
  } catch {
    return "de";
  }
}

export function setPreviewLang(lang) {
  try {
    localStorage.setItem("zmhw_preview_lang", lang === "ar" ? "ar" : "de");
  } catch { /* localStorage blockiert – Einstellung gilt nur bis Reload */ }
}
