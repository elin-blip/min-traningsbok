'use strict';

const programRevision='2026-strength';
const newExercises=[
  ['E080','Barbell Hip Thrust','barbell',['Skivstång','Bänk'],['Säte'],['Baksida lår','Bål'],'Placera bänkkanten under skulderbladen. Spänn magen så att ryggen inte svankar. Stanna när höften är rak.'],
  ['E081','Dumbbell Bulgarian Split Squat','dumbbell',['Hantlar','Bänk'],['Framsida lår','Säte'],['Insida lår','Bål'],'Lägg bakre foten på en bänk bakom dig och sänk dig rakt ner. Håll hela framfoten i golvet och låt knät följa tårna. Använd en lägre bänk om balansen begränsar djupet.'],
  ['E082','Barbell Romanian Deadlift','barbell',['Skivstång'],['Baksida lår','Säte'],['Rygg','Bål'],'Håll stången nära benen. Behåll lite böj i knäna. Fäll från höften och vänd med neutral rygg.'],
  ['E083','Barbell Back Squat','barbell',['Skivstång','Rack'],['Framsida lår','Säte'],['Insida lår','Bål'],'Spänn bålen före sänkningen. Håll hela foten i golvet. Använd säkerhetsarmarna i racket.'],
  ['E084','Goblet Squat','dumbbell',['Hantlar'],['Framsida lår','Säte'],['Bål','Insida lår'],'Håll en hantel nära bröstet. Låt knäna följa tårna. Vänd där hälarna fortfarande är kvar i golvet.'],
  ['E085','Barbell Deadlift','barbell',['Skivstång'],['Säte','Baksida lår'],['Framsida lår','Rygg','Bål'],'Börja med stången över mitten av foten. Bygg spänning före lyftet. Sätt ned stången med kontroll inför nästa repetition.'],
  ['E086','Dumbbell Walking Lunges','dumbbell',['Hantlar'],['Säte','Framsida lår'],['Höftstabilisatorer','Bål'],'Gå framåt i utfall och byt ben för varje steg. Sänk bakre knät med kontroll. Håll vikterna stilla vid sidorna.'],
  ['E087','Cable Kickback','machine',['Kabelmaskin','Fotledsrem'],['Säte'],['Bål'],'Håll bäckenet riktat framåt. För benet bakåt utan att svanka. Bromsa när kabeln drar tillbaka benet.'],
  ['E088','Dumbbell Step-up','dumbbell',['Hantlar','Pall'],['Säte','Framsida lår'],['Höftstabilisatorer','Bål'],'Sätt hela framfoten på pallen. Pressa upp med benet på pallen. Kliv ned utan att falla sista biten.'],
  ['E089','Hip Abduction – Machine','machine',['Gymmaskin'],['Höftstabilisatorer','Säte'],[],'Ställ in dynorna och sitt stadigt. Håll bäckenet stilla. Bromsa när knäna går ihop.'],
  ['E090','Barbell Bench Press','barbell',['Skivstång','Bänk','Rack'],['Bröst'],['Armar','Axlar'],'Håll fötter och övre rygg i stöd. Sänk stången med kontroll. Använd säkerhetsarmar eller en passare vid tunga set.'],
  ['E091','Incline Dumbbell Press','dumbbell',['Hantlar','Bänk'],['Bröst'],['Axlar','Armar'],'Använd en lätt bänklutning. Håll underarmarna nära lodräta i botten. Bromsa hantlarna på vägen ned.'],
  ['E092','Dumbbell Shoulder Press','dumbbell',['Hantlar'],['Axlar'],['Armar','Bål'],'Spänn magen och svanka inte. Låt armbågarna peka lätt framåt. Sänk hantlarna lugnt till axelhöjd.'],
  ['E093','Barbell Overhead Press','barbell',['Skivstång','Rack'],['Axlar'],['Armar','Bål'],'Stå med jämn vikt på fötterna. Pressa stången nära ansiktet. Undvik att luta dig bakåt.'],
  ['E094','Single-arm Dumbbell Row','dumbbell',['Hantlar','Bänk'],['Rygg'],['Armar','Bål'],'Stöd ena handen på bänken. Dra armbågen mot höften. Håll överkroppen stilla på vägen ned.'],
  ['E095','Barbell Row','barbell',['Skivstång'],['Rygg'],['Armar','Baksida lår','Bål'],'Fäll i höften och håll överkroppens vinkel. Dra stången mot nedre revbenen. Sänk utan att rycka.'],
  ['E096','Pull-up',null,['Chinsstång'],['Rygg'],['Armar','Bål'],'Börja från ett kontrollerat häng. Dra armbågarna mot sidorna utan att sparka. Sänk lugnt.'],
  ['E097','Assisted Pull-up – Machine','assistance',['Assisterad chinsmaskin'],['Rygg'],['Armar','Bål'],'Ställ in tillräcklig assistans för jämna repetitioner. Dra armbågarna nedåt. Mer assistans gör övningen lättare.'],
  ['E098','Dumbbell Chest Fly','dumbbell',['Hantlar','Bänk'],['Bröst'],['Axlar'],'Håll armbågarna lätt böjda. Stanna vid ett bekvämt djup. Håll samma armbågsvinkel när armarna möts.'],
  ['E099','Hammer Curl','dumbbell',['Hantlar'],['Armar'],[],'Håll handflatorna mot varandra. Låt överarmarna stanna nära bålen. Sänk utan att gunga.'],
  ['E100','Cable Lateral Raise','machine',['Kabelmaskin'],['Axlar'],[],'Stå med sidan mot kabeln och lyft handtaget ut åt sidan med mjuk armbåge. Stanna vid axelhöjd utan att dra upp axeln. Bromsa på vägen ned.'],
  ['E101','Farmer’s Carry','dumbbell',['Hantlar'],['Bål','Armar'],['Övre rygg'],'Håll lika tunga hantlar. Gå med lugna steg och rak rygg. Sätt ned vikterna med kontroll.'],
  ['E102','Suitcase Carry','dumbbell',['Hantlar'],['Bål'],['Armar','Övre rygg'],'Håll hanteln längs ena sidan. Gå upprätt utan att luta dig. Byt hand och gå lika långt.'],
  ['E103','Cable Crunch','machine',['Kabelmaskin'],['Bål'],[],'Håll repet nära huvudet. Spänn magen så att du inte svankar. Håll höfterna stilla i återgången.'],
  ['E104','Hanging Knee Raise',null,['Chinsstång'],['Bål'],['Höftböjare','Armar'],'Börja från ett stilla häng. Rulla bäckenet lätt uppåt med knälyftet. Sänk utan att gunga.'],
  ['E105','Side Plank',null,[],['Bål'],['Axlar','Höftstabilisatorer'],'Ligg på sidan med armbågen under axeln och lyft höften från golvet. Håll kroppen rak från huvud till fötter. Andas lugnt hela tiden.'],
  ['E106','Kettlebell Swing','kettlebell',['Kettlebell'],['Säte','Baksida lår'],['Bål'],'Driv vikten framåt med höften. Låt armarna följa med utan att lyfta aktivt. Fånga vikten i en ny höftfällning.'],
  ['E107','Sled Push','sled',['Släde'],['Framsida lår','Säte','Vader'],['Bål'],'Luta dig framåt med lång rygg. Ta jämna steg och håll handtagen stabilt. Välj en belastning du kan hålla farten med.'],
  ['E108','Machine Shoulder Press','machine',['Gymmaskin'],['Axlar'],['Armar'],'Ställ handtagen i axelhöjd. Håll ryggen mot stödet. Pressa uppåt och sänk tills handtagen är i axelhöjd, utan att lyfta axlarna. Är maskinen en som du står vid: sänk till ungefär hakhöjd och pressa upp utan att svanka.'],
  ['E109','Flat Dumbbell Press','dumbbell',['Hantlar','Bänk'],['Bröst'],['Axlar','Armar'],'Håll fötterna stadigt. Sänk hantlarna till ett bekvämt djup. Pressa utan att slå ihop hantlarna.'],
  ['E110','Miniband Pull-Apart',null,['Miniband'],['Övre rygg','Axlar'],[],'Håll underarmarna ungefär parallellt. För händerna isär utan att lyfta axlarna. Släpp tillbaka långsamt.'],
  ['E111','Stående rodd med hantlar','dumbbell',['Hantlar'],['Rygg'],['Bål','Armar'],'Fäll lätt i höften och håll ryggen stilla. Dra armbågarna längs sidorna. Sänk hantlarna lugnt.'],
  ['E127','Box Jump',null,['Plyolåda'],['Framsida lår','Säte'],['Vader','Bål'],'Stå en halv meter från lådan. Svinga armarna och hoppa upp med båda fötterna. Landa mjukt och kliv ner, hoppa inte ner.'],
  ['E128','Push Press','barbell',['Skivstång','Rack'],['Axlar'],['Armar','Ben','Bål'],'Böj knäna lätt och driv snabbt upp med benen. Låt farten föra stången över huvudet och lås armarna. Sänk med kontroll till axlarna.'],
  ['E129','Front Squat','barbell',['Skivstång','Rack'],['Framsida lår','Säte'],['Bål','Övre rygg'],'Vila stången på framsidan av axlarna med armbågarna högt. Håll bröstet uppe och sänk rakt ner. Använd säkerhetsarmarna i racket.'],
  ['E130','Dips',null,['Dipsställning'],['Bröst','Armar'],['Axlar'],'Börja med raka armar. Sänk dig med lätt framåtlutning tills axlarna är strax under armbågarna. Pressa upp utan att svinga.'],
  ['E131','Dumbbell Snatch','dumbbell',['Hantlar'],['Säte','Baksida lår'],['Axlar','Rygg','Bål'],'Fäll i höften med hanteln mellan fötterna. Driv upp explosivt med benen och låt armen föra hanteln rakt över huvudet. Sänk med kontroll.'],
  ['E132','Push-up',null,['Matta'],['Bröst','Armar'],['Axlar','Bål'],'Händerna strax utanför axlarna. Håll kroppen rak från huvud till häl och sänk bröstet mot golvet. Gör dem på knä eller mot en bänk tills hela går.'],
  ['E133','Cable Pull-through','machine',['Kabelmaskin','Rep'],['Säte','Baksida lår'],['Bål'],'Stå med ryggen mot kabeln och repet mellan benen. Fäll i höften med rak rygg och för höften framåt tills du står rak. Kläm ihop sätet i toppen.'],
  ['E134','Back Extension',null,['Ryggresningsbänk'],['Säte','Baksida lår'],['Rygg'],'Lägg höften mot dynan. Fäll framåt med rak rygg och res dig tills kroppen är rak, inte längre. Håll en viktplatta mot bröstet när det blir för lätt.'],
  ['E135','Single-leg Romanian Deadlift','dumbbell',['Hantlar'],['Baksida lår','Säte'],['Bål','Fotledsstabilisatorer'],'Stå på ett ben med lätt böjt knä. Fäll i höften och låt bakre benet följa med bakåt. Res dig med höften riktad mot golvet.'],
  ['E136','Reverse Dumbbell Fly','dumbbell',['Hantlar'],['Axlar','Övre rygg'],[],'Fäll framåt med rak rygg. Lyft hantlarna ut åt sidorna med lätt böjda armbågar och för ihop skulderbladen. Sänk lugnt.'],
  ['E137','Kettlebell Sumo Squat','kettlebell',['Kettlebell'],['Säte','Insida lår'],['Framsida lår','Bål'],'Stå brett med tårna lätt utåt och håll kettlebellen med båda händerna. Sänk rakt ner med knäna i tårnas riktning. Pressa upp och kläm ihop sätet.'],
  ['E138','Chest-supported Dumbbell Row','dumbbell',['Hantlar','Bänk'],['Rygg'],['Armar','Övre rygg'],'Ligg på magen på en lutad bänk. Dra armbågarna bakåt längs sidorna och för ihop skulderbladen. Sänk lugnt utan att lyfta bröstet från bänken.'],
  ['E139','Arnold Press','dumbbell',['Hantlar','Bänk'],['Axlar'],['Armar'],'Sitt med ryggstödet rakt upp eller nästan rakt upp, cirka 80–90 grader. Börja med handflatorna mot dig i axelhöjd. Vrid händerna utåt medan du pressar upp. Vrid tillbaka på vägen ned.'],
  ['E140','Ab Wheel Rollout',null,['Magrulle'],['Bål'],['Axlar','Rygg'],'Börja på knä med rullen under axlarna. Rulla framåt så långt du kan utan att svanka. Dra tillbaka med magen.'],
  ['E141','Trap Bar Deadlift','barbell',['Trapbar'],['Säte','Framsida lår'],['Baksida lår','Rygg','Bål'],'Stå mitt i stången och greppa handtagen. Spänn bålen och tryck golvet ifrån dig tills du står rak. Sänk med kontroll och rak rygg.'],
  ['E142','Landmine Press','barbell',['Skivstång','Landmine'],['Axlar'],['Bröst','Armar','Bål'],'Stå i lätt utfallsställning och håll stångänden vid axeln. Pressa snett uppåt och framåt tills armen är rak. Sänk lugnt utan att vrida bålen.'],
  ['E143','Medicine Ball Slam',null,['Medicinboll'],['Bål','Axlar'],['Säte','Rygg'],'Lyft bollen över huvudet och sträck på kroppen. Kasta den kraftfullt i golvet framför fötterna. Böj knäna och plocka upp den med rak rygg.'],
  ['E144','Inverted Row',null,['Skivstång','Rack'],['Rygg'],['Armar','Bål'],'Häng under en stång i racket med rak kropp. Dra bröstet mot stången och för ihop skulderbladen. Sänk lugnt. Böj knäna för att göra den lättare.'],
  // Sculpt pass P086 from Elin's own gym photos (2026-12-19)
  ['E145','Kettlebell Russian Twist','kettlebell',['Kettlebell','Matta'],['Bål'],['Axlar'],'Sitt med böjda knän och luta dig lätt bakåt med rak rygg. Håll kettlebellen framför bröstet och vrid överkroppen från sida till sida. Följ vikten med blicken.'],
  ['E146','Plate Good Morning','load',['Viktskiva'],['Baksida lår','Säte'],['Rygg','Bål'],'Håll viktskivan mot övre ryggen. Böj knäna lätt och fäll framåt i höften med rak rygg tills det sträcker i baksida lår. Res dig genom att föra höften framåt.'],
  ['E147','Wall Sit with Stability Ball',null,['Pilatesboll','Vägg'],['Framsida lår'],['Säte','Bål'],'Ha bollen mellan ryggen och väggen. Gå ner tills knäna är ungefär i 90 grader, rakt över fötterna. Håll positionen med jämn andning.'],
  ['E148','Stick Good Morning',null,['Stav'],['Baksida lår'],['Rygg'],'Håll staven över axlarna. Fäll framåt i höften med rak rygg och lätt böjda knän tills det sträcker i baksida lår. Res dig lugnt.'],
  ['E149','Standing Stick Rotation',null,['Stav'],['Bröstrygg (rörlighet)'],['Bål'],'Håll staven över axlarna och stå stadigt. Vrid överkroppen lugnt åt ena hållet och sedan åt andra. Höften står stilla.'],
  ['E150','Stick Side Bend',null,['Stav'],['Bål'],['Rygg'],'Håll staven över huvudet eller snett bakom nacken. Luta överkroppen rakt åt sidan utan att vrida. Byt sida.'],
  ['E151','Stick Overhead Reach',null,['Stav'],['Axlar'],['Bröstrygg (rörlighet)'],'Håll staven brett med raka armar. För den lugnt upp över huvudet så långt det går utan att svanka, och tillbaka.'],
  ['E152','Bent-over Stick Rotation',null,['Stav'],['Bröstrygg (rörlighet)'],['Baksida lår'],'Fäll framåt med staven över axlarna. Vrid överkroppen så att ena änden pekar mot taket och den andra mot golvet. Byt sida lugnt.'],
  ['E153','Suspended Split Squat',null,['TRX'],['Framsida lår','Säte'],['Bål','Baksida lår'],'Lägg bakre foten i TRX-slyngan och stå på främre benet. Sänk dig rakt ner med händerna på höften tills främre låret är nästan vågrätt. Tryck upp genom främre hälen.'],
  ['E154','Stick Forward Fold',null,['Stav'],['Baksida lår'],['Rygg'],'Håll staven med båda händerna framför låren. Rulla långsamt ner med lätt böjda knän och låt staven glida mot fötterna. Rulla upp kota för kota.'],
  ['E155','Standing Ball Rotation',null,['Pilatesboll'],['Bål'],['Axlar','Bröstrygg (rörlighet)'],'Stå stadigt och håll en pilatesboll framför dig med raka armar. Vrid överkroppen lugnt åt ena sidan och sedan åt andra. Höften står stilla.'],
  ['E163','Single-arm Mini Band Pulldown',null,['Miniband'],['Rygg'],['Armar','Axlar'],'Håll ett lätt miniband med båda händerna ovanför huvudet. Håll ena handen stilla. Dra den andra armbågen ner mot sidan utan att luta dig. Håll bandet framför kroppen med avstånd till ansiktet. För långsamt tillbaka och byt sida.'],
  ['E164','Mini Band Biceps Curl',null,['Miniband'],['Armar'],['Underarmar'],'Håll ena handen stilla vid höften. Vänd andra handflatan uppåt och böj armbågen så att handen närmar sig axeln. Håll överarmen intill kroppen. Sänk långsamt och byt sida.'],
  // Harder home exercises for Build Up (Elin 2026-12-20): no weights, real load.
  ['E165','Chair Bulgarian Split Squat',null,['Stol'],['Framsida lår','Säte'],['Baksida lår','Bål'],'Stå med ryggen mot en stadig stol och lägg ena fotens ovansida på sitsen. Sänk dig rakt ner tills främre låret är nästan vågrätt och låt främre knät följa tårna. Tryck upp genom hela främre foten. Byt ben.'],
  ['E166','Feet-elevated Push-up',null,['Stol'],['Bröst','Axlar'],['Armar','Bål'],'Ställ fötterna på en stadig stol och händerna lite bredare än axlarna på golvet. Håll kroppen rak från huvud till häl. Sänk bröstet mot golvet med armbågarna snett bakåt och tryck upp.'],
  ['E167','Pike Push-up',null,[],['Axlar'],['Armar','Bröst'],'Stå på händer och fötter med höften högt upp, som ett upp-och-nedvänt V. Böj armarna och sänk huvudet mot golvet mellan händerna. Tryck tillbaka upp med armbågarna snett utåt.'],
  ['E168','Towel Hamstring Curl',null,['Handduk','Matta'],['Baksida lår'],['Säte','Bål'],'Ligg på rygg med hälarna på en handduk på ett halt golv. Lyft höften och dra hälarna mot rumpan med höften kvar uppe. Skjut ut fötterna långsamt igen. Gör det lättare med en fot i taget eller kortare rörelse.'],
  // Quad isolation for Sculpt and Performance (Elin 2026-12-21: front thigh was under target).
  ['E174','Leg Extension','machine',['Gymmaskin'],['Framsida lår'],[],'Sitt med ryggen mot dynan och knäna i linje med maskinens led. Sträck benen tills de är nästan raka. Sänk långsamt tillbaka.'],
  // New from Elin's pass list (2026-12-22). Hidden until the images are in.
  ['E175','Glute Bridge March',null,['Matta'],['Säte'],['Bål','Baksida lår'],'Ligg på rygg med böjda knän och lyft höften. Lyft ena foten en bit från golvet och sätt ner den, sedan den andra. Håll höften stilla. En hantel över höften ger mer tyngd.'],
  ['E176','Overhead March',null,['Hantel'],['Bål'],['Axlar','Säte'],'Håll en hantel med raka armar ovanför huvudet. Marschera på stället och lyft knäna till höfthöjd. Håll bålen stilla och revbenen nere.'],
  ['E177','Reverse Plank',null,['Matta'],['Säte','Rygg'],['Axlar','Baksida lår','Bål'],'Sitt med raka ben och händerna bakom höften, fingrarna mot fötterna. Lyft höften tills kroppen är rak från axlar till hälar. Håll och andas lugnt.'],
  // Posture and upper-back mobility from Elin's list (2026-12-22). Hidden until the images are in.
  ['E178','Low Thread the Needle',null,['Matta'],['Bröstrygg (rörlighet)'],['Axlar'],'Stå på alla fyra. För ena armen in under kroppen längs golvet och låt axeln och kinden sjunka mot mattan. Vrid tillbaka och sträck armen mot taket. Byt sida.'],
  ['E179','Thoracic Extension on Chair',null,['Stol','Matta'],['Bröstrygg (rörlighet)'],['Axlar','Rygg'],'Stå på knä framför en stol och lägg armbågarna på sitsen. Sjunk bakåt mot hälarna och låt bröstet sänkas mot golvet. Lägg en kudde mellan säte och hälar om det känns i knäna.'],
  ['E180','Prone Row with Back Lift',null,['Matta'],['Rygg'],['Axlar','Säte'],'Ligg på mage med armarna framåt. Dra armbågarna bakåt mot midjan och lyft bröstet lite från golvet. Håll blicken i golvet och sänk långsamt.'],
  ['E181','Abdominal Crunch Machine','machine',['Gymmaskin'],['Bål'],[],'Sitt med ryggen mot dynan och fatta handtagen. Rulla överkroppen framåt och nedåt med magen, inte armarna. Släpp tillbaka långsamt utan att vikterna slår i.'],
  // Elin's band routine from a reel (2026-12-24): on the knees or seated on a chair.
  ['E191','Band External Rotation',null,['Gummiband'],['Axlar'],['Övre rygg'],'Handflatorna uppåt och armbågarna längs sidorna. Dra isär bandet med underarmarna och håll axlarna sänkta.'],
  ['E185','Low Band Pull-Apart',null,['Gummiband'],['Övre rygg'],['Axlar'],'Håll bandet med raka armar framför knäna. Dra isär och för armarna bakåt mot rumpan.'],
  ['E186','Band Pull-Apart Behind Head',null,['Gummiband'],['Övre rygg'],['Axlar'],'Armarna rakt upp med bandet. Dra isär och sänk bandet bakom huvudet. Tillbaka upp.'],
  ['E187','Band Rotation',null,['Gummiband'],['Bröstrygg (rörlighet)'],['Övre rygg'],'Raka armar framåt med bandet. Dra en arm bakåt och följ handen med blicken. Växla.'],
  ['E188','Single-Arm Band Pulldown',null,['Gummiband'],['Övre rygg'],['Axlar'],'Båda armarna rakt upp med bandet. Dra ner en arm i taget och växla.'],
  ['E189','Chest Opener Hands Behind Back',null,[],['Bröst'],['Axlar'],'Knäpp händerna bakom ryggen och lyft bröstet. Håll axlarna låga.'],
  ['E190','Arms Back Stretch',null,[],['Bröst'],['Axlar'],'Armarna rakt ut åt sidorna med handflatorna upp. Stretcha lugnt bakåt.'],
  // Elin's whole-body stretch combo from a reel (2026-12-25): half frog base
  // (one knee bent out to the side, the other leg straight back), three positions.
  ['E192','Half Frog on Hands',null,['Matta'],['Höftböjare (stretch)','Insida lår'],['Säte'],'Ena knät böjt ut åt sidan, andra benet rakt bakåt. Stöd på raka armar och låt höften sjunka mot golvet.'],
  ['E193','Half Frog Thread the Needle',null,['Matta'],['Bröstrygg (rörlighet)'],['Axlar','Rygg','Insida lår'],'I halv groda: trä ena armen in under kroppen och låt axeln och kinden sjunka mot golvet.'],
  ['E194','Half Frog Open Twist',null,['Matta'],['Bröstrygg (rörlighet)','Bröst'],['Höftböjare (stretch)'],'I halv groda: vrid överkroppen upp och lägg dig ner på rygg med armarna ut åt sidorna. Benen ligger kvar.'],
  // World's Greatest Stretch (Elin 2026-12-25), last in Helkroppsstretch på mattan.
  ['E195',"World's Greatest Stretch",null,[],['Höftböjare (stretch)','Bröstrygg (rörlighet)'],['Baksida lår','Säte','Axlar'],'1. Kliv fram i ett djupt utfall med foten utanför handen.\n2. Sänk armbågen mot golvet innanför foten.\n3. Vrid upp och sträck armen mot taket.\n4. Sätt ner handen, räta benen och skjut höften bakåt. Byt sida.'],
  // Elin's seated office exercises (2026-12-24).
  ['E183','Seated Side Stretch',null,['Stol'],['Bål'],['Axlar'],'Sitt rak med armarna sträckta uppåt. Luta lugnt åt ena sidan och sedan åt andra.'],
  ['E184','Seated Trunk Rotation',null,['Stol'],['Bål'],['Rygg'],'Ena handen på knät, den andra bakom dig. Vrid lugnt överkroppen och byt sida.'],
  // Elin's shoulder series from a reel (2026-12-24), done in this order.
  ['E182','Kneeling Shoulder Series',null,['Matta'],['Rygg'],['Axlar'],'Stå på knä med bröstet lågt och ena handen i golvet under axeln. Gör 5–8 lugna repetitioner per arm i varje steg:\n1. Sträck armen långt fram och upp förbi huvudet, och dra den sedan tillbaka med böjd armbåge.\n2. Böj armbågen så att armen bildar ett V, med armbågen ut åt sidan och handen uppåt. Sträck sedan armen upp förbi huvudet och tillbaka till V.\n3. Armen rakt ut åt sidan. Rotera hela armen, med tummen som leder rörelsen.\n4. Lägg handen på ländryggen med handflatan nedåt. För armen framåt tills den pekar rakt fram.\n5. Båda händerna i golvet: rulla axeln i lugna cirklar för att lossa skulderbladet.\nHåll nacken lång och blicken mot golvet.'],
  ['E156','Overhead Arm Stretch',null,[],['Axlar'],['Armar'],'Lyft armarna över huvudet och fatta tag om armbågarna eller händerna. Sträck dig lugnt uppåt utan att svanka. Andas och håll en stund.']
].map(([id,name,weight,equipment_required,primary,secondary,technique])=>({id,name,weight,equipment_required,primary,secondary,technique}));

