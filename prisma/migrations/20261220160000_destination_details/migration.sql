INSERT INTO "countries" ("id", "name", "name_ro", "code") VALUES
  ('catalog-country-HU', 'Ungaria', 'Ungaria', 'HU'),
  ('catalog-country-DK', 'Danemarca', 'Danemarca', 'DK')
ON CONFLICT ("code") DO UPDATE
SET "name" = EXCLUDED."name", "name_ro" = EXCLUDED."name_ro";

WITH destinations ("name", "slug", "latitude", "longitude", "country_code", "days", "daily_eur", "description") AS (
  VALUES
    ('Lisabona', 'lisabona', 38.7223, -9.1393, 'PT', 4, 90, 'Cartiere colorate, tramvaie istorice și seri lungi lângă ocean.'),
    ('Porto', 'porto', 41.1579, -8.6291, 'PT', 3, 72, 'Râu, poduri emblematice și degustări în orașul vinului de Porto.'),
    ('Madrid', 'madrid', 40.4168, -3.7038, 'ES', 4, 105, 'Muzee de clasă mondială, piețe animate și tapas până târziu.'),
    ('Valencia', 'valencia', 39.4699, -0.3763, 'ES', 4, 88, 'Arhitectură modernă, oraș vechi și plaje mediteraneene.'),
    ('Roma', 'roma', 41.9028, 12.4964, 'IT', 4, 125, 'Istorie antică, piețe de cartier și bucătărie romană.'),
    ('Florența', 'florenta', 43.7696, 11.2558, 'IT', 3, 118, 'Artă renascentistă, străzi pietruite și priveliști peste Arno.'),
    ('Paris', 'paris', 48.8566, 2.3522, 'FR', 5, 170, 'Muzee, bistrouri și plimbări prin cartiere cu personalitate.'),
    ('Amsterdam', 'amsterdam', 52.3676, 4.9041, 'NL', 3, 155, 'Canale, muzee și cartiere ușor de explorat cu bicicleta.'),
    ('Praga', 'praga', 50.0755, 14.4378, 'CZ', 3, 82, 'Poduri, arhitectură gotică și cafenele la fiecare colț.'),
    ('Budapesta', 'budapesta', 47.4979, 19.0402, 'HU', 3, 78, 'Băi termale, panorame de pe Dunăre și viață de noapte.'),
    ('Viena', 'viena', 48.2082, 16.3738, 'AT', 4, 135, 'Palate, cafenele istorice și o scenă culturală bogată.'),
    ('Copenhaga', 'copenhaga', 55.6761, 12.5683, 'DK', 3, 185, 'Design nordic, porturi colorate și o cultură urbană relaxată.'),
    ('Atena', 'atena', 37.9838, 23.7275, 'GR', 4, 95, 'Situri antice, cartiere cu terase și priveliști spre Acropole.'),
    ('Kraków', 'krakow', 50.0647, 19.9450, 'PL', 3, 75, 'Piață medievală, cafenele și excursii în împrejurimi.')
)
INSERT INTO "cities" (
  "id", "name", "slug", "latitude", "longitude", "country_id",
  "recommended_days", "budget_level", "estimated_daily_eur", "short_description"
)
SELECT
  'catalog-' || destination."slug",
  destination."name",
  destination."slug",
  destination."latitude",
  destination."longitude",
  country."id",
  destination."days",
  CASE
    WHEN destination."daily_eur" < 90 THEN 'LOW'::"BudgetLevel"
    WHEN destination."daily_eur" > 140 THEN 'HIGH'::"BudgetLevel"
    ELSE 'MID'::"BudgetLevel"
  END,
  destination."daily_eur",
  destination."description"
FROM destinations AS destination
JOIN "countries" AS country ON country."code" = destination."country_code"
ON CONFLICT ("slug") DO UPDATE SET
  "name" = EXCLUDED."name",
  "latitude" = EXCLUDED."latitude",
  "longitude" = EXCLUDED."longitude",
  "country_id" = EXCLUDED."country_id",
  "recommended_days" = EXCLUDED."recommended_days",
  "budget_level" = EXCLUDED."budget_level",
  "estimated_daily_eur" = EXCLUDED."estimated_daily_eur",
  "short_description" = EXCLUDED."short_description";

