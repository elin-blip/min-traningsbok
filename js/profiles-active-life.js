const activeLifeProfile = 'active-life';
const activeLifeCategories = ['Mjuk gympa', 'Aktiv hemmagympa', 'Stark hela livet'];
const activeLifeExercises = [
  // Fun exercises that feel like training, without dumbbells (Elin 2026-12-19).
  // Pictures come later from ChatGPT; until then "Bild kommer snart".
  {
    id: 'E157',
    name: 'Skuggboxning',
    primary: ['Axlar', 'Bål'],
    secondary: ['Armar', 'Ben'],
    types: ['Kondition'],
    technique:
      'Stå med mjuka knän och ena foten lite framför. Slå raka slag och krokar i luften i jämn takt med händerna uppe vid hakan mellan slagen. Vrid lätt i höften med varje slag.'
  },
  {
    id: 'E158',
    name: 'Bollkast mot vägg',
    primary: ['Axlar', 'Armar'],
    secondary: ['Bål', 'Ben'],
    equipment_required: ['Boll', 'Vägg'],
    types: ['Kondition', 'Balans & kontroll'],
    technique:
      'Stå en meter från väggen med en lätt boll. Kasta mot väggen i huvudhöjd och fånga med båda händerna. Böj lätt i knäna i takt med kasten.'
  },
  {
    id: 'E159',
    name: 'Resa sig från stol',
    primary: ['Framsida lår', 'Säte'],
    secondary: ['Bål'],
    equipment_required: ['Stol'],
    types: ['Styrka'],
    technique:
      'Sitt längst fram på stolen med fötterna höftbrett och armarna i kors. Luta dig lätt framåt och res dig utan att ta hjälp av händerna. Sätt dig långsamt igen.'
  },
  {
    id: 'E160',
    name: 'Handduksdrag',
    primary: ['Övre rygg', 'Axlar'],
    secondary: ['Armar'],
    equipment_required: ['Handduk'],
    types: ['Styrka'],
    technique:
      'Håll en handduk med raka armar framför bröstet. Dra utåt så hårt du kan i 5 sekunder och släpp. Gör varannan gång med handduken ovanför huvudet.'
  },
  {
    id: 'E161',
    name: 'Ansiktsdrag med gummiband',
    primary: ['Övre rygg', 'Axlar'],
    secondary: ['Armar'],
    equipment_required: ['Gummiband'],
    types: ['Styrka'],
    technique:
      'Fäst bandet i ansiktshöjd runt något stadigt, till exempel ett räcke. Håll ändarna med raka armar och dra händerna mot ansiktet med armbågarna högt tills händerna är vid öronen. Släpp tillbaka långsamt.'
  },
  {
    id: 'E162',
    name: 'Häl- och tågång',
    primary: ['Vader'],
    secondary: ['Fotledsstabilisatorer', 'Framsida lår'],
    types: ['Balans & kontroll'],
    technique:
      'Gå 10 steg på tå med höga hälar. Vänd och gå 10 steg på hälarna med tårna uppe. Ha en vägg nära om du behöver stöd.'
  },
  {
    id: 'E113',
    name: 'Studsa och skaka loss',
    primary: ['Ben', 'Axlar'],
    secondary: ['Vader'],
    types: ['Kondition', 'Rörlighet'],
    technique:
      'Stå med fötterna höftbrett. Studsa mjukt i knäna med hälarna kvar i golvet och låt armarna hänga och skaka löst.'
  },
  {
    id: 'E114',
    name: 'Armsvingar upp och ner',
    primary: ['Axlar'],
    secondary: ['Ben'],
    types: ['Kondition', 'Rörlighet'],
    technique:
      'Svinga armarna upp över huvudet och låt dem falla ner igen. Följ med i en mjuk knäböj när armarna går ner.'
  },
  {
    id: 'E115',
    name: 'Korsade armsvingar',
    primary: ['Axlar', 'Bröst (stretch)'],
    secondary: ['Övre rygg'],
    types: ['Rörlighet'],
    technique:
      'Öppna armarna brett åt sidorna och svinga dem sedan i kors framför kroppen. Byt vilken arm som är överst.'
  },
  {
    id: 'E116',
    name: 'Vridsvingar med lösa armar',
    primary: ['Bål'],
    secondary: ['Axlar', 'Höfter'],
    types: ['Rörlighet'],
    technique:
      'Vrid överkroppen lugnt från sida till sida och låt armarna svinga löst runt kroppen. Låt händerna slå lätt mot kroppen.'
  },
  {
    id: 'E117',
    name: 'Rulla ner och upp',
    primary: ['Rygg (rörlighet)'],
    secondary: ['Baksida lår'],
    types: ['Rörlighet'],
    technique:
      'Böj knäna och rulla ner med hakan mot bröstet, kota för kota, så långt det känns bra. Stöd gärna händerna mot låren. Rulla upp långsamt för att undvika yrsel.'
  },
  {
    id: 'E112',
    name: 'Lugn andning',
    primary: ['Bål'],
    secondary: [],
    types: ['Rörlighet'],
    technique:
      'Stå eller sitt bekvämt med avslappnade axlar. Andas in lugnt genom näsan och ut lite längre genom munnen.'
  },
  {
    id: 'E047',
    name: 'Knäböj',
    primary: ['Framsida lår', 'Säte'],
    secondary: ['Bål'],
    technique:
      'Böj knän och höfter samtidigt. Håll hälarna nere och låt knäna följa tårnas riktning.'
  },
  {
    id: 'E048',
    name: 'Armhävningar mot vägg',
    primary: ['Bröst', 'Armar'],
    secondary: ['Axlar'],
    equipment_required: ['Vägg'],
    technique:
      'Sätt händerna i brösthöjd på väggen. Böj armbågarna och för hela kroppen närmare väggen innan du pressar tillbaka.'
  },
  {
    id: 'E049',
    name: 'Höftlyft',
    primary: ['Säte', 'Baksida lår'],
    secondary: ['Bål'],
    technique:
      'Ligg på rygg med böjda knän. Pressa ner fötterna, lyft bäckenet och sänk med kontroll.'
  },
  {
    id: 'E050',
    name: 'Sidoutfall',
    primary: ['Framsida lår', 'Säte', 'Insida lår'],
    secondary: ['Bål'],
    types: ['Styrka', 'Balans & kontroll'],
    technique:
      'Kliv åt sidan och böj benet du landar på. Skjut höften bakåt och tryck dig tillbaka till mitten.'
  },
  {
    id: 'E051',
    name: 'Diagonala knälyft',
    primary: ['Höftböjare', 'Bål'],
    secondary: ['Axlar'],
    types: ['Kondition', 'Balans & kontroll'],
    technique:
      'Lyft ett knä och för motsatt hand mot knät. Sätt ner foten med kontroll och växla sida.'
  },
  {
    id: 'E052',
    name: 'Sidosteg med armlyft',
    primary: ['Ben', 'Axlar'],
    secondary: ['Säte'],
    types: ['Kondition'],
    technique:
      'Ta ett steg åt sidan och lyft armarna i en båge. Kliv ihop och sänk armarna. Växla håll utan att hoppa.'
  },
  {
    id: 'E053',
    name: 'Tåhävningar',
    primary: ['Vader'],
    secondary: ['Fotledsstabilisatorer'],
    technique: 'Lyft båda hälarna, pausa kort och sänk långsamt. Stöd lätt mot väggen vid behov.'
  },
  {
    id: 'E054',
    name: 'Rodd med gummiband',
    primary: ['Rygg'],
    secondary: ['Armar'],
    equipment_required: ['Gummiband'],
    technique:
      'Fäst bandet säkert framför dig i brösthöjd. Dra armbågarna bakåt längs sidorna och släpp fram händerna kontrollerat.'
  },
  {
    id: 'E055',
    name: 'Häl- och tåväxling',
    primary: ['Vader'],
    secondary: ['Fotledsstabilisatorer'],
    types: ['Rörlighet & stretch', 'Balans & kontroll'],
    technique: 'Lyft tårna med hälarna kvar i golvet. Sänk sedan tårna och lyft hälarna.'
  },
  {
    id: 'E056',
    name: 'Axelrullningar',
    primary: ['Axlar'],
    secondary: ['Övre rygg'],
    types: ['Rörlighet & stretch'],
    technique: 'Rulla axlarna lugnt uppåt, bakåt och neråt. Byt riktning.'
  },
  {
    id: 'E057',
    name: 'Bröstöppning',
    primary: ['Bröst (stretch)'],
    secondary: ['Axlar'],
    types: ['Rörlighet & stretch'],
    technique:
      'För armarna framåt i brösthöjd och öppna dem lugnt åt sidorna tills det sträcker lätt över bröstet.'
  },
  {
    id: 'E058',
    name: 'Bröstryggsrotation',
    primary: ['Bröstrygg (rörlighet)'],
    secondary: ['Bål'],
    types: ['Rörlighet & stretch'],
    technique:
      'Korsa armarna över bröstet. Vrid bröstkorgen mjukt åt ena sidan med bäckenet riktat framåt.'
  },
  {
    id: 'E059',
    name: 'Sidoböj med armsträckning',
    primary: ['Bål'],
    secondary: ['Axlar'],
    types: ['Rörlighet & stretch'],
    technique:
      'För ena armen över huvudet och luta överkroppen lätt åt motsatt sida. Kom tillbaka till mitten och byt sida.'
  },
  {
    id: 'E060',
    name: 'Viktöverföring i sidled',
    primary: ['Höftstabilisatorer', 'Ben'],
    secondary: ['Bål'],
    types: ['Balans & kontroll'],
    technique: 'Stå brett med mjuka knän och flytta vikten långsamt från en fot till den andra.'
  },
  {
    id: 'E061',
    name: 'Sidosteg med armsträckning',
    primary: ['Ben', 'Axlar'],
    secondary: ['Säte'],
    types: ['Kondition', 'Balans & kontroll'],
    technique: 'Kliv åt sidan och sträck fram motsatt arm. Kliv ihop, sänk armen och byt håll.'
  },
  {
    id: 'E062',
    name: 'Gång på linje',
    primary: ['Fotledsstabilisatorer', 'Ben'],
    secondary: ['Bål'],
    types: ['Balans & kontroll'],
    technique:
      'Placera ena hälen strax framför den andra fotens tår. Ta lugna steg längs en tänkt linje nära en vägg.'
  },
  {
    id: 'E063',
    name: 'Stående bensträckning bakåt',
    primary: ['Säte'],
    secondary: ['Baksida lår'],
    technique:
      'För ett nästan sträckt ben lite bakåt utan att luta framåt eller svanka. Stöd lätt mot en vägg vid behov.'
  },
  {
    id: 'E064',
    name: 'Höftöppning',
    primary: ['Höftrotatorer'],
    secondary: ['Höftböjare'],
    types: ['Rörlighet & stretch', 'Balans & kontroll'],
    technique:
      'Lyft ett böjt knä och öppna det mjukt åt sidan. För tillbaka knät och sätt ner foten innan du byter sida.'
  },
  {
    id: 'E065',
    name: 'Höftfällning',
    primary: ['Säte', 'Baksida lår'],
    secondary: ['Bål'],
    technique:
      'Böj lätt i knäna och för höften bakåt när överkroppen lutar fram. Res upp genom att sträcka i höften.'
  },
  {
    id: 'E066',
    name: 'Häldopp med armrörelse',
    primary: ['Ben', 'Axlar'],
    secondary: ['Bål'],
    types: ['Kondition', 'Balans & kontroll'],
    technique: 'Sätt en häl framför dig och för fram motsatt arm. Byt sida i jämn rytm.'
  },
  {
    id: 'E067',
    name: 'Skridskosteg utan hopp',
    primary: ['Säte', 'Ben'],
    secondary: ['Bål'],
    types: ['Kondition', 'Balans & kontroll'],
    technique:
      'Kliv åt sidan och nudda lätt bakom med andra foten. Sätt foten bredvid i stället om det känns stabilare.'
  },
  {
    id: 'E068',
    name: 'Uppsteg',
    primary: ['Framsida lår', 'Säte'],
    secondary: ['Bål'],
    equipment_required: ['Trappsteg'],
    types: ['Styrka', 'Balans & kontroll'],
    technique:
      'Sätt hela foten på ett lågt, stadigt trappsteg. Tryck dig upp med det främre benet och kliv ner kontrollerat.'
  },
  {
    id: 'E069',
    name: 'Bakåtutfall',
    primary: ['Framsida lår', 'Säte'],
    secondary: ['Bål'],
    types: ['Styrka', 'Balans & kontroll'],
    technique:
      'Kliv bakåt och böj båda knäna i den mån det känns stadigt. Tryck dig upp genom den främre foten.'
  },
  {
    id: 'E070',
    name: 'Enbensstående med fotsträckning',
    primary: ['Höftstabilisatorer', 'Fotledsstabilisatorer'],
    secondary: ['Bål'],
    types: ['Balans & kontroll'],
    technique:
      'Stå på ett ben och nudda lätt i golvet med den fria foten åt angivet håll. För foten tillbaka under höften.'
  },
  {
    id: 'E071',
    name: 'Knäböj med gummiband',
    primary: ['Framsida lår', 'Säte'],
    secondary: ['Bål'],
    equipment_required: ['Gummiband'],
    technique:
      'Stå på mitten av bandet och håll ändarna vid höfterna eller axlarna. Håll hälarna nere när du böjer knäna.'
  },
  {
    id: 'E072',
    name: 'Knäböj med ryggsäck',
    primary: ['Framsida lår', 'Säte'],
    secondary: ['Bål'],
    equipment_required: ['Ryggsäck'],
    technique:
      'Håll ryggsäcken nära bröstet. Böj knän och höfter, håll hälarna i golvet och tryck dig upp.'
  },
  {
    id: 'E073',
    name: 'Utåtrotation med gummiband',
    primary: ['Axlar'],
    secondary: ['Övre rygg'],
    equipment_required: ['Gummiband'],
    technique:
      'Håll armbågarna böjda och intill sidorna med handflatorna uppåt. För händerna utåt mot bandets motstånd, håll axlarna sänkta och gå lugnt tillbaka.'
  },
  {
    id: 'E074',
    name: 'Antirotationspress med gummiband',
    primary: ['Bål'],
    secondary: ['Axlar'],
    equipment_required: ['Gummiband'],
    technique:
      'Stå med sidan mot ett säkert fäste. Pressa händerna rakt fram i brösthöjd och håll överkroppen stilla.'
  },
  {
    id: 'E075',
    name: 'Höftfällning på ett ben',
    primary: ['Säte', 'Baksida lår'],
    secondary: ['Höftstabilisatorer', 'Bål'],
    types: ['Styrka', 'Balans & kontroll'],
    technique:
      'Håll lätt mot väggen. Fäll från höften på stödbenet medan andra benet går bakåt. Håll bäckenet riktat mot golvet.'
  },
  {
    id: 'E076',
    name: 'Tåhävning på ett ben',
    primary: ['Vader'],
    secondary: ['Fotledsstabilisatorer'],
    types: ['Styrka', 'Balans & kontroll'],
    technique: 'Stå på ett ben med lätt väggstöd vid behov. Lyft hälen och sänk kontrollerat.'
  },
  {
    id: 'E077',
    name: 'Höftfällning med gummiband',
    primary: ['Säte', 'Baksida lår'],
    secondary: ['Bål'],
    equipment_required: ['Gummiband'],
    technique:
      'Stå på bandets mitt och håll ändarna i händerna. För höften bakåt med mjuka knän. Sträck i höften mot bandets motstånd.'
  },
  {
    id: 'E078',
    name: 'Bära vikt på ena sidan',
    primary: ['Bål', 'Armar'],
    secondary: ['Höftstabilisatorer'],
    equipment_required: ['Ryggsäck'],
    technique:
      'Bär en väska eller ryggsäck i ena handen. Gå med lugna steg och håll överkroppen upprätt. Byt sida.'
  },
  {
    id: 'E079',
    name: 'Armhävningar mot köksbänk',
    primary: ['Bröst', 'Armar'],
    secondary: ['Axlar', 'Bål'],
    equipment_required: ['Köksbänk'],
    technique:
      'Sätt händerna på en stadig köksbänk. Håll kroppen rak, böj armbågarna och pressa dig tillbaka.'
  }
].map(exercise => ({
  ...exercise,
  illustration: 'illustrationer/active-life/' + exercise.id + '.png'
}));

