import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../apps/api/src/generated/prisma/client';

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error('Set DATABASE_URL before seeding.');
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: databaseUrl }) });

const destinations = [
  { country:'Portugalia',code:'PT',name:'Lisabona',slug:'lisabona',lat:38.7223,lon:-9.1393,days:4,budget:90,base:18,desc:'Cartiere colorate, tramvaie istorice și seri lungi lângă ocean.' },
  { country:'Portugalia',code:'PT',name:'Porto',slug:'porto',lat:41.1579,lon:-8.6291,days:3,budget:72,base:15,desc:'Râu, poduri emblematice și degustări în orașul vinului de Porto.' },
  { country:'Spania',code:'ES',name:'Madrid',slug:'madrid',lat:40.4168,lon:-3.7038,days:4,budget:105,base:16,desc:'Muzee de clasă mondială, piețe animate și tapas până târziu.' },
  { country:'Spania',code:'ES',name:'Valencia',slug:'valencia',lat:39.4699,lon:-0.3763,days:4,budget:88,base:18,desc:'Arhitectură modernă, oraș vechi și plaje mediteraneene.' },
  { country:'Italia',code:'IT',name:'Roma',slug:'roma',lat:41.9028,lon:12.4964,days:4,budget:125,base:16,desc:'Istorie antică, piețe de cartier și bucătărie romană.' },
  { country:'Italia',code:'IT',name:'Florența',slug:'florenta',lat:43.7696,lon:11.2558,days:3,budget:118,base:15,desc:'Artă renascentistă, străzi pietruite și priveliști peste Arno.' },
  { country:'Franța',code:'FR',name:'Paris',slug:'paris',lat:48.8566,lon:2.3522,days:5,budget:170,base:13,desc:'Muzee, bistrouri și plimbări prin cartiere cu personalitate.' },
  { country:'Țările de Jos',code:'NL',name:'Amsterdam',slug:'amsterdam',lat:52.3676,lon:4.9041,days:3,budget:155,base:11,desc:'Canale, muzee și cartiere ușor de explorat cu bicicleta.' },
  { country:'Cehia',code:'CZ',name:'Praga',slug:'praga',lat:50.0755,lon:14.4378,days:3,budget:82,base:10,desc:'Poduri, arhitectură gotică și cafenele la fiecare colț.' },
  { country:'Ungaria',code:'HU',name:'Budapesta',slug:'budapesta',lat:47.4979,lon:19.0402,days:3,budget:78,base:12,desc:'Băi termale, panorame de pe Dunăre și viață de noapte.' },
  { country:'Austria',code:'AT',name:'Viena',slug:'viena',lat:48.2082,lon:16.3738,days:4,budget:135,base:11,desc:'Palate, cafenele istorice și o scenă culturală bogată.' },
  { country:'Germania',code:'DE',name:'Berlin',slug:'berlin',lat:52.52,lon:13.405,days:4,budget:112,base:10,desc:'Istorie recentă, artă contemporană și cartiere creative.' },
  { country:'Danemarca',code:'DK',name:'Copenhaga',slug:'copenhaga',lat:55.6761,lon:12.5683,days:3,budget:185,base:9,desc:'Design nordic, porturi colorate și o cultură urbană relaxată.' },
  { country:'Grecia',code:'GR',name:'Atena',slug:'atena',lat:37.9838,lon:23.7275,days:4,budget:95,base:19,desc:'Situri antice, cartiere cu terase și priveliști spre Acropole.' },
  { country:'Polonia',code:'PL',name:'Kraków',slug:'krakow',lat:50.0647,lon:19.945,days:3,budget:75,base:9,desc:'Piață medievală, cafenele și excursii în împrejurimi.' },
];

const monthCurve = [-7,-6,-2,3,7,10,12,12,8,3,-2,-6];
const months = ['Ianuarie','Februarie','Martie','Aprilie','Mai','Iunie','Iulie','August','Septembrie','Octombrie','Noiembrie','Decembrie'];

