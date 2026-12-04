// Wissensbasis der Admin-KI: Material- & Werkzeuglisten je Gewerk und
// Schrittfür-Schritt-Anleitungen. Zweisprachig (Deutsch + Arabisch).
// Komplett lokal, kein Server. Alle Preise sind Richtwerte.

/** Material-Themen: keys in normierter Schreibweise (klein, ae/oe/ue) + arabisch. */
export const MATERIAL_KB = [
  {
    id: "kueche",
    keys: ["kueche", "küche", "kuechenmontage", "kuechenzeile", "spuele", "anschlusspaket", "arbeitsplatte", "platte", "مطبخ", "تركيب المطبخ"],
    title: "Küchenmontage & Anschlüsse",
    titleAr: "تركيب المطبخ والتوصيلات",
    items: [
      { name: "Silikon sanitär (transparent/weiß, 300 ml)", ca: "5–8 €" },
      { name: "Teflonband / Gewindedichtband 12 mm", ca: "1–2 €" },
      { name: "Eckventile 1/2\" (Paar, falls alt)", ca: "8–15 €" },
      { name: "Flexschlauch 1/2\" × 80 cm (2 Stück)", ca: "8–14 €" },
      { name: "Siphon-Kasten inkl. Überlaufschlauch", ca: "10–20 €" },
      { name: "Verbindungsleiste / Alu-Profil für Plattenstoß", ca: "6–12 €" },
      { name: "Verbindungsschellen für Arbeitsplatte (4–6 Stück)", ca: "3–8 €" },
      { name: "Dübel + Spanplattenschrauben 4×35", ca: "3–6 €" },
      { name: "Silikonschaber & Fugenglätter", ca: "3–6 €" }
    ],
    itemsAr: [
      { name: "سيليكون صحي (شفاف/أبيض، 300 مل)", ca: "5–8 €" },
      { name: "شريط تفلون لسد الخيوط 12 مم", ca: "1–2 €" },
      { name: "محابس زوايا 1/2 بوصة (زوج، إن كان القديم تالفاً)", ca: "8–15 €" },
      { name: "خرطومان مرن 1/2 بوصة × 80 سم (قطعتان)", ca: "8–14 €" },
      { name: "سيفون مشترك مع خرطوم الفائض", ca: "10–20 €" },
      { name: "قائمة ربط أو بروفايل ألمنيوم لاتصال السطحين", ca: "6–12 €" },
      { name: "مشابك ربط لسطح العمل (4–6 قطع)", ca: "3–8 €" },
      { name: "دوبل + براغي خشب مضغوط 4×35", ca: "3–6 €" },
      { name: "مكشطة سيليكون ومساوي فواصل", ca: "3–6 €" }
    ],
    tip: "Vorab prüfen: alte Eckventile drehbar? Sonst Wasser abstellen und Ventile tauschen – 15 min extra einplanen.",
    tipAr: "افحص المحابس القديمة أولاً: هل تدور؟ إن لم تفعل فاقفل الماء وبدّلها – احتفظ 15 دقيقة إضافية."
  },
  {
    id: "elektro",
    keys: ["elektro", "elektriker", "lampe", "leuchte", "deckenspot", "steckdose", "schalter", "licht", "كهرباء", "كهربائي", "إضاءة", "مصباح", "مقبس"],
    title: "Elektro & Leuchten",
    titleAr: "الكهرباء والإضاءة",
    items: [
      { name: "Wago-Klemmen 221 (5-er Set)", ca: "3–5 €" },
      { name: "Lüsterklemme / Pendelklemme", ca: "2–4 €" },
      { name: "Dübel & Schrauben je Decke (Beton 6×30 / Gipskarton Spezial)", ca: "3–6 €" },
      { name: "Drahtendhülsen (Aderendhülsen) 0,5–1,5 mm²", ca: "2–3 €" },
      { name: "Spannungsprüfer / Phasenprüf-Schraubendreher", ca: "6–12 €" }
    ],
    itemsAr: [
      { name: "كتاجات Wago 221 (طقم 5)", ca: "3–5 €" },
      { name: "كتاج تعليق (لوستر)", ca: "2–4 €" },
      { name: "دوبل وبراغي حسب السقف (خرسانة 6×30 / دريوال خاص)", ca: "3–6 €" },
      { name: "نهايات أسلاك مضغوطة 0,5–1,5 مم²", ca: "2–3 €" },
      { name: "جهاز فحص الجهد / مفك فحص الفاز", ca: "6–12 €" }
    ],
    tip: "Immer zuerst Sicherung aus + spannungslos prüfen. Bei Altbau die Erdung (PE) niemals weglassen!",
    tipAr: "أول خطوة دائماً: فصل القاطع والتأكد من انقطاع التيار. لا تهمل سلك التأريض (PE) أبداً في المباني القديمة!"
  },
  {
    id: "geraete",
    keys: ["waschmaschine", "geschirrspueler", "geschirrspüler", "spuelmaschine", "spülmaschine", "herd", "gerteservice", "geraeteservice", "غسالة", "غسالة صحون", "فرن", "بوتاغاز"],
    title: "Geräteanschluss (Waschmaschine / Spülmaschine / Herd)",
    titleAr: "توصيل الأجهزة (غسالة / غسالة صحون / فرن)",
    items: [
      { name: "Zulaufschlauch 1/2\" mit Aquastop (1,5 m)", ca: "10–18 €" },
      { name: "Ablaufschlauch 2 m + Siphon-Anschlussset", ca: "8–14 €" },
      { name: "Schlauchschelle 32–50 mm (2 Stück)", ca: "2–4 €" },
      { name: "Wasserwaage klein", ca: "5–10 €" }
    ],
    itemsAr: [
      { name: "خرطوم تغذية 1/2 بوصة مع صمام أمان (1,5 م)", ca: "10–18 €" },
      { name: "خرطوم تصريف 2 م + طقم وصلة سيفون", ca: "8–14 €" },
      { name: "مشبكا خرطوم 32–50 مم (قطعتان)", ca: "2–4 €" },
      { name: "ميزان ماء صغير", ca: "5–10 €" }
    ],
    tip: "Ablaufschlauch max. 100 cm über Boden – sonst Pumpe überlastet.",
    tipAr: "أقصى ارتفاع لخرطوم التصريف 100 سم عن الأرض – وإلا تتعب المضخة."
  },
  {
    id: "maler",
    keys: ["maler", "spachtel", "streichen", "anstrich", "raufaser", "tapete", "wand", "صباغ", "دهان", "جص", "ورق حائط", "تعليب"],
    title: "Maler & Spachtelarbeiten",
    titleAr: "الصباغة والتعليب",
    items: [
      { name: "Wandfarbe matt (10 l ≈ 60–80 m²)", ca: "30–50 €" },
      { name: "Grundierung (falls saugender Untergrund)", ca: "12–20 €" },
      { name: "Raufasertapete (Rolle 25 m × 1 m)", ca: "8–12 €" },
      { name: "Tapetenkleister", ca: "3–5 €" },
      { name: "Spachtelmasse / Ausbesserungsmasse", ca: "5–10 €" },
      { name: "Acryl (Risse, Übergänge)", ca: "4–7 €" },
      { name: "Malerrolle 25 cm + Bügel", ca: "8–14 €" },
      { name: "Abdeckfolie + Kreppklebeband", ca: "6–10 €" },
      { name: "Schleifgitter K80/K120 + Schleifklotz", ca: "4–7 €" }
    ],
    itemsAr: [
      { name: "دهان جدران مطفي (10 ل ≈ 60–80 م²)", ca: "30–50 €" },
      { name: "طبقة أساس (إن كان السطح يمتص)", ca: "12–20 €" },
      { name: "ورق حائط راوفازير (لفة 25 م × 1 م)", ca: "8–12 €" },
      { name: "لاصق ورق الحائط", ca: "3–5 €" },
      { name: "معجون للتسوية والإصلاح", ca: "5–10 €" },
      { name: "أكريليك (للشقوق والوصلات)", ca: "4–7 €" },
      { name: "رول 25 سم مع مقبض", ca: "8–14 €" },
      { name: "أغطية حماية + شريط لاصق (كريب)", ca: "6–10 €" },
      { name: "شبك صنفرة K80/K120 مع عصا صنفرة", ca: "4–7 €" }
    ],
    tip: "Faustregel: 1 Rolle Raufaser = 25 m². Wandfarbe immer 2× streichen: Grundanstrich + Endanstrich.",
    tipAr: "قاعدة عملية: لفة واحدة من الراووفازير تغطي 25 م². الدهان دائماً طبقتان: أساس ثم النهائي."
  },
  {
    id: "silikon",
    keys: ["silikon", "fuge", "fugen", "dichtung", "bad", "سيليكون", "فاصلة", "فواصل", "حمام"],
    title: "Silikon-/Fugenarbeit",
    titleAr: "تحديد الفواصل بالسيليكون",
    items: [
      { name: "Silikonentferner + Fugenmesser", ca: "6–12 €" },
      { name: "Silikon sanitär (antimikrobiell) 300 ml", ca: "5–9 €" },
      { name: "Fugenglätter mit Rundungen (Set)", ca: "5–10 €" },
      { name: "Malerkrepp (Fugenbegrenzung)", ca: "2–4 €" },
      { name: "Iso-Propanol zum Entfetten", ca: "4–6 €" }
    ],
    itemsAr: [
      { name: "مذيب سيليكون + سكين فواصل", ca: "6–12 €" },
      { name: "سيليكون صحي (ضد الميكروبات) 300 مل", ca: "5–9 €" },
      { name: "طقم مساوي فواصل بأحجام مختلفة", ca: "5–10 €" },
      { name: "شريط كريب لتحديد الفاصلة", ca: "2–4 €" },
      { name: "كحول أيزوبروبانول لإزالة الدهون", ca: "4–6 €" }
    ],
    tip: "Fuge vorher mit Alkohol entfetten – sonst löst sich das Silikon nach Wochen. Aushärtezeit 24 h!",
    tipAr: "نظّف الفاصلة بالكحول قبل التلاصيق – وإلا يتقشر السيليكون بعد أسابيع. مدة الجفاف 24 ساعة!"
  },
  {
    id: "zaun",
    keys: ["zaun", "garten", "pfosten", "gitterzaun", "holzzaun", "سياج", "حديقة", "أعمدة", "سياج حديد", "سياج خشب"],
    title: "Zaunbau (Holz / Gitter)",
    titleAr: "بناء السياج (خشب / شبك)",
    items: [
      { name: "Zaunpfosten Stahl oder Vollholz 7×7 cm", ca: "12–25 € / Stück" },
      { name: "Zaunlatten / Gitterbretter (180 cm)", ca: "3–8 € / Stück" },
      { name: "Schnellzement (25 kg ≈ 2 Pfosten)", ca: "6–9 €" },
      { name: "Galvanisierte Schrauben 4×70", ca: "8–15 €" },
      { name: "Lasur / Holzschutz", ca: "12–20 €" }
    ],
    itemsAr: [
      { name: "أعمدة سياج حديد أو خشب مصمت 7×7 سم", ca: "12–25 € / قطعة" },
      { name: "شرائح أو شبكات (180 سم)", ca: "3–8 € / قطعة" },
      { name: "إسمنت سريع التصلب (25 كغ ≈ عمودين)", ca: "6–9 €" },
      { name: "براغي مجلفنة 4×70", ca: "8–15 €" },
      { name: "طبقة حماية للخشب (لازور)", ca: "12–20 €" }
    ],
    tip: "Pfostenabstand 150–200 cm, Löcher 60–80 cm tief (unter Frostgrenze). Lasur VORHER – schützt beim Einbau.",
    tipAr: "المسافة بين الأعمدة 150–200 سم، وحفر أعماق 60–80 سم (تحت خط الصقيع). الطبقة الحامية قبل التركيب تحمي الخشب."
  },
  {
    id: "boden",
    keys: ["boden", "parkett", "laminat", "fliese", "teppich", "bodenaufnahme", "bodenrueckbau", "بلاط", "أرضيات", "باركيه", "لومينات", "أرضية"],
    title: "Bodenarbeiten (Aufnahme & Neuaufbau)",
    titleAr: "أعمال الأرضيات (إزالة وتركيب)",
    items: [
      { name: "Abreißspaten / Bodenschaber", ca: "8–15 €" },
      { name: "Bausacksäcke (10 Stück)", ca: "5–10 €" },
      { name: "Nivelliermasse zur Ausgleich", ca: "12–20 € / 25 kg" },
      { name: "Laminat/Vinyl (m²) – wenn neu", ca: "12–30 € / m²" },
      { name: "PE-Folie + Trittschall", ca: "1–2 € / m²" },
      { name: "Distanzhölzer (10 mm) + Zugsäge", ca: "5 €" }
    ],
    itemsAr: [
      { name: "مكشطة أرضيات / لديس", ca: "8–15 €" },
      { name: "أكياس بقايا بناء (10)", ca: "5–10 €" },
      { name: "معجون تسوية", ca: "12–20 € / 25 كغ" },
      { name: "لامينات/فينيل (م²) – إن كان جديداً", ca: "12–30 € / م²" },
      { name: "فيلم PE + طبقة عزل الصوت", ca: "1–2 € / م²" },
      { name: "أحجازات مسافة 10 مم + منشار", ca: "5 €" }
    ],
    tip: "Mindestens 24 h vorher Material im Raum akklimatis lassen. Dehnfuge 10 mm zur Wand!",
    tipAr: "اترك المواد 24 ساعة داخل الغرفة قبل التركيب (للتكيّف). فجوة توسع 10 مم عند الجدار!"
  },
  {
    id: "tuer",
    keys: ["tuer", "turschloss", "t urschloss", "schloss", "zylinder", "beschlag", "باب", "قفل", "أسطوانة قفل"],
    title: "Tür & Schloss",
    titleAr: "الأبواب والأقفال",
    items: [
      { name: "Schließzylinder auf Maß (Länge messen!)", ca: "12–35 €" },
      { name: "Stiftschraube M5 (Halteschraube)", ca: "1–2 €" },
      { name: "Schließfeder-Satz (falls lose)", ca: "3–5 €" },
      { name: "Graphitspray (kein Öl!)", ca: "4–6 €" }
    ],
    itemsAr: [
      { name: "أسطوانة قفل بالمقاس المناسب (قِس الطول!)", ca: "12–35 €" },
      { name: "برغي ثبيت M5", ca: "1–2 €" },
      { name: "طقم نوابض الإغلاق", ca: "3–5 €" },
      { name: "رشاش جرافيت (ليس زيتاً!)", ca: "4–6 €" }
    ],
    tip: "Zylinder mit Schlüssel 90° drehen, dann Halteschraube lösen – erst dann kommt er heraus.",
    tipAr: "دوّر الأسطوانة بالمفتاح 90 درجة، ثم فك برغي التثبيت – ليخرج القفل."
  },
  {
    id: "alarm",
    keys: ["alarm", "rauchmelder", "rauchwarnmelder", "kamera", "video", "tuerklingel", "sicherheit", "إنذار", "كاشف دخان", "كاميرا", "جرس الباب", "أمن"],
    title: "Alarm & Sicherheitstechnik",
    titleAr: "الإنذار وأنظمة الأمان",
    items: [
      { name: "Rauchwarnmelder Q-Siegel DIN 14676 (je Raum/Ebene)", ca: "12–25 €" },
      { name: "Montageplatten / Dübel-Set", ca: "3–6 €" },
      { name: "Video-Türklingel: 16 V Trafo oder PoE-Stromversorgung", ca: "12–25 €" },
      { name: "Leerrohr / Kabelkanal (16 mm)", ca: "3–6 € / m" },
      { name: "Reserve-Batterien (CR123A / AA)", ca: "6–12 €" }
    ],
    itemsAr: [
      { name: "كاشف دخان بعلامة Q وفق DIN 14676 (لكل غرفة/طابق)", ca: "12–25 €" },
      { name: "قواعد تركيب / طقم دوبل", ca: "3–6 €" },
      { name: "جرس باب بصري: محول 16 فولت أو تغذية PoE", ca: "12–25 €" },
      { name: "أنبوب فارغ / مجرى كابلات (16 مم) ", ca: "3–6 € / م" },
      { name: "بطاريات غيار (CR123A / AA)", ca: "6–12 €" }
    ],
    tip: "Rauchmelder mittig an Decke, mind. 50 cm von Wänden/Balken. Erstdatum am Gerät notieren (10 Jahre Tausch).",
    tipAr: "ركّب كاشف الدخان في منتصف السقف وبمسافة 50 سم على الأقل من الجدران. سجّل تاريخ التركيب على الجهاز (تغيير بعد 10 سنوات)."
  },
  {
    id: "montage",
    keys: ["montage", "moebel", "hangschrank", "haengeschrank", "bodenschrank", "regal", "tv", "spiegel", "gardinestange", "مونتاج", "تجميع", "خابورة", "خزانة معلقة", "تلفزيون", "مرآة"],
    title: "Montage & Möbelaufbau",
    titleAr: "التجميع وصناديق التثبيت",
    items: [
      { name: "Universal-Dübel-Set (je Wandtyp)", ca: "8–15 €" },
      { name: "Spanplattenschrauben / Möbelverbinder", ca: "6–12 €" },
      { name: "Wasserwaage 60 cm + Bleistift", ca: "10–18 €" },
      { name: "Leitungssuchgerät (Pflicht bohrnahe an Leitungen!)", ca: "Kauf 25–50 €" },
      { name: "Bit-Satz + Bohrschrauber", ca: "Kauf ab 60 €" }
    ],
    itemsAr: [
      { name: "طقم دوبل متعدد (بأنواع الجدران)", ca: "8–15 €" },
      { name: "براغي خشب مضغوط / وصلات أثاث", ca: "6–12 €" },
      { name: "ميزان ماء 60 سم + قلم", ca: "10–18 €" },
      { name: "جهاز كشف الأنابيب والأسلاك (ضروري قبل الثقب!)", ca: "شراء 25–50 €" },
      { name: "طقم رؤوس + مفك كهربائي", ca: "شراء من 60 €" }
    ],
    tip: "Wandtyp zuerst klären: Beton → Bohrhammer; Gipskarton → Spezialdübel (Molly); Altbau → oftmals Chemiedübel.",
    tipAr: "حدد نوع الحائط أولاً: خرسانة → مثقاب تصاعدي؛ دريوال → دوبل خاص (مولي)؛ مبانٍ قديمة → غالباً دوبل كيميائي."
  },
  {
    id: "hausmeister",
    keys: ["hausmeister", "kleinreparatur", "rosette", "sensor", "thermostat", "بواب", "صيانة", "إصلاحات صغيرة", 'ثرموستات'],
    title: "Hausmeister-Einsatz",
    titleAr: "زيارة الصيانة العامة",
    items: [
      { name: "Kombizange + Inbusschlüssel-Set", ca: "Grundausstattung" },
      { name: "Dichtungsband klein", ca: "2–4 €" },
      { name: "WD-40 / Rostumwandler für festsitzende Teile", ca: "6–9 €" },
      { name: "Ersatz-Schlauchschellen / Siphonadapter", ca: "3–6 €" },
      { name: "Ersatz-Leuchtmittel (E27/GU10)", ca: "3–10 €" }
    ],
    itemsAr: [
      { name: "مسامير متعددة الاستعمال (كومبي زانغه) + طقم ألين", ca: "عدة أساسية" },
      { name: "شريط عزل صغير", ca: "2–4 €" },
      { name: "WD-40 لفك الأجزاء العالقة", ca: "6–9 €" },
      { name: "مشابك غطار غيار / وصلة سيفون", ca: "3–6 €" },
      { name: "مصباح غيار (E27/GU10)", ca: "3–10 €" }
    ],
    tip: "Vorher auf Kunden-WhatsApp nachfragen, was genau defekt ist – Ersatzteile im dabei, Einsatz läuft im 1 h-Tarif.",
    tipAr: "اسأل الزبون أولاً على واتساب: ما المتعطل بالضبط؟ – لتحمل قطع الغيار وتشتغل بدون تأخير."
  }
];