const techniqueUpdates={
  E001:'Hoppa upp från utfall och byt ben i luften så att du landar med andra benet fram. Landa mjukt med knäna lätt böjda och låt främre knät följa tårna.',
  E002:'Kliv bakåt och snett bakom stödbenet och sänk dig. Håll bäckenet riktat framåt och låt knät följa stödbenets tår. Minska korssteget om knät faller inåt.',
  E003:'Böj stödknät lätt. Håll bäckenet jämnt när du fäller framåt. Räck kortare om foten börjar vobbla.',
  E004:'Ställ dig på ena knät med andra foten fram. Spänn sätet, tippa bäckenet lätt bakåt och för höften framåt tills det sträcker i höftens framsida. Svanka inte.',
  E005:'Tryck arbetsfoten mot väggen. Lyft bäckenet utan att vrida det. Sänk med kontroll.',
  E006:'Böj höft och knän före hoppet. Landa tyst och mjukt. Pausa mellan hoppen om landningen blir ostadig.',
  E007:'Sitt med ena benet framför och det andra bakom dig, båda knäna böjda. För bakre benet fram till skräddarställning. För sedan andra benet bakåt, så att benen har bytt plats.',
  E008:'Böj stödbenet och nudda lätt ut åt sidan med andra foten. Håll vikten på stödbenets hela fot och låt stödknät följa tårna.',
  E009:'Håll bäckenet horisontellt. Räck så långt du kan utan att vrida stödknät. Återgå långsamt.',
  E010:'Håll ländryggen stabil när benen sträcks. Bromsa rullens rörelse. Gör kortare rörelse om bäckenet tippar.',
  E011:'Pressa försiktigt mot klossen. Gå fram med händerna utan att svanka. Vänd medan du kan hålla bålen stabil.',
  E012:'Håll armen vid en höjd där axeln kan vara avslappnad. Lyft knät med stabil bål. Undvik att luta dig mot vikten.',
  E013:'Håll armbågarna mjuka. Stanna innan axlarna dras upp. Sänk hantlarna kontrollerat i varje riktning.',
  E014:'Håll bäckenet jämnt i höftlyftet. Sänk hanteln tills revbenen vill börja lyfta. Andas ut på vägen tillbaka.',
  E015:'Håll vikten stabil ovanför bröstet. Sänk benen bara så långt du kan hålla bäckenet stilla. Andas ut under sänkningen.',
  E016:'Håll knäna strax över golvet. Korta steget om bäckenet börjar vrida sig. Håll axlarna över händerna.',
  E017:'Stöd handen och håll axeln mjuk. Vrid kroppen försiktigt från väggen. Stanna vid en lätt sträckning i bröstet.',
  E018:'Ligg på mage med blicken nedåt och lyft bröstet lätt. Ett varv är ett lyft i Y, ett i T och ett i W. Dra ihop och sänk skulderbladen när armarna lyfts. Håll 1–2 sek och sänk långsamt. Lyft lägre om nacken spänns.',
  E019:'Rulla axlarna i lugna cirklar. Låt armarna hänga avslappnat. Byt riktning utan att spänna nacken.',
  E020:'Ta ett långt steg bakåt och sänk bakre knät mot golvet. Låt främre knät följa tårna. Tryck dig upp genom främre benet och kliv ihop.',
  E021:'Håll hälarna nere under knäböjen. Res dig först och lyft sedan hälarna. Sänk hälarna långsamt.',
  E022:'Ligg på rygg med armarna mot taket och knäna böjda i rät vinkel ovanför höften. Sänk en häl i taget och nudda golvet. Andas ut när hälen sänks och håll ländryggen mot golvet.',
  E023:'Håll höfterna parallella med golvet. Sträck arm och ben långt utan att svanka. Pausa innan du byter sida.',
  E024:'Gå åt sidan i lätt knäböj med bandet runt benen. Behåll ett lätt tryck utåt mot bandet och ta korta jämna steg. Byt håll.',
  E025:'Håll knäna lätt utåt mot bandet. Pressa ner fötterna och lyft höften. Sänk utan att knäna faller in.',
  E026:'Stå vänd mot väggen med underarmarna mot den. Pressa lätt ut mot bandet och glid uppåt. Håll ryggen rak och magen spänd, och gå bara så högt som ryggen kan vara kvar rak.',
  E027:'Håll kroppen i en rak linje mot väggen. För armbågarna snett bakåt. Bromsa på vägen in.',
  E028:'Stå stadigt framför stolen. Sätt dig mjukt utan att falla ned. Res dig med hela foten i golvet.',
  E029:'Stöd handen lätt mot väggen. Lyft hälen utan att fotleden faller åt sidan. Sänk långsamt.',
  E030:'Sitt upprätt med lätt böjda knän. Dra armbågarna bakåt längs sidorna och för ihop skulderbladen. Låt armarna sträckas framåt och skulderbladen glida med en bit, men behåll ryggen rak utan att runda den.',
  E031:'Placera övre ryggen stadigt mot bänken. Pressa genom fötterna. Stanna när höften är rak.',
  E032:'Ställ fötterna höftbrett med tårna lätt utåtvinklade. Låt knäna följa tårnas riktning hela vägen. Sänk till det djup där bäckenet ligger kvar mot ryggstödet. Pressa utan att låsa knäna hårt.',
  E033:'Luta dig lätt bakåt och dra repet mot pannan med armbågarna högt tills händerna är vid öronen. Håll kroppen still och svanka inte. Släpp tillbaka långsamt.',
  E034:'Sitt med fötterna i golvet, tårna rakt under eller strax framför knäna. Håll armbågarna lite under axelhöjd, snett utåt-nedåt. Pressa ut utan att låsa armbågarna och bromsa tillbaka.',
  E035:'Håll bröstkorgen stilla. Dra armbågarna nedåt och håll stången framför dig. Släpp upp kontrollerat.',
  E036:'Håll hantlarna nära benen. Behåll lätt böjda knän. Fäll från höften med neutral rygg.',
  E037:'Lyft hantlarna ut åt sidorna med lätt böjda armbågar. Stanna omkring axelhöjd utan att rycka. Sänk långsamt.',
  E038:'Håll armbågarna intill kroppen. Sträck utan att flytta överarmarna. Bromsa repet tillbaka.',
  E039:'Stå stadigt med sidan mot fästet. Pressa fram utan att vrida bröstkorgen. Andas lugnt när armarna är sträckta.',
  E040:'Ställ dynan så att knät linjerar med maskinens axel. Håll bäckenet mot stödet. Sänk vikten långsamt.',
  E041:'Håll överarmarna nära sidorna. Böj i armbågen utan att svanka. Sänk hanteln med kontroll.',
  E042:'Lyft rumpan och rulla långsamt mellan skulderbladen och nedre revbenen. Sätt sedan ner rumpan och böj mjukt bakåt över rullen med händerna bakom huvudet. Spänn magen så att det är övre delen av ryggen som böjer.',
  E043:'Landa mjukt och håll blicken framåt. Låt armarna pendla. Öka takten gradvis.',
  E044:'Ställ sadeln så att knät är lätt böjt längst ned. Trampa jämnt genom hela varvet. Öka motståndet gradvis.',
  E045:'Tryck först ifrån med benen. Dra handtaget mot de nedre revbenen. För fram händerna innan knäna böjs.',
  E046:'Kliv ut åt sidan och för armarna upp, kliv ihop och sänk dem. Växla sida, mjuka knän och inga hopp.',
  E047:'Håll hela foten i golvet. Låt knäna följa tårna. Vänd där du kan resa dig stadigt.',
  E048:'Håll kroppen i linje från nacke till häl. För armbågarna snett bakåt. Bromsa när bröstet närmar sig väggen.',
  E049:'Pressa jämnt genom båda fötterna. Lyft höften utan att svanka. Sänk bäckenet kontrollerat.',
  E050:'Kliv brett ut åt sidan och böj det knät medan andra benet är rakt. Skjut höften bakåt. Pressa tillbaka genom hela foten.',
  E051:'Lyft knät snett upp mot motsatt armbåge. Håll överkroppen upprätt och andas ut när knät lyfts. Sätt ner foten mjukt innan du växlar.',
  E052:'Kliv ut mjukt utan hopp. Lyft armarna till en bekväm höjd. Kliv ihop innan du byter håll.',
  E053:'Lyft båda hälarna jämnt. Pausa kort på toppen. Sänk utan att fotlederna faller utåt.',
  E054:'Kontrollera att bandet sitter säkert. Dra armbågarna längs sidorna. Släpp fram händerna kontrollerat.',
  E055:'Håll balansen över båda fötterna. Växla lugnt mellan tå- och hällyft. Ta lätt väggstöd vid behov.',
  E056:'Rulla axlarna i mjuka cirklar. Låt armarna hänga. Håll nacken avslappnad.',
  E057:'Öppna armarna till lätt sträckning över bröstet. Spänn magen lätt och svanka inte. Andas lugnt.',
  E058:'Vrid från bröstkorgen. Håll bäckenet riktat framåt. Stanna vid ett bekvämt rörelseomfång.',
  E059:'Stå med jämn vikt på fötterna. Böj åt sidan utan att vrida bröstkorgen. Återgå kontrollerat.',
  E060:'Håll båda fötterna i golvet. Flytta kroppen lugnt över ena benet. Låt knät följa tårna.',
  E061:'Ta ett lugnt sidosteg. Sträck motsatt arm utan att rycka. Kliv ihop innan du växlar.',
  E062:'Ta korta steg så hälen kan landa vid tårna. Håll blicken framåt. Använd väggen som stöd vid behov.',
  E063:'Håll bäckenet riktat framåt. För benet bakåt utan att svanka. Stöd lätt mot väggen om det behövs.',
  E064:'Stå stadigt på stödbenet. Öppna knät åt sidan utan att vrida bäckenet. Sätt ned foten innan du byter.',
  E065:'För höften bakåt med mjuka knän. Håll ryggen lång. Sträck upp genom höften.',
  E066:'Sätt ner hälen lätt framför dig. Sträck motsatt arm i jämn rytm. Håll stödknät mjukt.',
  E067:'Ta ett mjukt sidosteg och sätt tårna lätt bakom. Håll stödknät i tårnas riktning. Sätt foten bredvid om det känns stadigare.',
  E068:'Sätt hela framfoten på trappsteget. Tryck upp genom arbetsbenet. Kliv ned kontrollerat.',
  E069:'Ta ett tillräckligt långt steg bakåt. Låt främre knät följa tårna. Håll hela framfoten i golvet.',
  E070:'Håll stödknät mjukt och bäckenet jämnt. Nudda golvet med den fria foten. Använd väggstöd där balansen kräver det.',
  E071:'Stå mitt på bandet och håll ändarna stadigt. Håll hälarna kvar under knäböjen. Res dig med jämn kontroll.',
  E072:'Håll ryggsäcken nära bröstet. Håll hela foten i golvet. Vänd med knäna i tårnas riktning.',
  E073:'Håll armbågarna intill sidorna med handflatorna uppåt. För händerna utåt utan att lyfta axlarna. Bromsa tillbaka.',
  E074:'Stå rakt från höft till axlar. Pressa händerna fram utan att vrida kroppen. Håll bandfästet stadigt i brösthöjd.',
  E075:'Tryck ner stödbenets hela fot. Håll bäckenet riktat mot golvet. Låt andra benet gå bakåt när höften fälls.',
  E076:'Tryck jämnt genom tåbasen. Håll fotleden stadig. Sänk hälen långsamt.',
  E077:'Stå mitt på bandet. Fäll från höften med lätt böjda knän. Res upp utan att rycka i bandet.',
  E078:'Stå rak och spänn magen. Gå med jämna steg utan att luta åt sidan. Byt hand efter lika lång sträcka.',
  E079:'Kontrollera att bänken är stadig. Håll kroppen rak. För armbågarna snett bakåt och bromsa på vägen ned.'
};