const activeLifeSetup = [
  'Gör 1–2 varv i lugn takt. Vila 20–40 sekunder vid behov. Börja första varvet extra lugnt och avsluta med 1–2 minuter mjuka rörelser.',
  'Värm upp i 3–4 minuter med små sidosteg, armrörelser och grunda knäböj. Håll ett tempo där du kan prata i hela meningar. Avsluta med 2 minuter mjuka rörelser.',
  'Värm upp i 4–5 minuter med lätta versioner av de första övningarna. Vila 60–90 sekunder mellan styrkeseten, eller längre vid behov. Lämna 2–3 repetitioner i reserv. När du klarar övre delen av repetitionsintervallet i alla set med god kontroll under två pass kan du öka motståndet lite.'
];

// "Så ska det kännas" and "Vill du ha mer?" on every Active Life pass, so a
// pass feels like training and can be made harder (Elin 2026-12-19).
// "Vill du ha mer?" is no longer shown (Elin 2026-12-21); the second value is kept as notes.
const activeLifeFeelText = {
  calm: 'Lugnt och skönt. Du blir varm men inte andfådd.',
  pulse: 'Lite andfådd, men du kan prata i hela meningar.',
  strong: 'De sista 2–3 repetitionerna ska kännas tunga, men tekniken håller.'
};
const activeLifeFeel = {
  P056: ['calm', 'Gör ett tredje varv, eller stanna 2 sekunder längst ner i knäböjen.'],
  P057: ['calm', 'Dra rodden långsamt tillbaka på 3 sekunder, eller gör ett tredje varv.'],
  P058: ['calm', 'Gå på linjen med blicken framåt i stället för ner mot fötterna.'],
  P059: ['calm', 'Gör sidoutfallen lite djupare och lägg till ett tredje varv.'],
  P060: ['pulse', 'Jobba 45 sekunder i stället för 35, eller gör ett fjärde varv.'],
  P061: ['pulse', 'Halvera vilan mellan övningarna.'],
  P062: ['pulse', 'Gör uppstegen på ett högre steg, eller lägg till ett fjärde varv.'],
  P063: ['pulse', 'Använd ett starkare band, eller gör ett fjärde varv.'],
  P064: ['strong', 'Sänk dig på 3 sekunder i knäböjen och bakåtutfallen.'],
  P065: ['strong', 'Håll 2 sekunder i rodden med skulderbladen ihop.'],
  P066: ['strong', 'Lägg till ett set i uppstegen.'],
  P067: ['strong', 'Gör ett tredje set i alla övningar.'],
  P074: ['strong', 'Sänk vikterna långsamt, på 3 sekunder, i varje repetition.'],
  P075: ['pulse', 'Gör ett fjärde varv och gör armrörelserna större.'],
  P076: ['strong', 'Använd ett högre steg eller bär en ryggsäck med lite vikt.'],
  P077: ['pulse', 'Gör de raska delarna 2 minuter i stället för 90 sekunder.'],
  P087: ['pulse', 'Slå snabbare och lägg till ett tredje varv.'],
  P088: ['pulse', 'Promenera i backe mellan stationerna, eller gör ett fjärde varv.'],
  P089: ['pulse', 'Gör hela låtar utan paus och större armrörelser.']
};
const activeLifeFocus = {
  P056: 'full',
  P057: 'upper',
  P058: 'balance',
  P059: 'mobility',
  P060: 'cardio',
  P061: 'full',
  P062: 'lower',
  P063: 'full',
  P064: 'lower',
  P065: 'upper',
  P066: 'lower',
  P067: 'full'
};