/** Anleitungen: Schritt-für-Schritt mit Werkzeug und Maike-Materialverweis. */
export const GUIDE_KB = [
  {
    id: "haengeschrank",
    keys: ["haengeschrank", "hangschrank", "schrank montieren", "schrank aufhangen", "moebel aufhangen", "خزانة معلقة", "تركيب خزانة", "تعليق خزانة"],
    title: "Hängeschrank sicher montieren",
    titleAr: "تركيب خزانة معلقة بأمان",
    time: "30–45 min pro Stück",
    timeAr: "30–45 دقيقة لكل قطعة",
    tools: ["Wasserwaage", "Maßband", "Akkubohrer", "Bohrhammer (Betonwand)", "Leitungssuchgerät", "Bohrer 6/8 mm"],
    toolsAr: ["ميزان ماء", "مقاس", "مثقاب كهربائي", "مثقاب تصاعدي (خرسانة)", "كاشف أسلاك", "لِقَم 6/8 مم"],
    steps: [
      "Position markieren: Unterkante i.d.R. 60–70 cm über der Arbeitsplatte anzeichnen, Wasserwaage anlegen.",
      "Mit Leitungssuchgerät Bohrzone prüfen: KEINE Kabel/Rohre bohren (Abstand 15 cm von Dosen/Spülanschluss halten).",
      "Bohrpunkte je Halterung doppelt markieren und mit Wasserwaage prüfen (auf die gleiche Höhe!).",
      "Je Wandtyp bohren: Beton 6–8 mm + Dübel SD; Gipskarton → Spezialdübel/Molly oder in Holzständer schrauben.",
      "Halterungsschiene dübeln und exakt horizontal ausrichten.",
      "Schrank einhängen, Verriegelung prüfen, Verschlussschrauben anziehen.",
      "Lastprobe: beidseitig leicht drücken – nichts wackelt. Türen justieren (Scharnierschrauben)."
    ],
    stepsAr: [
      "حدد الموضع: أسفل الخزانة عادةً 60–70 سم فوق سطح العمل، وثّب خط أفقي بالميزان.",
      "افحص منطقة الثقب بكاشف الأسلاك: لا تثقب قرب كابلات أو سباكة (حافظ مسافة 15 سم عن المقابس).",
      "علّم موضعي الثقب لكل حامل وتأكد بالمسطح أنهما على نفس الارتفاع.",
      "احفر حسب نوع الجدار: خرسانة بِقَم 6–8 مم مع دوبل؛ دريوال → دوبل خاص أو برغي في قوائم الخشب.",
      "تثبيت قاعدة التعليق: دوبل وضبط أفقياً بالفيماء بالضبط.",
      "علّق الخزانة، وتأكد من القفل، وشدد براغي الإغلاق.",
      "اختبار الحمل: اضغط على الجانبين خفيفاً – لا ارتجاج. عدّل الأبواب عبر براغي المفصل."
    ],
    materials: "Dübel + Schrauben je Wandtyp (siehe »material montage«); 2. Person bei schweren Schränken.",
    materialsAr: "دوبل وبراغي حسب نوع الجدار (انظر «مواد مونتاج»)؛ شخص ثانٍ للخزانات الثقيلة."
  },
  {
    id: "waschmaschine-anschliessen",
    keys: ["waschmaschine anschliessen", "waschmaschine anschließen", "waschmaschine aufstellen", "geschirrspueler anschliessen", "غسالة توصيل", "توصيل غسالة", "تركيب غسالة"],
    title: "Wasch-/Spülmaschine fachgerecht anschließen",
    titleAr: "توصيل الغسالة بطريقة صحيحة",
    time: "25–40 min",
    timeAr: "25–40 دقيقة",
    tools: ["Rohrzange", "Wasserwaage", "Eimer + Lappen"],
    toolsAr: ["زِرد مواسير", "ميزان ماء", "دلو وقماش"],
    steps: [
      "Zulaufschlauch (mit Aquastop-Ende) an das Ventil und Handfest plus eine halbe Umdrehung mit Zange nachziehen.",
      "Ablauf: Ende in Standrohr/Siphon, min 40 / max 100 cm über Boden, Schlauch-Biegespannung vermeiden (Knicken!).",
      "Transportsicherung am Gerät prüfen und entfernen (hinten, bei manchen Geräten Schraubklemmen).",
      "Strom: Steckdose mit FI (16 A). KEINE Verlängerungsschnur – im Störfall riskant.",
      "Waage: Gerät mit Fußschrauben arretieren, vertikal und horizontal auf Wasserwaage prüfen.",
      "Testlauf ohne Wäsche auf Leckage (Zulauf + Ablauf prüfen); Maschine darf im Schleudergang NICHT wandern."
    ],
    stepsAr: [
      "وصل خرطوم التغذية (مع صمام الأمان) بالمحبس، اشدّه باليد ثم نصف لفة إضافية بزرد المواسير.",
      "التصريف: أدخل النهاية في أنبوب السيفون من 40 إلى 100 سم كأقصى ارتفاع، وتجنّب ثني الخرطوم الحاد.",
      "افحص وأزل قفل النقل الخاص بالجهاز (خلفياً، وأحياناً كلسات براغٍ).",
      "الكهرباء: مقبس بقاطع تفاضلي 16 أمبير. لا تستخدم وصلة تمديد أبداً.",
      "التوازن: شد أرجل الجهاز وافقه رأسياً وأفقياً بالميزان.",
      "تشغيل تجريبي فارغ: افحص التسرب عند التغذية والتصريف، ولا يجوز أن تتحرك الغسالة أثناء العصر."
    ],
    materials: "Zulaufschlauch (falls fehlt), Schlauchschelle, ggf. Siphon-Anschluss.",
    materialsAr: "خرطوم تغذية إن ناقص، مشبك خرطوم، ووصلة سيفون عند الحاجة."
  },
  {
    id: "silikonfuge",
    keys: ["silikonfuge", "fuge erneuern", "silikon entfernen", "fuge ziehen", "dichtung erneuern", "تجدید سيليكون", "تجديد فاصلة", "ترميم فاصلة"],
    title: "Alte Silikonfuge sauber erneuern",
    titleAr: "إصلاح فاصلة السيليكون القديمة",
    time: "30–45 min je Fuge (+ 24 h Aushärten)",
    timeAr: "30–45 دقيقة لكل فاصلة (+24 ساعة للجلوس)",
    tools: ["Cutter/Fugenmesser", "Silikonentferner", "Malerkrepp", "Fugenglätter", "Kartuschenpistole"],
    toolsAr: ["سكين/مكشطة فواصل", "مذيب سيليكون", "شريط كريب", "مساوي فواصل", "مسدس سيليكون"],
    steps: [
      "Alte Fuge mit Fugenmesser längs aufschneiden und in einem Zug herausziehen; Reste mit Silikonentferner nacharbeiten.",
      "Fugenflanken mit Alkohol entfetten, vollständig TROCKNEN lassen (20–30 min).",
      "Beidseitig Malerkrepp exakt aufkleben – er bestimmt die Fugenbreite.",
      "Silikon gleichmäßig in einem Zug auftragen (Kartusche ca. 45° halten).",
      "Innerhalb von 5–10 min mit angefeuchtetem Fugenglätter glatt ziehen (passende Rundung).",
      "Krepp zügig abziehen, bevor das Silikon härtet; Fingerabdruck glatt streichen.",
      "24 h nicht belasten/nass machen – Bad erst am Folgetag unter Wasser."
    ],
    stepsAr: [
      "قطّع الفاصلة القديمة طولياً بسكين الفواصل واسحبها بحركة واحدة، وامسح البواقي بالمذيب.",
      "نظّف حواف الفاصلة بالكحول واتركها تجف تماماً (20–30 دقيقة).",
      "أصق شريط الكريب على الجانبين بدقة – فهو يحدد عرض الفاصلة.",
      "فرد السيليكون بخط واحد متواصل (المسدس بزاوية 45 درجة تقريباً).",
      "خلال 5–10 دقائق سوّها بمساوي الفواصل المبلل بالقليل من الماء بالانحناء المناسب.",
      "قلع الكريب بسرعة قبل أن يجف السيليكون، ومهّد بصمتك أي أثر.",
      "لا تعرضها للماء أو الحمل لمدة 24 ساعة – الحمام في اليوم التالي."
    ],
    materials: "Silikon sanitär (antimikrobiell), Silikonentferner, Iso-Propanol.",
    materialsAr: "سيليكون صحي (ضد الميكروبات)، مذيب سيليكون، كحول أيزوبروبانول."
  },
  {
    id: "lampenmontage",
    keys: ["lampe montieren", "leuchte aufhangen", "lampe aufhangen", "spot tauschen", "licht montieren", "تركيب مصباح", "تعليق مصباح", "استبدال سبوت"],
    title: "Lampe/Leuchte sicher montieren",
    titleAr: "تركيب مصباح بأمان",
    time: "20–40 min",
    timeAr: "20–40 دقيقة",
    tools: ["Schraubendreher", "Spannungsprüfer", "Flachzange", "Akkuboher (falls Dübel)"],
    toolsAr: ["مفك", "جهاز فحص الجهد", "كمشّات مسطح", "مثقاب (إن كان دوبل)"],
    steps: [
      "Sicherung im Sicherungskasten AUS und das Abschalten messen (Spannungsprüfer an den Kabeln).",
      "Alte Leuchte abnehmen, Farben dokumentieren: braun = L (Leitungsphase), blau = N, grün-gelb = PE (Erdung).",
      "Decke: Bohrung je Deckentyp, Dübel setzen, Halterung exakt ausrichten.",
      "Kabel mit Drahtendhülsen verpressen und in Wago/Lüsterklemme führen – PE NIEMALS weglassen.",
      "Leuchte aufhängen, Sicherheitsseil montieren (bei Pendelleuchten Pflicht).",
      "Sicherung wieder einschalten und Test machen: Leuchte brennt ohne Flackern."
    ],
    stepsAr: [
      "أغلق القاطع في لوحة الكهرباء وتأكد من انقطاع التيار بكاشف الجهد على الأسلاك.",
      "فك المصباح القديم وسجّل الألوان: البني = فاز L، الأزرق = متعادل N، الأخضر-الأصفر = التأريض PE.",
      "احفر في السقف حسب نوعه، ضع الدوبل، وثبّت الحامل أفقياً بالضبط.",
      "اضغط أطراف الأسلاك بنهايات مضغوطة وكتاج Wago – لا تهمل التأريض أبداً.",
      "علّق المصباح وركّب سلك الأمان للتعليق (إلزامي للمعلقات الثقيلة).",
      "أعد القاطع واختبر: المصباح يعمل دون وميض."
    ],
    materials: "Wago 221, Lüsterklemme, Dübel + Schrauben, Drahtendhülsen.",
    materialsAr: "كتاج Wago 221، كتاج تعليق، دوبل وبراغي، نهايات أسلاك مضغوطة."
  },
  {
    id: "zaunbau",
    keys: ["zaun bauen", "zaun aufstellen", "pfosten setzen", "zaun aufbauen", "بناء سياج", "تركيب سياج", "زرع أعمدة"],
    title: "Zaun fachgerecht aufbauen",
    titleAr: "بناء السياج بشكل احترافي",
    time: "0,5–0,75 h je lfm (inkl. Beton)",
    timeAr: "0,5–0,75 ساعة لكل متر طولي (تشمل الإسمنت)",
    tools: ["Schnur + Stakes", "Maßband", "Erdbohrer / Spaten", "Wasserwaage/Winkelschelle", "Mörtelkübel (falls Fertigbeton)"],
    toolsAr: ["خيط وأوتاد", "شريط قياس", "مثقب أرض / مجرفة", "ميزان ماء / زاوية", "دلو خلط (للإسمنت)"],
    steps: [
      "Verlauf mit Schnur spannen, Ecken mit Pegeln setzen; Grenzabstand klären (BRD i.d.R. 0,5–1 m!).",
      "Löcher je Pfosten 60–80 cm tief (unter Frostlinie), Durchmesser ~3× Pfostenstärke.",
      "Pfosten einstellen, beidseitig Wasserwaage, temporär mit Streben sichern.",
      "Schnellzement anmischen, einstampeln, Oberfläche leicht schräg nach außen (Wasserablauf).",
      "24–48 h aushärten lassen – NICHT vorgreifen.",
      "Latten/Gitter montieren (regelmäßiger Abstand, Terrassenschrauben), Höhenübergänge sauber ausgleichen.",
      "Endbehandlung: Lasur/Pfostenschutz; unten ~5 cm Bodenschutz (verhindert Fäulnis)."
    ],
    stepsAr: [
      "اشدّ خيطاً على خط السياج وثبّت الأوتاد في الأركان، وتأكد من مسافة الحدود القانونية (0,5–1 م عادةً).",
      "احفر لكل عمود حفرة بعمق 60–80 سم (تحت خط الصقيع) وبعرض ~3 أضعاف سماكة العمود.",
      "ثبّت العمود افقياً بالميزان من الجهتين وحماه مؤقتاً بعوارض مائلة.",
      "اخلط الإسمنت السريع وثبّته جيداً، واترك السطح مائلاً قليلاً للخارج لتصريف المياه.",
      "انتظر 24–48 ساعة حتى يصلب – لا تتعجل.",
      "ركّب الشرائح/الشبكة بمسافات منتظمة وبراغي خارجية، وعدّل مستويات الارتفاعات.",
      "اللمسة الأخيرة: طبقة حماية للخشب، وحماية 5 سم أسفل نقطة التصريف من التآكل."
    ],
    materials: "Pfosten, Latten/Gitter, Schnellzement, Schrauben geschützt (Edelstahl bei Außen), Lasur.",
    materialsAr: "أعمدة، شرائح/شبك، إسمنت سريع، براغي مطلية (فولاذ مقاوم للصدأ للخارج)، طبقة حماية."
  },
  {
    id: "arbeitsplatte",
    keys: ["arbeitsplatte tauschen", "arbeitsplatte montieren", "platte austauschen", "platte kuerzen", "استبدال السطح", "تركيب سطح عمل", "تبديل السطح"],
    title: "Arbeitsplatte austauschen (HPL / Massivholz)",
    titleAr: "استبدال سطح العمل (HPL / خشب مصمت)",
    time: "1,5–3 h",
    timeAr: "1,5–3 ساعات",
    tools: ["Pendel-/Tauchsäge mit Feinblatt", "Wasserwaage + langer Anschlag", "Schraubendreher (Siphon)", "Spannleisten"],
    toolsAr: ["منشار كهربائي بسَكّة رقيقة", "ميزان ماء + حامل طويل", "مفك (للسيفون)", "قوائم تثبيت"],
    steps: [
      "Altsilikon an Spüle/Wand mit Messer lösen, Schrauben unter der Platte lösen (Anschlüsse geschützt ablegen).",
      "Alte Platte zu zweit lösen und abheben.",
      "Neue Platte genau durchmessen; Länge plus 1–2 mm Vormaß – Sägeblatt FEIN (HPL von unten schneiden).",
      "Ausschnitte (Spüle/Herd) mit Bohrlöchern in den Ecken vorbeiden → Säge → Kanten feilen.",
      "Montage: Verbindungsschellen von unten (2 je 60 cm), Vorderkante exakt ausrichten.",
      "Alle Schnitkanten + Spüle/Herd mit Sanitärsilikon abdichten (Wasser 24 h lang vermeiden).",
      "Anschlüsse reaktivieren und Funktionstest: 5 min Leckprobe an Wasser und Elektro."
    ],
    stepsAr: [
      "أزل السيليكون القديم حول الحوض والجدار بسكين، وفك البراغي من أسفل السطح وحفظ التوصيلات.",
      "ارفع السطح القديم بمساعدة شخص ثانٍ.",
      "قِس السطح الجديد بدقة؛ الطول زائد 1–2 مم؛ استخدم سَكّاً رقيقاً (قطع HPL من الأسفل).",
      "الفتحات (حوض/فرن): ثبّت حفراً في الزوايا ثم قطّع وملف الحواف.",
      "التركيب: مشابك من الأسفل (2 لكل 60 سم)، والحافة الأمامية مساوية بالتمام.",
      "ختم كل حواف القطع وحواف الحوض/الفرن بسيليكون صحي، وابتعد عن الماء لـ24 ساعة.",
      "أعد التوصيلات واتبع اختبار عمل: فحص التسرب 5 دقائق للكهرباء والماء."
    ],
    materials: "Silikon sanitär, Verbindungsschellen, ggf. Alu-Kantenprofil, Feinsägeblatt (A-form).",
    materialsAr: "سيليكون صحي، مشابك توصيل، بروفايل ألمنيوم للحواف عند الحاجة، شفرة قطع رقيقة."
  },
  {
    id: "turschloss",
    keys: ["turschloss tauschen", "schloss tauschen", "zylinder erneuern", "استبدال قفل", "تغيير قفل", "تبديل الأسطوانة"],
    title: "Schließzylinder wechseln",
    titleAr: "تبديل الأسطوانة القفل",
    time: "10–20 min",
    timeAr: "10–20 دقيقة",
    tools: ["Kreuzschlitz-Schraubendreher PH2", "Neuer Zylinder inkl. Schlüssel", "Graphitspray"],
    toolsAr: ["مفك براغي PH2", "أسطوانة جديدة مع مفاتيحها", "رشاش جرافيت"],
    steps: [
      "Tür öffnen, Zylinderfestschraube an der Schließblechkante lösen (meist an der Kante).",
      "Schlüssel ca. 20° drehen (Kulissenstift frei) und Zylinder ziehen.",
      "Neuen Zylinder exakt einsetzen (nicht hineinstehen; Innen-/Außenseite beachten).",
      "Stiftschraube neu einsetzen und am Schloss Funktionstest: drehen, Schließen prüfen.",
      "Bei schwergängigem Zylinder: Graphitspray (kein Öl – klebt Schmutz an).",
      "Auf Wunsch Not- und Gefahrenfunktion (bei Mehrfachschlüsseln) einplanen."
    ],
    stepsAr: [
      "افتح الباب وفك برغي تثبيت الأسطوانة عند حافة الإغلاق (غالباً على الحافة الجانبية).",
      "دوّر المفتاح حوالي 20 درجة لتخفيف القفل ثم اسحب الأسطوانة.",
      "ركّب الأسطوانة الجديدة بدقة (لا تبرز؛ انتبه للوجه الداخلي والخارجي).",
      "ركّب برغي التثبيت واختبر القفل: الدوران والإغلاق تعمل بسلاسة.",
      "إن كان ثقيلاً رشاش جرافيت (ليس زيتاً – يجمع الاتساخ).",
      "عند الحاجة اختر أسطوانة بوظيفة الطوارئ (للمفاتيح المتعددة)."
    ],
    materials: "Schließzylinder auf Maß (Länge messen: Innen- und Außentiefe separat).",
    materialsAr: "أسطوانة قفل بالمقاس (قِس العمق داخلياً وخارجياً على حدة)."
  },
  {
    id: "bodenaufnahme",
    keys: ["boden aufnehmen", "bodenrueckbau", "teppich entfernen", "fliesen aufnehmen", "laminat ausbauen", "إزالة الأرضية", "نزع البلاط", "خلع الأرضيات"],
    title: "Bodenbelag sauber aufnehmen",
    titleAr: "إزالة الأرضية بشكل نظيف",
    time: "0,5–1 h je 10 m² (je Belagsart)",
    timeAr: "0,5–1 ساعة لكل 10 م² (حسب نوع الأرضية)",
    tools: ["Abreißspaten", "Hammer", "Cuttermesser", "Bausacksäcke", "Staubmaske + Schutzbrille"],
    toolsAr: ["مكشطة أرضيات", "مطرقة", "كتر", "أكياس بقايا", "قناع غبار + نظارة"],
    steps: [
      "Sockelleisten entfernen (aufheben, falls Wiederverwendung geplant ist).",
      "Teppich/Vinyl in 1-m-Streifen rollen; Laminat clickweise RÜCKWÄRTS ausbauen; Fliesen mit Spaten hebeln.",
      "Kleberreste mit Spaten + Wasser (bei Vinyl) oder Schleifklotz abnehmen.",
      "Alles in Bausacksäcke (Zementsackerl NICHT in Hausmüll!), Staub saugen statt kehren.",
      "Untergrund prüfen: Vertiefungen mit Nivelliermasse ausgleichen (Anmischzeit 30 min!).",
      "Trocknung beachten: Nivelliermasse ~24 h, dann Neubelag einbauen."
    ],
    stepsAr: [
      "أزل شرائح الجدار (واحفظها إن كانت لإعادة الاستخدام).",
      "لفّ السجاد/الفينيل في شرائح 1 م؛ اللامينات أزله بالاتجاه المعاكس؛ البلاط ارفعه بالمكشطة.",
      "قم بتنظيف بقايا اللاصق بالمكشطة والماء أو منفاخ صنفرة.",
      "ضع كل شيء في أكياس بقايا بناء (لا تتخلص من الإسمنت في نفايات المنزل!)، ونظّف الغبار بالمكنسة الكهربائية.",
      "افحص الأرض: المنخفضات علّجها بمعجون تسوية (وقت الخلط 30 دقيقة).",
      "انتظر الجفاف: معجون التسوية ~24 ساعة قبل الأرضية الجديدة."
    ],
    materials: "Bausacksäcke, Nivelliermasse ggf., PE-Foil bei Neuaufbau, Klebeband für Fugen.",
    materialsAr: "أكياس بقايا، معجون تسوية عند الحاجة، ورق PE عند التركيب الجديد، شريط لاصق للفواصل."
  },
  {
    id: "rauchmelder",
    keys: ["rauchmelder montieren", "rauchwarnmelder", "melder anbringen", "كاشف دخان تركيب", "تركيب كاشف دخان"],
    title: "Rauchwarnmelder montieren (DIN 14676)",
    titleAr: "تركيب كاشف الدخان (DIN 14676)",
    time: "10–15 min je Melder",
    timeAr: "10–15 دقيقة لكل كاشف",
    tools: ["Leiter", "Akkuboher 6 mm", "Bleistift + Wasserwaage klein"],
    toolsAr: ["سلّم", "مثقاب كهربائي بِقَم 6 مم", "قلم + ميزان ماء صغير"],
    steps: [
      "Mittig zur Decke, mind. 50 cm Abstand zu Wänden/Balken/Ecken.",
      "Bohrpunkte markieren, 2 Löcher 6 mm mit Dübel.",
      "Basisplatte dübeln + schrauben – Pfeil-Kennzeichnung (UP!) beachten.",
      "Melder einrasten (Klick), Batterie-Kontaktstarter ziehen.",
      "Funktionstest: Testknopf bis Alarm – Lautstärke prüfen.",
      "Erst-Datum auf dem Melder notieren; jährliche Prüfung, Tausch nach 10 Jahren.",
      "In Berlin Pflicht: Schlaf-/Kinderzimmer + Flure jede Ebene."
    ],
    stepsAr: [
      "ضع الكاشف في منتصف السقف وبمسافة 50 سم على الأقل من الجدران والأعمدة.",
      "علّم مواضع الثقب، واحفر ثقبين بِقَم 6 مم مع دوبل.",
      "ثبّت القاعدة الأساسية وثقّب – اتبع سهم التوجيه (UP!).",
      "لوي الكاشف حتى التثبيت (صوت كليك) واسحب شريط البطارية.",
      "اختبر الوظيفة: زر الاختبار حتى الإنذار – تأكد من صوت قوي.",
      "سجّل تاريخ التركيب على الكاشف؛ فحص سنوي وتبديل بعد 10 سنوات.",
      "في برلين إلزامي: غرف النوم والأطفال + الممرات في كل طابق."
    ],
    materials: "Q-Melder DIN 14676 (10-Jahres-Batterie empfohlen), Dübel-Set.",
    materialsAr: "كاشف بعلامة Q وفق DIN 14676 (يفضل بطارية 10 سنوات)، طقم دوبل."
  }
];

