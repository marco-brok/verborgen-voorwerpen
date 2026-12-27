// The words of the Kruiswoordpuzzel, with what they are asked by. One `word|clue` per line, letters only, never an ij (that
// would be one square or two, and nobody agrees which). The puzzles in puzzle-kruis-grids.js name words from these lists:
// take none away. A clue may be improved.
const list = (s) => Object.fromEntries(s.trim().split('\n').map((l) => l.split('|')));

export const EASY = list(`
aap|Dier dat graag bananen eet
appel|Rond stuk fruit, rood of groen
auto|Rijdt op vier wielen over de weg
baby|Heel klein kindje
bad|Hier word je lekker schoon in
bakker|Hij maakt brood
bal|Daar kun je tegen schoppen
banaan|Krom geel fruit
bed|Hier slaap je in
beer|Groot bruin dier dat van honing houdt
bel|Druk erop en je hoort: tring!
bloem|Staat in een vaas
boek|Hier kun je uit lezen
boom|Heeft een stam, takken en blaadjes
boot|Vaart op het water
bos|Hier staan heel veel bomen
bril|Draag je op je neus om beter te zien
broek|Kledingstuk met twee pijpen
broer|Jongen in hetzelfde gezin
brood|Hier smeer je boter op
brug|Hier ga je over het water
bus|Daar passen veel mensen in, je stapt in bij de halte
clown|Grappige man met een rode neus
deur|Doe je open om naar binnen te gaan
dief|Hij steelt spullen
doos|Van karton, je stopt er iets in
draak|Spuwt vuur in sprookjes
duif|Grijze vogel die roekoe zegt
eend|Vogel die kwaakt en zwemt
eekhoorn|Klein dier met een pluimstaart dat nootjes verstopt
egel|Dier met stekels
ezel|Dier dat i-a roept
feest|Met slingers en taart
fiets|Heeft twee wielen en trappers
fles|Hier zit drinken in
gans|Witte vogel die gakt
geit|Dier met een sik dat mekkert
giraf|Dier met een heel lange nek
glas|Hier drink je uit
gras|Groen, en je moet het maaien
haai|Vis met scherpe tanden
haan|Roept kukeleku
haar|Groeit op je hoofd
hand|Heeft vijf vingers
haas|Lijkt op een konijn, met langere oren
hek|Staat om een weiland
hemd|Draag je onder je trui
herfst|Dan vallen de blaadjes van de bomen
hond|Dier dat blaft
huis|Hier woon je in
jas|Trek je aan als het koud is
jurk|Kledingstuk voor een prinses
kaars|Staat op een taart als je jarig bent
kaas|Gele plakken op je brood
kam|Hiermee doe je je haar netjes
kasteel|Hier wonen een koning en een koningin
kat|Dier dat miauwt
kers|Klein rood fruit met een pit
kikker|Groen dier dat kwaakt en springt
kip|Legt eieren
klok|Hierop zie je hoe laat het is
koe|Geeft melk en zegt boe
koek|Lekker bij de thee
koning|Hij draagt een kroon
krab|Dier met scharen dat opzij loopt
kroon|Draagt de koning op zijn hoofd
kussen|Hier ligt je hoofd op in bed
lamp|Geeft licht
leeuw|Hij brult en heeft manen
lente|Dan komen de bloemen weer op
lepel|Hiermee eet je soep
maan|Zie je in het donker aan de lucht
melk|Wit drinken van de koe
mier|Heel klein dier dat in een hoop woont
mol|Dier dat gangen graaft onder het gras
mond|Hier praat en eet je mee
muis|Klein dier dat van kaas houdt
muts|Draag je op je hoofd als het koud is
neus|Hier ruik je mee
oma|De moeder van je vader of moeder
oor|Hier hoor je mee
opa|De vader van je vader of moeder
paard|Dier waarop je kunt rijden
paraplu|Houdt je droog als het regent
peer|Groen fruit, smal van boven en dik van onder
pen|Hiermee schrijf je
piraat|Zeerover met een ooglapje
pizza|Ronde platte hap uit Italië
poes|Ander woord voor een kat
pop|Speelgoed dat op een kindje lijkt
raam|Hier kun je doorheen naar buiten kijken
regen|Water dat uit de wolken valt
ridder|Hij draagt een harnas
ring|Sieraad om je vinger
robot|Machine die lijkt op een mens
roos|Bloem met doorns
schaap|Dier met wol
schaar|Hiermee knip je
schat|Een kist vol goud van een piraat
schip|Grote boot
school|Hier leer je lezen en rekenen
slak|Traag dier met een huisje op zijn rug
slang|Lang dier zonder poten dat sist
slee|Hiermee glij je door de sneeuw
sneeuw|Witte vlokken in de winter
soep|Eet je uit een kom, met een lepel
sok|Zit om je voet, in je schoen
spin|Maakt een web en heeft acht poten
staart|Daar kwispelt een hond mee
ster|Twinkelt aan de hemel
stoel|Hier zit je op
strand|Hier bouw je een zandkasteel
taart|Eet je op een verjaardag
tafel|Hieraan eet je
tand|Wordt gepoetst met een borstel
tent|Hier slaap je in op de camping
thee|Warm drinken met een zakje erin
tomaat|Rood en rond, in de sla of op pizza
trap|Hiermee ga je naar boven
trein|Rijdt over het spoor
trui|Warm kledingstuk met mouwen
uil|Vogel die 's nachts wakker is
vis|Dier dat in een kom kan zwemmen
vlag|Wappert aan een stok
vlieg|Klein beestje dat zoemt om je eten
vlinder|Was eerst een rups
voet|Heeft vijf tenen
vogel|Dier met veren en een snavel
vos|Rood dier met een dikke staart
vuur|Is heet en heeft vlammen
water|Komt uit de kraan
wiel|Is rond en draait
winter|Dan kan het sneeuwen
wolf|Hij wilde Roodkapje opeten
wolk|Drijft wit of grijs door de lucht
wortel|Oranje groente, lekker voor een konijn
zebra|Dier met zwarte en witte strepen
zee|Heel veel zout water
zeep|Schuimt als je je handen wast
zomer|Dan is het lekker warm
zon|Geel en warm aan de lucht
zus|Meisje in hetzelfde gezin
zwaan|Grote witte vogel met een lange hals
`);

