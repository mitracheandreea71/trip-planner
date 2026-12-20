import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

const monthNames = ['Ianuarie','Februarie','Martie','Aprilie','Mai','Iunie','Iulie','August','Septembrie','Octombrie','Noiembrie','Decembrie'];
const maxAttractions = 8;

type AttractionCategory = 'LANDMARK' | 'MUSEUM' | 'NATURE' | 'NEIGHBORHOOD';

type WikipediaPage = {
  pageid: number;
  index: number;
  title: string;
  extract: string;
  fullurl: string;
  thumbnail?: { source?: string } | null;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isWikimediaUrl(value: unknown, domain: string): value is string {
  if (typeof value !== 'string') return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:'
      && (url.hostname === domain || url.hostname.endsWith(`.${domain}`));
  } catch {
    return false;
  }
}

function isWikipediaPage(value: unknown): value is WikipediaPage {
  return isRecord(value)
    && typeof value.pageid === 'number'
    && typeof value.index === 'number'
    && typeof value.title === 'string'
    && typeof value.extract === 'string'
    && isWikimediaUrl(value.fullurl, 'wikipedia.org')
    && (value.thumbnail === undefined
      || value.thumbnail === null
      || (isRecord(value.thumbnail)
        && (value.thumbnail.source === undefined || isWikimediaUrl(value.thumbnail.source, 'wikimedia.org'))));
}

function normalizeAttractionName(value: string, cityName: string) {
  const cityWords = new Set(cityName.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean));
  const ignoredWords = new Set(['din', 'de', 'in', 'of', 'the', 'der', 'del', 'la', 'le', 'el']);
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word && !cityWords.has(word) && !ignoredWords.has(word))
    .join(' ');
}

function getAttractionCategory(title: string, description: string): AttractionCategory {
  const text = `${title} ${description}`.toLowerCase();
  if (/\b(museum|museo|musée|museu)\b/.test(text)) return 'MUSEUM';
  if (/\b(park|garden|beach|lake|mountain|waterfall|river|jardin|parque|parc|playa)\b/.test(text)) return 'NATURE';
  if (/\b(square|plaza|market|neighborhood|old town|quarter|district|piazza|platz|quartier)\b/.test(text)) return 'NEIGHBORHOOD';
  return 'LANDMARK';
}

function getTourismRelevance(title: string, description: string) {
  const text = `${title} ${description}`.toLowerCase();
  return /\b(cathedral|church|museum|square|plaza|palace|castle|bridge|park|garden|fortress|tower|monastery|convent|basilica|aqueduct|synagogue|market|theatre|theater|university|monument|historic|old town|gallery|abbey|temple)\b/.test(text) ? 1 : 0;
}

function shortenDescription(value: string) {
  const description = value.replace(/\s+/g, ' ').trim();
  if (description.length <= 320) return description;
  const end = description.lastIndexOf(' ', 317);
  return `${description.slice(0, end > 0 ? end : 317)}…`;
}

@Injectable()
export class CitiesService {
  private readonly logger = new Logger(CitiesService.name);