/* ---------- Normalisierung und Treffer ---------- */

export function normKb(s) {
  return String(s || "")
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0640]/g, "") // Diakritika von Arabic entfernen
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/[ؤ]/g, "و")
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9äöüß\u0600-\u06FF ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function scoreTopic(topic, n) {
  let score = 0;
  for (const k of topic.keys) {
    const kn = normKb(k);
    if (kn && n.includes(kn)) score += kn.length > 6 ? 3 : 2;
  }
  return score;
}

export function findMaterialTopic(text) {
  const n = normKb(text);
  let best = null;
  let bestScore = 0;
  for (const t of MATERIAL_KB) {
    const s = scoreTopic(t, n);
    if (s > bestScore) {
      best = t;
      bestScore = s;
    }
  }
  return best;
}

export function findGuideTopic(text) {
  const n = normKb(text);
  let best = null;
  let bestScore = 0;
  for (const g of GUIDE_KB) {
    const s = scoreTopic(g, n);
    if (s > bestScore) {
      best = g;
      bestScore = s;
    }
  }
  return best;
}

/** Materialliste zweisprachig. Liefert { reply, topic }. */
export function materialReply(text, lang = "de") {
  const t = findMaterialTopic(text);
  if (!t) {
    const names = MATERIAL_KB.map((m) => (lang === "ar" ? m.titleAr : m.title));
    const reply =
      lang === "ar"
        ? "لا توجد قائمة ثابتة لهذا الموضوع – لكن هكذا تبنيها:\n" +
          "1. ما خطوات العمل بالضبط؟\n2. ما الأدوات اللازمة حقاً (فكر في الإيجار!)؟\n3. المواد المتوقعة × الكمية (مع 10% احتياط).\n\n" +
          "قوائم جاهزة عندي عن: " + names.join(" · ") +
          "\nاكتب مثلاً «مواد سياج» أو «مواد مطبخ»."
        : "Dafür habe ich keine feste Liste – aber so baust du eine:\n" +
          "1. Was ist der Kern-Arbeitsschritt?\n2. Welch Werkzeug brauchst du wirklich (Miete fragen!)?\n" +
          "3. Verbrauchsmaterial × Menge (10 % Reserve).\n\n" +
          "Fertige Listen habe ich für: " + names.join(" · ") +
          "\nSchreib z. B. »material zaun« oder »material küche«.";
    return { reply, topic: null };
  }
  const items = lang === "ar" && t.itemsAr ? t.itemsAr : t.items;
  const lines = items.map((i) => `• ${i.name}${i.ca ? ` – ca. ${i.ca}` : ""}`);
  const tip = lang === "ar" ? t.tipAr : t.tip;
  const reply =
    `**${lang === "ar" ? t.titleAr : t.title}**\n${lines.join("\n")}\n` +
    (tip ? `\n💡 ${tip}` : "");
  return { reply, topic: t };
}