export const PLAIN = list(`
aarde|Planeet waarop we wonen
actie|Zie je veel in een spannende film
adres|Straat, huisnummer en woonplaats
agenda|Hierin staan je afspraken
alarm|Gaat af bij brand of inbraak
ananas|Tropische vrucht met een kroontje
anker|Houdt een schip op zijn plaats
arend|Grote roofvogel
asperge|Wit goud uit Limburg
avond|Tussen middag en nacht
baard|Haar op de kin
balkon|Buitenplek aan een flat
beker|Prijs voor de winnaar
berg|Hoger dan een heuvel
bezem|Vervoer van een heks
biet|Rode groente
blad|Pagina, of deel van een boom
blik|Conserven zitten erin
bord|Hier ligt je eten op
borstel|Voor je haar of je tanden
boter|Gemaakt van room
brand|Daarvoor bel je de mannen en vrouwen met de spuit
brief|Bericht in een envelop
buik|Daar zit je navel
buur|Iemand die naast je woont
cactus|Plant die weinig water nodig heeft en prikt
camera|Hiermee maak je foto's
citroen|Zure gele vrucht
cola|Bruine frisdrank met prik
computer|Heeft een scherm en een toetsenbord
dak|Bovenkant van een huis
dame|Beleefd woord voor een vrouw
dans|Bewegen op muziek
deken|Houdt je warm in bed
dokter|Gaat na wat je mankeert
dorp|Kleiner dan een stad
douche|Sneller klaar dan een bad
dromen|Doe je in je slaap
druif|Hiervan wordt wijn gemaakt
duin|Zandheuvel aan zee
eiland|Land met water eromheen
emmer|Neem je mee om de ramen te lappen
engel|Heeft vleugels en een aureool
eten|Doe je aan tafel
familie|Ooms, tantes, neven en nichten
film|Draait in de bioscoop
flat|Hoog gebouw met veel woningen
fluit|Instrument waar je op blaast
foto|Plaatje uit een toestel
garage|Hier staat de auto binnen
gast|Iemand die op bezoek komt
geel|Kleur van een citroen
geld|Zit in je portemonnee
gitaar|Instrument met zes snaren
goud|Edelmetaal van de eerste prijs
groen|Kleur van gras
groente|Gezond, zoals bloemkool en spinazie
hamer|Hiermee sla je een spijker in de muur
harp|Groot instrument met heel veel snaren
hart|Het klopt in je borst
haven|Ligplaats voor schepen
heks|Zij heeft een zwarte kat en een ketel
helm|Bescherming voor je hoofd
hert|Bosdier met een gewei
hoed|Hoofddeksel met een rand
honing|Zoet werk van bijen
hotel|Slaapplaats op vakantie, met een receptie
iglo|Huis van sneeuw
insect|Dier met zes poten
kameel|Woestijndier met twee bulten
kano|Smalle boot met een peddel
kapper|Knipt haar
keuken|Hier wordt gekookt
klas|Groep leerlingen
koffer|Pak je in voor de vakantie
koffie|Warme drank van gemalen bonen
kraan|Daar komt water uit
krant|Elke dag vol nieuws
kust|Waar land en zee elkaar raken
ladder|Klimt een schilder op
lawaai|Heel veel herrie
leraar|Staat voor de klas
lift|Brengt je zonder trap naar boven
limonade|Siroop met water
lucht|Is blauw bij mooi weer
maand|Er gaan er twaalf in een jaar
magneet|Trekt metaal aan
markt|Kramen op een plein
masker|Draag je voor je gezicht
matroos|Werkt op een schip
meer|Grote plas water
mes|Snijdt je vlees
meter|Honderd centimeter
minuut|Zestig seconden
molen|Heeft wieken en maalt graan
motor|Tweewieler die hard kan
munt|Geldstuk
museum|Hier hangt kunst
muur|Daar hang je een schilderij aan
naald|Heeft een oog, maar ziet niets
nacht|Als het donker is en iedereen slaapt
nest|Huis van een vogel
noot|Te kraken, of te zingen
noord|Windrichting van de poolster
oester|Schelpdier met soms een parel
olifant|Dier met een slurf
oom|Broer van je moeder
oranje|Kleur van het Nederlands elftal
orkest|Heel veel muzikanten bij elkaar
paars|Rood en blauw door elkaar
panda|Zwart-witte beer die bamboe eet
papier|Daar schrijf je op
parel|Sieraad uit een oester
park|Groene plek in de stad
pasta|Spaghetti en macaroni
peper|Staat naast het zout
piano|Instrument met zwarte en witte toetsen
pinguin|Zuidpoolvogel in rokkostuum
planeet|Mars is er een
plant|Staat in een pot en wil water
politie|Vangt boeven
post|Komt door de brievenbus
prins|Zoon van een koning
radio|Daar komt muziek uit, zonder beeld
raket|Vliegt naar de maan
restaurant|Hier bestel je iets van de kaart
rivier|De Maas bijvoorbeeld
rok|Kledingstuk zonder pijpen
rood|Stoppen bij dit licht
rugzak|Tas met twee schouderbanden
saus|Gaat over je eten
schilder|Rembrandt was er een
schoen|Heeft een zool en veters
sjaal|Wol om je nek
slager|Verkoopt vlees
sleutel|Past op een slot
slot|Hangt aan je fiets
snoep|Slecht voor je tanden
spiegel|Hierin zie je jezelf
spinazie|Groente waar Popeye sterk van werd
stad|Utrecht bijvoorbeeld
station|Hier stoppen treinen
steen|Hard en grijs, ligt op straat
stilte|Als niemand iets zegt
storm|Windkracht negen
straat|Daar staan huizen aan
suiker|Maakt je thee zoet
tante|Zus van je vader
telefoon|Hiermee bel je iemand op
tennis|Sport met racket en net
theater|Hier zie je een toneelstuk
toren|Hoog deel van een kerk
trommel|Instrument met stokken, of koekblik
tulp|Nederlandse bloem uit een bol
tuin|Hier staan planten achter je huis
tunnel|Weg onder de grond
veer|Zit aan een vogel
verf|Gaat met een kwast op de muur
vinger|Je hebt er tien
vlees|Verkoopt de slager
vliegtuig|Landt op Schiphol
vloer|Daar loop je binnen op
vork|Ligt links van je bord
vraag|Daar hoort een antwoord bij
vriend|Iemand die je graag mag
vulkaan|Berg die kan uitbarsten
walvis|Grootste dier in zee
wekker|Maakt je 's ochtends wakker
week|Zeven dagen
wind|Laat bladeren waaien
woord|Bestaat uit letters
worst|Lekker bij de boerenkool
zadel|Hier zit je op als je fietst
zand|Ligt op het strand
zilver|Tweede plaats
zout|Smaak van zeewater
zuid|Tegenover noord
zwembad|Hier trek je baantjes
`);

