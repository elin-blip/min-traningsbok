const standardBank = [
  {
    id: 'E001',
    name: 'Split jumps',
    illustration: 'illustrationer/E001.png',
    technique: 'Hoppa från utfallsposition, byt ben i luften och landa mjukt.',
    primary: ['Säte', 'Framsida lår'],
    secondary: ['Vader', 'Baksida lår', 'Bål'],
    equipment_required: [],
    category: 'Kroppsvikt',
    muscle_map_status: 'Ej anatomiskt godkänd'
  },
  {
    id: 'E002',
    name: 'Curtsy squats',
    illustration: 'illustrationer/E002.png',
    technique: 'Kliv snett bakom stödbenet, böj knäna kontrollerat och återgå.',
    primary: ['Säte', 'Framsida lår'],
    secondary: ['Höftstabilisatorer', 'Insida lår'],
    equipment_required: [],
    category: 'Kroppsvikt',
    muscle_map_status: 'Ej anatomiskt godkänd'
  },
  {
    id: 'E003',
    name: 'Single leg reach',
    illustration: 'illustrationer/E003.png',
    technique: 'Fäll i höften på ett ben med lätt böjt stödknä och återgå kontrollerat.',
    primary: ['Säte', 'Baksida lår'],
    secondary: ['Bål', 'Höftstabilisatorer', 'Fotledsstabilisatorer'],
    equipment_required: [],
    category: 'Kroppsvikt',
    muscle_map_status: 'Ej anatomiskt godkänd'
  },
  {
    id: 'E004',
    name: 'Half-kneeling Hip Flexor Stretch',
    technique: 'Ställ dig på ena knät med andra foten fram. Spänn sätet, tippa bäckenet lätt bakåt och för höften framåt tills det sträcker i höftens framsida. Svanka inte.',
    primary: ['Höftböjare (stretch)'],
    secondary: ['Framsida lår', 'Bål'],
    dose: '3 × 10',
    illustration: 'illustrationer/E004.png',
    equipment_required: []
  },
  {
    id: 'E005',
    name: 'Single-leg glute bridge – wall supported',
    technique: 'Pressa ena foten mot väggen, håll andra benet lyft och lyft höften kontrollerat.',
    primary: ['Säte', 'Baksida lår'],
    secondary: ['Bål'],
    dose: '3 × 10',
    illustration: 'illustrationer/E005.png',
    equipment_required: ['Vägg']
  },
  {
    id: 'E006',
    name: 'Squat jumps',
    technique: 'Böj knäna, hoppa upp och landa mjukt.',
    primary: ['Säte', 'Framsida lår'],
    secondary: ['Vader', 'Bål'],
    dose: '',
    illustration: 'illustrationer/E006.png',
    equipment_required: []
  },
  {
    id: 'E007',
    name: 'Hip opener',
    technique: 'Sitt med ena benet framför och det andra bakom dig, båda knäna böjda. För bakre benet fram till skräddarställning. För sedan andra benet bakåt, så att benen har bytt plats.',
    primary: ['Höftrotatorer'],
    secondary: ['Bål', 'Höftböjare'],
    dose: '',
    illustration: 'illustrationer/E007.png',
    equipment_required: []
  },
  {
    id: 'E008',
    name: 'Lateral squat taps',
    technique: 'Håll stödknät böjt och för andra foten åt sidan, återgå.',
    primary: ['Säte', 'Framsida lår'],
    secondary: ['Insida lår', 'Bål'],
    dose: '',
    illustration: 'illustrationer/E008.png',
    equipment_required: []
  },
  {
    id: 'E009',
    name: 'Single-leg lateral reach & hold',
    technique: 'Böj stödbenet, nå åt sidan med andra foten och håll några sekunder.',
    primary: ['Säte', 'Framsida lår'],
    secondary: ['Höftstabilisatorer', 'Bål'],
    dose: '',
    illustration: 'illustrationer/E009.png',
    equipment_required: []
  },
  {
    id: 'E010',
    name: 'Foam Roller Knee Tuck & Leg Extension',
    technique: 'Gör små kontrollerade rörelser med bäcken och ben.',
    primary: ['Bål'],
    secondary: ['Höftböjare'],
    dose: '',
    illustration: 'illustrationer/E010.png',
    equipment_required: ['Foam roller']
  },
  {
    id: 'E011',
    name: 'Kneeling Hand Walkout with Block Squeeze',
    technique:
      'Håll knäna stilla och pressa klossen lätt. Ta små steg med händerna fram och tillbaka.',
    primary: ['Bål', 'Insida lår'],
    secondary: ['Axlar'],
    dose: '',
    illustration: 'illustrationer/E011.png',
    equipment_required: ['Kloss']
  },
  {
    id: 'E012',
    name: 'Lateral Hold + Crossbody Knee Drive',
    technique: 'Håll ena armen ut åt sidan och för motsatt knä mot den böjda armbågen.',
    primary: ['Bål', 'Axlar'],
    secondary: ['Höftböjare'],
    dose: '',
    illustration: 'illustrationer/E012.png',
    equipment_required: ['Hantlar']
  },
  {
    id: 'E013',
    name: 'Shoulder Raise Combo',
    technique: 'För hantlarna från sidan till axelhöjd, framåt och uppåt.',
    primary: ['Axlar'],
    secondary: ['Bål'],
    dose: '1 min',
    illustration: 'illustrationer/E013.png',
    equipment_required: ['Hantlar']
  },
  {
    id: 'E014',
    name: 'Glute Bridge Pullovers',
    technique: 'Håll höften lyft och för hanteln kontrollerat bakom huvudet och tillbaka.',
    primary: ['Säte', 'Bål'],
    secondary: ['Baksida lår', 'Rygg'],
    dose: '',
    illustration: 'illustrationer/E014.png',
    equipment_required: ['Hantlar']
  },
  {
    id: 'E015',
    name: 'Weighted Leg Lowers',
    technique: 'Håll vikten ovanför bröstet och sänk benen så långt du kan med kontroll.',
    primary: ['Bål'],
    secondary: ['Höftböjare'],
    dose: '',
    illustration: 'illustrationer/E015.png',
    equipment_required: ['Hantlar']
  },
  {
    id: 'E016',
    name: 'Bear Plank Step Outs',
    technique: 'Håll knäna strax över golvet och kliv bakåt med ett ben i taget.',
    primary: ['Bål'],
    secondary: ['Axlar', 'Ben'],
    dose: '',
    illustration: 'illustrationer/E016.png',
    equipment_required: []
  },
  {
    id: 'E017',
    name: 'Chest Opener',
    technique: 'Stöd handen mot väggen och vrid kroppen varsamt bort.',
    primary: ['Bröst (stretch)'],
    secondary: ['Axlar'],
    dose: '',
    illustration: 'illustrationer/E017.png',
    equipment_required: ['Vägg']
  },
  {
    id: 'E018',
    name: 'Prone Y–T–W Raise',
    technique:
      'Ligg på mage med blicken nedåt och lyft bröstet lätt. Ett varv är ett lyft i Y, ett i T och ett i W. Håll 1–2 sek och sänk långsamt. Lyft lägre om nacken spänns.',
    primary: ['Övre rygg', 'Axlar'],
    secondary: ['Rygg'],
    dose: '',
    illustration: 'illustrationer/E018.png',
    equipment_required: []
  },
  {
    id: 'E019',
    name: 'Shoulder Rolls',
    technique: 'Rulla axlarna långsamt runt.',
    primary: ['Axlar'],
    secondary: ['Övre rygg'],
    dose: '',
    illustration: 'illustrationer/E019.png',
    equipment_required: []
  },
  {
    id: 'E020',
    name: 'Reverse Lunge',
    primary: ['Säte', 'Framsida lår'],
    secondary: [],
    technique: 'Kliv bakåt och böj knäna kontrollerat.',
    dose: '',
    illustration: 'illustrationer/E020.png',
    equipment_required: []
  },
  {
    id: 'E021',
    name: 'Squat to Calf Raise',
    primary: ['Framsida lår', 'Säte', 'Vader'],
    secondary: [],
    technique: 'Knäböj följd av tåhävning utan hopp.',
    dose: '',
    illustration: 'illustrationer/E021.png',
    equipment_required: []
  },
  {
    id: 'E022',
    name: 'Dead Bug – Heel Tap',
    primary: ['Bål'],
    secondary: [],
    technique: 'Ligg på rygg med böjda knän, sänk en häl i taget.',
    dose: '',
    illustration: 'illustrationer/E022.png',
    equipment_required: []
  },
  {
    id: 'E023',
    name: 'Bird Dog',
    primary: ['Bål'],
    secondary: [],
    technique: 'Sträck motsatt arm och ben från fyrfota.',
    dose: '',
    illustration: 'illustrationer/E023.png',
    equipment_required: []
  },
  {
    id: 'E024',
    name: 'Lateral Band Walk',
    primary: ['Säte'],
    secondary: [],
    technique: 'Band ovanför knäna, ta sidosteg.',
    dose: '',
    illustration: 'illustrationer/E024.png',
    equipment_required: ['Miniband']
  },
  {
    id: 'E025',
    name: 'Banded Glute Bridge',
    primary: ['Säte'],
    secondary: [],
    technique: 'Band ovanför knäna, lyft höften.',
    dose: '',
    illustration: 'illustrationer/E025.png',
    equipment_required: ['Miniband']
  },
  {
    id: 'E026',
    name: 'Banded Wall Slide',
    primary: ['Axlar', 'Övre rygg'],
    secondary: [],
    technique: 'Band runt handlederna, glid upp längs väggen.',
    dose: '',
    illustration: 'illustrationer/E026.png',
    equipment_required: ['Miniband', 'Vägg']
  },
  {
    id: 'E027',
    name: 'Incline Push-up',
    primary: ['Bröst', 'Armar'],
    secondary: [],
    technique: 'Pressa från vägg eller stabilt stöd.',
    dose: '',
    illustration: 'illustrationer/E027.png',
    equipment_required: ['Vägg']
  },
  {
    id: 'E028',
    name: 'Chair Squat',
    primary: ['Framsida lår', 'Säte'],
    secondary: [],
    technique: 'Sätt dig kontrollerat och res dig.',
    dose: '',
    illustration: 'illustrationer/E028.png',
    equipment_required: ['Stol']
  },
  {
    id: 'E029',
    name: 'Single-leg Calf Raise',
    primary: ['Vader'],
    secondary: [],
    technique: 'Se mot väggen. Lyft hälen på stödbenet.',
    dose: '',
    illustration: 'illustrationer/E029.png',
    equipment_required: ['Vägg']
  },
  {
    id: 'E030',
    name: 'Seated Row',
    primary: ['Rygg'],
    secondary: [],
    technique: 'Dra handtaget mot bålen.',
    dose: '',
    illustration: 'illustrationer/E030.png',
    equipment_required: ['Kabelmaskin']
  },
  {
    id: 'E031',
    name: 'Hip Thrust',
    primary: ['Säte'],
    secondary: [],
    technique: 'Lyft höften med stöd för övre ryggen.',
    dose: '',
    illustration: 'illustrationer/E031.png',
    equipment_required: ['Bänk']
  },
  {
    id: 'E032',
    name: 'Leg Press',
    primary: ['Framsida lår', 'Säte'],
    secondary: [],
    technique: 'Pressa plattan kontrollerat.',
    dose: '',
    illustration: 'illustrationer/E032.png',
    equipment_required: ['Gymmaskin']
  },
  {
    id: 'E033',
    name: 'Face Pull',
    primary: ['Övre rygg', 'Axlar'],
    secondary: [],
    technique: 'Dra repet mot ansiktet.',
    dose: '',
    illustration: 'illustrationer/E033.png',
    equipment_required: ['Kabelmaskin']
  },
  {
    id: 'E034',
    name: 'Chest Press',
    primary: ['Bröst'],
    secondary: [],
    technique: 'Pressa handtagen framåt.',
    dose: '',
    illustration: 'illustrationer/E034.png',
    equipment_required: ['Gymmaskin']
  },
  {
    id: 'E035',
    name: 'Lat Pulldown',
    primary: ['Rygg'],
    secondary: [],
    technique: 'Dra stången mot övre bröstet.',
    dose: '',
    illustration: 'illustrationer/E035.png',
    equipment_required: ['Kabelmaskin']
  },
  {
    id: 'E036',
    name: 'Romanian Deadlift',
    primary: ['Baksida lår', 'Säte'],
    secondary: [],
    technique: 'Fäll i höften med lätt böjda knän.',
    dose: '',
    illustration: 'illustrationer/E036.png',
    equipment_required: ['Hantlar']
  },
  {
    id: 'E037',
    name: 'Lateral Raise',
    primary: ['Axlar'],
    secondary: [],
    technique: 'Lyft hantlarna åt sidan.',
    dose: '',
    illustration: 'illustrationer/E037.png',
    equipment_required: ['Hantlar']
  },
  {
    id: 'E038',
    name: 'Triceps Pushdown',
    primary: ['Armar'],
    secondary: [],
    technique: 'Sträck armbågarna.',
    dose: '',
    illustration: 'illustrationer/E038.png',
    equipment_required: ['Kabelmaskin']
  },
  {
    id: 'E039',
    name: 'Pallof Press',
    primary: ['Bål'],
    secondary: [],
    technique: 'Pressa kabelhandtaget framåt utan rotation.',
    dose: '',
    illustration: 'illustrationer/E039.png',
    equipment_required: ['Kabelmaskin']
  },
  {
    id: 'E040',
    name: 'Leg Curl',
    primary: ['Baksida lår'],
    secondary: [],
    technique: 'Böj knäna mot motstånd.',
    dose: '',
    illustration: 'illustrationer/E040.png',
    equipment_required: ['Gymmaskin']
  },
  {
    id: 'E041',
    name: 'Biceps Curl',
    primary: ['Armar'],
    secondary: [],
    technique: 'Böj armbågarna kontrollerat.',
    dose: '',
    illustration: 'illustrationer/E041.png',
    equipment_required: ['Hantlar']
  },
  {
    id: 'E042',
    name: 'Thoracic Foam Roller Extension',
    primary: ['Bröstrygg (rörlighet)'],
    secondary: [],
    technique: 'Lyft rumpan och rulla långsamt mellan skulderbladen och nedre revbenen. Sätt sedan ner rumpan och böj mjukt bakåt över rullen med händerna bakom huvudet. Spänn magen så att det är övre delen av ryggen som böjer.',
    dose: '',
    illustration: 'illustrationer/E042.png',
    equipment_required: ['Foam roller']
  },
  {
    id: 'E043',
    name: 'Gång eller marsch',
    primary: ['Ben'],
    secondary: ['Säte'],
    technique:
      'Gå framåt eller marschera på stället. Anpassa stegtakten efter passet och låt armarna pendla.',
    equipment_required: []
  },
  {
    id: 'E044',
    name: 'Cykling på motionscykel',
    primary: ['Ben'],
    secondary: ['Säte'],
    technique:
      'Ställ sadeln så att knät är lätt böjt när pedalen är längst ner. Börja med lätt motstånd och öka tempot gradvis.',
    equipment_required: ['Motionscykel']
  },
  {
    id: 'E045',
    name: 'Rodd på roddmaskin',
    primary: ['Ben', 'Rygg'],
    secondary: ['Armar', 'Bål'],
    technique:
      'Tryck ifrån med benen, fäll lätt bakåt från höften och dra handtaget till nedre revbenen. På vägen tillbaka går händerna fram innan knäna böjs.',
    equipment_required: ['Roddmaskin']
  },
  {
    id: 'E046',
    name: 'Step jacks',
    primary: ['Säte', 'Insida lår', 'Axlar'],
    secondary: ['Framsida lår', 'Vader', 'Bål', 'Övre rygg'],
    technique:
      'Kliv ut åt sidan och för armarna upp, kliv ihop och sänk dem. Växla sida, mjuka knän och inga hopp.',
    equipment_required: []
  },
  // Extra warm-up and cool-down exercises (no illustrations yet).
  {
    id: 'E118',
    name: 'Armcirklar',
    primary: ['Axlar'],
    secondary: ['Övre rygg'],
    technique: 'Stå med mjuka knän och rita stora, lugna cirklar med raka armar. Gör först cirklarna framåt och sedan lika många bakåt.',
    equipment_required: []
  },
  {
    id: 'E119',
    name: 'Knälyft i marsch',
    primary: ['Framsida lår'],
    secondary: ['Bål', 'Vader'],
    technique: 'Marschera på stället och lyft knäna mot höfthöjd. Pendla med armarna och öka takten gradvis.',
    equipment_required: []
  },
  {
    id: 'E120',
    name: 'Utfall med rotation',
    primary: ['Höftböjare (stretch)', 'Bröstrygg (rörlighet)'],
    secondary: ['Säte', 'Framsida lår'],
    technique: 'Kliv fram i ett utfall och vrid överkroppen mot det främre benet. Kliv tillbaka och byt ben.',
    equipment_required: []
  },
  {
    id: 'E121',
    name: 'Höftcirklar',
    primary: ['Höftrotatorer'],
    secondary: ['Bål'],
    technique: 'Händerna på höfterna och fötterna höftbrett. Rita lugna cirklar med bäckenet, åt båda hållen.',
    equipment_required: []
  },
  {
    id: 'E122',
    name: 'Katt och ko',
    primary: ['Bröstrygg (rörlighet)'],
    secondary: ['Bål'],
    technique: 'Stå på alla fyra. Runda ryggen och titta ner, sänk sedan magen lätt och titta fram. Följ andningen.',
    equipment_required: ['Matta']
  },
  {
    id: 'E123',
    name: 'Barnets position',
    primary: ['Rygg'],
    secondary: ['Säte', 'Axlar'],
    technique: 'Sitt på hälarna och för händerna långt fram längs golvet. Slappna av i nacken och andas lugnt.',
    equipment_required: ['Matta']
  },
  {
    id: 'E124',
    name: 'Sätesstretch liggande',
    primary: ['Säte'],
    secondary: ['Höftrotatorer'],
    technique: 'Ligg på rygg, lägg ena foten över andra knät och dra lätt benen mot bröstet. Byt sida.',
    equipment_required: ['Matta']
  },
  {
    id: 'E125',
    name: 'Stående baksida lår-stretch',
    primary: ['Baksida lår'],
    secondary: ['Vader'],
    technique: 'Sätt ena hälen en liten bit framför dig med rakt ben och tårna uppåt. Böj det bakre knät lätt, med bakre foten pekande rakt fram. Skjut höften bakåt och fäll fram med rak rygg tills det känns i baksidan av låret. Byt ben.',
    equipment_required: []
  },
  {
    id: 'E126',
    name: 'Stående framsida lår-stretch',
    primary: ['Framsida lår'],
    secondary: ['Höftböjare (stretch)'],
    technique: 'Håll i väggen, ta tag om foten och för hälen mot sätet. Håll knäna ihop och byt ben.',
    equipment_required: ['Vägg']
  },
  // Morgonsving (Elin 2026-12-21): five relaxed standing swings, inspired by a
  // "Chinese grandma routine" video. No health claims, short texts.
  {
    id: 'E169',
    name: 'Armsvingar',
    primary: ['Axlar'],
    secondary: ['Övre rygg'],
    technique: 'Stå med mjuka knän. Svinga armarna upp över huvudet och ner bakåt förbi höften, om och om igen.',
    equipment_required: []
  },
  {
    id: 'E170',
    name: 'Armsvingar från sida till sida',
    primary: ['Axlar'],
    secondary: ['Övre rygg'],
    technique: 'Svinga armarna snett upp åt ena sidan, sedan åt den andra, fram och tillbaka. Håll överkroppen stilla och vänd framåt. Böj på benen om det känns bättre.',
    equipment_required: []
  },
  {
    id: 'E171',
    name: 'Vridning med lösa armar',
    primary: ['Bål'],
    secondary: ['Övre rygg'],
    technique: 'Vrid överkroppen från sida till sida, fram och tillbaka. Låt armarna hänga löst och svänga med i rörelsen.',
    equipment_required: []
  },
  {
    id: 'E172',
    name: 'Framåtfällning med armsving',
    primary: ['Baksida lår'],
    secondary: ['Rygg'],
    technique: 'Luta dig lätt bakåt med bröstet och blicken mot taket och armarna sträckta upp och snett bakåt. Rulla sedan ner i en avslappnad framåtfällning med mjuka knän. Upprepa i lugn rytm. Gå långsamt om du blir yr.',
    equipment_required: []
  },
  {
    id: 'E173',
    name: 'Mjuka studsar',
    primary: ['Vader'],
    secondary: ['Framsida lår'],
    technique: 'Håll knäna lätt böjda hela tiden. Studsa mjukt på fötterna så att hälarna lyfter och sjunker, med avslappnad överkropp och lösa armar.',
    equipment_required: []
  }
];
const supportPasses = [
  {
    id: 'U001',
    name: 'Puls & rörlighet',
    routine: 'warmup',
    place: 'Hemma / Gym',
    duration: 'Ca 6 min',
    plan: 'Övningarna höjer pulsen gradvis och får igång axlar, höfter, knän och fotleder.',
    doses: {
      E046: '2 set × 30–45 sek · vila 20–30 sek · öka takten gradvis',
      E019: '30–45 s · båda riktningarna',
      E007: '5 lugna repetitioner per sida',
      E021: '8 lugna repetitioner'
    }
  },
  {
    id: 'U002',
    name: 'Cykel & aktivering',
    routine: 'warmup',
    profiles: ['female', 'male'],
    place: 'Gym',
    duration: 'Ca 7 min',
    plan: 'Övningarna höjer pulsen gradvis och aktiverar benen och bålen inför styrkepasset.',
    doses: {
      E044: '4 min · lätt motstånd',
      E021: '8 lugna repetitioner',
      E023: '5 repetitioner per sida'
    }
  },
  {
    id: 'U003',
    name: 'Inför ben & säte',
    routine: 'warmup',
    profiles: ['sculpt'],
    place: 'Gym',
    duration: 'Ca 8 min',
    plan: 'Övningarna höjer pulsen gradvis och aktiverar ben och säte inför benpasset.',
    doses: {
      E044: '4 min · börja med lätt motstånd',
      E007: '5 lugna repetitioner per sida',
      E020: '5 repetitioner per ben',
      E021: '8 lugna repetitioner'
    }
  },
  {
    id: 'U004',
    name: 'Rodd & helkropp',
    routine: 'warmup',
    profiles: ['performance'],
    place: 'Gym',
    duration: 'Ca 8 min',
    plan: 'Övningarna höjer pulsen gradvis och aktiverar ben, axlar och övre rygg.',
    doses: {
      E045: '4 min · lätt till måttligt tempo',
      E020: '5 repetitioner per ben',
      E019: '30–45 s · båda riktningarna',
      E018: '5 lugna varv'
    }
  },
  {
    id: 'U005',
    name: 'Nedvarvning',
    routine: 'cooldown',
    place: 'Gym',
    duration: 'Ca 6 min',
    plan: 'Lugn gång sänker pulsen gradvis och följs av mjuk rörlighet för axlar, bröst och höfter.',
    doses: {
      E043: '3 min · gå långsammare mot slutet',
      E019: '30–45 s · båda riktningarna',
      E017: '20–30 s per sida',
      E004: '20–30 s per sida'
    }
  },
  {
    // Elin's stick warm-up from her gym photos (2026-12-19), first used by P086.
    id: 'U012',
    name: 'Rörlighet med stav',
    routine: 'warmup',
    profiles: ['female'],
    place: 'Gym',
    duration: 'Ca 8 min',
    plan: 'Rörlighet med stav för axlar, bröstrygg, sidor och baksida lår inför styrkepasset.',
    doses: {
      E151: '8 lugna repetitioner',
      E156: '20–30 sek',
      E150: '6 per sida',
      E149: '6 per sida',
      E148: '8 lugna repetitioner',
      E152: '5 per sida',
      E154: '5 lugna repetitioner'
    }
  },
  {
    id: 'U010',
    name: 'Rörlighet & aktivering',
    routine: 'warmup',
    place: 'Hemma / Gym',
    duration: 'Ca 6 min',
    plan: 'Rörelser utan redskap som höjer pulsen och väcker axlar, höfter och bröstrygg.',
    doses: {
      E119: '45–60 sek · öka takten gradvis',
      E118: '10 framåt och 10 bakåt',
      E121: '6 per riktning',
      E120: '3 per ben'
    }
  },
  {
    id: 'U011',
    name: 'Stretch på mattan',
    routine: 'cooldown',
    place: 'Hemma / Gym',
    duration: 'Ca 7 min',
    plan: 'Lugna stretchövningar som sänker pulsen och mjukar upp lår, rygg, säte och höfter.',
    doses: {
      E125: '30 sek per ben',
      E126: '30 sek per ben',
      E122: '6–8 lugna',
      E124: '30 sek per sida',
      E123: '30–45 sek · andas lugnt'
    }
  },
  // Active Life: gentle, standing warm-ups that get the circulation going, and a calm cool-down.
  {
    id: 'U006',
    name: 'Igång med cirkulationen',
    routine: 'warmup',
    profiles: ['active-life'],
    place: 'Hemma',
    duration: 'Ca 6 min',
    plan: 'Lugna, stående rörelser som får igång blodcirkulationen och värmer upp leder och muskler. Öka tempot lite i taget.',
    doses: {
      E043: '2 min · marschera på stället och öka tempot gradvis',
      E055: '30–45 sek · rulla mellan häl och tå',
      E056: '6–8 varv framåt och bakåt',
      E066: '30–45 sek · jämn rytm',
      E060: '6–8 per sida'
    },
  },
  {
    id: 'U007',
    name: 'Inför styrka',
    routine: 'warmup',
    profiles: ['active-life'],
    place: 'Hemma',
    duration: 'Ca 6 min',
    plan: 'Pulsen höjs gradvis och benen, höfterna och axlarna förbereds inför styrkeövningarna.',
    doses: {
      E043: '2 min · rask marsch',
      E052: '30–45 sek',
      E051: '6–8 per sida',
      E047: '6–8 lugna, grunda knäböj',
      E056: '6 varv åt varje håll'
    },
  },
  {
    id: 'U009',
    name: 'Skaka loss',
    routine: 'warmup',
    profiles: ['active-life'],
    place: 'Hemma',
    duration: 'Ca 5 min',
    plan: 'Mjuka studsar och lösa svingar som väcker kroppen, får igång cirkulationen och släpper spänningar. Rör dig avslappnat utan att forcera.',
    doses: {
      E173: '1 min · mjuka knän och lösa armar',
      E114: '10–15 svingar',
      E115: '10–15 svingar',
      E171: '30–45 sek · lugn rytm',
      E117: '3–5 lugna repetitioner'
    },
  },
  {
    id: 'U008',
    name: 'Lugn nedvarvning',
    routine: 'cooldown',
    profiles: ['active-life'],
    place: 'Hemma',
    duration: 'Ca 6 min',
    plan: 'Lugn gång sänker pulsen, vadpumpen håller igång cirkulationen i benen och mjuk rörlighet och andning avslutar.',
    doses: {
      E043: '2 min · gå allt långsammare',
      E055: '30 sek · lugnt',
      E057: '20–30 sek',
      E058: '4–5 per sida',
      E059: '4–5 per sida',
      E112: '5 lugna andetag'
    },
  }
].map(pass => ({ ...pass, ids: Object.keys(pass.doses) }));
// Morning swings: a short standing routine under Kontorspaus in every profile.
const morningSwing = {
  id: 'P100',
  name: 'Morgonsving',
  plan: 'En mjuk start på dagen med lugna svingar och vridningar.',
  doses: {
    E169: '30 sek',
    E170: '30 sek',
    E171: '30 sek',
    E172: '30 sek',
    E173: '30 sek'
  }
};
// Band routine for shoulders and posture from Elin's reel (2026-12-24), under
// Kontorspaus in every profile. On the knees or seated on a chair.
const bandPosture = {
  id: 'P101',
  name: 'Axlar & hållning med band',
  equipment: 'Gummiband',
  plan: 'Lugna rörelser med gummiband för axlar och övre rygg, på knä eller på en stol.',
  // E110 (miniband) swapped for the gummiband rotation E073, which already has an
  // Active Life picture (Elin 2026-12-25; E191 was a duplicate and is retired).
  previousIds: [
    ['E110', 'E185', 'E186', 'E187', 'E188', 'E189', 'E190'],
    ['E191', 'E185', 'E186', 'E187', 'E188', 'E189', 'E190']
  ],
  doses: {
    E073: '10–12',
    E185: '10',
    E186: '8–10',
    E187: '6 per sida',
    E188: '6 per sida',
    E189: '20–30 sek',
    E190: '20–30 sek'
  }
};
// Whole-body stretch from Elin's reel (2026-12-25): three half-frog positions,
// under Korta rörlighetspass in every profile.
const wholeBodyStretch = {
  id: 'P102',
  name: 'Helkroppsstretch på mattan',
  equipment: 'Matta',
  plan: 'Lugna stretchlägen i halv groda och en helkroppsstretch som brukar kallas världens bästa stretch. För höfter, bröstrygg och axlar.',
  // Elin 2026-12-27: the three half-frog positions as one round, one side first.
  setup: 'De tre första övningarna görs i ett varv: alla på ena sidan, sedan alla på andra sidan.',
  // Saved versions from before E195 was added follow along.
  previousIds: ['E192', 'E193', 'E194'],
  doses: {
    E192: '30 sek per sida',
    E193: '30 sek per sida',
    E194: '30 sek per sida',
    E195: '3–4 per sida'
  }
};
// Office resets: standing and seated exercises mixed (Elin 2026-12-24).
// previousIds = the list before E183/E184 were added, so saved passes follow.
const officeResets = {
  female: {
    id: 'P068',
    name: 'Office Reset – höfter & ben',
    equipment: 'Vägg',
    plan: 'En kort paus med höftstretch, knäböj och rörelse för axlarna.',
    doses: {
      E019: '6 lugna varv åt varje håll',
      E004: '20–30 sek per sida',
      E021: '8–10 repetitioner',
      E183: '5 per sida',
      E184: '3–4 per sida'
    },
    previousIds: ['E019', 'E004', 'E021']
  },
  male: {
    id: 'P069',
    name: 'Office Reset',
    maleOnly: true,
    equipment: 'Vägg',
    plan: 'Lätta pressar och rörlighet för axlar och bröst efter en stund vid skrivbordet.',
    doses: {
      E019: '6 lugna varv åt varje håll',
      E017: '20–30 sek per sida',
      E027: '8–12 armhävningar mot väggen',
      E183: '5 per sida',
      E184: '3–4 per sida'
    },
    previousIds: ['E019', 'E017', 'E027']
  },
  sculpt: {
    id: 'P070',
    name: 'Office Reset',
    profileOnly: 'sculpt',
    equipment: 'Vägg',
    plan: 'En kort rörelsepaus för axlar, höfter och vader.',
    doses: {
      E019: '6 lugna varv åt varje håll',
      E004: '20–30 sek per sida',
      E029: '8–10 per ben',
      E183: '5 per sida',
      E184: '3–4 per sida'
    },
    previousIds: ['E019', 'E004', 'E029']
  },
  performance: {
    id: 'P071',
    name: 'Office Reset',
    profileOnly: 'performance',
    equipment: 'Vägg',
    plan: 'En paus med bröstöppning, lugna utfall och tåhävningar.',
    doses: {
      E017: '20–30 sek per sida',
      E020: '5–6 lugna repetitioner per ben',
      E029: '8–10 per ben',
      E183: '5 per sida',
      E184: '3–4 per sida'
    },
    previousIds: ['E017', 'E020', 'E029']
  }
};