WITH attraction_data ("city_slug", "name", "description", "category", "visit_hours") AS (
  VALUES
    ('venetia', 'Bazilica Sfântul Marcu', 'Mozaicurile aurii și piața monumentală spun povestea vechii Republici Venețiene.', 'LANDMARK', 2.0),
    ('milano', 'Domul din Milano', 'Urcă pe terasa catedralei pentru o priveliște amplă peste centrul orașului.', 'LANDMARK', 2.5),
    ('napoli', 'Castel dell’Ovo', 'Fortăreața de pe malul mării oferă panorame spre Golful Napoli și Vezuviu.', 'LANDMARK', 1.5),
    ('verona', 'Arena din Verona', 'Amfiteatrul roman este unul dintre cele mai bine păstrate din Italia.', 'LANDMARK', 1.5),
    ('siena', 'Piazza del Campo', 'Piața în formă de scoică este inima centrului medieval și locul cursei Palio.', 'LANDMARK', 1.0),
    ('bologna', 'Piazza Maggiore', 'Piața centrală reunește bazilica San Petronio și palatele istorice ale orașului.', 'LANDMARK', 1.5),
    ('matera', 'Sassi di Matera', 'Cartierele săpate în stâncă păstrează locuințe și biserici rupestre vechi de secole.', 'NEIGHBORHOOD', 3.0),
    ('pisa', 'Turnul înclinat din Pisa', 'Urcă în turnul campanilă și explorează întregul complex monumental din Piazza dei Miracoli.', 'LANDMARK', 2.0),
    ('lucca', 'Zidurile renascentiste', 'Plimbarea pe zidurile transformate în promenadă oferă o perspectivă liniștită asupra orașului.', 'LANDMARK', 1.5),
    ('ravello', 'Villa Rufolo', 'Grădinile suspendate sunt cunoscute pentru terasele cu vedere spre Coasta Amalfi.', 'LANDMARK', 1.5),
    ('positano', 'Spiaggia Grande', 'Plaja principală oferă vedere spre casele colorate care urcă pe versant.', 'NATURE', 2.0),
    ('alberobello', 'Trulli din Alberobello', 'Casele conice tradiționale formează un peisaj arhitectural unic în cartierul Rione Monti.', 'NEIGHBORHOOD', 2.0),
    ('cefalu', 'Catedrala din Cefalù', 'Catedrala normandă și mozaicurile sale domină piața vechiului oraș de coastă.', 'LANDMARK', 1.5),
    ('nisa', 'Promenade des Anglais', 'Promenada de pe malul Mediteranei leagă plajele de centrul orașului.', 'NATURE', 1.5),
    ('lyon', 'Bazilica Notre-Dame de Fourvière', 'Bazilica de pe deal oferă una dintre cele mai cunoscute panorame asupra orașului Lyon.', 'LANDMARK', 2.0),
    ('strasbourg', 'Catedrala Notre-Dame din Strasbourg', 'Urcă în turnul gotic pentru a vedea acoperișurile centrului vechi și fluviul Rin.', 'LANDMARK', 2.0),
    ('colmar', 'La Petite Venise', 'Canalele și casele cu fațade colorate fac din acest cartier una dintre cele mai fotogenice zone ale orașului.', 'NEIGHBORHOOD', 1.5),
    ('annecy', 'Lacul Annecy', 'Malurile lacului și traseele pietonale sunt ideale pentru plimbări și activități în aer liber.', 'NATURE', 2.5),
    ('bordeaux', 'Place de la Bourse', 'Fațada clasică și oglinda de apă reflectă una dintre piețele emblematice ale orașului.', 'LANDMARK', 1.0),
    ('avignon', 'Palatul Papilor', 'Palatul-fortăreață medievală prezintă istoria perioadei în care Avignon a fost reședință papală.', 'LANDMARK', 2.5),
    ('carcassonne', 'Cetatea medievală Carcassonne', 'Zidurile duble și turnurile cetății formează un ansamblu medieval impresionant.', 'LANDMARK', 3.0),
    ('saint-malo', 'Zidurile orașului Saint-Malo', 'Traseul de pe metereze oferă vedere spre port, orașul vechi și maree.', 'LANDMARK', 1.5),
    ('mont-saint-michel', 'Abația Mont-Saint-Michel', 'Abația gotică se ridică deasupra golfului, unde peisajul se schimbă odată cu mareea.', 'LANDMARK', 3.0),
    ('barcelona', 'Sagrada Família', 'Bazilica proiectată de Antoni Gaudí impresionează prin fațadele sculptate și interiorul luminos.', 'LANDMARK', 2.5),
    ('sevilla', 'Plaza de España', 'Piața semicirculară combină arcade, poduri și ceramică decorativă în Parcul María Luisa.', 'LANDMARK', 1.5),
    ('granada', 'Alhambra', 'Palatele nasride și grădinile Generalife sunt reperele majore ale patrimoniului andaluz.', 'LANDMARK', 3.0),
    ('cordoba', 'Moscheea-Catedrală din Córdoba', 'Arcurile interioare și succesiunea de coloane arată straturile istorice ale monumentului.', 'LANDMARK', 2.5),
    ('malaga', 'Alcazaba din Málaga', 'Fortăreața maură cu grădini și curți oferă vedere spre port și centrul orașului.', 'LANDMARK', 2.0),
    ('ronda', 'Puente Nuevo', 'Podul traversează defileul El Tajo și conectează cele două părți ale orașului vechi.', 'LANDMARK', 1.0),
    ('toledo', 'Alcázarul din Toledo', 'Fortăreața de pe cel mai înalt punct al orașului găzduiește un muzeu militar.', 'MUSEUM', 2.0),
    ('san-sebastian', 'Plaja La Concha', 'Golful în formă de scoică este mărginit de o promenadă elegantă și de dealuri verzi.', 'NATURE', 2.0),
    ('santiago-de-compostela', 'Catedrala din Santiago de Compostela', 'Catedrala marchează capătul tradițional al pelerinajului Camino de Santiago.', 'LANDMARK', 2.0),
    ('sintra', 'Palatul Pena', 'Palatul viu colorat de pe deal combină arhitectură romantică și grădini împădurite.', 'LANDMARK', 3.0),
    ('coimbra', 'Universitatea din Coimbra', 'Biblioteca Joanina și curțile istorice fac parte dintr-unul dintre cele mai vechi campusuri europene.', 'LANDMARK', 2.0),
    ('evora', 'Templul Roman din Évora', 'Coloanele romane se află în centrul vechi, inclus în patrimoniul UNESCO.', 'LANDMARK', 1.0),
    ('londra', 'Tower Bridge', 'Podul victorian oferă perspective asupra Tamisei și acces la expoziția din turnuri.', 'LANDMARK', 1.5),
    ('edinburgh', 'Castelul Edinburgh', 'Castelul de pe stânca vulcanică domină centrul istoric al capitalei scoțiene.', 'LANDMARK', 2.5),
    ('bath', 'Băile Romane', 'Complexul arheologic păstrează izvoarele termale și vestigiile băilor din epoca romană.', 'MUSEUM', 2.0),
    ('oxford', 'Universitatea Oxford', 'Colegiile istorice, curțile și bibliotecile definesc arhitectura centrului universitar.', 'LANDMARK', 2.0),
    ('cambridge', 'King’s College Chapel', 'Capela gotică este renumită pentru vitraliile sale și pentru bolta în evantai.', 'LANDMARK', 1.5),
    ('york', 'York Minster', 'Catedrala gotică are vitralii medievale și un turn cu vedere peste oraș.', 'LANDMARK', 2.5),
    ('dublin', 'Trinity College și Book of Kells', 'Biblioteca veche și manuscrisul iluminat sunt printre cele mai cunoscute obiective ale Dublinului.', 'MUSEUM', 2.0),
    ('galway', 'Spanish Arch', 'Arcul de piatră de pe malul râului Corrib amintește de vechiul port comercial al orașului.', 'LANDMARK', 1.0),
    ('bruges', 'Belfortul din Bruges', 'Turnul medieval din piața Markt oferă vedere peste acoperișurile orașului.', 'LANDMARK', 1.5),
    ('ghent', 'Castelul Gravensteen', 'Fortăreața medievală din centrul Ghentului include săli istorice și ziduri de apărare.', 'LANDMARK', 2.0),
    ('bruxelles', 'Grand-Place', 'Piața centrală este înconjurată de case de breaslă și de primăria gotică.', 'LANDMARK', 1.5),
    ('delft', 'Nieuwe Kerk', 'Biserica din piața centrală este cunoscută pentru turn și pentru istoria familiei regale olandeze.', 'LANDMARK', 1.5),
    ('rotterdam', 'Markthal', 'Clădirea arcuită reunește piață alimentară, apartamente și o frescă monumentală.', 'FOOD', 1.5),
    ('salzburg', 'Fortăreața Hohensalzburg', 'Fortăreața de pe deal oferă muzee și panorame asupra centrului baroc.', 'LANDMARK', 2.5),
    ('innsbruck', 'Acoperișul de Aur', 'Balconul acoperit cu țiglă aurită este simbolul centrului istoric din Innsbruck.', 'LANDMARK', 1.0),
    ('hallstatt', 'Lacul și centrul istoric Hallstatt', 'Casele de pe mal și peisajul alpin fac din sat un punct de plecare pentru plimbări panoramice.', 'NATURE', 2.0),
    ('lucerna', 'Podul Capelei', 'Podul de lemn acoperit și turnul de apă sunt reperele istorice ale orașului Lucerna.', 'LANDMARK', 1.0),
    ('zurich', 'Orașul vechi din Zürich', 'Străzile dintre Grossmünster și râul Limmat adună biserici, piețe și clădiri istorice.', 'NEIGHBORHOOD', 2.0),
    ('berna', 'Turnul Zytglogge', 'Ceasul astronomic medieval marchează intrarea în centrul vechi din Berna.', 'LANDMARK', 1.0),
    ('interlaken', 'Harder Kulm', 'Punctul panoramic deasupra orașului oferă vedere spre lacurile Thun și Brienz.', 'NATURE', 2.5),
    ('munchen', 'Marienplatz', 'Piața centrală este dominată de primărie și de spectacolul carillonului Glockenspiel.', 'LANDMARK', 1.0),
    ('heidelberg', 'Castelul Heidelberg', 'Ruinele renascentiste de pe deal privesc peste râul Neckar și orașul vechi.', 'LANDMARK', 2.0),
    ('rothenburg-ob-der-tauber', 'Plönlein', 'Intersecția cu turnuri și case cu lemn aparent este una dintre imaginile emblematice ale orașului.', 'LANDMARK', 1.0),
    ('dresda', 'Frauenkirche', 'Biserica reconstruită domină Neumarkt și oferă acces la o platformă panoramică.', 'LANDMARK', 1.5),
    ('cesky-krumlov', 'Castelul Český Krumlov', 'Complexul castelului și grădinile sale se ridică deasupra meandrelor râului Vltava.', 'LANDMARK', 2.5),
    ('varsovia', 'Centrul vechi din Varșovia', 'Piața reconstruită și străzile colorate spun povestea refacerii orașului după război.', 'NEIGHBORHOOD', 2.0),
    ('wroclaw', 'Piața principală din Wrocław', 'Piața cu fațade colorate și primărie gotică este centrul vieții urbane.', 'LANDMARK', 1.5),
    ('gdansk', 'Fântâna lui Neptun', 'Fântâna barocă se află pe Drumul Regal, între primărie și malul râului Motława.', 'LANDMARK', 1.0),
    ('bratislava', 'Castelul Bratislava', 'Castelul de pe deal oferă o vedere largă asupra Dunării și a centrului vechi.', 'LANDMARK', 2.0),
    ('dubrovnik', 'Zidurile orașului Dubrovnik', 'Traseul de pe ziduri înconjoară orașul vechi și dezvăluie acoperișurile și coasta Adriaticii.', 'LANDMARK', 2.0),
    ('split', 'Palatul lui Dioclețian', 'Palatul roman formează centrul viu al orașului, cu pasaje, curți și piețe.', 'LANDMARK', 2.5),
    ('rovinj', 'Biserica Sfânta Eufemia', 'Turnul bisericii de pe deal oferă vedere asupra peninsulei și portului din Rovinj.', 'LANDMARK', 1.5),
    ('kotor', 'Orașul vechi Kotor', 'Piațetele și zidurile venețiene formează un labirint istoric la poalele munților.', 'NEIGHBORHOOD', 2.0),
    ('perast', 'Our Lady of the Rocks', 'Biserica insulară și muzeul se află într-un cadru pitoresc în Golful Kotor.', 'LANDMARK', 1.5),
    ('mostar', 'Podul Vechi din Mostar', 'Podul otoman și bazarul de pe ambele maluri sunt nucleul centrului istoric.', 'LANDMARK', 1.5),
    ('sarajevo', 'Baščaršija', 'Bazarul otoman, atelierele și fântâna Sebilj păstrează atmosfera vechiului Sarajevo.', 'NEIGHBORHOOD', 2.0),
    ('ljubljana', 'Castelul Ljubljana', 'Castelul de pe deal oferă expoziții și panorame peste acoperișurile capitalei slovene.', 'LANDMARK', 2.0),
    ('bled', 'Insula Bled', 'Biserica de pe insulă și clopotul său sunt accesibile cu bărcile tradiționale de pe lac.', 'NATURE', 2.0),
    ('chania', 'Portul venețian din Chania', 'Farul și cheiul istoric conturează una dintre cele mai frumoase promenade ale Cretei.', 'LANDMARK', 1.5),
    ('rodos', 'Orașul medieval Rodos', 'Zidurile, strada Cavalerilor și palatul Marelui Maestru formează un ansamblu fortificat.', 'LANDMARK', 2.5),
    ('corfu', 'Fortăreața Veche din Corfu', 'Fortificația venețiană are vedere spre port și spre centrul vechi al insulei.', 'LANDMARK', 2.0),
    ('oia', 'Apusul din Oia', 'Terasele de pe marginea calderei sunt un loc popular pentru a privi apusul peste Marea Egee.', 'NATURE', 1.5),
    ('nafplio', 'Fortăreața Palamidi', 'Scara și bastioanele fortăreței oferă vedere asupra orașului și Golfului Argolic.', 'LANDMARK', 2.0),
    ('istanbul', 'Hagia Sophia', 'Monumentul reflectă straturile bizantine și otomane ale istoriei Istanbulului.', 'LANDMARK', 2.5),
    ('bergen', 'Bryggen', 'Casele comerciale din lemn de pe chei păstrează istoria hanseatică a portului Bergen.', 'LANDMARK', 1.5),
    ('oslo', 'Opera din Oslo', 'Acoperișul accesibil al operei coboară până la fiord și oferă o promenadă arhitecturală.', 'LANDMARK', 1.5),
    ('stockholm', 'Gamla Stan', 'Centrul vechi de pe insulă reunește străzi înguste, palate și piețe medievale.', 'NEIGHBORHOOD', 2.0),
    ('helsinki', 'Catedrala din Helsinki', 'Catedrala albă și treptele sale domină Piața Senatului și centrul neoclasic.', 'LANDMARK', 1.0),
    ('reykjavik', 'Hallgrímskirkja', 'Turnul bisericii oferă una dintre cele mai bune priveliști asupra capitalei islandeze.', 'LANDMARK', 1.5),
    ('akureyri', 'Grădina Botanică Akureyri', 'Grădina adăpostește plante nordice și oferă o plimbare liniștită aproape de centru.', 'NATURE', 1.5),
    ('tallinn', 'Centrul vechi Tallinn', 'Zidurile, turnurile și aleile pietruite păstrează nucleul medieval al capitalei estoniene.', 'NEIGHBORHOOD', 2.5),
    ('riga', 'Casa Capetelor Negre', 'Fațada ornamentată din Piața Primăriei este unul dintre simbolurile orașului Riga.', 'LANDMARK', 1.5),
    ('vilnius', 'Poarta Zorilor', 'Capela de deasupra porții istorice este un loc important de pelerinaj și un reper al orașului.', 'LANDMARK', 1.0),
    ('sibiu', 'Piața Mare din Sibiu', 'Piața centrală este înconjurată de clădiri istorice și legată de Piața Mică prin pasaje.', 'LANDMARK', 1.5),
    ('brasov', 'Biserica Neagră', 'Biserica gotică domină centrul Brașovului și găzduiește o colecție de covoare orientale.', 'LANDMARK', 1.5),
    ('sighisoara', 'Turnul cu Ceas', 'Turnul istoric găzduiește un muzeu și oferă vedere asupra cetății medievale.', 'LANDMARK', 1.5),
    ('plovdiv', 'Teatrul Roman din Plovdiv', 'Teatrul antic restaurat găzduiește evenimente și privește spre orașul vechi.', 'LANDMARK', 1.5),
    ('sofia', 'Catedrala Alexandr Nevski', 'Cupolele aurite și mozaicurile fac din catedrală unul dintre reperele Sofiei.', 'LANDMARK', 1.5),
    ('belgrad', 'Fortăreața Kalemegdan', 'Parcul fortificat se află la confluența râurilor Sava și Dunărea.', 'LANDMARK', 2.0),
    ('ohrid', 'Biserica Sfântul Ioan Kaneo', 'Biserica de pe promontoriu oferă o vedere amplă asupra lacului Ohrid.', 'LANDMARK', 1.5),
    ('lisabona', 'Belém și malul fluviului', 'Monumentele și promenadele din Belém surprind istoria maritimă a Portugaliei.', 'LANDMARK', 2.0),
    ('porto', 'Ribeira', 'Cheiul istoric de pe Douro este mărginit de case colorate și terase.', 'NEIGHBORHOOD', 1.5),
    ('madrid', 'Museo del Prado', 'Colecția muzeului reunește pictură spaniolă și europeană de referință.', 'MUSEUM', 2.5),
    ('valencia', 'Orașul Artelor și Științelor', 'Complexul futurist găzduiește muzeu, acvariu și spații culturale.', 'MUSEUM', 3.0),
    ('roma', 'Colosseumul', 'Amfiteatrul antic este unul dintre cele mai cunoscute monumente ale Romei.', 'LANDMARK', 2.5),
    ('florenta', 'Galeria Uffizi', 'Muzeul păstrează opere renascentiste esențiale, inclusiv lucrări ale lui Botticelli.', 'MUSEUM', 2.5),
    ('paris', 'Muzeul Luvru', 'Colecțiile muzeului acoperă milenii de artă și istorie în fostul palat regal.', 'MUSEUM', 3.0),
    ('amsterdam', 'Rijksmuseum', 'Muzeul prezintă arta și istoria neerlandeză, inclusiv lucrări din Epoca de Aur.', 'MUSEUM', 2.5),
    ('praga', 'Podul Carol', 'Podul gotic leagă Orașul Vechi de Malá Strana și oferă priveliști spre castel.', 'LANDMARK', 1.5),
    ('budapesta', 'Bastionul Pescarilor', 'Terasele neo-romane oferă una dintre cele mai cunoscute panorame asupra Dunării.', 'LANDMARK', 1.5),
    ('viena', 'Palatul Schönbrunn', 'Fostul palat imperial este înconjurat de grădini și de puncte panoramice.', 'LANDMARK', 3.0),
    ('copenhaga', 'Nyhavn', 'Casele colorate și cheiul istoric formează unul dintre cele mai cunoscute cartiere ale orașului.', 'NEIGHBORHOOD', 1.5),
    ('atena', 'Acropole', 'Ansamblul antic de pe colină include Partenonul și oferă vedere asupra Atenei.', 'LANDMARK', 2.5),
    ('krakow', 'Castelul Wawel', 'Complexul regal de pe deal reunește catedrala, muzeele și curțile castelului.', 'LANDMARK', 2.5)
)
INSERT INTO "attractions" ("id", "city_id", "name", "description", "category", "visit_hours")
SELECT
  'explorer-attraction-' || attraction."city_slug",
  city."id",
  attraction."name",
  attraction."description",
  attraction."category"::"AttractionCategory",
  attraction."visit_hours"