const activeLifePasses = [
  {
    id: 'P056',
    name: 'Mjuk start',
    group: 0,
    minutes: 15,
    full: true,
    plan: 'Mjuka rörelser får igång axlar, höfter och fotleder.',
    steps: [
      ['E055', '30 sek', 'Sitt och växla mellan att lyfta tår och hälar.'],
      ['E056', '6 åt varje håll', 'Rulla axlarna sittande.'],
      ['E159', '6–10 repetitioner', 'Ta stöd med händerna mot låren när du reser dig.'],
      ['E051', '6 per sida', 'Lyft ett knä sittande och för motsatt hand mot det.'],
      ['E057', '6–8 repetitioner', 'Öppna armarna sittande med fötterna i golvet.']
    ]
  },
  {
    id: 'P057',
    name: 'Mjuka axlar och rygg',
    group: 0,
    minutes: 15,
    equipment: 'Gummiband valfritt',
    plan: 'Lätt armstyrka varvas med rörlighet för axlar och bröstrygg.',
    steps: [
      ['E056', '6 åt varje håll', 'Rulla axlarna sittande.'],
      ['E058', '6 per sida', 'Vrid bröstkorgen sittande med båda fötterna i golvet.'],
      ['E074', '8–10 per sida'],
      [
        'E054',
        '8–12 repetitioner',
        'Ro sittande med säkert bandfäste. Utan band, för armbågarna lugnt bakåt som i ett roddtag.'
      ],
      ['E059', '6 per sida', 'Gör sidoböjen sittande med kortare räckvidd.']
    ]
  },
  {
    id: 'P058',
    name: 'Stadiga steg',
    group: 0,
    minutes: 18,
    duration: 'Ca 15–18 min',
    plan: 'Övningarna tränar fotarbete, viktöverföring och balans i lugnt tempo.',
    steps: [
      ['E060', '8 per sida', 'Sitt och tryck växelvis ner ena foten och sedan den andra.'],
      ['E061', '30 sek', 'Sitt och flytta ena foten åt sidan medan du sträcker fram motsatt arm.'],
      ['E053', '8–12 repetitioner', 'Sitt och lyft båda hälarna långsamt.'],
      ['E062', '5–8 steg åt gången', 'Sitt och flytta växelvis ena hälen framför den andra.'],
      ['E063', '6–8 per ben', 'Sitt och sträck växelvis ut benet framför dig.']
    ]
  },
  {
    id: 'P059',
    name: 'Rörliga höfter och pigga ben',
    group: 0,
    minutes: 18,
    plan: 'Höftrörelser och benövningar tränar kontroll i steg och böjningar.',
    steps: [
      ['E064', '6 per sida', 'Sitt och flytta ett knä mjukt utåt och tillbaka.'],
      ['E065', '8–10 repetitioner', 'Sitt och luta fram från höfterna innan du rätar upp dig.'],
      [
        'E050',
        '6–8 per sida med kort steg',
        'Sitt och flytta ena foten åt sidan. Tryck lätt ner den innan du kliver ihop.'
      ],
      ['E066', '30 sek', 'Sitt och sätt växelvis en häl framför dig med motsatt arm framåt.'],
      ['E057', '6–8 repetitioner', 'Öppna armarna sittande.']
    ]
  },
  {
    id: 'P060',
    name: 'Puls och koordination',
    group: 1,
    minutes: 22,
    duration: 'Ca 20–22 min',
    full: true,
    plan: 'Steg, armrörelser och knälyft höjer pulsen och tränar koordinationen.',
    format:
      '3 varv. Jobba 35 sek per övning med 20 sek för byte eller vila. Vila 45 sek mellan varven.',
    steps: [
      ['E052', '35 sek', 'Ta kortare steg eller håll armarna lägre.'],
      ['E157', '35 sek'],
      ['E066', '35 sek'],
      ['E047', '35 sek med armarna framåt'],
      ['E067', '35 sek', 'Sätt foten bredvid i stället för att nudda bakom.']
    ]
  },
  {
    id: 'P061',
    name: 'Helkropp på liten yta',
    group: 1,
    minutes: 25,
    duration: 'Ca 22–25 min',
    full: true,
    equipment: 'Vägg',
    plan: 'Knäböj, pressar och sidosteg varvar helkroppsstyrka med puls.',
    format: '3 varv. Vila 20–30 sek mellan övningarna och 60 sek mellan varven.',
    steps: [
      ['E047', '8–12 repetitioner'],
      ['E048', '8–12 repetitioner', 'Flytta fötterna längre från väggen för mer motstånd.'],
      ['E049', '10–14 repetitioner', 'Golvfritt: stående höftfällning, 10–14 repetitioner.'],
      ['E050', '6–8 per ben', 'Ta kortare steg för mindre rörelseomfång.'],
      ['E158', '40 sek']
    ]
  },
  {
    id: 'P062',
    name: 'Sidled och stabilitet',
    group: 1,
    minutes: 24,
    duration: 'Ca 20–24 min',
    equipment: 'Trappsteg valfritt',
    plan: 'Sidosteg och enbensövningar tränar benstyrka, fotarbete och stabilitet.',
    format: '3 varv. Vila 20–30 sek mellan övningarna och 45–60 sek mellan varven.',
    steps: [
      ['E065', '8–10 repetitioner'],
      ['E050', '6–8 per sida'],
      ['E068', '6–8 per ben', 'Utan trappsteg: bakåtutfall med litet steg, 6–8 per ben.'],
      ['E053', '10–15 repetitioner med långsam sänkning'],
      [
        'E070',
        '5–6 fotisättningar åt sidan per ben',
        'Nudda golvet med tårna mellan varje förflyttning för mer stöd.'
      ]
    ]
  },
  {
    id: 'P063',
    name: 'Puls och gummiband',
    group: 1,
    minutes: 28,
    duration: 'Ca 25–28 min',
    full: true,
    equipment: 'Gummiband och vägg',
    plan: 'Pulshöjande steg varvas med styrka för ben, rygg och bröst.',
    format:
      '3 varv. Vila 20–30 sek mellan övningarna och 60 sek mellan varven. Använd ett långt gummiband.',
    steps: [
      ['E119', '45 sek'],
      ['E071', '8–12 repetitioner', 'Utan band: knäböj med kroppsvikt.'],
      [
        'E054',
        '10–14 repetitioner',
        'Utan band: stå vid väggen och låt underarmarna glida uppåt och nedåt, 8–12 gånger.'
      ],
      ['E161', '10–12 repetitioner'],
      ['E077', '10–12 repetitioner']
    ]
  },
  {
    id: 'P064',
    name: 'Benstyrka och balans',
    group: 2,
    minutes: 30,
    duration: 'Ca 25–30 min',
    equipment: 'Ryggsäck valfritt',
    plan: 'Ben och säte får arbeta med belastning och balans på ett ben.',
    progression:
      'Öka vikten i ryggsäcken gradvis. För balansövningen kan du flytta fotens träffpunkter lite längre bort när bäckenet känns stadigt.',
    steps: [
      ['E072', '2–3 set × 8–12', 'Börja med kroppsvikt om den belastningen räcker.'],
      ['E069', '2 set × 6–10 per ben', 'Använd ett kort bakåtsteg eller håll lätt mot väggen.'],
      ['E049', '2 set × 10–15', 'Golvfritt: stående höftfällning med ryggsäck, 2 set × 10–15.'],
      ['E070', '2 set × 3 sträckningar framåt, åt sidan och bakåt per ben']
    ]
  },
  {
    id: 'P065',
    name: 'Rygg, axlar och bål',
    group: 2,
    minutes: 30,
    duration: 'Ca 25–30 min',
    equipment: 'Gummiband och vägg',
    plan: 'Drag och press stärker överkroppen medan bålen håller kroppen stabil.',
    progression:
      'Prova ett något starkare band i rodden när alla set går kontrollerat. Öka en övning i taget.',
    steps: [
      ['E054', '2–3 set × 8–12'],
      ['E048', '2–3 set × 8–12', 'Använd en stadig köksbänk för större belastning.'],
      ['E073', '2 set × 10–15'],
      ['E074', '2 set × 8–12 per sida']
    ]
  },
  {
    id: 'P066',
    name: 'Styrka på ett ben i taget',
    group: 2,
    minutes: 32,
    duration: 'Ca 28–32 min',
    equipment: 'Trappsteg och ryggsäck valfritt',
    plan: 'Ensidiga övningar utvecklar benstyrka och balans sida för sida.',
    progression:
      'När stegen känns stadiga kan du öka belastningen i uppstegen eller sänka hälen långsammare i tåhävningen.',
    steps: [
      [
        'E068',
        '2–3 set × 6–10 per ben',
        'Utan trappsteg: stillastående utfall, 2–3 set × 6–10 per ben.'
      ],
      ['E075', '2 set × 6–10 per ben', 'Sätt bakre tårna i golvet för mer stöd.'],
      [
        'E050',
        '2 set × 6–10 per sida',
        'Håll en lätt ryggsäck framför bröstet när tekniken sitter.'
      ],
      ['E076', '2 set × 8–12 per ben', 'Gör övningen på båda benen för jämnare kontroll.'],
      ['E062', '2 set × 6–8 steg']
    ]
  },
  {
    id: 'P067',
    name: 'Helkropp med motstånd',
    group: 2,
    minutes: 35,
    duration: 'Ca 30–35 min',
    full: true,
    equipment: 'Gummiband, ryggsäck samt vägg eller köksbänk',
    plan: 'Belastade böjningar, drag, press och bärande tränar hela kroppen.',
    progression:
      'Börja med två set. Lägg till ett set eller öka motståndet när alla repetitioner går med jämn teknik.',
    steps: [
      ['E072', '2–3 set × 8–12', 'Gör knäböj med gummiband om det passar bättre.'],
      ['E054', '2–3 set × 8–12'],
      ['E077', '2–3 set × 8–12'],
      ['E079', '2–3 set × 8–12', 'Gör armhävningen mot väggen för lättare motstånd.'],
      ['E078', '2 set × 25–40 sek per sida', 'Stå still med vikten om utrymmet är litet.']
    ]
  }
].map(({ group, steps, format, progression, ...pass }) => ({
  ...pass,
  focus: activeLifeFocus[pass.id],
  profileOnly: activeLifeProfile,
  category: activeLifeCategories[group],
  place: 'Hemma',
  duration: pass.duration || 'Ca ' + pass.minutes + ' min',
  setup: [format, activeLifeSetup[group], progression].filter(Boolean).join(' '),
  ids: steps.map(([id]) => id),
  doses: Object.fromEntries(steps.map(([id, dose]) => [id, dose])),
  // Seated alternatives (Mjuk gympa) are not shown; too much text.
  alternatives:
    group === 0
      ? {}
      : Object.fromEntries(
          steps.filter(step => step[2]).map(([id, , alternative]) => [id, alternative])
        ),
  alternativeLabel: 'Alternativ'
}));