const loadUpdates={E134:'plate',
  E012:'dumbbell',E013:'dumbbell',E014:'dumbbell',E015:'dumbbell',E030:'machine',
  E032:'machine',E033:'machine',E034:'machine',E035:'machine',E036:'dumbbell',
  E037:'dumbbell',E038:'machine',E039:'machine',E040:'machine',E041:'dumbbell',
  E072:'load',E078:'load'
};
const exerciseUpdates={
  E004:{equipment_required:[]},
  E014:{equipment_required:['Hantlar','Matta']},E015:{equipment_required:['Hantlar','Matta']},
  E018:{equipment_required:['Matta']},E022:{equipment_required:['Matta']},E023:{equipment_required:['Matta']},
  E025:{equipment_required:['Miniband','Matta']},
  E027:{name:'Incline Push-up – Wall'},
  E036:{name:'Dumbbell Romanian Deadlift'},
  E049:{equipment_required:['Matta']}
};
const activeSharedNames={E169:'Armsvingar',E170:'Armsvingar från sida till sida',E171:'Vridning med lösa armar',E172:'Framåtfällning med armsving',E173:'Mjuka studsar',
  E036:'Rumänska marklyft med hantlar',E043:'Gång eller marsch',
  E084:'Knäböj med hantel framför bröstet',E088:'Uppsteg med hantlar',E092:'Axelpress med hantlar',
  E111:'Stående rodd med hantlar',E119:'Knälyft i marsch'
};
const exerciseCategories={
  E157:'cardio',E158:'cardio',E162:'balance',
  E001:'power',E003:'balance',E004:'mobility',E006:'power',E007:'mobility',E009:'balance',
  E017:'mobility',E019:'mobility',E042:'mobility',E043:'cardio',E044:'cardio',E045:'cardio',E046:'cardio',
  E051:'cardio',E052:'cardio',E055:'mobility',E056:'mobility',E057:'mobility',E058:'mobility',E059:'mobility',
  E060:'balance',E061:'cardio',E062:'balance',E064:'mobility',E066:'cardio',E067:'cardio',E070:'balance',
  E106:'power',E107:'conditioning',E143:'power',
  E112:'mobility',E113:'cardio',E114:'mobility',E115:'mobility',E116:'mobility',E117:'mobility',
  E118:'mobility',E119:'cardio',E120:'mobility',E121:'mobility',E122:'mobility',E123:'mobility',
  E124:'mobility',E125:'mobility',E126:'mobility',
  E178:'mobility',E179:'mobility',E183:'mobility',E184:'mobility',E187:'mobility',E189:'mobility',E190:'mobility',E192:'mobility',E193:'mobility',E194:'mobility',E195:'mobility',
  E169:'mobility',E170:'mobility',E171:'mobility',E172:'mobility',E173:'mobility',
  E127:'power',E128:'power',E131:'power',
  E148:'mobility',E149:'mobility',E150:'mobility',E151:'mobility',E152:'mobility',
  E154:'mobility',E155:'mobility',E156:'mobility'
};
// {Eid} becomes a link that opens the exercise and lets you swap to it.
const technicalAlternatives={
  E080:'{E031} eller höftlyft på golvet.',
  E081:'Stillastående utfall med båda fötterna kvar i golvet, eller {E165}.',
  E083:'{E084} eller {E032}.',
  E085:'{E036}, med kortare rörelse vid behov.',
  E088:'Uppsteg utan hantlar eller {E020} nära stöd.',
  E090:'{E109} eller {E034}.',
  E093:'{E092} eller {E108}.',
  E095:'{E030} eller {E094} med stöd.',
  E096:'{E097} eller {E035}.',
  E104:'{E022}.',
  E106:'{E036} i lugnt tempo.',
  E107:'{E044} med samma arbetstid och vila.',
  E127:'{E006} eller {E088}.',
  E128:'{E093} eller {E092}.',
  E129:'{E084}.',
  E130:'Dips med fötterna i golvet eller {E038}.',
  E131:'{E106}.',
  E132:'Armhävning på knä, mot en bänk eller {E027}.',
  E133:'{E106} eller {E080}.',
  E134:'Höftlyft på golvet eller {E031}.',
  E135:'{E036}.',
  E136:'{E033}.',
  E137:'{E084}.',
  E138:'{E030} eller {E094}.',
  E139:'{E092}.',
  E140:'{E022}.',
  E141:'{E085} eller {E036}.',
  E142:'Axelpress med en hantel eller {E092}.',
  E143:'{E106}.',
  E144:'{E030}.',
  E145:'Russian twist utan vikt.',
  E146:'{E148} eller {E036}.',
  E147:'Väggsittning utan boll.',
  E153:'{E165}.'
};
// New exercises and passes wait for their pictures: hidden from the library and
// the passbank until the images are approved and installed (Elin 2026-12-15).
// Which profiles the newest exercises are meant for (see AGENTS.md); the
// library lists them under the profile's own exercises.
const plannedProfileExercises={
  female:["E175","E176","E177","E178","E179","E180","E183","E184","E185","E186","E187","E188","E189","E190","E073","E192","E193","E194","E195"],
  male:["E175","E177","E178","E179","E180","E181","E183","E184","E185","E186","E187","E188","E189","E190","E073","E192","E193","E194","E195"],
  sculpt:["E175","E176","E177","E178","E179","E180","E181","E183","E184","E185","E186","E187","E188","E189","E190","E073","E192","E193","E194","E195"],
  performance:["E176","E177","E178","E179","E181","E183","E184","E185","E186","E187","E188","E189","E190","E073","E192","E193","E194","E195"]
  ,"active-life":["E185","E186","E187","E188","E189","E190","E073"]
};
// Elin 2026-12-24: exercises without pictures are shown with "Bild kommer snart" instead of hidden.
// Paused exercises are hidden too (Elin 2026-12-24: Skuldserie på knä paused).
const exercisesAwaitingImages=new Set(["E182"]);
// Replaced exercises kept only so old history still shows them (Elin 2026-12-21: E116 = E171).
const retiredExercises=new Set(["E116","E113","E191"]);