  constructor(private readonly prisma: PrismaService) {}
  async list(query?: string) {
    const q = query?.trim();
    const items = await this.prisma.city.findMany({ where: q ? { OR: [{ name: { contains: q, mode: 'insensitive' } }, { country: { nameRo: { contains: q, mode: 'insensitive' } } }] } : undefined, include: { country: true }, orderBy: { name: 'asc' } });
    return { items };
  }
  async recommendedForMonths(months: number[]) {
    const cities = await this.prisma.city.findMany({
      include: { climateProfiles: { where: { month: { in: months } } } },
    });
    const items = cities.flatMap((city) => {
      const scores = city.climateProfiles.map((profile) => {
        const temperatureScore = Math.max(0, 100 - Math.abs(profile.averageTempC - 22) * 5);
        const sunshineScore = Math.min(100, profile.sunshineHours * 10);
        const rainScore = Math.max(0, 100 - profile.rainfallMm * 0.75);
        const crowdScore = Math.max(0, 100 - (profile.crowdLevel - 1) * 20);
        const costScore = Math.max(0, 100 - Math.max(0, profile.estimatedDailyEur - city.estimatedDailyEur) * 0.8);
        return Math.round(temperatureScore * 0.3 + sunshineScore * 0.22 + rainScore * 0.16 + crowdScore * 0.14 + costScore * 0.18);
      });
      if (scores.length !== months.length) return [];
      const score = Math.round(scores.reduce((total, value) => total + value, 0) / scores.length);
      return score >= 65 ? [{ cityId: city.id, score }] : [];
    }).sort((a, b) => b.score - a.score);
    return { items };
  }
  async detail(slug: string) {
    const city = await this.prisma.city.findUnique({
      where: { slug },
      include: { country: true, attractions: true, accommodationAreas: true, airports: { include: { transfers: true } }, climateProfiles: { orderBy: { month: 'asc' } } },
    });
    if (!city || city.attractions.length >= maxAttractions || city.attractionsEnrichedAt) return city;

    try {
      const searchUrl = new URL('https://en.wikipedia.org/w/api.php');
      searchUrl.searchParams.set('action', 'query');
      searchUrl.searchParams.set('generator', 'geosearch');
      searchUrl.searchParams.set('ggscoord', `${city.latitude}|${city.longitude}`);
      searchUrl.searchParams.set('ggsradius', '5000');
      searchUrl.searchParams.set('ggslimit', '50');
      searchUrl.searchParams.set('prop', 'extracts|pageimages|info');
      searchUrl.searchParams.set('inprop', 'url');
      searchUrl.searchParams.set('exintro', '1');
      searchUrl.searchParams.set('explaintext', '1');
      searchUrl.searchParams.set('piprop', 'thumbnail');
      searchUrl.searchParams.set('pithumbsize', '800');
      searchUrl.searchParams.set('format', 'json');

      const response = await fetch(searchUrl, { signal: AbortSignal.timeout(10000) });
      if (!response.ok) throw new Error(`Wikipedia returned HTTP ${response.status}`);
      const payload: unknown = await response.json();
      if (!isRecord(payload) || !isRecord(payload.query) || !isRecord(payload.query.pages)) {
        throw new Error('Wikipedia returned an invalid geosearch response');
      }

      const pages = Object.values(payload.query.pages)
        .filter(isWikipediaPage)
        .filter((page) => page.extract.trim().length > 40)
        .filter((page) => normalizeAttractionName(page.title, city.name) !== '')
        .filter((page) => !/^(?:[^.]{0,100}\b(?:is|was) (?:the )?(?:capital|city|town|village|municipality|commune)\b)/i.test(page.extract))
        .filter((page) => !/\b(municipality|province|district|county|village|commune|settlement)\b/i.test(page.title))
        .sort((a, b) => getTourismRelevance(b.title, b.extract) - getTourismRelevance(a.title, a.extract) || a.index - b.index);

      const existingNames = new Set(city.attractions.map((attraction) => normalizeAttractionName(attraction.name, city.name)));
      const additions = pages.flatMap((page) => {
        const name = normalizeAttractionName(page.title, city.name);
        if (!name || existingNames.has(name)) return [];
        existingNames.add(name);
        const category = getAttractionCategory(page.title, page.extract);
        return [{
          id: `wikipedia-${city.slug}-${page.pageid}`,
          cityId: city.id,
          name: page.title,
          description: shortenDescription(page.extract),
          category,
          visitHours: category === 'MUSEUM' ? 2 : 1.5,
          sourceUrl: page.fullurl,
          photoUrl: page.thumbnail?.source,
          photoSourceUrl: page.fullurl,
        }];
      }).slice(0, Math.max(0, maxAttractions - city.attractions.length));

      const coverPage = pages.find((page) => page.thumbnail?.source);
      await this.prisma.$transaction([
        this.prisma.attraction.createMany({ data: additions, skipDuplicates: true }),
        this.prisma.city.update({
          where: { id: city.id },
          data: {
            attractionsEnrichedAt: new Date(),
            photoUrl: city.photoUrl ?? coverPage?.thumbnail?.source,
            photoSourceUrl: city.photoSourceUrl ?? coverPage?.fullurl,
          },
        }),
      ]);

      return this.prisma.city.findUnique({
        where: { id: city.id },
        include: { country: true, attractions: true, accommodationAreas: true, airports: { include: { transfers: true } }, climateProfiles: { orderBy: { month: 'asc' } } },
      });
    } catch (error) {
      const reason = error instanceof Error ? error.message : 'Unknown error';
      this.logger.warn(`Could not persist nearby attractions for ${city.slug}: ${reason}`);
      return { ...city, attractionsEnrichmentError: 'Nu am putut încărca și salva toate sugestiile suplimentare.' };
    }
  }
  async bestTime(slug: string, budget?: number) {
    const city = await this.prisma.city.findUnique({ where: { slug }, include: { climateProfiles: { orderBy: { month: 'asc' } } } });
    if (!city) throw new NotFoundException('Orașul nu a fost găsit.');
    const scored = city.climateProfiles.map(profile => {
      const temperatureScore = Math.max(0, 100 - Math.abs(profile.averageTempC - 22) * 5);
      const sunshineScore = Math.min(100, profile.sunshineHours * 10);
      const rainScore = Math.max(0, 100 - profile.rainfallMm * 0.75);
      const crowdScore = Math.max(0, 100 - (profile.crowdLevel - 1) * 20);
      const target = budget ?? city.estimatedDailyEur;
      const costScore = Math.max(0, 100 - Math.max(0, profile.estimatedDailyEur - target) * 0.8);
      const score = Math.round(temperatureScore * 0.3 + sunshineScore * 0.22 + rainScore * 0.16 + crowdScore * 0.14 + costScore * 0.18);
      return { month: profile.month, monthName: monthNames[profile.month - 1], score, averageTempC: profile.averageTempC, rainfallMm: profile.rainfallMm, sunshineHours: profile.sunshineHours, estimatedDailyEur: profile.estimatedDailyEur, crowdLevel: profile.crowdLevel };
    });
    return { city: { id: city.id, name: city.name }, basedOn: 'medii climatice și estimări sezoniere', months: scored };
  }
}
