import fs from 'fs';

const batch3Duaas = [
  {
    id: "duaa-91",
    arabic: "اللَّهُمَّ اجْعَلْ فِي قَلْبِي نُورًا ، وَفِي بَصَرِي نُورًا ، وَفِي سَمْعِي نُورًا ، وَعَنْ يَمِينِي نُورًا ، وَعَنْ يَسَارِي نُورًا",
    transliteration: "Allāhumma-j'al fī qalbī nūrā, wa fī baṣarī nūrā, wa fī sam'ī nūrā, wa 'an yamīnī nūrā, wa 'an yasārī nūrā",
    french: "Ô Allah, mets dans mon cœur de la lumière, dans ma vue de la lumière, dans mon ouïe de la lumière, à ma droite de la lumière et à ma gauche de la lumière.",
    english: "O Allah, place light in my heart, light in my sight, light in my hearing, light on my right, and light on my left.",
    category: "Guidance & Lumière",
    categoryEn: "Guidance & Light",
    benefit: "Récité en se rendant à la mosquée pour illuminer la marche et la pensée.",
    benefitEn: "Recited when walking to the mosque to illuminate mind and journey.",
    tags: ["mosquée", "lumière", "prière", "light"]
  },
  {
    id: "duaa-92",
    arabic: "اللَّهُمَّ إِنِّي أَسْأَلُكَ الثَّبَاتَ فِي الأَمْرِ ، وَالعَزِيمَةَ عَلَى الرُّشْدِ",
    transliteration: "Allāhumma innī as'alukath-thabāta fīl-amri wal-'azīmata 'alar-rushd",
    french: "Ô Allah, je Te demande la fermeté dans mes affaires et la résolution dans la droiture.",
    english: "O Allah, I ask You for steadfastness in my affairs and determination upon righteousness.",
    category: "Guidance & Lumière",
    categoryEn: "Guidance & Light",
    benefit: "Invoqué pour maintenir la volonté et persévérer dans ses engagements.",
    benefitEn: "Invoked to maintain willpower and persevere in commitments.",
    tags: ["volonté", "persévérance", "droiture", "perseverance"]
  },
  {
    id: "duaa-93",
    arabic: "اللَّهُمَّ قَنِّعْنِي بِمَا رَزَقْتَنِي ، وَبَارِكْ لِي فِيهِ ، وَاخْلُفْ عَلَيَّ كُلَّ غَائِبَةٍ لِي بِخَيْرٍ",
    transliteration: "Allāhumma qanni'nī bimā razaqtanī wa bārik lī fīhi wakhluf 'alayya kulla ghā'ibatin lī bikhair",
    french: "Ô Allah, rends-moi satisfait de ce que Tu m'as attribué, bénis-le-moi et remplace toute perte par un bien.",
    english: "O Allah, make me content with what You have provided me, bless it for me, and replace anything lost with good.",
    category: "Gratitude & Subsistance",
    categoryEn: "Gratitude & Provision",
    benefit: "Cultive la satisfaction de l'esprit (Qana'a) et éloigne l'envie.",
    benefitEn: "Cultivates inner contentment and protects from envy.",
    tags: ["gratitude", "contentement", "subsistance", "contentment"]
  },
  {
    id: "duaa-94",
    arabic: "اللَّهُمَّ ارْزُقْنِي حُبَّكَ وَحُبَّ مَنْ يَنْفَعُنِي حُبُّهُ عِنْدَكَ",
    transliteration: "Allāhumma-rzuqnī ḥubbaka wa ḥubba man yanfa'unī ḥubbuhu 'indak",
    french: "Ô Allah, accorde-moi Ton amour et l'amour de ceux dont l'amour m'est utile auprès de Toi.",
    english: "O Allah, grant me Your love and the love of those whose love will benefit me with You.",
    category: "Guidance & Lumière",
    categoryEn: "Guidance & Light",
    benefit: "Élève la noblesse des sentiments et la pureté des amitiés.",
    benefitEn: "Elevates noble affections and pure friendships.",
    tags: ["amour", "foi", "amitié", "love"]
  },
  {
    id: "duaa-95",
    arabic: "اللَّهُمَّ مَا زَوَيْتَ عَنِّي مِمَّا أُحِبُّ فَاجْعَلْهُ فَرَاغًا لِي فِيمَا تُحِبُّ",
    transliteration: "Allāhumma mā zawaita 'annī mimmā uḥibbu faj'alhu farāghan lī fīmā tuḥibb",
    french: "Ô Allah, ce que Tu as éloigné de moi parmi ce que j'aime, fais qu'il devienne pour moi une disponibilité pour ce que Tu aimes.",
    english: "O Allah, whatever You have withheld from me of what I love, make it a freedom for me to pursue what You love.",
    category: "Sérénité & Paix",
    categoryEn: "Serenity & Peace",
    benefit: "Savoir lâcher prise lors des déceptions ou opportunités manquées.",
    benefitEn: "Learning peaceful acceptance during missed opportunities.",
    tags: ["acceptation", "lâcher prise", "paix", "acceptance"]
  },
  {
    id: "duaa-96",
    arabic: "اللَّهُمَّ اغْفِرْ لِي خَطِيئَتِي وَجَهْلِي ، وَإِسْرَافِي فِي أَمْرِي ، وَمَا أَنْتَ أَعْلَمُ بِهِ مِنِّي",
    transliteration: "Allāhumma-ghfir lī khaṭī'atī wa jahlī, wa isrāfī fī amrī, wa mā Anta a'lamu bihi minnī",
    french: "Ô Allah, pardonne-moi mes fautes, mon ignorance, mes excès dans mes affaires et ce que Tu sais mieux que moi.",
    english: "O Allah, forgive me my faults, my ignorance, my excesses in my affairs, and what You know better than I do.",
    category: "Pardon & Repentir",
    categoryEn: "Forgiveness & Repentance",
    benefit: "Demande de pardon globale pour les faiblesses humaines.",
    benefitEn: "Comprehensive prayer for human weaknesses and errors.",
    tags: ["pardon", "humilité", "repentir", "forgiveness"]
  },
  {
    id: "duaa-97",
    arabic: "اللَّهُمَّ اجْعَلْ أَوْسَعَ رِزْقِكَ عَلَيَّ عِنْدَ كِبَرِ سِنِّي ، وَانْقِطَاعِ عُمُرِي",
    transliteration: "Allāhumma-j'al awsa'a rizqika 'alayya 'inda kibari sinnī, wanqiṭā'i 'umurī",
    french: "Ô Allah, fais que la plus large de Tes subsistances m'arrive à l'âge de ma vieillesse et à la fin de ma vie.",
    english: "O Allah, make the most generous of Your provision reach me in my old age and at the end of my life.",
    category: "Gratitude & Subsistance",
    categoryEn: "Gratitude & Provision",
    benefit: "Assurer la sécurité, la dignité et la santé dans le grand âge.",
    benefitEn: "Ensuring security, dignity, and care in senior years.",
    tags: ["vieillesse", "subsistance", "dignité", "elderly"]
  },
  {
    id: "duaa-98",
    arabic: "اللَّهُمَّ اغْنِنِي بِالْعِلْمِ ، وَزَيِّنِّي بِالْحِلْمِ ، وَأَكْرِمْنِي بِالتَّقْوَى ، وَجَمِّلْنِي بِالْعَافِيَةِ",
    transliteration: "Allāhumma aghninī bil-'ilmi, wa zayyinnī bil-ḥilmi, wa akrimnī bit-taqwā, wa jammilnī bil-'āfiyah",
    french: "Ô Allah, enrichis-moi par le savoir, embellis-moi par la clémence, honore-moi par la pieuse crainte et décore-moi par la santé.",
    english: "O Allah, enrich me with knowledge, adorn me with forbearance, honor me with piety, and beautify me with well-being.",
    category: "Comportement & Sagesse",
    categoryEn: "Character & Wisdom",
    benefit: "Noble harmonie entre intellect, douceur de caractère et santé physique.",
    benefitEn: "Noble harmony of intellect, character gentleness, and physical health.",
    tags: ["savoir", "douceur", "sagesse", "wisdom"]
  },
  {
    id: "duaa-99",
    arabic: "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ زَوَالِ نِعْمَتِكَ ، وَتَحَوُّلِ عَافِيَتِكَ ، وَفُجَاءَةِ نِقْمَتِكَ ، وَجَمِيعِ سَخَطِكَ",
    transliteration: "Allāhumma innī a'ūdhu bika min zawāli ni'matika, wa taḥawwuli 'āfiyatika, wa fujā'ati niqmatika, wa jamī'i sakhaṭik",
    french: "Ô Allah, je cherche refuge auprès de Toi contre la disparition de Ton bienfait, le changement de Ta préservation, la soudaineté de Ton châtiment et toute Ta colère.",
    english: "O Allah, I seek refuge in You from the withdrawal of Your blessings, the alteration of Your protection, the suddenness of Your punishment, and all of Your anger.",
    category: "Protection & Santé",
    categoryEn: "Protection & Health",
    benefit: "Protections contre les retours de fortune brusques et les épreuves soudaines.",
    benefitEn: "Protection against sudden reversals of fortune or illness.",
    tags: ["protection", "santé", "stabilité", "protection"]
  },
  {
    id: "duaa-100",
    arabic: "رَبَّنَا تَقَبَّلْ مِنَّا إِنَّكَ أَنْتَ السَّمِيعُ العَلِيمُ ، وَتُبْ عَلَيْنَا إِنَّكَ أَنْتَ التَّوَّابُ الرَّحِيمُ",
    transliteration: "Rabbanā taqabbal minnā innaka Antas-Samī'ul-'Alīm, wa tub 'alainā innaka Antat-Tawwābur-Raḥīm",
    french: "Seigneur, accepte nos œuvres ! Car Tu es Celui qui entend tout et sait tout. Et accepte notre repentir, Car Tu es Celui qui accepte le repentir, le Très Miséricordieux.",
    english: "Our Lord, accept from us! Indeed You are the All-Hearing, the All-Knowing. And accept our repentance, indeed You are the Accepter of Repentance, the Most Merciful.",
    category: "Guidance & Lumière",
    categoryEn: "Guidance & Light",
    benefit: "L'invocation d'Abraham et d'Ismaël lors de la construction de la Kaaba : scelle tout effort de bien.",
    benefitEn: "The prayer of Abraham upon completing the Kaaba: seals all good deeds.",
    tags: ["acceptation", "prières", "repentir", "blessings"]
  }
];

let content = fs.readFileSync('./server/duaasData.js', 'utf8');
content = content.trim().replace(/\];\s*$/, '');
const formattedBatch = batch3Duaas.map(d => '  ' + JSON.stringify(d, null, 2)).join(',\n');
const updatedContent = content + ',\n' + formattedBatch + '\n];\n';
fs.writeFileSync('./server/duaasData.js', updatedContent, 'utf8');
console.log('Successfully added Batch 3 to DUAAS_DATA!');