const additionalPasses=[
  {id:'P072',name:'Full Body – Hantlar',maleOnly:true,place:'Gym'},
  {id:'P073',name:'Styrka & kondition – cykel',maleOnly:true,place:'Gym'},
  {id:'P078',name:'Full Body – Skivstång',maleOnly:true,place:'Gym',stepTwo:true},
  {id:'P079',name:'Full Body – Fria vikter',maleOnly:true,place:'Gym'},
  {id:'P084',name:'Mobility & Core',maleOnly:true,place:'Hemma',plan:'Lugnt pass för stela höfter, bröstrygg och axlar, med bålstabilitet.'},
  {id:'P095',name:'Helkropp vid stolen',maleOnly:true,place:'Hemma',plan:'Ett lugnt pass på stående fot. Ställ en stadig stol mot väggen och ta fram ett miniband.'},
  {id:'P096',name:'Helkropp – rygg & armar',maleOnly:true,place:'Hemma',plan:'Extra fokus på dragstyrka. Börja med ett lätt miniband och håll överkroppen stilla när du drar.'},
  {id:'P097',name:'Helkropp – baksida & balans',maleOnly:true,place:'Hemma',plan:'Träna ett ben i taget med en vägg som stöd. Du behöver inga träningsredskap.'},
  {id:'P098',name:'Helkropp – styrka med miniband',maleOnly:true,place:'Hemma',stepTwo:true,plan:'Ett längre pass med både press och drag. Ta fram ett miniband och lämna plats vid en vägg.'},
  {id:'P099',name:'Rygg, axlar & armar',maleOnly:true,place:'Hemma',plan:'Ett kort överkroppspass med miniband. Varva drag och press och avsluta med armarna.'},
  {id:'P090',name:'Kom igång hemma',maleOnly:true,place:'Hemma',plan:'Ett kort helkroppspass utan redskap. Gör gärna armhävningarna på knä.'},
  {id:'P091',name:'Helkropp utan redskap',maleOnly:true,place:'Hemma',plan:'Träna ben, bröst, rygg och bål med kroppsvikten.'},
  {id:'P092',name:'Överkropp & bål hemma',maleOnly:true,place:'Hemma',plan:'Varva armhävningar och ryggövningar med stabilitet för bålen. Inga redskap behövs.'},
  {id:'P093',name:'Ben & säte hemma',maleOnly:true,place:'Hemma',plan:'Styrka och balans för ben och säte utan redskap.'},
  {id:'P094',name:'Styrka & puls hemma',maleOnly:true,place:'Hemma',plan:'Höj pulsen med marsch och sidosteg mellan styrkeövningarna. Utan hopp eller redskap.'},
  {id:'P085',name:'Full Body – Home with Miniband',maleOnly:true,place:'Hemma',plan:'Helkropp hemma med kroppsvikt och ett miniband.'},
  {id:'P080',name:'Full Body – Glutes & Back',profileOnly:'sculpt',place:'Gym',plan:'Helkropp med extra fokus på säte, rygg och axlar.'},
  {id:'P081',name:'Full Body – Cables & Machines',profileOnly:'sculpt',place:'Gym',plan:'Helkropp i kabel och maskiner, lätt att ställa in och variera.'},
  {id:'P082',name:'Full Body – Heavy Lifts',profileOnly:'performance',place:'Gym',plan:'Tunga baslyft för hela kroppen med lång vila.'},
  {id:'P083',name:'Full Body – Power & Speed',profileOnly:'performance',place:'Gym',plan:'Explosivitet, styrka och bärövningar i ett helkroppspass.'},
  {id:'P086',name:'Full Body – Strength & Rotation',place:'Gym',warmupRoutine:'U012',plan:'Helkropp med ben, rygg och bröst, och bålrotation på slutet. Uppvärmning med stav.'},
  {id:'P074',name:'Stark med hantlar',profileOnly:'active-life',place:'Hemma',category:'Stark hela livet'},
  {id:'P075',name:'Glad helkroppsgympa',profileOnly:'active-life',place:'Hemma',category:'Aktiv hemmagympa'},
  {id:'P076',name:'Trappor och starka ben',profileOnly:'active-life',place:'Hemma',category:'Stark hela livet'},
  {id:'P077',name:'Promenad med tempoväxling',profileOnly:'active-life',place:'Utomhus',category:'Aktiv hemmagympa'},
  // Fun passes that still feel like training (Elin 2026-12-19)
  {id:'P087',name:'Boxning & balans',profileOnly:'active-life',place:'Hemma',category:'Aktiv hemmagympa',plan:'Skuggboxning ger puls och stärker axlar och bål, varvat med benstyrka och balans.'},
  {id:'P088',name:'Parkpasset',profileOnly:'active-life',place:'Utomhus',category:'Aktiv hemmagympa',plan:'Rask promenad med styrkestationer vid en parkbänk.'},
  {id:'P089',name:'Dans & puls',profileOnly:'active-life',place:'Hemma',category:'Aktiv hemmagympa',plan:'Rytmiska steg och armrörelser till musik du gillar. Höjer pulsen och tränar koordinationen.'}
];
const planChanges={
  P038:{name:'Överkropp, bål & ben',englishName:'Upper Body, Core & Legs'},
  P027:{name:'Helkropp – bröst & rygg',englishName:'Full Body – Chest & Back'}, P028:{name:'Helkropp – axlar & armar',englishName:'Full Body – Shoulders & Arms'},
  P046:{name:'Ben – styrka',englishName:'Legs – Strength'},P047:{name:'Överkropp – styrka',englishName:'Upper Body – Strength'},P051:{name:'Underkropp – baksida',englishName:'Lower Body – Posterior Chain'},
  P034:{supersets:[['E100','E038']]},P035:{supersets:[['E033','E039']]},P041:{name:'Axlar, armar & ben',englishName:'Shoulders, Arms & Legs',supersets:[['E099','E038']]},
  P053:{supersets:[['E098','E099']]},
  P080:{supersets:[['E136','E089']]},P081:{supersets:[['E087','E100']]},P083:{supersets:[['E106','E101']]},P086:{supersets:[['E109','E094'],['E145','E015']]}
};
// Varje rad anger övnings-ID, arbetsset, rekommenderad dos, vila och vid behov arbetstid i sekunder.
const revisedPrograms={
  // Balance
  P008:{focus:"full",warmup:8,exercises:[
    ["E080",3,"10–15",90,null],["E041",3,"10–12",60,null],
    ["E037",2,"12–15",60],["E030",3,"8–12",90,null],
    ["E033",3,"12–15",75,null],["E032",3,"8–12",120,null],
    ["E029",2,"10–15 per ben",60,null]
  ]},
  P009:{focus:"full",warmup:9,exercises:[
    ["E036",3,"6–10",150],["E109",3,"8–12",90],
    ["E037",2,"12–15",60],["E086",3,"8–10 per ben",90],
    ["E035",3,"8–12",90],["E033",2,"12–15",60],
    ["E039",2,"8–12 per sida",45]
  ]},
  P010:{focus:"full",warmup:8,exercises:[
    ["E094",3,"8–12 per sida",90],["E041",2,"10–15",60],
    ["E031",3,"10–15",90],["E032",3,"8–12",120],
    ["E034",3,"8–12",90],["E040",2,"10–14",75],
    ["E023",2,"6–8 per sida",45]
  ]},
  P011:{focus:"full",warmup:9,exercises:[
    ["E084",3,"8–12",120,null],["E036",3,"8–10",120,null],
    ["E092",2,"8–10",75,null],["E094",2,"8–10 per sida",75],
    ["E035",3,"8–12",90,null],["E039",2,"8–12 per sida",60,null],
    ["E029",3,"10–15 per ben",60,null]
  ]},
  P012:{focus:"upper",warmup:8,exercises:[
    ["E094",3,"8–12 per sida",90],["E091",3,"8–12",90],
    ["E092",3,"8–12",90],["E108",2,"8–12",90],
    ["E033",3,"12–15",75],["E039",2,"8–12 per sida",60],
    ["E022",2,"6–8 per sida",45]
  ]},
  P013:{focus:"full",warmup:6,exercises:[
    ["E031",2,"10–15",60],["E032",3,"8–12",90],
    ["E034",3,"8–12",90],["E035",3,"8–12",90],
    ["E023",2,"6–8 per sida",45]
  ]},
  P014:{focus:"full",warmup:5,exercises:[
    ["E028",3,"10–15",60],["E025",3,"12–16",60],
    ["E110",3,"10–15",45],["E027",3,"8–15",60],
    ["E029",2,"10–15 per ben",45],["E163",2,"8–10 per arm",30]
  ]},
  P015:{focus:"full",warmup:5,exercises:[
    ["E005",3,"8–12 per ben",45],["E024",2,"10–12 steg per sida",45],
    ["E018",2,"5 varv",60],["E023",2,"6–8 per sida",45],
    ["E011",3,"6–10",45],["E042",2,"6 lugna repetitioner",30]
  ]},
  P016:{focus:"full",warmup:5,exercises:[
    ["E020",3,"8–12 per ben",60],["E003",2,"6–10 per ben",45],
    ["E163",3,"8–10 per arm",60],["E029",2,"10–15 per ben",45],
    ["E026",3,"8–12",45]
  ]},
  P017:{focus:"full",warmup:5,exercises:[
    ["E021",3,"10–14",60],["E005",2,"8–12 per ben",45],
    ["E027",2,"8–14",60],["E110",2,"10–14",45],
    ["E168",2,"6–10",60],["E022",2,"6–8 per sida",30]
  ]},
  P018:{focus:"full",warmup:3,exercises:[
    ["E028",2,"10–15",45],["E025",2,"12–15",45],
    ["E110",2,"10–15",45],["E163",2,"8–10 per arm",45]
  ]},
  P019:{focus:"full",warmup:5,revision:"1224c",previous:["E020","E025","E026","E182","E027","E029","E163"],exercises:[
    ["E020",3,"6–10 per ben med lugn sänkning",60],["E025",3,"10–14 med paus på toppen",60],
    ["E026",2,"8–12",45],["E027",3,"8–12",60],
    ["E029",2,"10–12 per ben",45],["E163",2,"8–10 per arm",45]
  ]},
  P020:{focus:"lower",warmup:5,exercises:[
    ["E020",3,"8–10 per ben",60],["E025",3,"12–16",60],
    ["E168",2,"6–10",60],["E022",2,"6–10 per sida",45],
    ["E105",2,"20–30 sek per sida",45]
  ]},
  P021:{focus:"upper",warmup:4,exercises:[
    ["E027",3,"8–12",60],["E163",3,"8–10 per arm",45],
    ["E110",3,"10–15",45],["E018",2,"5 varv",60],
    ["E017",2,"25 sek per sida",30]
  ]},
  P022:{focus:"lower",warmup:5,exercises:[
    ["E024",3,"8–12 steg per sida",45],["E009",2,"20–30 sek per ben",45],
    ["E003",3,"6–10 per ben",45],["E008",3,"8–12 per ben",45],
    ["E029",2,"10–15 per ben",45]
  ]},
  P023:{focus:"core",warmup:4,exercises:[
    ["E022",3,"6–10 per sida",45],["E023",2,"6–8 per sida",45],
    ["E105",2,"20 sek per sida",45],["E011",3,"6–10",45],
    ["E010",3,"6–10",45]
  ]},
  P024:{focus:"recovery",warmup:3,exercises:[
    ["E004",2,"25 sek per sida",20],["E007",2,"6–8 per sida",20],
    ["E042",2,"6 lugna repetitioner",20],["E017",2,"25 sek per sida",20]
  ]},
  P025:{focus:"recovery",warmup:0,exercises:[
    ["E019",1,"6 cirklar åt varje håll",15,35],["E017",1,"30 sek per sida",15,70],
    ["E028",2,"8 lugna repetitioner",30,30]
  ]},
  // Build Up
  P026:{focus:"full",warmup:7,restart:true,exercises:[
    ["E032",2,"8–12",90],["E034",2,"8–12",90],
    ["E040",2,"10–15",75],["E030",2,"8–12",90],
    ["E022",2,"6–8 per sida",45]
  ]},
  P027:{focus:"full",warmup:8,revision:"1224b",previous:["E091","E088","E030","E035","E038","E105"],exercises:[
    ["E091",3,"8–12",90,null],["E088",3,"8–10 per ben",105,null],
    ["E030",3,"8–12",90,null],["E035",3,"8–12",90,null],
    ["E038",2,"10–15",75,null],["E181",2,"10–15",60,null],
    ["E105",2,"25 sek per sida",60,null]
  ]},
  P028:{focus:"full",warmup:8,exercises:[
    ["E036",3,"8–12",120],["E094",3,"8–12 per sida",90],
    ["E099",2,"10–15",60],["E084",3,"8–12",120],
    ["E092",3,"8–12",90],["E038",2,"10–15",60]
  ]},
  P029:{focus:"full",warmup:9,exercises:[
    ["E084",3,"8–12",120],["E036",3,"8–12",120],
    ["E035",3,"8–12",90],["E039",2,"8–12 per sida",60],
    ["E132",3,"6–12",90],["E029",2,"10–15 per ben",60]
  ]},
  P030:{focus:"full",warmup:8,exercises:[
    ["E109",3,"8–12",90],["E037",2,"12–15",60],
    ["E041",2,"10–15",60],["E032",3,"8–12",120],
    ["E040",3,"10–15",90],["E030",3,"8–12",90],
    ["E023",2,"6–8 per sida",45]
  ]},
  P031:{focus:"full",warmup:6,exercises:[
    ["E036",2,"8–12",90],["E084",2,"8–12",90],
    ["E109",2,"8–12",90],["E035",2,"8–12",90],
    ["E023",2,"6–8 per sida",45]
  ]},
  // Sculpt
  P032:{focus:"lower",warmup:10,exercises:[
    ["E080",4,"6–8",150],["E082",3,"6–10",150],
    ["E081",2,"8–10 / ben",105],["E040",3,"10–15",75],
    ["E133",3,"12–15",75],["E105",2,"25–40 s / sida",45]
  ]},
  P033:{focus:"lower",warmup:8,exercises:[
    ["E084",3,"8–12",105],["E086",3,"8–10 / ben",90],
    ["E174",3,"10–15",60],["E032",3,"10–12",120],
    ["E040",2,"10–12",60],["E029",3,"10–15 / ben",60]
  ]},
  P034:{focus:"upper",warmup:8,revision:"1224b",previous:["E091","E094","E099","E035","E100","E038","E103"],exercises:[
    ["E091",3,"6–10",120],["E094",3,"8–12 / sida",90],
    ["E099",2,"10–15",60],["E035",3,"8–12",90],
    ["E100",3,"12–18 / arm",60],["E038",3,"10–15",60],
    ["E181",2,"10–15",60]
  ]},
  P035:{focus:"upper",warmup:8,exercises:[
    ["E095",3,"6–10",150],["E092",3,"8–12",90],
    ["E035",3,"8–12",90],["E033",2,"12–16",60],
    ["E082",3,"8–10",120],["E039",2,"8–12 / sida",60],
    ["E132",3,"6–12",90]
  ]},
  P036:{focus:"full",warmup:10,exercises:[
    ["E083",3,"5–8",180],["E090",3,"6–10",150],
    ["E031",3,"10–15",75],["E030",3,"8–12",90],
    ["E037",2,"12–18",60],["E102",2,"20–30 m / sida",60]
  ]},
  P037:{focus:"lower",warmup:8,exercises:[
    ["E080",3,"8–12",120],["E088",3,"8–10 / ben",90],
    ["E135",3,"8–10 / ben",90],["E084",2,"10–12",75],
    ["E089",2,"15–20",60],["E134",3,"10–15",75],
    ["E040",2,"10–12",60]
  ]},
  P038:{focus:"full",warmup:8,exercises:[
    ["E091",2,"8–12",75],["E094",3,"8–12 per sida",90],
    ["E037",2,"12–16",60],["E081",3,"8–10 per ben",90],
    ["E097",3,"6–10",105],["E033",3,"12–16",75],
    ["E104",2,"6–12",60],["E022",2,"6–10 / sida",45]
  ]},
  P039:{focus:"lower",warmup:9,exercises:[
    ["E106",3,"10–15",90],["E088",3,"8–10 per ben",75],
    ["E081",3,"8–10 / ben",105],["E101",3,"25–40 m",75],
    ["E032",3,"8–12",120],["E029",2,"12–16 / ben",60]
  ]},
  P040:{focus:"full",warmup:6,exercises:[
    ["E084",3,"8–12",90],["E091",3,"8–12",90],
    ["E030",3,"8–12",90],["E039",2,"8–10 / sida",45]
  ]},
  P041:{focus:"full",warmup:7,exercises:[
    ["E092",3,"6–10",120],["E109",2,"8–12",90],
    ["E099",3,"10–15",75],["E038",3,"10–15",75],
    ["E086",3,"10 per ben",75],["E100",3,"12–18 / arm",60],
    ["E136",3,"12–15",60]
  ]},
  P042:{focus:"full",warmup:8,finisher:["E044",10,"Jämnt tempo där du kan prata"],exercises:[
    ["E084",3,"10–12",75],["E091",3,"8–12",90],
    ["E094",3,"8–12 / sida",90],["E107",3,"15–20 m",90]
  ]},
  P043:{focus:"recovery",warmup:5,exercises:[
    ["E042",2,"5–8 lugna repetitioner",30],["E004",2,"25–35 s / sida",30],
    ["E017",2,"25–35 s / sida",30],["E022",2,"6–8 / sida",45],
    ["E023",2,"6–8 / sida",45]
  ]},
  // Performance
  P044:{focus:"upper",warmup:10,exercises:[
    ["E090",4,"4–6",180],["E093",3,"5–8",150],
    ["E091",2,"8–12",105],["E101",2,"25–35 m",90,45],
    ["E130",3,"6–10",105],["E100",2,"12–18 / arm",60],
    ["E039",2,"8–10 per sida",60]
  ]},
  P045:{focus:"upper",warmup:9,revision:"1224b",previous:["E095","E096","E094","E099","E101","E035","E033","E105"],exercises:[
    ["E095",3,"6–8",150],["E096",3,"4–8",135],
    ["E094",2,"8–12 / sida",90],["E099",2,"8–12",75],
    ["E101",2,"25–35 m",75],["E035",3,"8–10",135],
    ["E033",2,"12–16",60],["E181",2,"10–12",60],
    ["E105",2,"25–35 sek per sida",45]
  ]},
  P046:{focus:"lower",warmup:10,exercises:[
    ["E083",4,"4–6",180],["E032",3,"8–10",90],
    ["E086",2,"8–10 / ben",105],["E040",2,"10–15",75],
    ["E029",3,"10–15 / ben",60],["E174",3,"10–12",60]
  ]},
  P047:{focus:"upper",warmup:9,exercises:[
    ["E090",3,"5–8",150,null],["E091",3,"8–12",105,null],
    ["E095",3,"6–8",150,null],["E092",3,"6–10",150],
    ["E098",2,"12–15",75,null],["E035",3,"8–12",105,null],
    ["E038",2,"10–15",75]
  ]},
  P048:{focus:"upper",warmup:8,exercises:[
    ["E092",3,"6–10",135],["E109",3,"8–12",120],
    ["E037",3,"12–18",75],["E099",3,"8–12",75],
    ["E038",3,"10–15",75],["E033",3,"12–16",90],
    ["E103",2,"10–15",60],["E039",2,"8–10 per sida",75]
  ]},
  P049:{focus:"full",warmup:11,exercises:[
    ["E085",3,"3–5",180],["E090",3,"5–8",150],
    ["E094",3,"8–10 / sida",105],["E081",3,"8–10 / ben",105],
    ["E128",2,"4–6",150],["E102",2,"20–30 m / sida",75],
    ["E096",3,"5–8",150]
  ]},
  P050:{focus:"full",warmup:9,exercises:[
    ["E127",3,"3–5",90],["E129",3,"4–6",180],
    ["E088",3,"6–10 / ben",105],["E101",2,"25–35 m",75],
    ["E096",3,"5–8",105],["E104",2,"6–10",60],
    ["E107",3,"15–25 m",90,45]
  ]},
  P051:{focus:"lower",warmup:9,exercises:[
    ["E084",3,"8–10",90],["E082",3,"6–8",150],
    ["E040",3,"10–12",75],["E081",2,"8–10 / ben",105],
    ["E135",3,"8 per ben",75],["E029",2,"8–12 per ben",75],
    ["E102",2,"20–30 m / sida",75]
  ]},
  P052:{focus:"full",warmup:6,exercises:[
    ["E084",3,"8–12",90],["E092",3,"8–12",90],
    ["E035",3,"8–12",90],["E103",2,"10–15",60]
  ]},
  P053:{focus:"upper",warmup:9,exercises:[
    ["E091",3,"8–12",120,null],["E094",3,"8–12 per sida",105,null],
    ["E092",3,"8–12",120],["E098",2,"12–15",75,null],
    ["E099",2,"10–15",60,null],["E096",3,"6–10",105,null],
    ["E100",2,"12–18 / arm",60,null],["E130",2,"8–12",90]
  ]},
  P054:{focus:"full",warmup:9,finisher:["E045",8,"Lugn rodd efter släddragen"],exercises:[
    ["E106",3,"8–10",90],["E128",3,"5–6",150],
    ["E086",3,"8–10 / ben",105],["E131",3,"5 / arm",90],
    ["E107",3,"15–25 m",90]
  ]},
  P055:{focus:"recovery",warmup:5,exercises:[
    ["E042",2,"5–8 lugna repetitioner",30],["E004",2,"25–35 s / sida",30],
    ["E017",2,"25–35 s / sida",30],["E023",2,"6–8 / sida",45],
    ["E105",2,"20–30 s / sida",45]
  ]},
  // Build Up – nya pass
  P072:{focus:"full",warmup:9,exercises:[
    ["E084",3,"8–12",120],["E036",3,"8–12",120],
    ["E109",3,"8–12",90],["E094",3,"8–12 per sida",90],
    ["E092",2,"8–12",90],["E101",2,"25–35 m",75,45],
    ["E105",2,"20–30 sek per sida",45]
  ]},
  P073:{focus:"full",warmup:7,finisher:["E044",12,"3 min lugnt, sedan 3 varv med 2 min jämnt och 1 min lugnt"],exercises:[
    ["E036",2,"8–12",90,null],["E032",3,"8–12",105,null],
    ["E132",3,"6–12",90,null],["E030",3,"8–12",90,null],
    ["E022",2,"8–10 per sida",45,null]
  ]},
  P078:{focus:"full",warmup:9,setup:"Steg 2 när maskinpassen känns trygga. Börja med lätt stång och öka när alla set går jämnt.",exercises:[
    ["E083",3,"6–10",150],["E090",3,"6–10",150],
    ["E095",3,"8–10",120],["E082",2,"8–10",120],
    ["E101",2,"25–35 m",75,45],["E105",2,"20–30 sek per sida",45]
  ]},
  P079:{focus:"full",warmup:8,exercises:[
    ["E106",3,"10–15",90],["E086",2,"8–10 / ben",105],
    ["E132",3,"6–12",90],["E094",3,"8–12 per sida",90],
    ["E092",2,"8–12",90],["E102",2,"20–30 m / sida",75]
  ]},
  // Build Up – rörlighet och hemmapass (2026-12-15)
  P084:{focus:"recovery",warmup:0,exercises:[
    ["E122",2,"8 lugna repetitioner",15],["E120",2,"5 per sida",15],
    ["E023",2,"8 per sida",20],["E022",2,"8 per sida",20],
    ["E105",2,"20–30 sek per sida",20],
    ["E004",1,"30 sek per sida",0],["E017",1,"30 sek",0,30],
    ["E124",1,"45 sek per sida",0]
  ]},
  // Build Up at home. No equipment needed, including for the floor exercises.
  P095:{focus:"full",restart:true,warmup:0,exercises:[
    ["E028",2,"8–12",45],["E132",2,"5–10",60],["E110",2,"8–12",45],
    ["E003",2,"5 per ben",45],["E029",2,"6–8 per ben",45]
  ]},
  P096:{focus:"full",warmup:0,exercises:[
    ["E020",2,"6–8 per ben",45],["E163",3,"6–8 per arm",45],
    ["E164",2,"8–10 per arm",45],["E132",2,"5–10",60],
    ["E168",3,"6–10",60],["E166",2,"6–10",60]
  ]},
  P097:{focus:"full",warmup:0,exercises:[
    ["E168",2,"6–10",60],["E029",2,"8–10 per ben",45],
    ["E166",3,"6–10",60],["E005",2,"6–8 per ben",60],
    ["E163",3,"8 per arm",45],["E105",2,"15–25 sek per sida",45]
  ]},
  P098:{focus:"full",warmup:0,exercises:[
    ["E021",3,"10–12",45],["E163",3,"8–10 per arm",60],
    ["E166",3,"6–10",60],["E005",3,"6–8 per ben",60],
    ["E110",2,"10–15",45],["E016",2,"6–8 per sida",45]
  ]},
  P099:{focus:"upper",warmup:0,exercises:[
    ["E026",2,"8–10",30],["E163",2,"6–8 per arm",45],
    ["E167",2,"5–8",60],["E164",2,"6–8 per arm",45]
  ]},
  P090:{focus:"full",restart:true,optionalMat:true,warmup:0,exercises:[
    ["E021",2,"8–10",60],["E132",2,"4–8",75],["E018",2,"3 varv",60],
    ["E023",2,"6 per sida",60],["E022",2,"6 per sida",60]
  ]},
  P091:{focus:"full",optionalMat:true,warmup:0,exercises:[
    ["E020",3,"8 per ben",45],["E132",3,"6–10",60],["E021",3,"10–12",45],
    ["E018",3,"3 varv",45],["E016",2,"6 per sida",45],["E167",2,"5–8",60]
  ]},
  P092:{focus:"upper",optionalMat:true,warmup:0,exercises:[
    ["E166",3,"6–10",60],["E163",3,"8–10 per arm",45],["E167",2,"5–8",60],
    ["E023",2,"6 per sida",45],["E105",2,"20 sek per sida",45]
  ]},
  P093:{focus:"lower",optionalMat:true,warmup:0,exercises:[
    ["E165",3,"8 per ben",60],["E020",3,"8 per ben",45],["E008",2,"8 per sida",45],
    ["E168",3,"6–10",60],["E002",2,"8 per ben",45]
  ]},
  P094:{focus:"full",optionalMat:true,warmup:0,rounds:3,exercises:[
    ["E119",1,"45 sek",15],["E021",1,"10–12",15],["E163",1,"8 per arm",15],
    ["E020",1,"6 per ben",20],["E132",1,"5–8",20],["E016",1,"20 sek",30]
  ]},
  P085:{focus:"full",warmup:3,exercises:[
    ["E020",3,"8–10 per ben",60],["E132",3,"6–12",60],
    ["E025",2,"12–15",45],["E110",2,"12–15",45],
    ["E168",2,"6–10",60,40],["E166",2,"6–10",60],
    ["E105",2,"20–30 sek per sida",30]
  ]},
  // Sculpt och Performance – fler helkroppspass (2026-12-15)
  P080:{focus:"full",warmup:8,exercises:[
    ["E080",4,"8–12",120],["E138",3,"10–12",90],
    ["E137",3,"10–12",90],["E139",3,"8–12",90],
    ["E136",2,"12–15",0],["E086",2,"10 per ben",75],
    ["E102",2,"20–30 m / sida",60]
  ]},
  // Elin's gym photos (2026-12-19)
  P086:{focus:"full",warmup:6,exercises:[
    ["E032",3,"10–12",120],["E146",3,"10–12",90],
    ["E040",3,"10–12",75],["E153",3,"8–10 / ben",75],
    ["E109",3,"8–12",0],["E094",3,"10–12 / arm",75],
    ["E147",2,"30–45 sek",45],
    ["E145",2,"10–12 / sida",0],["E015",2,"10–12",60]
  ]},
  P081:{focus:"full",warmup:8,exercises:[
    ["E032",3,"10–12",120],["E035",3,"10–12",90],
    ["E133",3,"12–15",75],["E034",3,"8–12",90],
    ["E087",2,"12–15 / ben",0],["E100",2,"12–15 / arm",60],
    ["E103",2,"12–15",60]
  ]},
  P082:{focus:"full",warmup:10,exercises:[
    ["E141",4,"4–6",180],["E090",4,"4–6",180],
    ["E096",3,"5–8",120],["E081",3,"6–8 / ben",120],
    ["E140",3,"6–10",75]
  ]},
  P083:{focus:"full",warmup:10,exercises:[
    ["E143",4,"5",75],["E129",3,"5–8",150],
    ["E142",3,"6–10 / arm",90],["E144",3,"8–12",90],
    ["E106",3,"12–15",0],["E086",3,"8 per ben",75,40]
  ]},
  // Active Life – nya pass
  P074:{focus:"full",warmup:6,setup:"Välj hantlar du kan kontrollera. Öka lite när övre delen av repetitionsintervallet går jämnt i alla set.",exercises:[
    ["E084",3,"8–12",90],["E036",3,"8–12",90],
    ["E111",3,"8–12",90],["E092",2,"8–12",75],
    ["E053",2,"12–15",60]
  ]},
  P075:{focus:"full",warmup:4,rounds:3,setup:"Gör övningarna i följd. Börja i lugn rytm och ge armarna större rörelse när stegen sitter.",exercises:[
    ["E052",1,"45 sek",25,45],["E047",1,"10–12",25,40],
    ["E157",1,"40 sek",25,40],["E048",1,"8–12",25,35],
    ["E067",1,"40 sek",45,40]
  ]},
  P076:{focus:"lower",warmup:6,setup:"Välj ett lågt, stadigt trappsteg. Ett räcke eller en vägg får ge lätt stöd för balansen.",exercises:[
    ["E068",3,"8–10 per ben",75],["E069",2,"6–10 per ben",75],
    ["E070",2,"5 fotisättningar per ben",45],["E053",2,"10–15 repetitioner",45],
    ["E088",2,"6–8 per ben",75]
  ]},
  P087:{focus:"full",warmup:4,rounds:2,setup:"Gör övningarna i följd. Vila 20 sek mellan övningarna och 60 sek mellan varven. Slå lugnt första varvet och öka takten när du är varm. Ha en vägg eller stol nära för balansövningarna.",exercises:[
    ["E157",1,"60 sek",20,60],["E159",1,"10–12",20,40],
    ["E160",1,"6 drag à 5 sek",20,45],["E067",1,"40 sek",20,40],
    ["E162",1,"10 + 10 steg",20,40],["E070",1,"5 fotisättningar per ben",60,45]
  ]},
  P088:{focus:"full",warmup:5,rounds:3,setup:"Promenera raskt 3 minuter före varje varv. Gör sedan stationerna vid en stadig parkbänk. Vila 20 sek mellan stationerna.",exercises:[
    ["E043",1,"3 min rask gång",20,180],["E159",1,"10–12 från bänken",20,40],
    ["E068",1,"8 per ben upp på bänken",20,50],["E048",1,"8–12 mot bänkens rygg",20,35],
    ["E053",1,"12–15",20,35]
  ]},
  P089:{focus:"cardio",warmup:3,rounds:3,setup:"Sätt på musik du gillar och följ takten. Gör övningarna i följd utan paus och vila 45 sek mellan varven. Gör rörelserna större när du är varm.",exercises:[
    ["E052",1,"45 sek",0,45],["E119",1,"40 sek",0,40],
    ["E066",1,"40 sek",0,40],["E157",1,"40 sek",0,40],
    ["E067",1,"40 sek",0,40],["E173",1,"30 sek",45,30]
  ]},
  P077:{focus:"cardio",warmup:4,setup:"Promenera i lugnt tempo först och avsluta lugnt. Under de raskare delarna ska du fortfarande kunna prata i korta meningar.",rounds:8,cooldown:4,exercises:[
    ["E043",1,"90 sek rask gång",60,90]
  ]},
};