export const HARD = list(`
aambeeld|Werkblok van de smid
abrikoos|Oranje vrucht, vaak gedroogd gegeten
accent|Verraadt waar je vandaan komt
accu|Voeding van een elektrische auto
advocaat|Verdediger in toga, of drankje met slagroom
afgrond|Diepe kloof waar je niet in wilt vallen
akkoord|Drie tonen tegelijk, of: afgesproken
alibi|Bewijs dat je ergens anders was
amandel|Noot in marsepein
anekdote|Kort en grappig verhaal
antenne|Ontvangt signalen op het dak
applaus|Handen op elkaar na de voorstelling
archief|Bewaarplaats van oude stukken
architect|Hij tekent je huis
atlas|Boek vol kaarten
atleet|Doet mee aan hardlopen of verspringen
augurk|Zuur komkommertje
badmeester|Houdt zwemmers in de gaten
bamboe|Reuzengras uit Azië
barometer|Voorspelt mooi weer of regen
basalt|Donker gesteente op de dijk
bever|Bouwer van dammen
biograaf|Schrijft het leven van een ander
bliksem|Komt voor de donder
boemerang|Komt terug als je hem goed gooit
bonsai|Boompje in het klein
bretel|Alternatief voor een riem
brons|Metaal van de derde plaats
buffel|Zwaargewicht met hoorns
cabaret|Humor op het toneel
carnaval|Feest in het zuiden, met een prins
cement|Bindmiddel in beton
cirkel|Figuur zonder begin of eind
colonne|Rij voertuigen achter elkaar
concert|Muziekuitvoering
decor|Achtergrond op het toneel
detective|Speurneus
diamant|Hardste edelsteen
dirigent|Zwaait met een stokje, maar tovert niet
domino|Spel met stenen en stippen
dynamo|Gaf vroeger licht op de fiets
echo|Antwoord uit de bergen
eclips|Verduistering van zon of maan
ekster|Vogel die van glimmende dingen zou houden
element|Zuurstof is er een
emigrant|Verlaat zijn land voorgoed
erosie|Slijtage door wind en water
etalage|Raam van een winkel
etmaal|Vierentwintig uur
evenaar|Verdeelt de aarde in noord en zuid
fabel|Verhaal met dieren en een les
fagot|Lang houten blaasinstrument
fazant|Kleurrijke vogel voor de jager
fossiel|Versteende rest uit de oertijd
fresco|Schildering op natte kalk
galop|Snelste gang van een paard
gember|Scherpe wortel uit Azië
geiser|Spuit heet water uit de grond
gletsjer|Rivier van ijs
gordel|Klik vast in de auto
graniet|Harde steen voor een aanrecht
grot|Hol in een rots
hagel|Harde neerslag, of broodbeleg
harnas|Pak van een ridder
havik|Roofvogel met scherpe ogen
helium|Laat ballonnen opstijgen
horizon|Daar raakt de lucht de zee
hypotheek|Lening voor een huis
idool|Aanbeden ster
index|Alfabetische lijst achter in een boek
ivoor|Materiaal van slagtanden
jargon|Vaktaal
jubileum|Vijfentwintig jaar getrouwd bijvoorbeeld
kaneel|Specerij op de appeltaart
kapitein|Hij verlaat als laatste het schip
karavaan|Stoet kamelen door de woestijn
kelder|Onderste verdieping
kerker|Gevangenis onder een kasteel
klimaat|Het weer over vele jaren
kolibrie|Vogeltje dat stil in de lucht hangt
komeet|Hemellichaam met een staart
kompas|Wijst naar het noorden
koraal|Vormt een rif
kosmos|Heelal
krater|Mond van een vulkaan
kurk|Komt met een plop uit de fles
labyrint|Doolhof
lantaarn|Verlichting langs de straat
lavendel|Paarse geurplant uit de Provence
lawine|Gevaar op de piste
legende|Oud verhaal, of uitleg bij een kaart
logica|Leer van het juist redeneren
loods|Gids voor schepen, of opslagplaats
lotus|Heilige waterbloem
luipaard|Katachtige met vlekken
magma|Vloeibaar gesteente onder de grond
mammoet|Harige voorganger van de olifant
marathon|Ruim tweeënveertig kilometer
marmer|Steen van beeldhouwers
medaille|Eremetaal met een keerzijde
menhir|Steen op de rug van Obelix
meteoor|Vallende ster
metselaar|Werkt met baksteen en specie
minaret|Toren van een moskee
moeras|Drassig gebied
monnik|Bewoner van een klooster
mozaiek|Kunstwerk van steentjes
mummie|Ingepakte farao
nectar|Lokt bijen naar de bloem
nomade|Trekt van plek naar plek
notaris|Bezegelt de koop van je huis
oase|Groene plek in de woestijn
oceaan|De Stille is de grootste
octopus|Inktvis met acht armen
oksel|Holte onder je arm
omelet|Gebakken ei uit de pan
opera|Gezongen toneelstuk
orgel|Kerkinstrument met veel pijpen
orkaan|Tropische storm met een oog
otter|Zwemmend roofdier met een dichte vacht
ozon|Laag die ons beschermt tegen de zon
paleis|Statig huis van een vorst
palet|Mengplank van de schilder
pantser|Bescherming van een schildpad
parade|Feestelijke optocht
parasiet|Leeft op kosten van een ander
passer|Hiermee teken je een cirkel
pauk|Grote keteltrom
pelgrim|Loopt naar Santiago de Compostella
pendule|Klok op de schoorsteenmantel
periscoop|Oog van een onderzeeboot
piramide|Graf van een farao
plafond|Boven je hoofd, onder de zolder
plagiaat|Pronken met andermans tekst
pleister|Plakt op een wondje
polder|Drooggemalen land
porselein|Breekbaar goed uit Delft of China
postzegel|Verzamelobject op een brief
prisma|Breekt licht in kleuren
propeller|Schroef van een vliegtuig
puzzel|Dit is er een
radar|Ziet schepen in de mist
recept|Voorschrift van dokter of kok
rechter|Hij velt het vonnis
reiger|Staat op een poot aan de slootkant
rebus|Raadsel in plaatjes
ritme|Maat in de muziek
rotonde|Kruispunt waar je rond rijdt
rozet|Prijs voor een springpaard
saffraan|Duurste specerij ter wereld
satelliet|Draait om de aarde en geeft tv door
saturnus|Planeet met ringen
sauna|Zweten op z'n Fins
schaduw|Volgt je overal, behalve in het donker
schoener|Zeilschip met minstens twee masten
schorpioen|Dier met een giftige staart, ook sterrenbeeld
sirene|Loeit op een ziekenauto
skelet|Alle botten bij elkaar
sluis|Lift voor schepen
smaragd|Groene edelsteen
sonnet|Gedicht van veertien regels
spion|Geheim agent
spiraal|Vorm van een wenteltrap
sprinkhaan|Groen insect met sterke achterpoten
stethoscoop|Luisterapparaat van de dokter
sultan|Oosterse vorst
symfonie|Beethoven schreef er negen
telescoop|Haalt de sterren dichterbij
termiet|Insect dat hout eet
terras|Koffie in de zon
thermometer|Meet of je koorts hebt
tornado|Wervelwind met een slurf
triangel|Driehoek in het orkest
troon|Zetel van een vorst
trompet|Koperen blaasinstrument met drie ventielen
turbine|Schoepenrad in een energiecentrale
uranium|Brandstof voor een kerncentrale
vacht|Jas van een dier
valuta|Buitenlands geld
vampier|Heeft een hekel aan knoflook
vanille|Smaak van gele vla
violist|Speelt met een strijkstok
vlecht|Haar in drie strengen
vonnis|Uitspraak van de rechter
vuurtoren|Baken aan de kust
waterval|De Niagara is er een
weegschaal|Vertelt je gewicht, ook sterrenbeeld
zandloper|Klok zonder wijzers
zeppelin|Luchtschip in de vorm van een sigaar
zigzag|Van links naar rechts en weer terug
zodiak|Dierenriem
`);
