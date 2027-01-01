export const SITE_URL = 'https://duaa-app.vercel.app';
export const GITHUB_URL = 'https://github.com/one-DHia/duaa-el-yom';
export const GOOGLE_PLAY_URL = '';
export const SUPPORTED_LANGS = ['fr', 'en', 'ar'];

export const OG_LOCALE_MAP = {
  fr: 'fr_FR',
  en: 'en_US',
  ar: 'ar_AR',
};

export const ROUTE_SLUGS = {
  daily: '',
  quran: 'coran',
  explore: 'adhkar',
  sabah: 'adhkar/matin',
  masaa: 'adhkar/soir',
  names: '99-noms',
  prophets: 'prophetes',
  calendar: 'hijri',
  tasbih: 'tasbih',
  favorites: 'favoris',
  tracker: 'suivi',
  blog: 'blog',
  assistant: 'assistant',
};

export const SLUG_TO_TAB = Object.fromEntries(
  Object.entries(ROUTE_SLUGS).map(([tab, slug]) => [slug, tab])
);

export const ROUTE_META = {
  daily: {
    fr: {
      title: 'Duaa El Yom — Invocations quotidiennes, Azkar, Coran Hafs & Warsh',
      description:
        'Application islamique gratuite et sans publicité : invocation du jour à 8h, 370 adhkar matin et soir, Coran Hafs & Warsh, 99 Noms d’Allah, 25 récits de prophètes, Tasbih et calendrier Hijri (FR/EN/AR).',
      h1: 'Duaa El Yom — Invocations quotidiennes, Adhkar et Coran',
      intro:
        'Duaa El Yom est une application web (PWA) et Android gratuite, sans publicité et trilingue (français, anglais, arabe RTL) réunissant une invocation quotidienne renouvelée à 8 h locales, 370 adhkar authentiques, le Saint Coran en lectures Hafs et Warsh, les 99 Noms d’Allah, 25 récits de prophètes, un Tasbih numérique et le calendrier Hijri.',
    },
    en: {
      title: 'Duaa El Yom — Daily Islamic Invocations, Azkar & Quran (Hafs & Warsh)',
      description:
        'Free, ad-free Islamic PWA & Android app: daily Duaa at 8:00 AM, 370 authentic morning & evening Azkar, Quran reader (Hafs & Warsh), 99 Names of Allah, 25 Prophets stories, Tasbih, and Hijri calendar.',
      h1: 'Duaa El Yom — Daily Supplications, Azkar & Quran',
      intro:
        'Duaa El Yom is a free, ad-free multilingual Islamic web app (PWA) and Flutter Android companion available in French, English, and Arabic (RTL). It features a daily supplication refreshed at 8:00 AM local time, 370 authentic adhkar, the Holy Quran in Hafs and Warsh readings, the 99 Names of Allah, 25 stories of the Prophets, a digital Tasbih, and a Hijri calendar.',
    },
    ar: {
      title: 'دعاء اليوم — أدعية يومية، أذكار الصباح والمساء، والقرآن الكريم (حفص وورش)',
      description:
        'تطبيق إسلامي مجاني وبدون إعلانات: دعاء يومي متجدد الساعة ٨ صباحاً، ٣٧٠ من الأدعية والأذكار الصحيحة، القرآن الكريم بروايتي حفص وورش، أسماء الله الحسنى، قصص ٢٥ نبياً، المسبحة والتقويم الهجري.',
      h1: 'دعاء اليوم — الأدعية اليومية والأذكار والقرآن الكريم',
      intro:
        'دعاء اليوم هو تطبيق ويب (PWA) وأندرويد مجاني تماماً وبدون إعلانات، متاح بالعربية والفرنسية والإنجليزية. يضم دعاءً يومياً يتجدد عند الساعة الثامنة صباحاً، و٣٧٠ ذكراً ودعاءً مأثوراً، والقرآن الكريم بروايتي حفص وورش، وأسماء الله الحسنى الـ٩٩، وقصص ٢٥ نبياً، ومسبحة إلكترونية وتقويماً هجرياً.',
    },
  },
  quran: {
    fr: {
      title: 'Lire le Saint Coran en ligne (Hafs & Warsh) — Duaa El Yom',
      description:
        'Lisez les 114 sourates et 6 236 versets du Saint Coran avec traduction, phonétique, récitation audio et support des lectures Hafs et Warsh. 100 % gratuit et sans publicité.',
      h1: 'Le Saint Coran — 114 sourates (Hafs & Warsh)',
      intro:
        'Accédez gratuitement aux 114 sourates du Saint Coran avec texte arabe clair, traduction française et anglaise, lecture audio par verset et support des riwayat Hafs et Warsh.',
    },
    en: {
      title: 'Read the Holy Quran Online (Hafs & Warsh) — Duaa El Yom',
      description:
        'Read all 114 surahs and 6,236 verses of the Holy Quran with Arabic script, English/French translations, audio recitation, and Hafs & Warsh support. 100% free and ad-free.',
      h1: 'The Holy Quran — 114 Surahs (Hafs & Warsh)',
      intro:
        'Read all 114 surahs of the Holy Quran with clear Arabic calligraphy, verse-by-verse audio recitations, translations, and Hafs & Warsh reading modes, completely free and ad-free.',
    },
    ar: {
      title: 'قراءة القرآن الكريم كاملاً (حفص وورش) — دعاء اليوم',
      description:
        'اقرأ سور القرآن الكريم الـ١١٤ و٦٢٣٦ آية بخط عربي واضح مع التلاوة الصوتية ودعم روايتي حفص وورش، مجاناً وبدون إعلانات.',
      h1: 'القرآن الكريم — ١١٤ سورة بروايتي حفص وورش',
      intro:
        'تصفح واقرأ جميع سور القرآن الكريم الـ١١٤ بخط واضح وتلاوات صوتية متاحة، مع دعم روايتي حفص وورش ومظهر مريح للقراءة مجاناً وبدون إعلانات.',
    },
  },
  explore: {
    fr: {
      title: 'Catalogue de 370 Invocations et Adhkar authentiques — Duaa El Yom',
      description:
        'Explorez 370 invocations islamiques authentiques classées par thème (pardon, protection, santé, voyage, sommeil, famille) avec texte arabe, phonétique, traduction et audio.',
      h1: 'Bibliothèque de 370 Adhkar et Invocations authentiques',
      intro:
        'Recherchez parmi 370 invocations et adhkar tirés du Coran et de la Sunna authentique, classés par catégorie avec texte arabe vocalisé, translittération, traduction française et anglaise.',
    },
    en: {
      title: '370 Authentic Islamic Duaas & Adhkar Library — Duaa El Yom',
      description:
        'Browse 370 authentic Islamic supplications and remembrances by category (forgiveness, protection, health, travel, sleep, family) with Arabic text, transliteration, and translation.',
      h1: '370 Authentic Duaas & Adhkar Library',
      intro:
        'Search and filter 370 authentic supplications from the Quran and Sunnah by topic, complete with vocalized Arabic, transliteration, English and French translations, and audio playback.',
    },
    ar: {
      title: 'مكتبة ٣٧٠ دعاءً وذكراً صحيحاً من القرآن والسنة — دعاء اليوم',
      description:
        'تصفح ٣٧٠ من الأدعية والأذكار الصحيحة مصنفة حسب الموضوع (المغفرة، التحصين، الصحة، السفر، النوم) مع النص المشكول والفضل.',
      h1: 'مكتبة ٣٧٠ من الأدعية والأذكار الصحيحة',
      intro:
        'استعرض وابحث في ٣٧٠ دعاءً وذكراً مأثوراً من القرآن الكريم والسنة النبوية الصحيحة، مصنفة حسب المواضيع مع التشكيل الكامل وبيان الفضل.',
    },
  },
  sabah: {
    fr: {
      title: 'Azkar Al-Sabah (Invocations du matin) avec compteur — Duaa El Yom',
      description:
        'Récitez les Azkar Al-Sabah authentiques (invocations du matin) avec compteur de répétitions interactif, texte arabe, phonétique et traduction française.',
      h1: 'Azkar Al-Sabah — Invocations du matin',
      intro:
        'Les invocations authentiques du matin (Azkar Al-Sabah) issues de la Sunna avec compteur de répétitions intégré (3, 7, 33 ou 100 fois), texte arabe vocalisé et traduction.',
    },
    en: {
      title: 'Morning Azkar (Azkar Al-Sabah) with Counter — Duaa El Yom',
      description:
        'Recite authentic Morning Azkar (Azkar Al-Sabah) with an interactive repetition counter, vocalized Arabic, transliteration, and English translation.',
      h1: 'Azkar Al-Sabah — Morning Remembrances',
      intro:
        'Authentic morning remembrances from the Prophetic Sunnah with a built-in repetition counter, vocalized Arabic text, transliteration, and benefits.',
    },
    ar: {
      title: 'أذكار الصباح الصحيحة مع عدّاد التكرار — دعاء اليوم',
      description:
        'اقرأ أذكار الصباح المأثورة من السنة النبوية مع عدّاد تفاعلي للتكرار وتشكيل واضح مجاناً وبدون إعلانات.',
      h1: 'أذكار الصباح الصحيحة',
      intro:
        'مجموعة أذكار الصباح الصحيحة من السنة النبوية مع عدّاد تفاعلي للتسبيح والتكرار وبيان الفضل لكل ذكر.',
    },
  },
  masaa: {
    fr: {
      title: 'Azkar Al-Masaa (Invocations du soir) avec compteur — Duaa El Yom',
      description:
        'Récitez les Azkar Al-Masaa authentiques (invocations du soir) avec compteur de répétitions interactif, texte arabe, phonétique et traduction.',
      h1: 'Azkar Al-Masaa — Invocations du soir',
      intro:
        'Les invocations authentiques du soir (Azkar Al-Masaa) avec compteur interactif, texte arabe vocalisé, phonétique et bienfaits rapportés dans la Sunna.',
    },
    en: {
      title: 'Evening Azkar (Azkar Al-Masaa) with Counter — Duaa El Yom',
      description:
        'Recite authentic Evening Azkar (Azkar Al-Masaa) with an interactive repetition counter, vocalized Arabic, transliteration, and translation.',
      h1: 'Azkar Al-Masaa — Evening Remembrances',
      intro:
        'Authentic evening remembrances from the Sunnah with an interactive repetition counter, vocalized Arabic, transliteration, and authentic virtues.',
    },
    ar: {
      title: 'أذكار المساء الصحيحة مع عدّاد التكرار — دعاء اليوم',
      description:
        'اقرأ أذكار المساء المأثورة من السنة النبوية مع عدّاد تفاعلي للتكرار وتشكيل واضح مجاناً وبدون إعلانات.',
      h1: 'أذكار المساء الصحيحة',
      intro:
        'مجموعة أذكار المساء الصحيحة من السنة النبوية مع عدّاد تفاعلي للتكرار وبيان الفضل لكل ذكر.',
    },
  },
  names: {
    fr: {
      title: 'Les 99 Noms d’Allah (Asma al-Husna) en arabe et français — Duaa El Yom',
      description:
        'Découvrez les 99 Noms d’Allah (Asma al-Husna) avec calligraphie arabe, translittération phonétique et signification en français et en anglais.',
      h1: 'Les 99 Noms d’Allah (Asma al-Husna)',
      intro:
        'Liste complète des 99 Noms d’Allah (Asma al-Husna) numérotés de 1 à 99 avec leur graphie arabe, leur prononciation phonétique et leur signification.',
    },
    en: {
      title: 'The 99 Names of Allah (Asma al-Husna) with Meanings — Duaa El Yom',
      description:
        'Explore all 99 Names of Allah (Asma al-Husna) with Arabic script, phonetic transliteration, and English & French meanings.',
      h1: 'The 99 Names of Allah (Asma al-Husna)',
      intro:
        'Complete list of the 99 Names of Allah (Asma al-Husna) numbered 1 to 99 with Arabic calligraphy, transliteration, and clear meanings.',
    },
    ar: {
      title: 'أسماء الله الحسنى الـ٩٩ كاملة — دعاء اليوم',
      description:
        'استعرض أسماء الله الحسنى التسعة والتسعين كاملة بخط عربي واضح ومرتّب، مجاناً وبدون إعلانات.',
      h1: 'أسماء الله الحسنى الـ٩٩',
      intro:
        'قائمة كاملة بأسماء الله الحسنى التسعة والتسعين مرقمة من ١ إلى ٩٩ بخط عربي واضح وميسّر للحفظ والتدبر.',
    },
  },
  prophets: {
    fr: {
      title: 'Histoires des 25 Prophètes du Coran avec références — Duaa El Yom',
      description:
        'Lisez les récits des 25 Prophètes mentionnés dans le Coran, structurés en chapitres avec références coraniques, en français, anglais et arabe.',
      h1: 'Récits des 25 Prophètes mentionnés dans le Coran',
      intro:
        'Découvrez la vie et les enseignements des 25 Prophètes cités dans le Saint Coran — d’Adam à Muhammad (paix sur eux) — présentés en chapitres sourcés avec les versets correspondants.',
    },
    en: {
      title: 'Stories of the 25 Quranic Prophets with References — Duaa El Yom',
      description:
        'Read the stories of all 25 Prophets mentioned in the Holy Quran, organized into chapters with Quranic verse references in English, French, and Arabic.',
      h1: 'Stories of the 25 Quranic Prophets',
      intro:
        'Read structured chapters on all 25 Prophets named in the Holy Quran — from Adam to Muhammad (peace be upon them) — with direct Quranic surah and ayah references.',
    },
    ar: {
      title: 'قصص الأنبياء الـ٢٥ المذكورين في القرآن الكريم — دعاء اليوم',
      description:
        'اقرأ قصص الأنبياء الخمسة والعشرين المذكورين في القرآن الكريم مرتبة في فصول مع مراجع السور والآيات.',
      h1: 'قصص ٢٥ نبياً مذكورين في القرآن الكريم',
      intro:
        'استعرض قصص الأنبياء الخمسة والعشرين المذكورين في القرآن الكريم من آدم إلى محمد عليهم السلام في فصول منظمة وموثقة بمراجع الآيات.',
    },
  },
  calendar: {
    fr: {
      title: 'Calendrier Hijri (Hégirien) et Jours blancs — Duaa El Yom',
      description:
        'Consultez la date islamique (Hijri / hégirienne) du jour, la correspondance grégorienne et le rappel des Jours blancs (13, 14 et 15 du mois lunaire).',
      h1: 'Calendrier Hijri (Hégirien) du jour',
      intro:
        'Consultez instantanément la date du calendrier islamique hégirien en français, anglais et arabe, ainsi que le rappel des Jours blancs (13, 14 et 15 de chaque mois lunaire).',
    },
    en: {
      title: 'Islamic Hijri Calendar & White Days — Duaa El Yom',
      description:
        'Check today’s Islamic Hijri date alongside the Gregorian calendar and White Days (13th, 14th, and 15th of the lunar month).',
      h1: 'Islamic Hijri Calendar',
      intro:
        'View today’s Islamic Hijri date in Arabic, English, and French along with reminders for the White Days (13th, 14th, and 15th of each lunar month).',
    },
    ar: {
      title: 'التقويم الهجري اليوم والأيام البيض — دعاء اليوم',
      description:
        'تعرّف على التاريخ الهجري اليوم ومقابلته بالميلادي وتذكير بالأيام البيض (١٣ و١٤ و١٥ من كل شهر قمري).',
      h1: 'التقويم الهجري اليوم',
      intro:
        'اطّلع على التاريخ الهجري اليوم بدقة مع التاريخ الميلادي وتذكير بصيام الأيام البيض ١٣ و١٤ و١٥ من كل شهر هجري.',
    },
  },
  tasbih: {
    fr: {
      title: 'Tasbih numérique (Chapelet électronique en ligne) — Duaa El Yom',
      description:
        'Compteur de Tasbih et dhikr virtuel gratuit en ligne (SubhanAllah, Alhamdulillah, Allahu Akbar) avec objectifs 33/99 et suivi quotidien.',
      h1: 'Tasbih numérique — Compteur de Dhikr',
      intro:
        'Un chapelet électronique (Tasbih) simple, silencieux et sans publicité pour compter vos invocations (SubhanAllah, Alhamdulillah, Allahu Akbar, Astaghfirullah) sur mobile ou ordinateur.',
    },
    en: {
      title: 'Online Digital Tasbih Counter (Dhikr Beads) — Duaa El Yom',
      description:
        'Free, ad-free digital Tasbih counter for daily dhikr (SubhanAllah, Alhamdulillah, Allahu Akbar) with preset goals and instant tap tracking.',
      h1: 'Digital Tasbih — Online Dhikr Counter',
      intro:
        'Count your daily dhikr effortlessly with a clean, ad-free virtual Tasbih supporting 33 and 99 count goals on mobile and desktop.',
    },
    ar: {
      title: 'المسبحة الإلكترونية (عدّاد التسبيح والذكر) — دعاء اليوم',
      description:
        'مسبحة إلكترونية مجانية وبدون إعلانات لعدّ التسبيح والذكر اليومي (سبحان الله، الحمد لله، الله أكبر، أستغفر الله).',
      h1: 'المسبحة الإلكترونية — عدّاد الذكر',
      intro:
        'مسبحة رقمية بسيطة وبدون إعلانات لحساب التسبيح والاستغفار اليومي مع أهداف ٣٣ و٩٩ على الهاتف والكمبيوتر.',
    },
  },
  favorites: {
    fr: {
      title: 'Mes Invocations favorites — Duaa El Yom',
      description:
        'Retrouvez rapidement vos invocations (duaa) et adhkar enregistrés en favoris localement sur votre appareil, sans compte requis.',
      h1: 'Vos invocations favorites',
      intro:
        'Sauvegardez vos invocations préférées localement dans votre navigateur pour y accéder à tout moment, sans création de compte ni suivi publicitaire.',
    },
    en: {
      title: 'Saved Favorite Duaas & Adhkar — Duaa El Yom',
      description:
        'Access your bookmarked Islamic supplications and adhkar stored privately on your device with no account required.',
      h1: 'Saved Favorite Invocations',
      intro:
        'Keep your personal collection of favorite supplications stored locally on your device for instant offline access without sign-up.',
    },
    ar: {
      title: 'الأدعية والأذكار المفضلة — دعاء اليوم',
      description:
        'احفظ أدعيتك وأذكارك المفضلة محلياً على جهازك للوصول السريع في أي وقت دون الحاجة لإنشاء حساب.',
      h1: 'الأدعية المفضلة',
      intro:
        'قائمة أدعيتك المحفوظة محلياً على جهازك للعودة إليها بسهولة في أي وقت دون تسجيل دخول أو تتبع.',
    },
  },
  tracker: {
    fr: {
      title: 'Suivi quotidien des prières et adhkar — Duaa El Yom',
      description:
        'Suivez vos cinq prières quotidiennes, les adhkar du matin et du soir ainsi que votre lecture du Coran en toute confidentialité sur votre appareil.',
      h1: 'Suivi quotidien des adorations',
      intro:
        'Cochez chaque jour vos 5 prières (Fajr, Dhuhr, Asr, Maghrib, Isha), vos adhkar du matin et du soir et votre lecture quotidienne du Coran — données stockées uniquement sur votre appareil.',
    },
    en: {
      title: 'Daily Prayer & Worship Tracker — Duaa El Yom',
      description:
        'Track your five daily prayers, morning and evening adhkar, and Quran reading privately on your device.',
      h1: 'Daily Worship & Prayer Tracker',
      intro:
        'Keep track of your 5 daily prayers, Sabah and Masaa adhkar, and daily Quran recitation privately in your browser with local-only storage.',
    },
    ar: {
      title: 'المتابعة اليومية للصلوات والأذكار والقرآن — دعاء اليوم',
      description:
        'تابع صلواتك الخمس وأذكار الصباح والمساء ووردك اليومي من القرآن الكريم بخصوصية تامة على جهازك.',
      h1: 'المتابعة اليومية للعبادات',
      intro:
        'سجّل يومياً الصلوات الخمس وأذكار الصباح والمساء وقراءة القرآن، مع حفظ البيانات محلياً على جهازك فقط.',
    },
  },
  blog: {
    fr: {
      title: 'Blog, Sources & FAQ — Duaa El Yom',
      description:
        'Découvrez les articles, sources authentiques (Hisn al-Muslim, Coran Hafs & Warsh, Sahih al-Bukhari & Muslim) et réponses aux questions fréquentes sur Duaa El Yom.',
      h1: 'Blog, Sources authentiques & FAQ',
      intro:
        'Retrouvez ici la présentation complète de Duaa El Yom, nos sources islamiques authentiques (Coran, Hisn al-Muslim, Sahih al-Bukhari et Muslim) ainsi que les réponses aux questions fréquentes.',
    },
    en: {
      title: 'Blog, Sources & FAQ — Duaa El Yom',
      description:
        'Read about Duaa El Yom, our authentic Islamic sources (Hisn al-Muslim, Holy Quran Hafs & Warsh, Sahih al-Bukhari & Muslim), and answers to frequently asked questions.',
      h1: 'Blog, Authentic Sources & FAQ',
      intro:
        'Explore the full guide to Duaa El Yom, our verified Islamic sources (Quran, Fortress of the Muslim, Sahih al-Bukhari and Muslim), and answers to common questions.',
    },
    ar: {
      title: 'المدونة، المصادر والأسئلة الشائعة — دعاء اليوم',
      description:
        'تعرّف على تطبيق دعاء اليوم ومصادره الشرعية الموثوقة (القرآن الكريم، حصن المسلم، صحيح البخاري ومسلم) وإجابات الأسئلة الشائعة.',
      h1: 'المدونة، المصادر الشرعية والأسئلة الشائعة',
      intro:
        'صفحة مخصصة للتعريف بتطبيق دعاء اليوم، وبيان المصادر المعتمدة للأدعية والأذكار والقرآن الكريم، مع إجابات لأهم الأسئلة الشائعة.',
    },
  },
  assistant: {
    fr: {
      title: 'Assistant Islamique Sourcé (Coran & Hadith) — Duaa El Yom',
      description:
        'Posez vos questions sur l’Islam et obtenez une réponse structurée avec preuve du Coran ou du Hadith et précision du degré d’authenticité (Sahih, Hasan, Da‘if ou Mawdu‘).',
      h1: 'Assistant Islamique avec preuves du Coran et de la Sunnah',
      intro:
        'Interrogez l’assistant islamique de Duaa El Yom pour trouver des réponses sourcées par le Saint Coran et les recueils de Hadiths avec indication du degré d’authenticité.',
    },
    en: {
      title: 'Verified Islamic AI Assistant (Quran & Hadith) — Duaa El Yom',
      description:
        'Ask Islamic questions and receive structured answers with proofs from the Holy Quran or Hadith, including authenticity grading (Sahih, Hasan, Da‘if, or Mawdu‘).',
      h1: 'Islamic AI Assistant with Quran & Hadith Proofs',
      intro:
        'Ask questions and explore evidence-based answers grounded in the Holy Quran and authentic Hadith collections with clear authenticity grades.',
    },
    ar: {
      title: 'الباحث الشرعي الذكي (القرآن والحديث ودرجته) — دعاء اليوم',
      description:
        'اطرح أسئلتك الإسلامية واحصل على إجابة موثقة بالدليل من القرآن الكريم أو السنة النبوية مع بيان درجة الحديث (صحيح، حسن، ضعيف أو موضوع).',
      h1: 'الباحث الشرعي — إجابات بالدليل من القرآن والحديث',
      intro:
        'مساعد للبحث الشرعي يقدّم إجابات واضحة مرفقة بآيات القرآن الكريم والأحاديث النبوية مع توضيح درجة صحة الحديث.',
    },
  },
};