function revisedExercise(exercise){
  return {
    ...exercise,...exerciseUpdates[exercise.id],
    technique:techniqueUpdates[exercise.id]||exercise.technique,
    category:exerciseCategories[exercise.id]||'strength',
    weight:loadUpdates[exercise.id]||exercise.weight
  };
}

// Estimated seconds for one set. Reviewed 2026-12:
// - a rep range counts as its middle, where most sets land
// - controlled strength/mobility reps ~3.6/4 s, explosive (power) reps ~2.5 s
// - slow tempo ("lugn", "paus", "sänkning") takes ~40 % longer per rep
// - per side: both sides plus a few seconds to switch
// - about 5 s per set to get into position
// Units are matched with explicit word edges, since \b does not treat å/ä/ö as letters
// ("sänkning" must not read as seconds).
function movementSeconds(dose,category){
  const range=dose.match(/^(\d+)(?:[–-](\d+))?/);
  const low=Number(range?.[1])||8;
  const count=(low+(Number(range?.[2])||low))/2;
  const unit=word=>new RegExp('(?:^|[\\s\\d])'+word+'(?![\\wåäö])').test(dose);
  const timed=unit('sek')||unit('s');
  const meters=!timed&&unit('m');
  let seconds=timed?count:meters?count*1.35
    :count*(category==='mobility'?4:category==='power'?2.5:3.6);
  if(!timed&&!meters&&/lugn|paus|sänkning/.test(dose))seconds*=1.4;
  if(/^\d+(?:[–-]\d+)? varv$/.test(dose))seconds=count*15;
  else if(/i varje position/.test(dose))seconds=seconds*3+6;
  else if(/per (?:ben|sida|arm)|\/ ?(?:sida|arm|ben)/.test(dose))seconds=seconds*2+6;
  return Math.round(seconds+5);
}

