import fs from 'fs';

const batch2Duaas = [
  {
    id: "duaa-81",
    arabic: "اللَّهُمَّ أَعِنِّي عَلَى الذِّكْرِ وَالشُّكْرِ وَحُسْنِ العِبَادَةِ",
    transliteration: "Allāhumma a'innī 'alādh-dhikri wash-shukri wa ḥusnil-'ibādah",
    french: "Ô Allah, aide-moi à me souvenir de Toi, à Te remercier et à T'adorer de la meilleure façon.",
    english: "O Allah, help me to remember You, thank You, and worship You in the best manner.",
    category: "Guidance & Lumière",
    categoryEn: "Guidance & Light",
    benefit: "Récite après chaque prière obligatoire pour accroître la piété.",
    benefitEn: "Recited after every mandatory prayer to increase devotion.",
    tags: ["prière", "gratitude", "adoration", "worship"]
  },
  {
    id: "duaa-82",
    arabic: "اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ ، تَبَارَكْتَ يَا ذَا الجَلَالِ وَالإِكْرَامِ",
    transliteration: "Allāhumma antas-Salāmu wa minkas-salām, tabārakta yā Dhal-Jalāli wal-Ikrām",
    french: "Ô Allah, Tu es la Paix et de Toi provient la Paix. Béni sois-Tu, Ô Possesseur de la Majesté et de la Noblesse.",
    english: "O Allah, You are Peace and from You comes peace. Blessed are You, O Possessor of majesty and honor.",
    category: "Sérénité & Paix",
    categoryEn: "Serenity & Peace",
    benefit: "Formule prononcée immédiatement après avoir achevé la salutation finale de la prière.",
    benefitEn: "Recited right after finishing the prayer salutation.",
    tags: ["prière", "paix", "salutations", "peace"]
  },
  {
    id: "duaa-83",
    arabic: "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الكُفْرِ وَالفَقْرِ ، وَأَعُوذُ بِكَ مِنْ عَذَابِ القَبْرِ",
    transliteration: "Allāhumma innī a'ūdhu bika minal-kufri wal-faqr, wa a'ūdhu bika min 'adhābil-qabr",
    french: "Ô Allah, je cherche refuge auprès de Toi contre la mécréance et la pauvreté, et je cherche refuge auprès de Toi contre le châtiment de la tombe.",
    english: "O Allah, I seek refuge in You from disbelief and poverty, and I seek refuge in You from the punishment of the grave.",
    category: "Protection & Santé",
    categoryEn: "Protection & Health",
    benefit: "Protections quotidienne du matin et du soir.",
    benefitEn: "Daily protection recited morning and evening.",
    tags: ["protection", "pauvreté", "foi", "refuge"]
  },
  {
    id: "duaa-84",
    arabic: "اللَّهُمَّ عَافِنِي فِي بَدَنِي ، اللَّهُمَّ عَافِنِي فِي سَمْعِي ، اللَّهُمَّ عَافِنِي فِي بَصَرِي",
    transliteration: "Allāhumma 'āfinī fī badanī, Allāhumma 'āfinī fī sam'ī, Allāhumma 'āfinī fī baṣarī",
    french: "Ô Allah, accorde la santé à mon corps ! Ô Allah, accorde la santé à mon ouïe ! Ô Allah, accorde la santé à ma vue !",
    english: "O Allah, grant health to my body! O Allah, grant health to my hearing! O Allah, grant health to my sight!",
    category: "Protection & Santé",
    categoryEn: "Protection & Health",
    benefit: "À réciter 3 fois le matin et le soir pour préserver la santé physique et les sens.",
    benefitEn: "Recite 3 times morning and evening to preserve health and senses.",
    tags: ["santé", "vue", "corps", "health"]
  },
  {
    id: "duaa-85",
    arabic: "اللَّهُمَّ رَحْمَتَكَ أَرْجُو فَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ",
    transliteration: "Allāhumma raḥmataka arjū falā takilnī ilā nafsī ṭarfata 'ayn",
    french: "Ô Allah, c'est Ta miséricorde que j'espère, ne me laisse donc pas livré à moi-même la durée d'un clin d'œil.",
    english: "O Allah, it is Your mercy that I hope for, so do not leave me to myself even for the blink of an eye.",
    category: "Sérénité & Paix",
    categoryEn: "Serenity & Peace",
    benefit: "Invoqué pour apaiser les inquiétudes et trouver le soutien divin.",
    benefitEn: "Invoked to calm anxieties and seek divine guidance.",
    tags: ["miséricorde", "confiance", "paix", "mercy"]
  },
  {
    id: "duaa-86",
    arabic: "اللَّهُمَّ ثَبِّتْنِي وَاجْعَلْنِي هَادِيًا مَهْدِيًّا",
    transliteration: "Allāhumma thabbitnī waj'alnī hādiyan mahdiyyā",
    french: "Ô Allah, affermis-moi et fais de moi un guide guidé sur la vérité.",
    english: "O Allah, make me firm and make me a guided guide.",
    category: "Guidance & Lumière",
    categoryEn: "Guidance & Light",
    benefit: "Demande de fermeté morale et de capacité d'inspirer le bien autour de soi.",
    benefitEn: "Asking for moral firmness and the ability to inspire goodness.",
    tags: ["guidance", "fermeté", "exemple", "leadership"]
  },
  {
    id: "duaa-87",
    arabic: "اللَّهُمَّ آتِ نَفْسِي تَقْوَاهَا ، وَزَكِّهَا أَنْتَ خَيْرُ مَنْ زَكَّاهَا ، أَنْتَ وَلِيُّهَا وَمَوْلَاهَا",
    transliteration: "Allāhumma āti nafsī taqwāhā, wa zakkihā Anta khairu man zakkāhā, Anta waliyyuhā wa mawlāhā",
    french: "Ô Allah, accorde à mon âme sa piété et purifie-la, Tu es le meilleur de ceux qui la purifient, Tu es son Maître et son Protecteur.",
    english: "O Allah, grant my soul its piety and purify it; You are the best of those who purify it; You are its Guardian and Master.",
    category: "Guidance & Lumière",
    categoryEn: "Guidance & Light",
    benefit: "Purification spirituelle du cœur et sincérité des intentions.",
    benefitEn: "Spiritual purification of the heart and sincerity of intent.",
    tags: ["âme", "piété", "purification", "soul"]
  },
  {
    id: "duaa-88",
    arabic: "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ عِلْمٍ لَا يَنْفَعُ ، وَمِنْ قَلْبٍ لَا يَخْشَعُ ، وَمِنْ نَفْسٍ لَا تَشْبَعُ ، وَمِنْ دَعْوَةٍ لَا يُسْتَجَابُ لَهَا",
    transliteration: "Allāhumma innī a'ūdhu bika min 'ilmin lā yanfa', wa min qalbin lā yakhsha', wa min nafsin lā tashba', wa min da'watin lā yustajābu lahā",
    french: "Ô Allah, je cherche refuge auprès de Toi contre un savoir inutile, un cœur qui ne s'humilie pas, une âme insatiable et une invocation exaucée non reçue.",
    english: "O Allah, I seek refuge in You from knowledge that does not benefit, a heart that is not humble, a soul that is never satisfied, and a prayer that is unanswered.",
    category: "Réussite & Savoir",
    categoryEn: "Success & Knowledge",
    benefit: "Savoir distinguer le savoir authentique des connaissances vaines.",
    benefitEn: "Distinguishing beneficial knowledge from meaningless clutter.",
    tags: ["savoir", "humilité", "sagesse", "wisdom"]
  },
  {
    id: "duaa-89",
    arabic: "اللَّهُمَّ إِنِّي أَسْأَلُكَ الفَوْزَ يَوْمَ القَضَاءِ ، وَعَيْشَ السُّعَدَاءِ ، وَنَصْرًا عَلَى الأَعْدَاءِ",
    transliteration: "Allāhumma innī as'alukal-fawza yawmal-qaḍā', wa 'aishas-su'adā', wa naṣran 'alal-a'dā'",
    french: "Ô Allah, je Te demande le succès au Jour du Jugement, la vie des bienheureux et le secours face aux ennemis.",
    english: "O Allah, I ask You for victory on the Day of Judgment, the life of the blissful, and help against enemies.",
    category: "Réussite & Savoir",
    categoryEn: "Success & Knowledge",
    benefit: "Recherche de félicité éternelle et d'élévation.",
    benefitEn: "Seeking eternal bliss and triumph over adversity.",
    tags: ["succès", "victoire", "paix", "victory"]
  },
  {
    id: "duaa-90",
    arabic: "رَبَّنَا اغْفِرْ لَنَا وَلإِخْوَانِنَا الَّذِينَ سَبَقُونَا بِالإِيمَانِ",
    transliteration: "Rabbanā-ghfir lanā wa li-ikhwānināl-ladhīna sabaqūnā bil-īmān",
    french: "Seigneur, pardonne-nous ainsi qu'à nos frères qui nous ont précédés dans la foi.",
    english: "Our Lord, forgive us and our brothers who preceded us in faith.",
    category: "Pardon & Repentir",
    categoryEn: "Forgiveness & Repentance",
    benefit: "Prière universelle pour les parents, proches et ancêtres décédés.",
    benefitEn: "Universal prayer for deceased parents, relatives, and ancestors.",
    tags: ["pardon", "famille", "ancêtres", "ancestors"]
  }
];

let content = fs.readFileSync('./server/duaasData.js', 'utf8');
content = content.trim().replace(/\];\s*$/, '');
const formattedBatch = batch2Duaas.map(d => '  ' + JSON.stringify(d, null, 2)).join(',\n');
const updatedContent = content + ',\n' + formattedBatch + '\n];\n';
fs.writeFileSync('./server/duaasData.js', updatedContent, 'utf8');
console.log('Successfully added Batch 2 to DUAAS_DATA!');