const trainingProfiles = {
  female: {
    level: 2.5,
    weeklyPasses: 1.5,
    guide: 'Blandad träning för styrka, rörlighet och kroppskontroll, hemma och på gym.',
    name: 'Balance',
    weights: {
      Rygg: 20,
      Säte: 20,
      Bål: 15,
      Axlar: 10,
      'Framsida lår': 10,
      'Baksida lår': 8,
      Vader: 5,
      Armar: 5,
      Bröst: 7
    },
    practice: { 'Balans & kontroll': 4, 'Rörlighet & stretch': 3, Styrka: 3 }
  },
  male: {
    level: 2.5,
    weeklyPasses: 1.5,
    guide: 'Helkroppsstyrka i din takt, hemma eller på gym. Bra för att komma igång.',
    name: 'Build Up',
    weights: {
      Rygg: 20,
      Säte: 8,
      Bål: 12,
      Axlar: 12,
      'Framsida lår': 10,
      'Baksida lår': 8,
      Vader: 5,
      Armar: 10,
      Bröst: 15
    },
    practice: { Styrka: 4, 'Balans & kontroll': 2 }
  },
  sculpt: {
    level: 3.5,
    weeklyPasses: 3.5,
    guide: 'Gympass för muskelutveckling, med högre träningsvolym och vissa superset.',
    name: 'Sculpt',
    weights: {
      Rygg: 15,
      Säte: 20,
      Bål: 10,
      Axlar: 10,
      'Framsida lår': 15,
      'Baksida lår': 12,
      Vader: 5,
      Armar: 6,
      Bröst: 7
    },
    practice: { Styrka: 4, 'Balans & kontroll': 2 }
  },
  performance: {
    level: 4.5,
    weeklyPasses: 3.5,
    guide: 'Tyngre baslyft och mer tekniskt krävande och explosiva moment.',
    name: 'Performance',
    weights: {
      Rygg: 18,
      Säte: 10,
      Bål: 10,
      Axlar: 12,
      'Framsida lår': 12,
      'Baksida lår': 10,
      Vader: 5,
      Armar: 8,
      Bröst: 15
    },
    practice: { Kondition: 4, Explosivitet: 3, Styrka: 4 }
  },
  [activeLifeProfile]: {
    level: 2,
    weeklyPasses: 2.5,
    guide: 'Från mjuk gympa till starkare ben och bättre balans.',
    name: 'Active Life',
    weights: {
      Rygg: 12,
      Säte: 16,
      Bål: 14,
      Axlar: 12,
      'Framsida lår': 15,
      'Baksida lår': 10,
      Vader: 8,
      Armar: 5,
      Bröst: 8
    },
    practice: { Kondition: 4, 'Balans & kontroll': 5, 'Rörlighet & stretch': 4, Styrka: 3 }
  }
};