async function main() {
  const countryIds = new Map<string,string>();
  for (const item of destinations) {
    if (!countryIds.has(item.code)) {
      const country = await prisma.country.upsert({ where:{code:item.code}, update:{name:item.country,nameRo:item.country}, create:{code:item.code,name:item.country,nameRo:item.country} });
      countryIds.set(item.code,country.id);
    }
  }
  const cityIds = new Map<string,string>();
  for (const item of destinations) {
    const countryId = countryIds.get(item.code)!;
    const city = await prisma.city.upsert({ where:{slug:item.slug}, update:{name:item.name,latitude:item.lat,longitude:item.lon,recommendedDays:item.days,estimatedDailyEur:item.budget,shortDescription:item.desc,countryId}, create:{name:item.name,slug:item.slug,latitude:item.lat,longitude:item.lon,recommendedDays:item.days,estimatedDailyEur:item.budget,shortDescription:item.desc,countryId,budgetLevel:item.budget<90?'LOW':item.budget>140?'HIGH':'MID'} });
    cityIds.set(item.slug,city.id);
    if(await prisma.attraction.count({where:{cityId:city.id}})===0){
      const highlights:Record<string,string[]>={lisabona:['Belém și malul fluviului','Alfama','Miradouro da Graça'],porto:['Ribeira','Livraria Lello','Podul Dom Luís I'],madrid:['Museo del Prado','Parcul Retiro','Barrio de las Letras'],valencia:['Orașul Artelor și Științelor','Mercado Central','Plaja Malvarrosa'],roma:['Colosseumul','Forum Romanum','Trastevere'],florenta:['Galeria Uffizi','Domul din Florența','Ponte Vecchio'],paris:['Muzeul Luvru','Montmartre','Île de la Cité'],amsterdam:['Rijksmuseum','Cartierul canalelor','Jordaan'],praga:['Podul Carol','Castelul din Praga','Piața Orașului Vechi'],budapesta:['Bastionul Pescarilor','Băile Széchenyi','Cartierul evreiesc'],viena:['Palatul Schönbrunn','Muzeul de Istoria Artei','Naschmarkt'],berlin:['Insula Muzeelor','East Side Gallery','Poarta Brandenburg'],copenhaga:['Nyhavn','Grădinile Tivoli','Designmuseum Danmark'],atena:['Acropole','Muzeul Acropolei','Plaka'],krakow:['Castelul Wawel','Piața Centrală','Cartierul Kazimierz']};
      for(const [index,name] of (highlights[item.slug]||[]).entries())await prisma.attraction.create({data:{cityId:city.id,name,category:index===0?'LANDMARK':index===1?'MUSEUM':'NEIGHBORHOOD',visitHours:index===0?2:1.5,description:`Reper recomandat pentru un prim itinerar în ${item.name}. Verifică programul și disponibilitatea înainte de vizită.`}});
    }
    for (let month=1;month<=12;month++) {
      const seasonOffset = monthCurve[month-1];
      const temp = Math.max(-3,Math.min(34,item.base+seasonOffset));
      const warmRainBias = item.base>16 ? 0.6 : 1;
      const rainfall = Math.max(12,Math.round((55 + (month===10||month===11?35:0) - (month>=6&&month<=8&&item.base>16?35:0))*warmRainBias));
      const sunshine = Math.max(2,Math.min(11,5.1 + seasonOffset*.22 + (item.base>16?1.1:0)));
      const crowd = month>=6&&month<=8 ? 5 : month===5||month===9 ? 3 : 2;
      await prisma.climateProfile.upsert({ where:{cityId_month:{cityId:city.id,month}}, update:{averageTempC:temp,rainfallMm:rainfall,sunshineHours:sunshine,estimatedDailyEur:item.budget*(crowd===5?1.28:crowd===3?1.08:.92),crowdLevel:crowd}, create:{cityId:city.id,month,averageTempC:temp,rainfallMm:rainfall,sunshineHours:sunshine,estimatedDailyEur:item.budget*(crowd===5?1.28:crowd===3?1.08:.92),crowdLevel:crowd} });
    }
    const area = await prisma.accommodationArea.findFirst({where:{cityId:city.id}});
    if(!area) await prisma.accommodationArea.create({data:{cityId:city.id,name:'Centru și cartierul istoric',description:'Zonă de pornire pentru vizitatori, cu acces bun la atracții și transport public. Verifică prețurile și disponibilitatea actuală înainte de rezervare.',averageNightlyEur:item.budget*.75,transitScore:88,recommendedFor:['first-time','culture','short-stay']}});
    const airportCode = ({lisabona:'LIS',porto:'OPO',madrid:'MAD',valencia:'VLC',roma:'FCO',florenta:'FLR',paris:'CDG',amsterdam:'AMS',praga:'PRG',budapesta:'BUD',viena:'VIE',berlin:'BER',copenhaga:'CPH',atena:'ATH',krakow:'KRK'} as Record<string,string>)[item.slug]!;
    let airport=await prisma.airport.findUnique({where:{iataCode:airportCode}});
    if(!airport) airport=await prisma.airport.create({data:{cityId:city.id,name:`Aeroportul ${item.name}`,iataCode:airportCode}});
    const currentArea=await prisma.accommodationArea.findFirstOrThrow({where:{cityId:city.id}});
    if(!await prisma.airportTransfer.findFirst({where:{airportId:airport.id,accommodationAreaId:currentArea.id}})) await prisma.airportTransfer.create({data:{airportId:airport.id,accommodationAreaId:currentArea.id,mode:'transport public',durationMinutes:35,priceEur:8,details:'Estimare orientativă de transfer; verifică orarul și tariful operatorului înainte de călătorie.'}});
  }
  const railLinks=[['lisabona','porto',180,25],['madrid','valencia',115,35],['roma','florenta',95,30],['paris','amsterdam',210,45],['praga','budapesta',410,28],['viena','budapesta',165,15],['berlin','praga',250,30],['porto','madrid',360,40]];
  for(const [from,to,duration,price] of railLinks){const fromCity=cityIds.get(String(from))!,toCity=cityIds.get(String(to))!;await prisma.transportRoute.upsert({where:{fromCityId_toCityId_mode:{fromCityId:fromCity,toCityId:toCity,mode:'TRAIN'}},update:{durationMinutes:Number(duration),estimatedPriceEur:Number(price),provider:'Sample route'},create:{fromCityId:fromCity,toCityId:toCity,mode:'TRAIN',durationMinutes:Number(duration),estimatedPriceEur:Number(price),provider:'Sample route'}})}
  console.log(`Seeded ${destinations.length} destination records and monthly climate estimates.`);
}

main().catch(error=>{console.error(error);process.exitCode=1}).finally(()=>prisma.$disconnect());
