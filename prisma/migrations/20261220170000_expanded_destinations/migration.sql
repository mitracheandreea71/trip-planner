INSERT INTO "countries" ("id", "name", "name_ro", "code")
VALUES ('catalog-country-MT', 'Malta', 'Malta', 'MT')
ON CONFLICT ("code") DO NOTHING;

WITH destinations (
  "name", "slug", "latitude", "longitude", "country_code",
  "days", "daily_eur", "description"
) AS (
  VALUES
    ('Veliko Tarnovo', 'veliko-tarnovo', 43.07777778, 25.61666667, 'BG', 2, 70, 'Cetate medievală, străzi în pantă și priveliști peste râul Yantra.'),
    ('Nessebar', 'nessebar', 42.65, 27.73333333, 'BG', 2, 75, 'Oraș vechi pe o peninsulă la Marea Neagră, cu biserici și case istorice.'),
    ('Varna', 'varna', 43.21666667, 27.91666667, 'BG', 3, 85, 'Plaje, parcuri de coastă și muzee în cel mai mare oraș de la Marea Neagră.'),
    ('Zadar', 'zadar', 44.11416667, 15.2275, 'HR', 2, 105, 'Centru vechi dalmat, promenade la mare și apusuri renumite.'),
    ('Trogir', 'trogir', 43.51690278, 16.25136389, 'HR', 2, 100, 'Un mic centru medieval insular, cu arhitectură venețiană și port adriatic.'),
    ('Aarhus', 'aarhus', 56.1572, 10.2107, 'DK', 3, 150, 'Muzee de artă, arhitectură contemporană și cartiere animate lângă apă.'),
    ('Geneva', 'geneva', 46.20166667, 6.14694444, 'CH', 3, 190, 'Lac, promenadă și instituții culturale într-un oraș internațional.'),
    ('Pärnu', 'parnu', 58.38333333, 24.5, 'EE', 2, 85, 'Stațiune estoniană de litoral, cunoscută pentru plajă și atmosfera de vară.'),
    ('Rouen', 'rouen', 49.44277778, 1.08861111, 'FR', 2, 115, 'Case cu structură de lemn, catedrală gotică și istoria Ioanei d’Arc.'),
    ('Marsilia', 'marsilia', 43.2964, 5.37, 'FR', 3, 130, 'Port mediteraneean, cartiere vechi și excursii spre calanques.'),
    ('Hamburg', 'hamburg', 53.55, 10.0, 'DE', 3, 145, 'Port, canale și cartiere cu muzică, depozite istorice și arhitectură modernă.'),
    ('Köln', 'koln', 50.93638889, 6.95277778, 'DE', 2, 125, 'Catedrală gotică, promenadă pe Rin și muzee importante.'),
    ('Bamberg', 'bamberg', 49.89138889, 10.88694444, 'DE', 2, 115, 'Oraș vechi inclus în patrimoniul UNESCO, cu arhitectură medievală și barocă.'),
    ('Lübeck', 'lubeck', 53.86972222, 10.68638889, 'DE', 2, 115, 'Oraș hanseatic cu porți istorice, depozite de cărămidă și marțipan tradițional.'),
    ('Regensburg', 'regensburg', 49.01666667, 12.08333333, 'DE', 2, 120, 'Centru medieval bine păstrat, pod de piatră și maluri pitorești ale Dunării.'),
    ('Salonic', 'salonic', 40.6403, 22.9356, 'GR', 3, 90, 'Istorie bizantină, piețe de pe faleză și o scenă culinară animată.'),
    ('Vík', 'vik', 63.41944444, -19.00972222, 'IS', 2, 175, 'Sat de coastă cu plaje negre și peisaje vulcanice din sudul Islandei.'),
    ('Torino', 'torino', 45.07916667, 7.67611111, 'IT', 3, 125, 'Piețe elegante, cafenele istorice și muzee la poalele Alpilor.'),
    ('Palermo', 'palermo', 38.11111111, 13.35166667, 'IT', 3, 105, 'Piețe vibrante, palate și influențe arabe, normande și siciliene.'),
    ('Bergamo', 'bergamo', 45.695, 9.67, 'IT', 2, 115, 'Orașul de sus, înconjurat de ziduri venețiene, privește spre câmpia lombardă.'),
    ('Kaunas', 'kaunas', 54.89722222, 23.88611111, 'LT', 2, 80, 'Arhitectură interbelică, un centru vechi compact și confluența râurilor.'),
    ('Klaipėda', 'klaipeda', 55.7125, 21.135, 'LT', 2, 80, 'Oraș-port baltic și punct de plecare spre peninsula Curoniană.'),
    ('Trakai', 'trakai', 54.63333333, 24.93333333, 'LT', 1, 75, 'Castel insular, lacuri și trasee liniștite aproape de Vilnius.'),
    ('Valletta', 'valletta', 35.89833333, 14.5125, 'MT', 3, 140, 'Capitală fortificată, palate baroce și priveliști asupra portului.'),
    ('Chester', 'chester', 53.19138889, -2.89027778, 'GB', 2, 135, 'Ziduri romane, străzi medievale și galerii comerciale cu lemn aparent.'),
    ('Budva', 'budva', 42.28805556, 18.8425, 'ME', 2, 105, 'Oraș vechi pe coastă, plaje și acces ușor la Riviera Muntenegrului.'),
    ('Trondheim', 'trondheim', 63.42972222, 10.39333333, 'NO', 3, 165, 'Catedrală medievală, chei colorate și o atmosferă universitară nordică.'),
    ('Ålesund', 'alesund', 62.47226, 6.1549, 'NO', 2, 175, 'Arhitectură Art Nouveau, insule și belvederi spre fiorduri.'),
    ('Tromsø', 'tromso', 69.6517, 18.9556, 'NO', 3, 190, 'Oraș arctic pentru aurore boreale, excursii în natură și cultură sami.'),
    ('Poznań', 'poznan', 52.40833333, 16.93361111, 'PL', 2, 80, 'Piață veche colorată, muzee și o scenă gastronomică în creștere.'),
    ('Toruń', 'torun', 53.02222222, 18.61111111, 'PL', 2, 75, 'Oraș gotic pe Vistula, cunoscut pentru Nicolaus Copernicus și turta dulce.'),
    ('Zamość', 'zamosc', 50.71666667, 23.25277778, 'PL', 2, 70, 'Oraș renascentist planificat, cu piață centrală și fortificații istorice.'),
    ('Braga', 'braga', 41.55111111, -8.42833333, 'PT', 2, 80, 'Biserici, piețe și sanctuare pe coline, într-un oraș portughez plin de viață.'),
    ('Guimarães', 'guimaraes', 41.445, -8.2908, 'PT', 2, 80, 'Centru medieval și castele legate de începuturile Portugaliei.'),
    ('Lagos', 'lagos', 37.10277778, -8.67277778, 'PT', 3, 110, 'Plaje aurii, faleze și golfuri de explorat cu barca sau pe jos.'),
    ('Ptuj', 'ptuj', 46.41944444, 15.86944444, 'SI', 2, 75, 'Unul dintre cele mai vechi orașe slovene, cu castel deasupra râului Drava.'),
    ('Salamanca', 'salamanca', 40.965, -5.66416667, 'ES', 2, 90, 'Arhitectură de gresie aurie, universitate istorică și piață monumentală.'),
    ('Segovia', 'segovia', 40.9481, -4.1183, 'ES', 2, 95, 'Apeduct roman, castel de poveste și străzi medievale.'),
    ('Göteborg', 'goteborg', 57.7075, 11.9675, 'SE', 3, 155, 'Canale, cartiere creative și acces la insulele arhipelagului vestic.'),
    ('Uppsala', 'uppsala', 59.85805556, 17.64472222, 'SE', 2, 145, 'Catedrală, grădini botanice și tradiție universitară suedeză.'),
    ('Visby', 'visby', 57.63472222, 18.29916667, 'SE', 2, 150, 'Oraș medieval înconjurat de ziduri, pe insula Gotland.'),
    ('Malmö', 'malmo', 55.60482333, 13.00506944, 'SE', 2, 145, 'Arhitectură modernă, parcuri și legături rapide spre Copenhaga.'),
    ('Leiden', 'leiden', 52.16, 4.49, 'NL', 2, 125, 'Canale, muzee și curți ascunse într-un oraș universitar olandez.'),
    ('Antalya', 'antalya', 36.88694444, 30.70333333, 'TR', 3, 95, 'Oraș vechi, port mediteraneean și plaje la poalele Munților Taurus.'),
    ('Bursa', 'bursa', 40.19722222, 29.06222222, 'TR', 2, 75, 'Moschei otomane, bazaruri și acces spre muntele Uludağ.'),
    ('Göreme', 'goreme', 38.64305556, 34.82888889, 'TR', 3, 120, 'Văi vulcanice, orașe subterane și zboruri cu balonul în Cappadocia.'),
    ('Edirne', 'edirne', 41.67694444, 26.55555556, 'TR', 2, 70, 'Moschei otomane și piețe istorice în orașul de la granița europeană a Turciei.'),
    ('Mardin', 'mardin', 37.31305556, 40.735, 'TR', 2, 85, 'Case de piatră pe deal, mănăstiri și priveliști spre câmpiile Mesopotamiei.')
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
    WHEN destination."daily_eur" > 145 THEN 'HIGH'::"BudgetLevel"
    ELSE 'MID'::"BudgetLevel"
  END,
  destination."daily_eur",
  destination."description"
FROM destinations AS destination
JOIN "countries" AS country ON country."code" = destination."country_code"
ON CONFLICT ("slug") DO NOTHING;

WITH attraction_data ("city_slug", "name", "description", "category", "visit_hours") AS (
  VALUES
    ('veliko-tarnovo', 'Cetatea Tsarevets', 'Explorează fortificația medievală și ruinele palatului de pe colina care domină orașul.', 'LANDMARK', 2.5),
    ('nessebar', 'Orașul vechi Nessebar', 'Descoperă bisericile istorice și străzile pietruite ale peninsulei incluse în patrimoniul UNESCO.', 'NEIGHBORHOOD', 2.5),
    ('varna', 'Grădina Mării', 'Parcul de pe faleză leagă centrul Varnei de plajă și de principalele alei de promenadă.', 'NATURE', 2.0),
    ('zadar', 'Orgile marine din Zadar', 'Ascultă instalația sonoră de pe faleză și urmărește apusul de la Salutul Soarelui.', 'LANDMARK', 1.5),
    ('trogir', 'Catedrala Sfântul Laurențiu', 'Portalul sculptat și clopotnița domină piața centrului medieval din Trogir.', 'LANDMARK', 1.5),
    ('aarhus', 'Den Gamle By', 'Muzeul în aer liber reconstruiește străzi și interioare daneze din mai multe epoci.', 'MUSEUM', 2.5),
    ('geneva', 'Jet d’Eau', 'Fântâna emblematică se ridică deasupra lacului Léman, lângă promenada orașului.', 'LANDMARK', 1.0),
    ('parnu', 'Plaja Pärnu', 'Plaja lată și promenada sunt cele mai populare locuri de relaxare din stațiunea estoniană.', 'NATURE', 2.0),
    ('rouen', 'Catedrala din Rouen', 'Fațada gotică a catedralei și străzile cu case istorice formează inima orașului vechi.', 'LANDMARK', 2.0),
    ('marsilia', 'Vieux-Port', 'Portul vechi este punctul de plecare pentru piețe, feriboturi și plimbări pe malul Mediteranei.', 'NEIGHBORHOOD', 1.5),
    ('hamburg', 'Elbphilharmonie', 'Sala de concerte de pe cheiul Elbei are o platformă publică cu vedere spre port.', 'LANDMARK', 1.5),
    ('koln', 'Catedrala din Köln', 'Catedrala gotică se află lângă gara centrală și păstrează relicvariul celor Trei Magi.', 'LANDMARK', 2.0),
    ('bamberg', 'Primăria veche din Bamberg', 'Clădirea pictată, ridicată pe o insulă a râului Regnitz, este una dintre imaginile orașului.', 'LANDMARK', 1.5),
    ('lubeck', 'Holstentor', 'Poarta medievală din cărămidă marchează intrarea în vechiul oraș hanseatic.', 'LANDMARK', 1.0),
    ('regensburg', 'Podul de piatră din Regensburg', 'Podul medieval peste Dunăre oferă o perspectivă asupra centrului istoric.', 'LANDMARK', 1.0),
    ('salonic', 'Turnul Alb din Salonic', 'Turnul de pe faleză găzduiește expoziții despre istoria orașului și vedere spre golful Thermaic.', 'MUSEUM', 1.5),
    ('vik', 'Biserica din Vík', 'Biserica de pe deal oferă o vedere largă asupra satului și a coastei vulcanice.', 'LANDMARK', 1.0),
    ('torino', 'Mole Antonelliana', 'Clădirea-simbol găzduiește Muzeul Național al Cinematografiei și o platformă panoramică.', 'MUSEUM', 2.5),
    ('palermo', 'Catedrala din Palermo', 'Catedrala reunește elemente arhitecturale arabe, normande și baroce.', 'LANDMARK', 1.5),
    ('bergamo', 'Città Alta', 'Orașul de sus, înconjurat de ziduri venețiene, adună piețe și străzi medievale.', 'NEIGHBORHOOD', 2.5),
    ('kaunas', 'Castelul Kaunas', 'Ruinele castelului medieval se află la confluența râurilor Nemunas și Neris.', 'LANDMARK', 1.5),
    ('klaipeda', 'Piața Teatrului din Klaipėda', 'Piața centrală și statuile sale sunt un punct bun de pornire pentru explorarea orașului vechi.', 'LANDMARK', 1.0),
    ('trakai', 'Castelul insular Trakai', 'Castelul de cărămidă roșie se află pe o insulă înconjurată de lacul Galvė.', 'LANDMARK', 2.5),
    ('valletta', 'Catedrala Sfântul Ioan', 'Interiorul bogat decorat păstrează lucrări de Caravaggio și repere ale Ordinului de Malta.', 'LANDMARK', 2.0),
    ('chester', 'Zidurile orașului Chester', 'Traseul de pe zidurile romane înconjoară centrul și trece pe lângă porți istorice.', 'LANDMARK', 1.5),
    ('budva', 'Orașul vechi Budva', 'Străduțele fortificate și zidurile de pe promontoriu privesc spre Marea Adriatică.', 'NEIGHBORHOOD', 2.0),
    ('trondheim', 'Catedrala Nidaros', 'Catedrala gotică este un important loc de pelerinaj și una dintre clădirile emblematice ale Norvegiei.', 'LANDMARK', 2.0),
    ('alesund', 'Centrul Art Nouveau din Ålesund', 'Muzeul explică arhitectura Art Nouveau care a reconstruit orașul după incendiul din 1904.', 'MUSEUM', 1.5),
    ('tromso', 'Catedrala Arctică', 'Biserica modernă, cu vitralii monumentale, se află lângă podul Tromsøysund.', 'LANDMARK', 1.0),
    ('poznan', 'Piața veche din Poznań', 'Fațadele colorate și primăria renascentistă încadrează piața centrală a orașului.', 'LANDMARK', 1.5),
    ('torun', 'Orașul vechi Toruń', 'Străzile gotice de pe Vistula păstrează clădiri medievale și locuri legate de Copernicus.', 'NEIGHBORHOOD', 2.0),
    ('zamosc', 'Primăria din Zamość', 'Scara monumentală și piața renascentistă definesc centrul orașului-plan inclus în UNESCO.', 'LANDMARK', 1.5),
    ('braga', 'Bom Jesus do Monte', 'Sanctuarul de pe colină este cunoscut pentru scara barocă și priveliștea asupra orașului Braga.', 'LANDMARK', 2.5),
    ('guimaraes', 'Castelul Guimarães', 'Castelul medieval este asociat cu originile Portugaliei și se află lângă palatul ducilor.', 'LANDMARK', 2.0),
    ('lagos', 'Ponta da Piedade', 'Falezele, arcadele și grotele de coastă pot fi explorate pe jos sau cu barca.', 'NATURE', 2.0),
    ('ptuj', 'Castelul Ptuj', 'Muzeul din castel prezintă colecții regionale deasupra acoperișurilor orașului vechi.', 'MUSEUM', 2.0),
    ('salamanca', 'Plaza Mayor din Salamanca', 'Piața barocă este locul central de întâlnire, înconjurat de arcade și cafenele.', 'LANDMARK', 1.5),
    ('segovia', 'Apeductul din Segovia', 'Structura romană traversează centrul orașului și se păstrează în mare parte fără mortar.', 'LANDMARK', 1.0),
    ('goteborg', 'Haga', 'Cartierul istoric este cunoscut pentru străzile pietruite, cafenele și casele din lemn.', 'NEIGHBORHOOD', 1.5),
    ('uppsala', 'Catedrala din Uppsala', 'Cea mai mare catedrală din Scandinavia se află aproape de râul Fyris și de centrul vechi.', 'LANDMARK', 2.0),
    ('visby', 'Zidul medieval din Visby', 'Fortificația de piatră înconjoară orașul vechi și oferă trasee cu vedere spre mare.', 'LANDMARK', 1.5),
    ('malmo', 'Turning Torso', 'Clădirea răsucită proiectată de Santiago Calatrava este reperul modern al orașului Malmö.', 'LANDMARK', 1.0),
    ('leiden', 'Canalele din Leiden', 'Podurile și cheiurile canalelor leagă centrul istoric de muzee și curți interioare.', 'NEIGHBORHOOD', 1.5),
    ('antalya', 'Kaleiçi', 'Cartierul vechi adună case otomane, porți istorice și un port cu vedere spre faleză.', 'NEIGHBORHOOD', 2.0),
    ('bursa', 'Marea Moschee din Bursa', 'Moscheea otomană cu douăzeci de cupole se află în centrul bazarurilor istorice.', 'LANDMARK', 1.5),
    ('goreme', 'Muzeul în aer liber Göreme', 'Bisericile săpate în stâncă păstrează fresce din perioada bizantină.', 'MUSEUM', 2.5),
    ('edirne', 'Moscheea Selimiye', 'Moscheea proiectată de arhitectul Sinan domină centrul Edirne și este inclusă în UNESCO.', 'LANDMARK', 2.0),
    ('mardin', 'Orașul vechi Mardin', 'Casele de piatră și aleile de pe versant privesc spre câmpiile Mesopotamiei.', 'NEIGHBORHOOD', 2.0)
)
INSERT INTO "attractions" ("id", "city_id", "name", "description", "category", "visit_hours")
SELECT
  'catalog-attraction-' || attraction."city_slug",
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
      WHEN 'MK' THEN 13 WHEN 'MT' THEN 17
      ELSE 12
    END AS "base_temperature"
  FROM "cities" AS city
  JOIN "countries" AS country ON country."id" = city."country_id"
  WHERE city."slug" IN (
    'veliko-tarnovo', 'nessebar', 'varna', 'zadar', 'trogir', 'aarhus',
    'geneva', 'parnu', 'rouen', 'marsilia', 'hamburg', 'koln', 'bamberg',
    'lubeck', 'regensburg', 'salonic', 'vik', 'torino', 'palermo', 'bergamo',
    'kaunas', 'klaipeda', 'trakai', 'valletta', 'chester', 'budva', 'trondheim',
    'alesund', 'tromso', 'poznan', 'torun', 'zamosc', 'braga', 'guimaraes',
    'lagos', 'ptuj', 'salamanca', 'segovia', 'goteborg', 'uppsala', 'visby',
    'malmo', 'leiden', 'antalya', 'bursa', 'goreme', 'edirne', 'mardin'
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