export const ABOUT_CONTENT = {
  fr: {
    sectionTitle: 'À propos de Duaa El Yom, Sources & FAQ',
    aboutTitle: 'À propos',
    aboutBody:
      'Duaa El Yom est une application islamique 100 % gratuite, sans publicité et respectueuse de la vie privée (aucun compte requis, données conservées localement). Disponible en français, anglais et arabe (RTL), elle fonctionne comme PWA installable sur le web ainsi qu’en application mobile Flutter sur Android.',
    highlights: [
      '370 invocations et adhkar authentiques (dont 14 communs aux adhkar du matin et du soir)',
      'Invocation du jour renouvelée automatiquement chaque matin à 8 h 00 (heure locale)',
      'Saint Coran complet (114 sourates, 6 236 versets) avec support des lectures Hafs et Warsh',
      '99 Noms d’Allah (Asma al-Husna), 25 récits de prophètes sourcés, Tasbih numérique et calendrier Hijri',
    ],
    sourcesTitle: 'Sources & Authenticité',
    sources: [
      'Invocations et Adhkar : La Citadelle du Musulman (Hisn al-Muslim de Saïd al-Qahtani), versets du Saint Coran et hadiths authentifiés (Sahih al-Bukhari, Sahih Muslim, Sunan).',
      'Texte coranique : 6 236 versets issus des mushafs standards en lecture Hafs ‘an ‘Asim et Warsh ‘an Nafi‘.',
      'Récitations audio : flux audio de récitateurs reconnus (téléchargement ou lecture en ligne).',
      'Code source ouvert (licence MIT) : publié sur GitHub pour une transparence totale.',
    ],
    faqTitle: 'Questions fréquentes (FAQ)',
    faq: [
      {
        q: 'Duaa El Yom est-elle vraiment gratuite et sans publicité ?',
        a: 'Oui. Duaa El Yom est 100 % gratuite, sans publicité, sans abonnement obligatoire et sans création de compte. Vos favoris, préférences et suivis restent stockés localement sur votre appareil.',
      },
      {
        q: 'À quelle heure change l’invocation du jour ?',
        a: 'L’invocation du jour se renouvelle automatiquement chaque matin à 8 h 00 (heure locale de votre appareil), aussi bien sur le site web (PWA) que sur l’application Android Flutter.',
      },
      {
        q: 'Peut-on lire le Coran en lecture Warsh et Hafs ?',
        a: 'Oui. Duaa El Yom propose les 114 sourates (6 236 versets) avec prise en charge des lectures Hafs et Warsh, ainsi que les traductions française et anglaise et l’écoute audio.',
      },
      {
        q: 'L’application est-elle disponible en arabe (RTL), français et anglais ?',
        a: 'Oui. L’interface complète, les 370 invocations, les 99 Noms d’Allah, les 25 récits de prophètes et le calendrier Hijri sont disponibles en français, anglais et arabe avec mise en page de droite à gauche (RTL).',
      },
      {
        q: 'D’où proviennent les invocations et les adhkar matin et soir ?',
        a: 'Les 370 fiches s’appuient sur des invocations tirées du Saint Coran et de la Sunna authentique, notamment Hisn al-Muslim (La Citadelle du Musulman), Sahih al-Bukhari et Sahih Muslim.',
      },
    ],
    exploreLinksTitle: 'Accès rapide aux rubriques',
    githubLabel: 'Code source open source sur GitHub (MIT)',
    androidNote: 'Également disponible en application Android Flutter hors-ligne (com.duaaelyom.app).',
  },
  en: {
    sectionTitle: 'About Duaa El Yom, Sources & FAQ',
    aboutTitle: 'About',
    aboutBody:
      'Duaa El Yom is a 100% free, ad-free, privacy-first Islamic app with no account required and local-only storage. Available in English, French, and Arabic (RTL), it runs as an installable Progressive Web App (PWA) alongside a dedicated offline Flutter Android app.',
    highlights: [
      '370 authentic supplications and adhkar (including 14 shared morning and evening remembrances)',
      'Daily featured Duaa refreshed automatically every morning at 8:00 AM local time',
      'Complete Holy Quran (114 surahs, 6,236 verses) supporting both Hafs and Warsh readings',
      '99 Names of Allah (Asma al-Husna), 25 referenced Prophets stories, digital Tasbih, and Hijri calendar',
    ],
    sourcesTitle: 'Sources & Authenticity',
    sources: [
      'Supplications & Adhkar: Fortress of the Muslim (Hisn al-Muslim), verses from the Holy Quran, and authentic hadith collections (Sahih al-Bukhari, Sahih Muslim, Sunan).',
      'Quranic Text: Complete 6,236-verse text supporting Hafs ‘an ‘Asim and Warsh ‘an Nafi‘ recitations.',
      'Audio Recitations: Recognized Quran reciters streamed on demand.',
      'Open Source (MIT License): Web app source code is publicly available on GitHub.',
    ],
    faqTitle: 'Frequently Asked Questions (FAQ)',
    faq: [
      {
        q: 'Is Duaa El Yom completely free and ad-free?',
        a: 'Yes. Duaa El Yom is 100% free, contains zero ads, requires no account, and keeps your favorites, streaks, and daily tracker stored privately on your own device.',
      },
      {
        q: 'What time does the daily Duaa reset?',
        a: 'The featured daily supplication refreshes every morning at 8:00 AM in your local time zone across both the web PWA and the Flutter Android app.',
      },
      {
        q: 'Does Duaa El Yom support both Hafs and Warsh Quran readings?',
        a: 'Yes. The Quran reader includes all 114 surahs (6,236 verses) with Hafs and Warsh support, Arabic typography, translations, and audio recitations.',
      },
      {
        q: 'Which languages are supported?',
        a: 'Duaa El Yom is fully trilingual in French, English, and Arabic with native right-to-left (RTL) layout across the UI, 370 adhkar, 99 Names, and 25 Prophets stories.',
      },
      {
        q: 'What are the sources of the invocations and morning/evening Azkar?',
        a: 'All 370 entries are drawn from the Holy Quran and authentic Prophetic traditions, primarily Fortress of the Muslim (Hisn al-Muslim), Sahih al-Bukhari, and Sahih Muslim.',
      },
    ],
    exploreLinksTitle: 'Quick links to sections',
    githubLabel: 'Open-source repository on GitHub (MIT)',
    androidNote: 'Also available as an offline Flutter Android app (com.duaaelyom.app).',
  },
  ar: {
    sectionTitle: 'عن تطبيق دعاء اليوم، المصادر والأسئلة الشائعة',
    aboutTitle: 'عن التطبيق',
    aboutBody:
      'دعاء اليوم هو تطبيق إسلامي مجاني ١٠٠٪ وبدون إعلانات، يحترم خصوصيتك دون الحاجة لإنشاء حساب مع حفظ المفضلة والمتابعة محلياً على جهازك. يتوفر بالعربية (RTL) والفرنسية والإنجليزية كتطبيق ويب قابل للتثبيت (PWA) وتطبيق أندرويد يعمل دون إنترنت.',
    highlights: [
      '٣٧٠ من الأدعية والأذكار الصحيحة (منها ١٤ ذكراً مشتركاً بين أذكار الصباح والمساء)',
      'دعاء اليوم يتجدد تلقائياً كل صباح عند الساعة ٨:٠٠ بالتوقيت المحلي',
      'القرآن الكريم كاملاً (١١٤ سورة و٦٢٣٦ آية) مع دعم روايتي حفص وورش',
      'أسماء الله الحسنى الـ٩٩، قصص ٢٥ نبياً موثقة بالآيات، مسبحة إلكترونية وتقويم هجري',
    ],
    sourcesTitle: 'المصادر والموثوقية',
    sources: [
      'الأدعية والأذكار: حصن المسلم من أذكار الكتاب والسنة، وآيات القرآن الكريم، والأحاديث الصحيحة (صحيح البخاري وصحيح مسلم والسنن).',
      'نص القرآن الكريم: ٦٢٣٦ آية كاملة بدعم روايتي حفص عن عاصم وورش عن نافع.',
      'التلاوات الصوتية: تلاوات لقراء معروفين متاحة للاستماع عند الاتصال.',
      'مفتوح المصدر (رخصة MIT): الشيفرة المصدرية لتطبيق الويب منشورة بشفافية على GitHub.',
    ],
    faqTitle: 'الأسئلة الشائعة',
    faq: [
      {
        q: 'هل تطبيق دعاء اليوم مجاني تماماً وبدون إعلانات؟',
        a: 'نعم، تطبيق دعاء اليوم مجاني ١٠٠٪ وبدون أي إعلانات أو اشتراكات أو تسجيل دخول، وتُحفظ المفضلة والمتابعة اليومية محلياً على جهازك فقط.',
      },
      {
        q: 'متى يتجدد دعاء اليوم؟',
        a: 'يتجدد دعاء اليوم تلقائياً كل صباح في تمام الساعة الثامنة صباحاً بالتوقيت المحلي لجهازك، سواء على موقع الويب (PWA) أو في تطبيق أندرويد.',
      },
      {
        q: 'هل يدعم التطبيق قراءة القرآن بروايتي حفص وورش؟',
        a: 'نعم، يضم قارئ القرآن جميع السور الـ١١٤ (٦٢٣٦ آية) مع دعم روايتي حفص وورش، وخط عربي واضح وتلاوات صوتية.',
      },
      {
        q: 'ما اللغات المتوفرة في دعاء اليوم؟',
        a: 'يتوفر التطبيق بالكامل باللغة العربية مع دعم كامل للاتجاه من اليمين إلى اليسار (RTL)، إضافة إلى الفرنسية والإنجليزية.',
      },
      {
        q: 'ما مصادر الأدعية وأذكار الصباح والمساء؟',
        a: 'تعتمد البطاقات الـ٣٧٠ على القرآن الكريم والسنة النبوية الصحيحة، لا سيما كتاب حصن المسلم وصحيحي البخاري ومسلم.',
      },
    ],
    exploreLinksTitle: 'روابط سريعة للأقسام',
    githubLabel: 'الشيفرة المصدرية على GitHub (رخصة MIT)',
    androidNote: 'متوفر أيضاً كتطبيق أندرويد Flutter يعمل دون اتصال بالإنترنت (com.duaaelyom.app).',
  },
};
