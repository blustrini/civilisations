/* Editorial starting point: the event outline supplied for this project.
 * Dates are inclusive candidate windows, not independently verified claims.
 * A clue can describe a change WITHIN a window, not the whole window.
 */
(function (root) {
  'use strict';

  var eras = [
    { id: 'first', number: '01', title: 'The first civilizations', span: '3100–2000 BCE', icon: '𓂀', question: 'City-states, early pharaohs & the first empires', description: 'Look for Sumerian cities, a unified Egypt, Akkad, or Ur III.', chapters: ['first'] },
    { id: 'bronze', number: '02', title: 'The Bronze Age world', span: '2000–1000 BCE', icon: '⌁', question: 'Hittites, New Kingdom Egypt & Bronze Age powers', description: 'Look at Anatolia, the Nile, Babylon, and early China.', chapters: ['bronze'] },
    { id: 'classical', number: '03', title: 'The classical world', span: '1000–1 BCE', icon: '▥', question: 'Assyria, Persia, Alexander, or early imperial Rome', description: 'Cross-check the Mediterranean with China and India.', chapters: ['classical'] },
    { id: 'medieval', number: '04', title: 'Rome to the Middle Ages', span: '1–1491 CE', icon: '♜', question: 'Imperial Rome, caliphates, khanates & kingdoms', description: 'Follow Rome’s successors, Chinese dynasties, and the steppe.', chapters: ['rome', 'caliphates', 'mongols'] },
    { id: 'modern', number: '05', title: 'An interconnected world', span: '1492–2026 CE', icon: '⊕', question: 'European colonies, nation-states & modern borders', description: 'Use colonial holdings, unifications, and changing frontiers.', chapters: ['colonial', 'revolutions', 'contemporary'] }
  ];

  var chapters = [
    { id: 'first', era: 'first', title: 'First cities & early empires', span: '3100–2000 BCE', description: 'Compare Egypt and Mesopotamia. Missing regions are not evidence that civilization did not exist there.' },
    { id: 'bronze', era: 'bronze', title: 'Kingdoms of the Bronze Age', span: '2000–1000 BCE', description: 'Look for Babylon, Hyksos or New Kingdom Egypt, the Hittites, and early Chinese dynasties.' },
    { id: 'classical', era: 'classical', title: 'Iron Age & classical empires', span: '1000–1 BCE', description: 'Identify the dominant Near Eastern empire, then cross-check China, India, and Rome.' },
    { id: 'rome', era: 'medieval', title: 'Rome & Late Antiquity', span: '1–632 CE', description: 'Roman frontiers, Parthian or Sasanian Persia, and China’s changing dynasties.', anchors: 'Rome · Parthia · Sasanians · Han / Jin / Sui' },
    { id: 'caliphates', era: 'medieval', title: 'Caliphates & medieval kingdoms', span: '632–1206 CE', description: 'The caliphates, Tang and Song China, the Franks, and the Crusader states.', anchors: 'Umayyads · Abbasids · Tang / Song · Crusaders' },
    { id: 'mongols', era: 'medieval', title: 'Mongols & the late Middle Ages', span: '1206–1491 CE', description: 'Track the Mongol conquests, Yuan and Ming China, Timur, and the rising Ottomans.', anchors: 'Mongols · Yuan / Ming · Timur · Ottomans' },
    { id: 'colonial', era: 'modern', title: 'The age of colonial expansion', span: '1492–1775 CE', description: 'Atlantic colonies, Ottoman and Mughal expansion, and Ming-to-Qing China.', anchors: 'Spain / Portugal · Ottomans · Mughals · Qing' },
    { id: 'revolutions', era: 'modern', title: 'Revolutions & high imperialism', span: '1776–1913 CE', description: 'American independence, Napoleon, national unifications, and colonial partitions.', anchors: 'United States · Napoleon · Germany · Colonial Africa' },
    { id: 'contemporary', era: 'modern', title: 'The modern world', span: '1914–2026 CE', description: 'World wars, decolonization, the Soviet breakup, and contemporary borders.', anchors: 'World wars · Decolonization · USSR · New states' }
  ];

  // chapter|start|end|title|regions|independent visual clues, separated by ~
  var raw = `first|-3100|-2850|Early cities & dynastic Egypt|Near East,Egypt|Early Dynastic Egypt and Sumerian city-states~Uruk and the Nile are the main reference points
first|-2850|-2350|Old Kingdom Egypt & Sumer|Egypt,Near East|A unified Old Kingdom Egypt~Independent Sumerian city-states rather than a single Mesopotamian empire
first|-2350|-2000|Akkad & the Ur III revival|Near East,Egypt|Mesopotamia unified under Akkad, or later the Third Dynasty of Ur~Compare the extent of Egyptian control along the Nile
bronze|-2000|-1750|Middle Kingdom & Old Babylon|Egypt,Near East,China|Middle Kingdom Egypt or Hammurabi’s Babylon~Xia appears in some reconstructions of China
bronze|-1750|-1550|Hyksos & shifting kingdoms|Egypt,Near East,China|Hyksos power in northern Egypt~Early Shang appears in China~Compare Anatolia and the Levant
bronze|-1550|-1250|Hittites & New Kingdom Egypt|Egypt,Near East,Europe|Egyptian control extends into Canaan and the Levant~A powerful Hittite state in Anatolia~Mycenaean centers in the Aegean
bronze|-1250|-1000|The Bronze Age collapse|Egypt,Near East,China|Hittite power fragments or disappears~Egypt loses its wider empire~Early Zhou appears toward the end of this window
classical|-1000|-900|Small kingdoms & Western Zhou|Near East,China|Israel, Phoenician cities, and regional Near Eastern kingdoms~Western Zhou in China
classical|-900|-700|Assyrian expansion|Near East,China|Assyria expands across Mesopotamia and the Levant, but not yet Egypt~Western Zhou gives way to Spring and Autumn states (771 BCE)
classical|-700|-550|Assyria’s peak & successor states|Near East,Egypt,China,India|Assyria briefly controls Egypt, or Babylon and Media divide its former territory~Spring and Autumn China~Mahajanapadas in India
classical|-550|-500|The early Achaemenid Empire|Near East,Egypt,India|Achaemenid Persia expands between Egypt and the Indus~Check whether Thrace and Macedon appear within Persian influence
classical|-500|-400|Persia & the Greek world|Near East,Europe,China|Achaemenid Persia remains the main Near Eastern power~Greek states remain outside lasting Persian control~China enters the Warring States period (475 BCE)
classical|-400|-331|Late Persia & Macedon’s rise|Near East,Egypt,Europe,India|Egypt may be independent of Persia (404–343 BCE)~Macedon rises under Philip II~No Mauryan Empire yet
classical|-331|-301|Alexander & the successor wars|Europe,Near East,India|Alexander’s conquests connect Greece with Persia and the Indus~After 323 BCE, successor kingdoms begin to divide the empire
classical|-300|-202|Hellenistic kingdoms & Mauryan India|Near East,Egypt,India,China|Seleucid, Ptolemaic, and Antigonid kingdoms~A large Mauryan Empire in India~Qin unifies China in 221 BCE
classical|-201|-133|Rome rises; Han consolidates|Europe,Near East,China,India|Rome expands after the Second Punic War~Parthia takes former Seleucid lands in Iran~Han China; Mauryan rule ends in 185 BCE
classical|-132|-63|Roman provinces & Parthia|Europe,Near East,China|Rome controls Greece, parts of Anatolia, and southern Gaul~Parthia controls Mesopotamia~Han expansion toward Central Asia and Korea
classical|-63|-27|The late Roman Republic|Europe,Near East,Egypt|Roman expansion in Syria, the Levant, and Gaul~Ptolemaic Egypt lasts until 30 BCE~Roman civil wars
classical|-26|-1|Augustan Rome — the calendar bridge|Europe,Near East,Egypt,China|Augustus rules an imperial Roman Mediterranean~Egypt is a Roman possession~Western Han rules China~Added as a routing bridge: the original outline omits 26–1 BCE
rome|1|43|Rome before & during the conquest of Britain|Europe,Near East,China|Rome’s Rhine and Danube frontiers; Britain is not yet conquered before 43~Parthian Persia~Xin interrupts Han rule in China (9–23)
rome|43|69|Rome enters Britain|Europe,Near East,China|Rome establishes control in southern Britain~Check Judea before the revolt~Parthia remains in Persia
rome|70|105|Britain, but no Roman Dacia|Europe,Near East,China|Roman Britain extends northward~Dacia has not yet been annexed~Han China remains a useful cross-check
rome|106|117|Trajan’s expanding empire|Europe,Near East,China|Roman Dacia appears from 106~Mesopotamia is briefly annexed in 116–117~Compare the empire’s eastern frontier carefully
rome|118|165|Hadrian & the established frontiers|Europe,Near East,China|Rome has withdrawn from Trajan’s Mesopotamian conquests~Hadrian’s Wall marks the northern frontier in Britain~Han China remains intact
rome|166|184|Rome & late Han China|Europe,Near East,China|The Roman–Parthian world persists~Han China before or at the Yellow Turban Rebellion (184)~Plague itself will not normally be visible on a political map
rome|184|220|Han fragmentation|China,Europe,Near East|Warlord territories emerge in late Han China~Rome remains an imperial Mediterranean power~Parthia still rules Persia
rome|220|224|Three Kingdoms & the last Parthians|China,Near East,Europe|China is entering the Three Kingdoms period~Parthia has not yet been replaced by the Sasanians (224)
rome|224|260|Sasanian Persia & Three Kingdoms China|Near East,China,Europe|Sasanians replace Parthia in Persia~Wei, Shu, and Wu divide China~Rome has not yet reached its three-way split
rome|260|274|Rome fragments into rival empires|Europe,Near East,China|Gallic and Palmyrene breakaway territories alongside Rome~Jin replaces Wei in 265; full reunification comes later, in 280
rome|275|293|Rome reunited; Jin unifies China|Europe,China,Near East|The Gallic and Palmyrene breakaways are gone~Rome no longer holds Dacia~Western Jin unification of China from 280
rome|293|304|The Tetrarchy|Europe,China,Near East|Rome may show four administrative divisions~Western Jin China during the War of the Eight Princes
rome|304|316|Northern China fragments|China,Europe,Near East|The Sixteen Kingdoms begin in northern China~Constantine is rising in the western Roman world
rome|317|330|Eastern Jin & Constantine|China,Europe,Near East|Eastern Jin holds southern China~Constantine reunifies Rome in 324~Constantinople becomes the capital in 330
rome|330|363|Constantinople & Gupta expansion|Europe,India,Near East,China|Constantinople is the Roman imperial center~Gupta rule expands across northern India~Compare the Roman–Sasanian frontier
rome|363|378|An eastern Roman retreat|Europe,Near East,India|Rome cedes Nisibis and territory to Persia in 363~Hunnic power appears north of the Black Sea
rome|378|395|Goths within the Roman world|Europe,Near East|Gothic settlement in the Balkans after Adrianople~Theodosius briefly reunites the imperial administration before 395
rome|395|410|East & West Rome; Britain remains|Europe,Near East|Separate Eastern and Western Roman Empires~Britain still shown as Roman before the withdrawal around 410
rome|410|429|Post-Roman Britain; Vandals in Spain|Europe,Near East|Visigoths appear in southwestern Gaul and Spain~Vandals have not yet crossed to North Africa (429)~Britain is outside Roman control
rome|429|453|Vandal Africa & the Huns|Europe,Egypt,China|Vandals establish a North African kingdom~Attila’s Hunnic Empire dominates parts of central Europe~Northern Wei unifies northern China in 439
rome|454|476|The last western emperors|Europe,China,Near East|Attila’s empire has fragmented~Western Roman territory is much reduced~Check Italy and the Roman enclave in northern Gaul
rome|476|486|Odoacer & the Domain of Soissons|Europe,Near East|Odoacer rules Italy rather than a western Roman emperor~The Domain of Soissons remains in northern Gaul
rome|486|507|Franks & Ostrogoths|Europe,Near East|Clovis’s Franks control northern Gaul~Ostrogoths take Italy in 493~Visigoths still control southern Gaul before 507
rome|507|533|Franks in Gaul; Vandals in Africa|Europe,Egypt,Near East|Visigoths are pushed largely into Spain~Vandals remain in North Africa~Justinian’s western reconquests have not yet begun
rome|533|554|Justinian’s reconquests|Europe,Egypt,China|Byzantines retake Vandal Africa in 534 and conquer Ostrogothic Italy~Northern China splits into Eastern and Western Wei in 534
rome|555|568|Byzantine high-water mark|Europe,Egypt,Asia|Byzantines hold Italy, North Africa, and southern Spain~The Göktürk Khaganate spans much of the steppe
rome|568|581|Lombards enter Italy|Europe,Asia,China|Lombard territories fragment Byzantine control of Italy~Check the divisions of the Göktürk realm~China remains divided
rome|581|589|Sui in the north; Chen in the south|China,Europe,Near East|Sui rules northern China~The Chen dynasty still holds southern China until 589
rome|589|602|A reunited Sui China|China,Europe,Near East|Sui controls both northern and southern China~Byzantine and Sasanian frontiers precede their final great war
rome|602|618|The last Byzantine–Sasanian war|Near East,Egypt,China|Persian conquests advance into Byzantine Syria, Egypt, and Anatolia during this window~Sui China breaks into civil war toward the end
rome|618|628|Early Tang; Heraclius’s counteroffensive|China,Near East,Egypt|Tang is founded in 618~Compare Persian occupation with Byzantine reconquest~Heraclius defeats the Sasanians in 628
rome|628|632|Persian civil war & a united Arabia|Near East,Egypt,China|Sasanian Persia is in civil war~Arabia is being united~The later caliphate’s conquests outside Arabia have not begun
caliphates|632|642|The first Arab conquests|Near East,Egypt,China|Arab rule expands through the Levant, Mesopotamia, and Egypt~Sasanians still hold parts of the Iranian plateau
caliphates|642|651|The conquest of Sasanian Persia|Near East,China,Asia|Arab conquests advance across Persia~The last Sasanian ruler dies in 651~Tang expansion into the Tarim Basin
caliphates|651|661|Early caliphate & western Tang expansion|Near East,China,Asia|The former Sasanian Empire is under Arab rule~Tang influence reaches far into Central Asia~The First Fitna falls within this window
caliphates|661|698|Early Umayyads; Carthage remains|Near East,Egypt,Europe,Asia|Umayyads rule the caliphate~Carthage has not yet fallen to the Arabs (698)~Silla’s expansion in Korea is a cross-check
caliphates|698|711|Umayyad North Africa; Visigothic Spain|Egypt,Near East,Europe|Umayyads control the North African coast~Visigothic Spain remains before the conquest of 711
caliphates|711|732|The Umayyads enter Iberia|Europe,Near East,India|Umayyad power extends into Spain and southern France~Compare eastern expansion toward the Indus~Tours falls at the end of this window
caliphates|732|750|The late Umayyad world|Near East,Europe,China,India|A caliphate stretches from Iberia toward the Indus~Tang China before the An Lushan Rebellion~Abbasids have not yet replaced the Umayyads
caliphates|750|756|Abbasid revolution & Tang crisis|Near East,China,Asia|Abbasids replace the Umayyads~Talas in 751 and An Lushan’s revolt in 755~An independent Umayyad emirate in Spain emerges in 756
caliphates|756|774|Córdoba’s emirate; Lombard Italy|Europe,Near East,China|Independent Umayyad Emirate of Córdoba~Lombards still rule a kingdom in Italy~Tang China is weakened after rebellion
caliphates|774|800|Charlemagne’s conquests|Europe,Near East,Asia|Franks conquer the Lombard kingdom~Charlemagne expands into Saxony~Tibetan control grows in former Tang western territories
caliphates|800|814|Charlemagne’s imperial world|Europe,Near East,Egypt|Carolingian Empire under Charlemagne~Aghlabids are autonomous in Tunisia~Abbasid political unity is loosening
caliphates|814|843|The Carolingian succession|Europe,Near East,Asia|Carolingian territories under Louis the Pious and his successors~A large Tibetan Empire persists until the early 840s~Verdun divides the Frankish realm in 843
caliphates|843|868|Three Frankish kingdoms|Europe,Near East,Asia|West, Middle, and East Francia after Verdun~The Tibetan Empire has fragmented~Egypt has not yet broken away under the Tulunids
caliphates|868|888|Tulunids, Danelaw & Saffarids|Egypt,Europe,Near East|Tulunid Egypt is separate from Abbasid control~Danelaw appears in England~Saffarids hold territory in Iran
caliphates|888|907|Carolingian fragmentation; the last Tang|Europe,China,Near East|Carolingian unity has broken down~Tang still rules in China until 907~Regional powers increasingly divide the Abbasid world
caliphates|907|929|Five Dynasties & rising Fatimids|China,Egypt,Europe,Asia|China enters the Five Dynasties and Ten Kingdoms era~Fatimids emerge in Tunisia in 909~England unites in 927
caliphates|929|960|Córdoba’s caliphate; divided China|Europe,China,Near East|Córdoba is a caliphate~East Francia expands under Otto I~China remains divided before Song
caliphates|960|969|Early Song & the Holy Roman Empire|China,Europe,Egypt|Song is founded in 960, but China is not yet fully reunited~Holy Roman Empire from 962~Fatimids have not yet conquered Egypt
caliphates|969|999|Fatimid Egypt & the last Samanids|Egypt,Near East,China,Asia|Fatimids control Egypt and expand toward the Levant~Samanids remain in Central Asia~Song consolidates much of China
caliphates|999|1031|Ghaznavids, Karakhanids & Cnut|Asia,India,Europe,Near East|Ghaznavids and Karakhanids replace the Samanids~Cnut’s North Sea realm appears during this window~Córdoba fragments into taifas by 1031
caliphates|1031|1055|Taifa Spain & the Seljuk rise|Europe,Near East,Asia|Spain is divided into taifa kingdoms~Seljuks hold Persia but have not yet taken Baghdad~Anglo-Saxon England remains
caliphates|1055|1066|Seljuk Baghdad; Anglo-Saxon England|Near East,Europe|Seljuks control Baghdad~England remains Anglo-Saxon before 1066~Byzantines still hold much of Anatolia
caliphates|1066|1071|Norman England before Manzikert|Europe,Near East|Norman rule in England~Byzantine control in eastern Anatolia precedes Manzikert (1071)
caliphates|1071|1086|Seljuks enter Anatolia|Near East,Europe|Seljuk expansion follows Byzantine defeat at Manzikert~Almoravids have not yet crossed from Morocco to Spain (1086)
caliphates|1086|1099|Almoravid Spain before the Crusader states|Europe,Near East|Almoravids expand into Muslim Spain~No Kingdom of Jerusalem yet~Seljuk successor states divide parts of the Near East
caliphates|1099|1127|Crusader states & Northern Song|Near East,China,Europe|Jerusalem, Antioch, and Edessa appear as Crusader states~Northern Song still holds northern China before 1127
caliphates|1127|1144|Jin in the north; Edessa survives|China,Near East,Europe|Jurchen Jin controls northern China; Song survives in the south~Edessa remains a Crusader state until 1144
caliphates|1144|1171|After Edessa; Fatimid Egypt remains|Near East,Egypt,Europe|Edessa is no longer a Crusader state~Almohads replace Almoravid power~Fatimids still rule Egypt before 1171
caliphates|1171|1187|Saladin’s state; Crusader Jerusalem|Egypt,Near East,India|Ayyubid rule replaces the Fatimids in Egypt~Saladin unites Egypt and Syria~Crusaders still hold Jerusalem before 1187
caliphates|1187|1204|Jerusalem retaken; Byzantium intact|Near East,Europe,India|Jerusalem is under Saladin or his successors~Ghurids expand across northern India~Constantinople remains Byzantine before 1204
caliphates|1204|1206|The Latin Empire at Constantinople|Europe,Near East,India,Asia|A Latin Empire replaces Byzantine rule in Constantinople~Delhi Sultanate and Mongol Empire emerge in 1206
mongols|1206|1215|Genghis Khan; Jin holds Beijing|Asia,China,India|Mongolia is united under Genghis Khan~Jin still holds Beijing before 1215~Delhi Sultanate appears in northern India
mongols|1215|1227|Mongol conquest of Khwarazm|Asia,China,Near East|Mongols advance into Central Asia and destroy Khwarazmian power~Jin has lost Beijing~Western Xia survives until 1227
mongols|1227|1234|Ögedei; the last Jin territories|Asia,China,Europe|Jin retains territory around Henan until 1234~The major Mongol invasion of Rus’ has not yet begun
mongols|1234|1242|The Mongols invade Rus’ & Europe|Asia,Europe,China|Mongols conquer Rus’ and invade central Europe~Jin is gone~Southern Song remains in China
mongols|1242|1258|The great Mongol realm; Abbasid Baghdad|Asia,Near East,China,Europe|Mongol territories span much of Eurasia~Abbasids still rule Baghdad before 1258~Southern Song remains independent
mongols|1258|1261|Baghdad falls; Latin Constantinople|Near East,Egypt,Europe|Mongols have sacked Baghdad~Mamluks halt their advance at Ain Jalut (1260)~The Latin Empire still holds Constantinople before 1261
mongols|1261|1279|Byzantium restored; Mongol khanates|Europe,Asia,China|Byzantines retake Constantinople~Mongol territories divide into rival khanates~Southern Song survives until 1279
mongols|1279|1291|Yuan China; Crusader Acre|China,Near East,Asia|Yuan controls both northern and southern China~Acre remains a Crusader possession until 1291
mongols|1291|1300|After Acre; early Ottoman emergence|Near East,Asia,Europe|Acre has fallen~Look for the emergence of a small Ottoman polity around the conventional date of 1299
mongols|1300|1326|Small Ottoman state; expanding Delhi|Near East,India,Asia|Ottomans occupy a small area of northwestern Anatolia~Delhi Sultanate expands across much of India~Ilkhanate still controls Persia
mongols|1326|1335|Ottoman Bursa; intact Ilkhanate|Near East,India,Asia|Ottomans hold Bursa~Ilkhanate remains intact until 1335~Vijayanagara has not yet appeared in the supplied chronology
mongols|1336|1354|Fragmented Persia; Ottomans in Asia|Near East,Europe,India|Ilkhanate has fragmented~Vijayanagara appears in southern India~Ottomans have not yet established their Gallipoli foothold
mongols|1354|1368|Ottomans enter Europe; late Yuan|Europe,Near East,China|Ottomans hold Gallipoli and expand into the Balkans~Yuan still rules in China during the Red Turban rebellions
mongols|1368|1370|Ming replaces Yuan|China,Asia,Near East|Ming has replaced Yuan rule in China~Timur has not yet taken Samarkand (1370)
mongols|1370|1389|Timur rises; Ottomans in the Balkans|Asia,Near East,Europe|Timur expands from Central Asia into Persia~Ottoman Balkan expansion precedes the Battle of Kosovo (1389)
mongols|1389|1402|Timur’s conquests; Ottoman expansion|Asia,India,Near East,Europe|Timur attacks Delhi and Syria during this window~Ottomans expand toward Constantinople~Ankara has not yet shattered Ottoman power
mongols|1402|1413|The Ottoman Interregnum|Near East,Europe,Asia|Ottoman territory is divided after Ankara~Timur’s empire and successor territories are a cross-check
mongols|1413|1429|Ottomans reunited; English France|Europe,Near East|Ottoman unity is restored~English control in northern France expands under Henry V~Orléans is not yet relieved (1429)
mongols|1429|1453|France recovers; Byzantine Constantinople|Europe,Near East|French recovery in Paris and Normandy~Constantinople remains Byzantine before 1453
mongols|1453|1462|Ottoman Constantinople; last Trebizond|Europe,Near East|Constantinople is Ottoman~Trebizond survives until 1461 within this window~France has recovered most English continental possessions
mongols|1462|1479|Muscovy expands; Iberian crowns|Europe,Asia|Muscovy expands under Ivan III, taking Novgorod in 1478~Check the dynastic relationship of Castile and Aragon~Granada remains
mongols|1479|1491|Iberian dynastic union; Granada remains|Europe,Asia|Castile and Aragon share monarchs, though remain distinct crowns~Granada is still present before 1492~Muscovy breaks remaining Horde overlordship
colonial|1492|1494|Granada gone; first Atlantic voyages|Europe,Americas|Granada has fallen~Early Spanish Caribbean expansion~Treaty of Tordesillas has not yet been signed (1494)
colonial|1494|1500|The Tordesillas world|Americas,Europe,Near East|The Tordesillas division may be marked~Portugal’s claim to Brazil appears in 1500~Safavid Persia has not yet formed
colonial|1501|1516|Safavid Persia; Mamluk Egypt|Near East,Egypt,Americas|Safavids rule Persia~Mamluks still rule Egypt and Syria~Aztec and Inca empires remain
colonial|1517|1521|Ottoman Egypt; the Aztec conquest|Egypt,Near East,Americas|Ottomans have conquered Mamluk Egypt and Syria~Aztec rule survives until the conquest of 1521
colonial|1521|1526|Spanish Mexico; before the Mughals|Americas,India,Europe|Spanish control in Mexico~Mughal rule in India has not yet begun~Hungary before Mohács (1526)
colonial|1526|1533|Early Mughals; Inca Peru|India,Americas,Europe|Mughals appear in northern India~Ottoman campaigns reach Hungary and Vienna~Inca rule in Peru before the Spanish conquest of 1533
colonial|1533|1547|Spanish Peru; the Grand Duchy of Moscow|Americas,Europe,China|Spain controls former Inca heartlands~Moscow has not yet adopted the tsardom title (1547)~Ming rules China
colonial|1547|1556|The Russian tsardom; Charles V|Europe,Asia|Russia is a tsardom and expands toward Kazan and Astrakhan~Charles V’s Spanish and Austrian Habsburg possessions have not yet split
colonial|1556|1569|Divided Habsburgs; before Lublin|Europe,Americas|Spanish and Austrian Habsburg branches are separate~Poland and Lithuania have not yet formed the Commonwealth (1569)
colonial|1569|1580|The Commonwealth; independent Portugal|Europe,Asia|Polish-Lithuanian Commonwealth appears~Portugal is outside the Iberian Union~Dutch Revolt in the Low Countries
colonial|1580|1588|The Iberian Union|Europe,Americas,Asia|Spain and Portugal share a monarch~Russian expansion into Siberia begins~Dutch revolt continues
colonial|1588|1600|Dutch Republic & Japanese unification|Europe,Asia|Dutch Republic emerges in the northern Netherlands~Toyotomi Hideyoshi unifies Japan~Spain and Portugal remain in dynastic union
colonial|1600|1607|Early Tokugawa Japan|Asia,Americas,Europe|Tokugawa shogunate from 1603~Jamestown and Quebec are not yet founded before 1607–1608~Compare early colonial settlements rather than claims alone
colonial|1607|1618|Jamestown & Quebec|Americas,Europe,China|Jamestown appears in 1607 and Quebec in 1608~Ming still rules China~Europe before the Thirty Years’ War
colonial|1618|1629|Thirty Years’ War; Later Jin expansion|Europe,China,Asia|War reshapes central Europe~Later Jin takes territory from Ming in Liaodong~Dutch possessions include Batavia and Formosa during this window
colonial|1629|1640|Sweden advances; Iberian Union persists|Europe,Asia,Americas|Swedish intervention in Germany~Portugal remains in the Iberian Union until late 1640~Russia reaches the Pacific
colonial|1640|1644|Portugal breaks away; late Ming|Europe,China|Portugal is independent of Spain again~Ming still holds Beijing before 1644
colonial|1644|1648|Qing Beijing before Westphalia|China,Europe|Qing takes Beijing~Southern Ming resistance persists~Westphalian recognition of Dutch and Swiss independence comes in 1648
colonial|1648|1660|Westphalia & the English Commonwealth|Europe,China|Independent Dutch Republic and Swiss Confederacy~English Commonwealth during part of this window~Sweden’s Baltic possessions expand
colonial|1660|1667|Dutch New Netherland changes hands|Americas,Europe,China|Check whether New Netherland is Dutch or English (1664/1667)~Qing consolidates control in southern China
colonial|1667|1683|Late Ottoman expansion; French Louisiana|Europe,Near East,Americas|Ottomans hold extensive European territory~France claims Louisiana in 1682~The siege of Vienna comes in 1683
colonial|1683|1699|Ottoman retreat; Qing Taiwan|Europe,China,Near East|Qing annexes Taiwan~Holy League conquests reduce Ottoman Hungary~Karlowitz formalizes losses in 1699
colonial|1699|1707|Before Great Britain|Europe,Americas|England and Scotland remain separate kingdoms~The War of the Spanish Succession begins in 1701
colonial|1707|1714|Great Britain & the Utrecht settlement|Europe,Americas|Great Britain appears~Spanish European possessions and North American colonial holdings change under Utrecht (1713–14)
colonial|1714|1721|The last Swedish Baltic empire|Europe,Asia|Sweden has not yet formally ceded Estonia and Livonia to Russia~Great Northern War continues to 1721
colonial|1721|1736|Russian Empire; Safavid collapse|Europe,Near East,Asia|Russia is styled an empire~Safavid power collapses after 1722~Nader Shah’s new dynasty begins in 1736
colonial|1736|1748|Nader Shah & Prussian Silesia|Near East,India,Europe|Nader Shah’s Persia expands and attacks Delhi~Prussia seizes Silesia during the 1740s
colonial|1748|1756|French North America before the Seven Years’ War|Americas,India,Europe|Quebec and Louisiana remain French~British East India Company power is still concentrated around coastal settlements
colonial|1756|1763|The Seven Years’ War|Americas,India,Europe|British victories in Bengal and Quebec~French North American territories are changing hands~The final Paris settlement comes in 1763
colonial|1763|1772|British Canada; undivided Poland|Americas,Europe|Britain controls Canada after the Paris settlement~Poland-Lithuania has not yet undergone its First Partition
colonial|1772|1775|Poland’s First Partition; British colonies|Europe,Americas|Poland-Lithuania is reduced by its First Partition~The Thirteen Colonies remain British~Check the changing status of Crimea
revolutions|1776|1783|The American Revolutionary War|Americas,Europe|The United States claims independence~Its western boundary and recognition are unsettled before the 1783 treaty
revolutions|1783|1789|The recognized United States; royal France|Americas,Europe|US territory reaches the Mississippi~France remains a monarchy before the Revolution
revolutions|1789|1795|Revolutionary France; Poland’s partitions|Europe,Americas|French Revolution and Revolutionary Wars~Poland is reduced again in 1793 and erased in 1795
revolutions|1795|1803|French Republic; Louisiana changes hands|Europe,Americas|No Polish-Lithuanian state remains~France expands into Belgium and the Rhineland~Louisiana is not yet American before 1803
revolutions|1804|1806|Napoleon & the last Holy Roman Empire|Europe,Americas|Napoleon’s French Empire~Holy Roman Empire survives until August 1806~Louisiana is now American
revolutions|1806|1812|Napoleonic Europe|Europe,Americas|Confederation of the Rhine replaces the Holy Roman Empire~French territory reaches a peak around 1810–12
revolutions|1812|1815|Napoleon’s fall; Vienna’s borders|Europe,Americas|French imperial control retreats~The Congress of Vienna redraws Europe~Spanish American independence wars continue
revolutions|1815|1821|The Vienna settlement|Europe,Americas|United Kingdom of the Netherlands and German Confederation~Mexico and Peru remain under Spanish rule before 1821
revolutions|1821|1830|New American states; Gran Colombia|Americas,Europe,Egypt|Independent Mexico and new South American states~Gran Colombia remains united~Belgium remains part of the Netherlands before 1830
revolutions|1830|1836|Belgium; Texas still Mexican|Europe,Americas,Egypt|Belgium is independent~Gran Colombia has broken apart~Texas remains Mexican before 1836~French conquest begins in Algeria
revolutions|1836|1845|The Republic of Texas|Americas,China|Texas is an independent republic~Check Hong Kong before or after its cession in 1842
revolutions|1845|1848|Texas joins the United States|Americas,Europe|Texas is American~California and the Southwest remain Mexican before the 1848 cession
revolutions|1848|1854|The Mexican Cession; Gadsden frontier|Americas,Europe|The United States reaches the Pacific through the Mexican Cession~Check the southern Arizona–New Mexico boundary before the Gadsden Purchase
revolutions|1854|1861|Crimean War & Russian Manchuria|Europe,China,Americas|Russia gains Outer Manchuria in 1858–60~Italy is not yet a unified kingdom~The American Confederacy has not yet appeared
revolutions|1861|1865|The American Civil War; a new Italy|Americas,Europe|Confederate states may be shaded separately~Kingdom of Italy exists, but without Venice and Rome
revolutions|1866|1871|North German Confederation; Italy expands|Europe,Americas|North German Confederation appears in 1867~Italy gains Venice and then Rome~Alsace-Lorraine remains French before 1871
revolutions|1871|1878|The German Empire; pre-Berlin Balkans|Europe,Asia|Germany is unified and holds Alsace-Lorraine~Check Ottoman dependencies and territories in the Balkans before 1878
revolutions|1878|1884|The Berlin settlement; before the African scramble|Europe,Africa|Romania, Serbia, and Montenegro are independent~Bosnia is under Austro-Hungarian administration~Much of Africa is not yet partitioned by European powers
revolutions|1885|1890|The Scramble for Africa; imperial Brazil|Africa,Americas,Europe|European colonies expand across Africa~Brazil remains an empire until November 1889
revolutions|1890|1895|Qing Taiwan & tributary Korea|China,Asia,Africa|Taiwan remains Qing before 1895~Korea remains within the Qing tributary relationship before the Sino-Japanese War
revolutions|1895|1898|Japanese Taiwan; Spain’s last major colonies|China,Asia,Americas|Japan holds Taiwan~Spain still holds Cuba, Puerto Rico, and the Philippines before the 1898 war and settlement
revolutions|1898|1902|US overseas territories; Boer republics|Americas,Asia,Africa|United States holds Puerto Rico and the Philippines~Check Boer republics before and during the South African War
revolutions|1902|1905|Panama & Norway approach independence|Americas,Europe,Asia|Panama separates from Colombia in 1903~Norway leaves its union with Sweden in 1905~Check Russian or Japanese control of Port Arthur
revolutions|1905|1910|Independent Norway; Korea under Japan|Europe,Asia|Norway is independent~Korea is a Japanese protectorate before annexation in 1910~Austria-Hungary annexes Bosnia in 1908
revolutions|1910|1912|South Africa; the last Qing|Africa,China,Near East|Union of South Africa appears~Qing survives until February 1912~Ottoman control of Libya ends during this window
revolutions|1912|1913|Republican China & the Balkan Wars|China,Europe,Near East|Republic of China replaces Qing~Ottomans lose most remaining European possessions during the Balkan Wars
contemporary|1914|1916|The opening First World War|Europe,Africa,Asia|Russian Empire still exists~German colonies are invaded or occupied~Check wartime front lines rather than peacetime claims
contemporary|1917|1918|Revolution & collapsing empires|Europe,Near East|Russian imperial rule collapses~Brest-Litovsk creates a brief eastern European configuration in 1918~Austria-Hungary and Ottoman rule unravel
contemporary|1919|1922|Versailles; before the Soviet Union|Europe,Near East|Postwar states and Versailles borders~Ottoman sultanate survives until 1922~Irish Free State and USSR appear in December 1922
contemporary|1923|1928|Republican Turkey; China’s warlords|Near East,China,Europe|Republic of Turkey~Weimar Germany~China is divided among warlords before the Northern Expedition consolidations
contemporary|1929|1931|Nationalist China before Manchukuo|China,Europe|Nationalist government claims a reunited China~Manchuria has not yet become Manchukuo~Japanese invasion begins in September 1931
contemporary|1932|1935|Manchukuo; a separate Saar|China,Europe,Africa|Manchukuo appears in Manchuria~Saar remains separate from Germany until 1935~Ethiopia remains independent
contemporary|1936|1937|Italian Ethiopia; pre-Anschluss Europe|Africa,Europe,China|Italy occupies Ethiopia~Austria and Czechoslovakia remain independent~Japan’s wider invasion of China begins in 1937
contemporary|1938|1939|Anschluss & the road to war|Europe,China|Germany annexes Austria and the Sudetenland in 1938~Poland remains independent before the September 1939 invasion
contemporary|1940|1941|Axis conquests in Europe|Europe,Asia|German occupation of France, the Low Countries, Norway, and later the Balkans~The German invasion of the USSR begins in 1941~Check Pacific territories before December 1941
contemporary|1942|1944|The Axis high-water mark & retreat|Europe,Asia|German forces occupy large areas of the USSR~Japan occupies the Philippines, Malaya, Dutch East Indies, and Burma~Front lines change rapidly within this window
contemporary|1945|1946|Postwar occupation zones|Europe,Asia,India|Germany and Korea are divided into occupation zones~India has not yet been partitioned~European colonial restoration and independence movements overlap
contemporary|1947|1948|Partition & the end of the British Mandate|India,Near East,China|India and Pakistan separate in 1947~Israel appears in 1948~Republic of China still controls much of the mainland
contemporary|1949|1953|Two German states; the PRC & Korean War|Europe,China,Asia|People’s Republic of China on the mainland~East and West Germany are states~Korean War frontiers change~French Indochina before the 1954 settlement
contemporary|1954|1957|Divided Vietnam; early decolonization|Asia,Africa|Vietnam is divided at the 17th parallel~Sudan, Morocco, and Tunisia become independent in 1956; Ghana in 1957~Much of French Africa remains colonial
contemporary|1958|1960|The United Arab Republic; Year of Africa|Near East,Egypt,Africa|Egypt and Syria form the United Arab Republic~Many African states gain independence in 1960
contemporary|1961|1964|Algeria & the formation of Tanzania|Africa,Europe,Near East|Berlin is divided by the Wall~Algeria gains independence in 1962~Tanganyika and Zanzibar unite in 1964
contemporary|1965|1970|Singapore; the post-1967 Middle East|Asia,Near East,India|Singapore is independent~Israeli control expands in 1967~East Pakistan remains part of Pakistan before 1971
contemporary|1971|1974|Bangladesh; divided Vietnam|India,Asia,Africa|Bangladesh gains independence~North and South Vietnam remain~Angola and Mozambique remain Portuguese before 1975
contemporary|1975|1979|Postcolonial Portuguese Africa; Vietnam changes|Africa,Asia,Near East|Angola and Mozambique become independent~South Vietnam falls in 1975~Check Israeli withdrawal from Sinai beginning in 1979
contemporary|1980|1989|Zimbabwe; the late Cold War|Africa,Europe,Near East|Zimbabwe is independent~Sinai returns fully to Egypt by 1982~Germany is still divided; Namibia is not yet independent
contemporary|1990|1991|German & Yemeni unity; the last USSR|Europe,Near East,Africa,Asia|Germany and Yemen unite in 1990~Namibia is independent~The USSR survives until December 1991
contemporary|1992|1993|Post-Soviet states; new Czech & Eritrean borders|Europe,Africa,Asia|Former Soviet republics are independent~Czechoslovakia splits in January 1993~Eritrea becomes independent in May 1993
contemporary|1994|1999|Hong Kong, Macau & the DRC|China,Africa,Asia,Europe|Hong Kong returns to China in 1997; Macau in 1999~Zaire becomes DR Congo in 1997~Check East Timor’s changing status
contemporary|2000|2005|East Timor; Serbia & Montenegro|Asia,Europe|East Timor becomes independent in 2002~FR Yugoslavia is renamed Serbia and Montenegro in 2003
contemporary|2006|2010|Montenegro & Kosovo|Europe,Africa|Montenegro becomes independent in 2006~Kosovo declares independence in 2008; recognition is not universal~Sudan remains united
contemporary|2011|2013|South Sudan; pre-2014 Crimea|Africa,Europe|South Sudan is independent~Crimea remains under Ukrainian control
contemporary|2014|2021|Russian control of Crimea; Afghan republic|Europe,Asia|Russia occupies and claims annexation of Crimea; sovereignty remains disputed internationally~The Afghan republic falls in August 2021
contemporary|2022|2026|The war in Ukraine; Syria’s transition|Europe,Near East,Asia|Russia’s full-scale invasion of Ukraine begins in 2022; claimed borders differ from control~The fall of Assad’s regime in Syria is a late-2024 marker, not a feature of this entire window`;

  var windows = raw.split('\n').map(function (line, index) {
    var p = line.split('|');
    return { id: 'w' + String(index + 1).padStart(3, '0'), chapter: p[0], start: Number(p[1]), end: Number(p[2]), title: p[3], regions: p[4].split(','), clues: p[5].split('~') };
  });

  // Each refinement is restricted to a candidate window where the before/after
  // distinction is useful. A missing label is NEVER automatically a "before".
  // All dates here are already present in the supplied event outline.
  var milestones = [
    ['classical', -771, 'China', 'Has Western Zhou given way to Spring and Autumn states?', 'Western Zhou remains the mapped polity.', 'Spring and Autumn states are explicitly shown.'],
    ['classical', -475, 'China', 'Is China identified as Warring States rather than Spring and Autumn?', 'The map explicitly identifies Spring and Autumn China.', 'The map explicitly identifies the Warring States period.'],
    ['classical', -343, 'Egypt', 'Has Persia reconquered the independent Egyptian kingdom?', 'An independent Egyptian kingdom is clearly shown.', 'Egypt is clearly back under Achaemenid control.'],
    ['classical', -323, 'Near East', 'Has Alexander’s empire started to break into successor territories?', 'The map explicitly shows Alexander’s still-unified realm.', 'Successor kingdoms or divided commands are explicitly shown.'],
    ['classical', -221, 'China', 'Has Qin unified China?', 'Rival Warring States are still shown.', 'A unified Qin empire, or its successors, is shown.'],
    ['classical', -185, 'India', 'Has the Mauryan Empire broken up?', 'A Mauryan Empire is explicitly shown.', 'Post-Mauryan successor states are clearly shown.'],
    ['classical', -30, 'Egypt', 'Has Rome annexed Ptolemaic Egypt?', 'Egypt is explicitly Ptolemaic and independent of Rome.', 'Egypt is clearly a Roman possession.'],
    ['rome', 9, 'China', 'Is Xin rule shown in place of Western Han?', 'Western Han is explicitly shown before the Xin interruption.', 'Xin or the subsequent restored Han is explicitly identified.'],
    ['rome', 23, 'China', 'Has the Xin interruption ended?', 'Xin is still explicitly shown.', 'The post-Xin restoration is explicitly shown.'],
    ['rome', 116, 'Near East', 'Does Rome hold Trajan’s Mesopotamian conquests?', 'Mesopotamia is clearly outside Roman control.', 'Roman Mesopotamia is explicitly shown.'],
    ['rome', 265, 'China', 'Has Jin replaced Wei in northern China?', 'Wei is still explicitly labeled.', 'Jin has replaced Wei; this does not yet imply all China is united.'],
    ['rome', 280, 'China', 'Has Jin conquered the remaining Wu state?', 'Wu still holds southern China.', 'A unified Western Jin is explicitly shown.'],
    ['rome', 324, 'Europe', 'Has Constantine reunified the Roman Empire?', 'Rival eastern and western imperial rulers are explicitly shown.', 'Constantine’s reunited empire is explicitly identified.'],
    ['rome', 439, 'China', 'Has Northern Wei unified northern China?', 'Independent northern rivals are still clearly shown.', 'Northern Wei controls the unified north.'],
    ['rome', 493, 'Europe', 'Have the Ostrogoths replaced Odoacer in Italy?', 'Odoacer’s kingdom is explicitly shown in Italy.', 'Ostrogothic Italy is explicitly shown.'],
    ['rome', 534, 'Egypt', 'Has Justinian retaken Vandal North Africa?', 'The Vandal kingdom still holds North Africa.', 'Byzantine North Africa has replaced the Vandals.'],
    ['rome', 552, 'Asia', 'Is the Göktürk Khaganate established?', 'The preceding steppe configuration is explicitly shown.', 'The Göktürk Khaganate is explicitly labeled.'],
    ['caliphates', 668, 'Asia', 'Has Silla’s conquest of Goguryeo occurred?', 'Goguryeo remains an independent kingdom.', 'The post-conquest Silla / Tang configuration is shown.'],
    ['caliphates', 755, 'China', 'Does China show the An Lushan rebellion?', 'The map explicitly shows the preceding Tang political configuration.', 'Rebel territories from the An Lushan uprising are explicitly shown.'],
    ['caliphates', 878, 'Europe', 'Is the Danelaw explicitly established in England?', 'The preceding Anglo-Saxon configuration is clearly identified.', 'Danelaw territory is explicitly marked.'],
    ['caliphates', 909, 'Egypt', 'Has the Fatimid state appeared in Tunisia?', 'The preceding Aghlabid state is still explicitly shown.', 'Fatimid rule in Tunisia is explicitly shown.'],
    ['caliphates', 927, 'Europe', 'Is England shown as a united kingdom?', 'Separate preceding English kingdoms are clearly shown.', 'A united Kingdom of England is clearly shown.'],
    ['caliphates', 962, 'Europe', 'Is Otto’s Holy Roman Empire explicitly identified?', 'The map identifies the preceding East Frankish configuration.', 'The Holy Roman Empire is explicitly identified.'],
    ['caliphates', 979, 'China', 'Has Song completed its conquest of Northern Han?', 'Northern Han is still explicitly independent.', 'Northern Han has been absorbed by Song; Liao remains separate.'],
    ['caliphates', 1016, 'Europe', 'Does Cnut rule England as part of his North Sea realm?', 'The preceding English rule is explicitly shown.', 'Cnut’s English and Scandinavian holdings are explicitly shown.'],
    ['mongols', 1260, 'Egypt', 'Has the Mamluk victory at Ain Jalut changed control in Syria?', 'The preceding Mongol-controlled configuration is explicitly shown.', 'Post-Ain Jalut Mamluk control is clearly shown.'],
    ['mongols', 1299, 'Near East', 'Does the map use an independent Ottoman beylik label?', 'The map explicitly places the territory under the preceding authority.', 'An Ottoman beylik is explicitly labeled; 1299 is a conventional foundation date.'],
    ['mongols', 1461, 'Near East', 'Has the Empire of Trebizond fallen?', 'An independent Empire of Trebizond is clearly shown.', 'Trebizond is clearly under Ottoman control.'],
    ['mongols', 1478, 'Europe', 'Has Muscovy annexed Novgorod?', 'Novgorod is still shown independently.', 'Novgorod is clearly absorbed into Muscovy.'],
    ['colonial', 1500, 'Americas', 'Is Portugal’s claim to Brazil explicitly shown?', 'The map explicitly depicts Brazil before the Portuguese claim.', 'Portuguese Brazil or the Portuguese claim is explicitly marked.'],
    ['colonial', 1552, 'Europe', 'Has Russia annexed Kazan?', 'Kazan is still shown as a separate khanate.', 'Kazan is clearly incorporated into Russia.'],
    ['colonial', 1603, 'Asia', 'Is Japan explicitly under the Tokugawa shogunate?', 'Japan is explicitly identified with the preceding Toyotomi order.', 'The Tokugawa shogunate is explicitly identified.'],
    ['colonial', 1608, 'Americas', 'Is the French settlement of Quebec present?', 'The map explicitly depicts the settlement pattern before Quebec’s foundation.', 'Quebec is explicitly marked as a French settlement.'],
    ['colonial', 1664, 'Americas', 'Has England taken Dutch New Netherland?', 'Dutch New Netherland is clearly shown.', 'English New York is clearly shown instead.'],
    ['colonial', 1682, 'Americas', 'Is France’s Louisiana claim explicitly marked?', 'The map explicitly identifies the area before that French claim.', 'French Louisiana is explicitly marked.'],
    ['colonial', 1722, 'Near East', 'Has Safavid control collapsed after the Afghan conquest?', 'Safavid rule still clearly controls the preceding realm.', 'Afghan or other successor control is explicitly shown.'],
    ['revolutions', 1793, 'Europe', 'Has the Second Partition reduced Poland-Lithuania?', 'The larger post-1772 Commonwealth is still shown.', 'The much-reduced Commonwealth, or its disappearance, is shown.'],
    ['revolutions', 1842, 'China', 'Is Hong Kong a British possession?', 'Hong Kong is explicitly part of Qing territory.', 'Hong Kong is explicitly under British control.'],
    ['revolutions', 1858, 'China', 'Has Russia acquired Qing territory north of the Amur?', 'The pre-cession Qing–Russian boundary is clearly shown.', 'The new Russian territory north of the Amur is clearly shown.'],
    ['revolutions', 1860, 'China', 'Does Russia hold the coastal part of Outer Manchuria?', 'The coastal territory remains explicitly Qing.', 'Russia’s new Pacific coastal territory is clearly shown.'],
    ['revolutions', 1867, 'Europe', 'Is the North German Confederation established?', 'The preceding German state arrangement is clearly shown.', 'The North German Confederation is explicitly shown.'],
    ['revolutions', 1870, 'Europe', 'Has Italy annexed Rome?', 'Rome is still controlled by the Papal States.', 'Rome is clearly part of the Kingdom of Italy.'],
    ['revolutions', 1889, 'Americas', 'Is Brazil explicitly a republic rather than an empire?', 'Brazil is explicitly labeled as an empire.', 'Brazil is explicitly labeled as a republic.'],
    ['revolutions', 1903, 'Americas', 'Is Panama independent of Colombia?', 'Panama is clearly part of Colombia.', 'An independent Panama is clearly shown.'],
    ['revolutions', 1908, 'Europe', 'Does the map explicitly mark Bosnia’s annexation by Austria-Hungary?', 'Bosnia is explicitly shown as occupied or administered, not annexed.', 'Bosnia is explicitly shown as annexed; ordinary coloring may not distinguish this.'],
    ['contemporary', 1935, 'Europe', 'Has the Saar returned to Germany?', 'The Saar Basin is a separate territory.', 'The Saar is clearly incorporated into Germany.'],
    ['contemporary', 1948, 'Near East', 'Is the State of Israel present?', 'The preceding British Mandate configuration is clearly shown.', 'The State of Israel is explicitly shown.'],
    ['contemporary', 1956, 'Africa', 'Have Sudan, Morocco, and Tunisia become independent?', 'Their preceding colonial or protectorate status is explicitly shown.', 'The three independent states are explicitly shown.'],
    ['contemporary', 1957, 'Africa', 'Is Ghana independent?', 'The Gold Coast is still explicitly British.', 'Independent Ghana is explicitly shown.'],
    ['contemporary', 1960, 'Africa', 'Are the new 1960 African states independent?', 'French West / Equatorial African colonial federations are still explicitly shown.', 'The new independent states, such as Chad and Niger, are clearly shown.'],
    ['contemporary', 1962, 'Africa', 'Is Algeria independent of France?', 'Algeria is clearly under French rule.', 'Independent Algeria is clearly shown.'],
    ['contemporary', 1964, 'Africa', 'Have Tanganyika and Zanzibar united?', 'Tanganyika and Zanzibar are clearly separate states.', 'A united Tanzania is explicitly shown.'],
    ['contemporary', 1967, 'Near East', 'Does Israel control Sinai, the West Bank, and the Golan Heights?', 'The map clearly shows the pre-1967 control lines.', 'The post-Six-Day-War control lines are clearly shown, not necessarily recognized sovereignty.'],
    ['contemporary', 1982, 'Near East', 'Has Israel completed its withdrawal from Sinai?', 'Israel still clearly controls some Sinai territory.', 'Sinai is entirely under Egyptian control.'],
    ['contemporary', 1993, 'Europe', 'Has Czechoslovakia split?', 'Czechoslovakia is still a single state.', 'The Czech Republic and Slovakia are clearly separate states.'],
    ['contemporary', 1997, 'China', 'Has Hong Kong returned to Chinese sovereignty?', 'Hong Kong is explicitly a British territory.', 'Hong Kong is explicitly under Chinese sovereignty.'],
    ['contemporary', 1999, 'China', 'Has Macau returned to Chinese sovereignty?', 'Macau is explicitly a Portuguese territory.', 'Macau is explicitly under Chinese sovereignty.'],
    ['contemporary', 2002, 'Asia', 'Is East Timor an independent state?', 'The map explicitly identifies the preceding UN-administered configuration.', 'Independent East Timor / Timor-Leste is explicitly shown.'],
    ['contemporary', 2003, 'Europe', 'Is the state explicitly named Serbia and Montenegro?', 'The state is explicitly labeled Federal Republic of Yugoslavia.', 'The state is explicitly labeled Serbia and Montenegro.'],
    ['contemporary', 2008, 'Europe', 'Is Kosovo shown as having declared independence?', 'Kosovo is explicitly shown in its preceding status.', 'Kosovo is explicitly identified as independent; recognition varies.'],
    ['contemporary', 2021, 'Asia', 'Has Taliban rule replaced the Afghan republic?', 'The Afghan republic is explicitly shown as the government in control.', 'The restored Taliban government is explicitly shown in control.'],
    ['contemporary', 2024, 'Near East', 'Has the Assad government in Syria fallen?', 'The Assad government is explicitly identified as still in power.', 'The post-Assad government is explicitly identified.']
  ].map(function (m, index) {
    return { id: 'm' + (index + 1), chapter: m[0], year: m[1], region: m[2], question: m[3], before: m[4], after: m[5] };
  });

  root.ChronoData = { eras: eras, chapters: chapters, windows: windows, milestones: milestones, coverageEnd: 2026, version: 1 };
})(typeof window !== 'undefined' ? window : global);