/** Anleitung zweisprachig. Liefert { reply, guide }. */
export function guideReply(text, lang = "de") {
  const g = findGuideTopic(text);
  if (!g) {
    const titles = GUIDE_KB.map((x) => `• ${lang === "ar" ? x.titleAr : x.title} (${lang === "ar" ? x.timeAr : x.time})`);
    const reply =
      lang === "ar"
        ? "أي طريقة؟ عندي تعليمات خطوة-بخطوة عن:\n" + titles.join("\n") + "\n\nاكتب مثلاً «طريقة تركيب غسالة»."
        : "Welche Anleitung? Ich habe Schritt-für-Schritt-Sets für:\n" + titles.join("\n") + "\n\nSchreib z. B. »anleitung waschmaschine anschließen«.";
    return { reply, guide: null };
  }
  const ar = lang === "ar";
  const steps = (ar && g.stepsAr ? g.stepsAr : g.steps).map((s, i) => `${i + 1}. ${s}`).join("\n");
  const tools = ar && g.toolsAr ? g.toolsAr : g.tools;
  const reply =
    `**${ar ? g.titleAr : g.title}** · ${ar ? "الوقت: " : "Zeit: "}${ar ? g.timeAr : g.time}\n` +
    `${ar ? "الأدوات: " : "Werkzeug: "}${tools.join(ar ? " ، " : ", ")}\n\n` +
    `${steps}\n\n` +
    `${ar ? "المواد: " : "Material: "}${ar && g.materialsAr ? g.materialsAr : g.materials}`;
  return { reply, guide: g };
}
