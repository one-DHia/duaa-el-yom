import fs from 'fs';

const newDuaas = [
  {
    id: "duaa-71",
    arabic: "الْحَمْدُ لِلَّهِ الَّذِي كَسَانِي هَذَا (الثَّوْبَ) وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ",
    transliteration: "Al-ḥamdu lillāhi-lladhī kasānī hādhā (ath-thawba) wa razaqanīhi min ghairi ḥawlin minnī wa lā quwwah",
    french: "Louange à Allah qui m'a vêtu de ce vêtement et me l'a accordé sans force ni puissance de ma part.",
    english: "Praise is to Allah Who has clothed me with this garment and provided it for me with no power or strength from myself.",
    category: "Voyage & Quotidien",
    categoryEn: "Travel & Daily Life",
    benefit: "Invocation prononcée lors du port d'un vêtement neuf ou quotidien.",
    benefitEn: "Supplication when putting on clothes or new attire.",
    tags: ["vêtement", "habits", "gratitude", "clothes"]
  },
  {
    id: "duaa-72",
    arabic: "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْخُبُثِ وَالْخَبَائِثِ",
    transliteration: "Allāhumma innī a'ūdhu bika minal-khubuthi wal-khabā'ith",
    french: "Ô Allah, je cherche refuge auprès de Toi contre les démons mâles et femelles.",
    english: "O Allah, I seek refuge in You from all evil spirits and impurities.",
    category: "Protection & Santé",
    categoryEn: "Protection & Health",
    benefit: "À dire avant d'entrer aux toilettes ou dans les lieux d'aisance.",
    benefitEn: "Recited before entering the restroom or bathroom.",
    tags: ["protection", "toilettes", "purification", "cleanliness"]
  },
  {
    id: "duaa-73",
    arabic: "غُفْرَانَكَ",
    transliteration: "Ghufrānak",
    french: "Je Te demande Ton pardon.",
    english: "I ask You for Your forgiveness.",
    category: "Pardon & Repentir",
    categoryEn: "Forgiveness & Repentance",
    benefit: "À dire immédiatement en sortant des lieux d'aisance.",
    benefitEn: "Recited immediately upon stepping out of the restroom.",
    tags: ["pardon", "toilettes", "sortie", "forgiveness"]
  },
  {
    id: "duaa-74",
    arabic: "بِسْمِ اللَّهِ ، اللَّهُمَّ إِنِّي أَعُوذُ بِكَ أَنْ أَضِلَّ أَوْ أُضَلَّ",
    transliteration: "Bismillāh, Allāhumma innī a'ūdhu bika an aḍilla aw uḍall",
    french: "Au nom d'Allah, ô Allah je cherche refuge auprès de Toi contre l'égarement.",
    english: "In the name of Allah, O Allah I seek refuge in You from going astray.",
    category: "Guidance & Lumière",
    categoryEn: "Guidance & Light",
    benefit: "Protection de la foi lors des sorties en ville et dans les marchés.",
    benefitEn: "Protection of faith when going into public markets.",
    tags: ["sortie", "guidance", "protection", "going out"]
  },
  {
    id: "duaa-75",
    arabic: "لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ ، لَهُ المُلْكُ وَلَهُ الحَمْدُ ، يُحْيِي وَيُمِيتُ وَهُوَ حَيٌّ لَا يَمُوتُ ، بِيَدِهِ الخَيْرُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
    transliteration: "Lā ilāha illallāhu waḥdahu lā sharīka lah, lahul-mulku wa lahul-ḥamdu, yuḥyī wa yumītu wa huwa ḥayyun lā yamūtu, biyadihil-khairu wa huwa 'alā kulli shay'in qadīr",
    french: "Il n'y a de divinité d'Allah, Seul sans associé. À Lui la royauté et la louange, Il donne la vie et la mort et Il est le Vivant qui ne meurt jamais.",
    english: "There is no deity except Allah alone without partner. To Him belongs sovereignty and praise, He gives life and causes death, in His Hand is all good.",
    category: "Gratitude & Subsistance",
    categoryEn: "Gratitude & Provision",
    benefit: "Prononcé en entrant au marché : vaut 1 million de bonnes actions inscrites.",
    benefitEn: "Recited when entering the market: grants immense blessings and rewards.",
    tags: ["marché", "commerce", "récompense", "market"]
  },
  {
    id: "duaa-76",
    arabic: "اللَّهُمَّ إِنِّي أَسْأَلُكَ خَيْرَهَا وَخَيْرَ مَا فِيهَا وَخَيْرَ مَا أُرْسِلَتْ بِهِ ، وَأَعُوذُ بِكَ مِنْ شَرِّهَا وَشَرِّ مَا فِيهَا وَشَرِّ مَا أُرْسِلَتْ بِهِ",
    transliteration: "Allāhumma innī as'aluka khairahā wa khaira mā fīhā wa khaira mā ursilat bih, wa a'ūdhu bika min sharrihā wa sharri mā fīhā wa sharri mā ursilat bih",
    french: "Ô Allah, je Te demande le bien de ce vent, le bien de ce qu'il contient et le bien de ce avec quoi il a été envoyé.",
    english: "O Allah, I ask You for the good of this wind, the good of what it contains, and the good of what it was sent with.",
    category: "Protection & Santé",
    categoryEn: "Protection & Health",
    benefit: "Invocation prescrite lors des rafales de vent ou des tempêtes.",
    benefitEn: "Prescribed supplication during strong winds or storms.",
    tags: ["vent", "tempête", "nature", "wind"]
  },
  {
    id: "duaa-77",
    arabic: "اللَّهُمَّ أَهِلَّهُ عَلَيْنَا بِالأَمْنِ وَالإِيمَانِ ، وَالسَّلَامَةِ وَالإِسْلَامِ ، رَبِّي وَرَبُّكَ اللَّهُ",
    transliteration: "Allāhumma ahillahu 'alainā bil-amni wal-īmān, was-salāmati wal-Islām, Rabbī wa Rabbukallāh",
    french: "Ô Allah, fais que ce croissant de lune s'habille sur nous avec la sécurité, la foi, le salut et l'Islam. Mon Seigneur et ton Seigneur est Allah.",
    english: "O Allah, bring this crescent moon over us with security, faith, peace, and Islam. My Lord and your Lord is Allah.",
    category: "Guidance & Lumière",
    categoryEn: "Guidance & Light",
    benefit: "À dire à l'apparition du nouveau croissant de lune chaque mois hégirien.",
    benefitEn: "Recited at the sighting of the new crescent moon each Hijri month.",
    tags: ["lune", "mois", "hégire", "crescent"]
  },
  {
    id: "duaa-78",
    arabic: "اللَّهُمَّ أَعِنِّي عَلَى كُرَبِ الدُّنْيَا وَأَهْوَالِ يَوْمِ القِيَامَةِ",
    transliteration: "Allāhumma a'innī 'alā kurabid-dunyā wa ahwāli yawmil-qiyāmah",
    french: "Ô Allah, aide-moi face aux peines du monde d'ici-bas et aux frayeurs du Jour de la Résurrection.",
    english: "O Allah, assist me against the trials of this world and the terrors of the Day of Resurrection.",
    category: "Sérénité & Paix",
    categoryEn: "Serenity & Peace",
    benefit: "Soutien spirituel lors des moments de désarroi ou d'épreuve émotionnelle.",
    benefitEn: "Spiritual support during moments of personal distress.",
    tags: ["épreuve", "paix", "soutien", "trials"]
  },
  {
    id: "duaa-79",
    arabic: "اللَّهُمَّ اغْفِرْ لِي ذَنْبِي كُلَّهُ ، دِقَّهُ وَجِلَّهُ ، وَأَوَّلَهُ وَآخِرَهُ ، وَعَلَانِيَتَهُ وَسِرَّهُ",
    transliteration: "Allāhumma-ghfir lī dhanbī kullah, diqqahu wa jillah, wa awwalahu wa ākhirah, wa 'alāniyatahu wa sirrah",
    french: "Ô Allah, pardonne-moi tous mes péchés, les petits comme les grands, les premiers comme les derniers, ceux commis au grand jour comme en secret.",
    english: "O Allah, forgive me all my sins, small and great, first and last, open and secret.",
    category: "Pardon & Repentir",
    categoryEn: "Forgiveness & Repentance",
    benefit: "Prononcé lors de la prosternation (Sujud) pour une purification complète.",
    benefitEn: "Recited during prostration (Sujud) for complete forgiveness.",
    tags: ["prostration", "sujud", "pardon", "forgiveness"]
  },
  {
    id: "duaa-80",
    arabic: "اللَّهُمَّ إِنِّي ظَلَمْتُ نَفْسِي ظُلْمًا كَثِيرًا ، وَلَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ ، فَاغْفِرْ لِي مَغْفِرَةً مِنْ عِنْدِكَ وَارْحَمْنِي إِنَّكَ أَنْتَ الغَفُورُ الرَّحِيمُ",
    transliteration: "Allāhumma innī ẓalamtu nafsī ẓulman kathīrā, wa lā yaghfirudh-dhunūba illā ant, faghfir lī maghfiratan min 'indika war-ḥamnī innaka antal-Ghafūru-r-Raḥīm",
    french: "Ô Allah, j'ai fait une grande injustice envers moi-même et nul ne pardonne les péchés si ce n'est Toi. Accorde-moi un pardon venant de Toi et fais-moi miséricorde.",
    english: "O Allah, I have greatly wronged myself and no one forgives sins except You. Grant me forgiveness from You and have mercy on me.",
    category: "Pardon & Repentir",
    categoryEn: "Forgiveness & Repentance",
    benefit: "Récité à la fin de la prière juste avant le Taslim (salutation finale).",
    benefitEn: "Recited at the end of prayer right before Taslim.",
    tags: ["prière", "tashahhud", "pardon", "prayer"]
  }
];

let content = fs.readFileSync('./server/duaasData.js', 'utf8');
content = content.trim().replace(/\];\s*$/, '');
const formattedNewDuaas = newDuaas.map(d => '  ' + JSON.stringify(d, null, 2)).join(',\n');
const updatedContent = content + ',\n' + formattedNewDuaas + '\n];\n';
fs.writeFileSync('./server/duaasData.js', updatedContent, 'utf8');
console.log('Successfully expanded DUAAS_DATA!');