FROM attraction_data AS attraction
JOIN "cities" AS city ON city."slug" = attraction."city_slug"
WHERE NOT EXISTS (
  SELECT 1
  FROM "attractions" AS existing
  WHERE existing."city_id" = city."id"
    AND lower(existing."name") = lower(attraction."name")
)
ON CONFLICT ("id") DO NOTHING;

WITH month_offsets ("month", "temperature_offset") AS (
  VALUES
    (1, -7), (2, -6), (3, -2), (4, 3), (5, 7), (6, 10),
    (7, 12), (8, 12), (9, 8), (10, 3), (11, -2), (12, -6)
),
target_cities AS (
  SELECT
    city."id",
    city."slug",
    city."estimated_daily_eur",
    country."code",
    CASE country."code"
      WHEN 'IT' THEN 16 WHEN 'FR' THEN 13 WHEN 'ES' THEN 16 WHEN 'PT' THEN 16
      WHEN 'GB' THEN 10 WHEN 'IE' THEN 10 WHEN 'NL' THEN 11 WHEN 'BE' THEN 11
      WHEN 'DE' THEN 10 WHEN 'AT' THEN 9 WHEN 'CH' THEN 8 WHEN 'CZ' THEN 10
      WHEN 'HU' THEN 11 WHEN 'PL' THEN 9 WHEN 'SK' THEN 10 WHEN 'HR' THEN 15
      WHEN 'ME' THEN 15 WHEN 'BA' THEN 11 WHEN 'SI' THEN 11 WHEN 'GR' THEN 19
      WHEN 'TR' THEN 15 WHEN 'NO' THEN 6 WHEN 'SE' THEN 7 WHEN 'DK' THEN 9
      WHEN 'FI' THEN 6 WHEN 'IS' THEN 5 WHEN 'EE' THEN 7 WHEN 'LV' THEN 7
      WHEN 'LT' THEN 7 WHEN 'RO' THEN 11 WHEN 'BG' THEN 13 WHEN 'RS' THEN 12
      WHEN 'MK' THEN 13
      ELSE 12
    END AS "base_temperature"
  FROM "cities" AS city
  JOIN "countries" AS country ON country."id" = city."country_id"
  WHERE city."id" LIKE 'catalog-%'
     OR city."slug" IN (
       'lisabona', 'porto', 'madrid', 'valencia', 'roma', 'florenta', 'paris',
       'amsterdam', 'praga', 'budapesta', 'viena', 'copenhaga', 'atena', 'krakow'
     )
)
INSERT INTO "climate_profiles" (
  "id", "city_id", "month", "average_temp_c", "rainfall_mm",
  "sunshine_hours", "estimated_daily_eur", "crowd_level"
)
SELECT
  'catalog-climate-' || city."slug" || '-' || month."month",
  city."id",
  month."month",
  GREATEST(-3, LEAST(34, city."base_temperature" + month."temperature_offset")),
  GREATEST(
    12,
    ROUND(
      (
        55
        + CASE WHEN month."month" IN (10, 11) THEN 35 ELSE 0 END
        - CASE WHEN month."month" BETWEEN 6 AND 8 AND city."base_temperature" > 16 THEN 35 ELSE 0 END
      ) * CASE WHEN city."base_temperature" > 16 THEN 0.6 ELSE 1.0 END
    )
  ),
  GREATEST(
    2,
    LEAST(11, 5.1 + month."temperature_offset" * 0.22 + CASE WHEN city."base_temperature" > 16 THEN 1.1 ELSE 0 END)
  ),
  city."estimated_daily_eur" * CASE
    WHEN month."month" BETWEEN 6 AND 8 THEN 1.28
    WHEN month."month" IN (5, 9) THEN 1.08
    ELSE 0.92
  END,
  CASE
    WHEN month."month" BETWEEN 6 AND 8 THEN 5
    WHEN month."month" IN (5, 9) THEN 3
    ELSE 2
  END
FROM target_cities AS city
CROSS JOIN month_offsets AS month
ON CONFLICT ("city_id", "month") DO NOTHING;