function defineProgram(pass,program,getExercise){
  const changes=planChanges[pass.id]||{};
  const supersets=changes.supersets||[];
  const steps=program.exercises.map(([id,sets,dose,rest,workSeconds])=>({
    id,sets,dose,rest,work:workSeconds??movementSeconds(dose,getExercise(id).category)
  }));
  if(program.finisher){
    const [id,minutes,dose]=program.finisher;
    steps.push({id,sets:1,dose:minutes+' min · '+dose,rest:0,work:minutes*60,continuous:true});
  }
  const stationChange=pass.place==='Gym'?65:30;
  const rounds=program.rounds||1;
  let work=0;
  let volume=0;
  const doses={};
  const exposures={};
  const exerciseSeconds={};
  const stepIndex=new Map(steps.map((step,index)=>[step.id,index]));
  for(const [index,step] of steps.entries()){
    const paired=supersets.find(([first,second])=>first===step.id&&stepIndex.get(second)===index+1);
    const rest=paired?0:step.rest;
    const transition=index===steps.length-1?0:paired?15:Math.max(stationChange,Math.round(rest*.55));
    const stepWork=step.sets*step.work+(step.sets-1)*rest+transition+(rounds>1?step.rest:0);
    work+=stepWork;
    exerciseSeconds[step.id]=(exerciseSeconds[step.id]||0)+stepWork*rounds;
    const category=getExercise(step.id).category;
    exposures[step.id]={sets:step.sets*rounds,category};
    if(category==='strength'||category==='power')volume+=step.sets*rounds;
    const prefix=step.continuous?'':rounds>1?rounds+' varv × ':step.sets+' set × ';
    const restText=paired?' · byt till '+((typeof swedishNames!=='undefined'&&swedishNames[paired[1]])||getExercise(paired[1]).name)
      :step.rest&&(step.sets>1||rounds>1)?' · vila '+step.rest+' sek':'';
    doses[step.id]=prefix+step.dose+restText;
  }
  const seconds=program.warmup*60+work*rounds+(program.cooldown||0)*60;
  const minutes=seconds>=20*60?Math.round(seconds/300)*5:Math.max(3,Math.round(seconds/60));
  const equipment=[...new Set(steps.flatMap(step=>getExercise(step.id).equipment_required||[]))];
  const restText=program.warmup
    ?'Värm upp '+program.warmup+' min med lugn rörelse och lätta varianter av de första övningarna.'
    :'';
  const progression=program.focus==='recovery'||program.focus==='cardio'||rounds>1?''
    :program.restart?'Börja lätt och lämna flera repetitioner i reserv.'
    :'Lämna ungefär 2–3 repetitioner i reserv. Öka motståndet lite när alla set når övre delen av intervallet med god kontroll.';
  const supersetText=supersets.length?'Gör övningarna i varje markerat par i följd. Vila efter den andra.':'';
  const setup=[restText,rounds>1?'Gör '+rounds+' varv.':'',program.setup,supersetText,progression,
    program.cooldown?'Varva ned i '+program.cooldown+' min.':''].filter(Boolean).join(' ');
  return {
    ...changes,ids:steps.map(step=>step.id),doses,exposures,minutes,duration:'Ca '+minutes+' min',
    exerciseSeconds,baseSeconds:program.warmup*60+(program.cooldown||0)*60,
    equipment:program.optionalMat && equipment.every(item=>item==='Matta')
      ? 'Utan redskap' : equipment.join(', '),setup,plan:pass.plan,focus:program.focus,
    full:program.focus==='full',volume,
    // A pass changed after the strength program shipped carries its own revision,
    // so saved passes pick up the change; revisedFrom is its order before.
    programRevision:program.revision?programRevision+'/'+program.revision:programRevision,
    revisedFrom:program.previous
  };
}
// Swedish exercise names, shown as the title in passes and the library with the
// English name under it. Exercises without an entry already have a Swedish name.
const swedishNames = {"E195": "Världens bästa stretch", "E194": "Öppen vridning i halv groda", "E193": "Nåltråd i halv groda", "E192": "Halv groda på händerna", "E191": "Utåtrotation med gummiband", "E190": "Armstretch bakåt", "E189": "Bröstöppnare med händerna bakom ryggen", "E188": "Nerdrag med band, en arm i taget", "E187": "Rotation med band", "E186": "Isärdrag bakom huvudet", "E185": "Isärdrag lågt med band", "E184": "Sittande bålrotation", "E183": "Sittande sidosträck", "E182": "Skuldserie på knä", "E181": "Magcrunch i maskin", "E178": "Nåltråd", "E179": "Bröstryggssträck med armbågarna på stol", "E180": "Liggande rodd med rygglyft", "E175": "Höftlyft med marsch", "E176": "Marsch med vikt ovanför huvudet", "E177": "Bakåtplanka", "E174": "Benspark i maskin", "E165": "Bulgarisk utfallsböj mot stol", "E166": "Armhävning med fötterna på stol", "E167": "Pikearmhävning", "E168": "Bencurl med handduk", "E163": "Enarms latsdrag med miniband", "E164": "Bicepscurl med miniband", "E001": "Utfallshopp", "E002": "Korsutfall", "E003": "Enbensbalans med räckning", "E004": "Höftböjarstretch på knä", "E005": "Enbens höftlyft mot vägg", "E006": "Knäböjshopp", "E007": "Höftöppnare", "E008": "Sidoknäböj med tåtapp", "E009": "Enbens sidoräckning med håll", "E010": "Knäindrag och bensträck på foamroller", "E011": "Handvandring från knä med blockpress", "E012": "Sidohåll med diagonalt knälyft", "E013": "Axelkombination med hantlar", "E014": "Höftlyft med pullover", "E015": "Bensänkning med vikt", "E016": "Björnplanka med utsteg", "E017": "Bröstöppnare", "E018": "Y–T–W-lyft på mage", "E019": "Axelrullningar", "E020": "Bakåtutfall", "E021": "Knäböj till tåhävning", "E022": "Dead bug med hälnudd", "E023": "Fågelhund", "E024": "Sidogång med band", "E025": "Höftlyft med band", "E026": "Vägglidning med band", "E027": "Armhävning mot vägg", "E028": "Knäböj mot stol", "E029": "Enbens tåhävning", "E030": "Sittande rodd", "E031": "Höftlyft mot bänk", "E032": "Benpress", "E033": "Repdrag mot ansiktet", "E034": "Bröstpress", "E035": "Latsdrag", "E036": "Raka marklyft med hantlar", "E037": "Sidolyft med hantlar", "E038": "Tricepspress i kabel", "E039": "Pallofpress", "E040": "Lårcurl", "E041": "Bicepscurl", "E042": "Bröstrygg på foamroller", "E046": "Sidosteg med armlyft", "E080": "Höftlyft med skivstång", "E081": "Bulgarisk utfallsböj med hantlar", "E082": "Raka marklyft med skivstång", "E083": "Knäböj med skivstång", "E084": "Bägarknäböj", "E085": "Marklyft med skivstång", "E086": "Gående utfall med hantlar", "E087": "Bakåtspark i kabel", "E088": "Uppsteg med hantlar", "E089": "Höftabduktion i maskin", "E090": "Bänkpress med skivstång", "E091": "Lutande hantelpress", "E092": "Axelpress med hantlar", "E093": "Stående axelpress med skivstång", "E094": "Enarms hantelrodd", "E095": "Skivstångsrodd", "E096": "Chins", "E097": "Assisterade chins i maskin", "E098": "Flyes med hantlar", "E099": "Hammarcurl", "E100": "Sidolyft i kabel", "E101": "Bärgång med två vikter", "E102": "Bärgång med en vikt", "E103": "Crunch i kabel", "E104": "Hängande knälyft", "E105": "Sidoplanka", "E106": "Kettlebellsving", "E107": "Skjuta släde", "E108": "Axelpress i maskin", "E109": "Hantelpress på plan bänk", "E110": "Isärdrag med miniband", "E127": "Lådhopp", "E128": "Stötpress", "E129": "Frontböj", "E131": "Ryck med hantel", "E132": "Armhävning", "E133": "Höftdrag i kabel", "E134": "Ryggresning", "E135": "Enbens raka marklyft", "E136": "Omvända flyes med hantlar", "E137": "Sumoknäböj med kettlebell", "E138": "Bröststödd hantelrodd", "E139": "Arnoldpress", "E140": "Magrulle", "E141": "Marklyft med trapbar", "E142": "Landminepress", "E143": "Medicinbollsslam", "E144": "Inverterad rodd", "E145": "Russian twist med kettlebell", "E146": "Good morning med viktskiva", "E147": "Väggsittning med pilatesboll", "E148": "Good morning med stav", "E149": "Bålrotation med stav", "E150": "Sidoböj med stav", "E151": "Stav över huvudet", "E152": "Rotation i framåtfällning med stav", "E153": "Bulgarisk utfallsböj i TRX", "E154": "Framåtfällning med stav", "E155": "Rotation med pilatesboll", "E156": "Armsträckning över huvudet"};
// English names for exercises that are named in Swedish, shown as the grey subtitle.
const englishNames = {"E169": "Arm Swings", "E170": "Side-to-Side Arm Swings", "E171": "Loose-Arm Twists", "E172": "Forward Fold with Arm Swing", "E173": "Gentle Bounces", "E043": "Walking or Marching", "E044": "Stationary Bike", "E045": "Rowing Machine", "E047": "Squat", "E048": "Wall Push-up", "E049": "Glute Bridge", "E050": "Side Lunge", "E051": "Diagonal Knee Raise", "E052": "Side Step with Arm Raise", "E053": "Calf Raise", "E054": "Band Row", "E055": "Heel-Toe Rocks", "E056": "Shoulder Rolls", "E057": "Chest Opener", "E058": "Thoracic Rotation", "E059": "Side Bend with Reach", "E060": "Lateral Weight Shift", "E061": "Side Step with Arm Reach", "E062": "Heel-to-Toe Walk", "E063": "Standing Leg Extension", "E064": "Hip Opener", "E065": "Hip Hinge", "E066": "Heel Tap with Arm Swing", "E067": "Skater Step (no jump)", "E068": "Step-up", "E069": "Reverse Lunge", "E070": "Single-leg Stand with Toe Reach", "E071": "Band Squat", "E072": "Backpack Squat", "E073": "Band External Rotation", "E074": "Band Pallof Press", "E075": "Single-leg Hip Hinge", "E076": "Single-leg Calf Raise", "E077": "Band Hip Hinge", "E078": "Suitcase Carry", "E079": "Countertop Push-up", "E112": "Calm Breathing", "E113": "Bounce and Shake Out", "E114": "Arm Swings Up and Down", "E115": "Cross-body Arm Swings", "E116": "Loose-arm Twists", "E117": "Roll Down and Up", "E118": "Arm Circles", "E119": "Marching Knee Raises", "E120": "Lunge with Rotation", "E121": "Hip Circles", "E122": "Cat-Cow", "E123": "Child's Pose", "E124": "Lying Glute Stretch", "E125": "Standing Hamstring Stretch", "E126": "Standing Quad Stretch"};
Object.assign(englishNames,{E157:"Shadow Boxing",E158:"Wall Ball Toss",E159:"Sit-to-Stand",E160:"Towel Pull-Apart",E161:"Band Face Pull",E162:"Heel and Toe Walk"});
// Swedish pass names (Elin 2026-12-15). Applied in state.js; the English name is kept as
// englishName and shown under the heading in the pass view.
const swedishPassNames = {"P008": "Hållning & säte", "P009": "Styrka & form", "P010": "Helkroppsstyrka på gym", "P011": "Styrka för löpning & skidor", "P012": "Bål & överkropp", "P013": "Helkropp express", "P014": "Helkroppsstyrka", "P015": "Pilatesinspirerat", "P016": "Styrka & balans", "P017": "Helkroppsflöde", "P018": "Hemmastyrka express", "P019": "Lugnt & kontrollerat", "P020": "Säte & bål", "P021": "Hållning & axlar", "P022": "Balans för löpning & skidor", "P023": "Bål & kontroll", "P024": "Rörlighet & återhämtning", "P025": "Kontorspaus", "P026": "Helkropp – omstart", "P027": "Bröst & rygg", "P028": "Axlar & armar", "P029": "Skidstyrka", "P030": "Helkropp – styrka", "P031": "Helkropp – express", "P032": "Säte & baksida lår", "P033": "Ben & säte", "P034": "Formande överkropp", "P035": "Rygg & axlar", "P036": "Helkroppsstyrka", "P037": "Sätesfokus", "P038": "Bål & överkropp", "P039": "Atletiska ben", "P040": "Helkropp express", "P041": "Armar & axlar", "P042": "Styrka & kondition", "P043": "Rörlighet & bål", "P044": "Pressstyrka", "P045": "Dragstyrka", "P046": "Benstyrka", "P047": "Bröst & rygg", "P048": "Axlar & armar", "P049": "Helkroppsstyrka", "P050": "Atletisk prestation", "P051": "Baksida kropp", "P052": "Helkropp express", "P053": "Muskelbygge överkropp", "P054": "Styrka & kondition", "P055": "Rörlighet & bål", "P068": "Kontorspaus – höfter & ben", "P069": "Kontorspaus", "P070": "Kontorspaus", "P071": "Kontorspaus", "P072": "Helkropp – hantlar", "P078": "Helkropp – skivstång", "P079": "Helkropp – fria vikter", "P080": "Helkropp – säte & rygg", "P081": "Helkropp – kabel & maskin", "P082": "Helkropp – tunga lyft", "P083": "Helkropp – kraft & fart", "P084": "Rörlighet & bål", "P085": "Helkropp hemma – miniband", "P086": "Helkropp – styrka & rotation"};
