import { BadRequestException, Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service.js';

type CachedFare = {
  origin: string;
  destination: string;
  price: number;
  currency: string;
  departureAt: string;
  returnAt: string;
  stops: number;
  durationMinutes: number | null;
  airline: string | null;
  link: string;
  fetchedAt: string;
};

type ProviderFare = {
  origin?: unknown;
  destination?: unknown;
  price?: unknown;
  currency?: unknown;
  departure_at?: unknown;
  return_at?: unknown;
  transfers?: unknown;
  duration?: unknown;
  airline?: unknown;
  link?: unknown;
  expires_at?: unknown;
};

const departureAirports = ['OTP', 'BBU'];
const cityAirportFallbacks: Record<string, string> = {
  lisabona: 'LIS', porto: 'OPO', madrid: 'MAD', valencia: 'VLC', roma: 'FCO', florenta: 'FLR',
  paris: 'CDG', amsterdam: 'AMS', praga: 'PRG', budapesta: 'BUD', viena: 'VIE', berlin: 'BER',
  copenhaga: 'CPH', atena: 'ATH', krakow: 'KRK', venetia: 'VCE', milano: 'MXP', napoli: 'NAP',
  verona: 'VRN', bologna: 'BLQ', pisa: 'PSA', nisa: 'NCE', lyon: 'LYS', strasbourg: 'SXB',
  bordeaux: 'BOD', barcelona: 'BCN', sevilla: 'SVQ', malaga: 'AGP', londra: 'LHR', edinburgh: 'EDI',
  dublin: 'DUB', bruxelles: 'BRU', rotterdam: 'RTM', salzburg: 'SZG', innsbruck: 'INN', zurich: 'ZRH',
  munchen: 'MUC', varsovia: 'WAW', wroclaw: 'WRO', gdansk: 'GDN', geneva: 'GVA', marsilia: 'MRS',
  hamburg: 'HAM', koln: 'CGN', salonic: 'SKG', torino: 'TRN', palermo: 'PMO', bergamo: 'BGY',
  varna: 'VAR', zadar: 'ZAD', aarhus: 'AAR', antalya: 'AYT', trondheim: 'TRD', goteborg: 'GOT',
  malmo: 'MMX', poznan: 'POZ', braga: 'OPO', valletta: 'MLA', budva: 'TIV', tromso: 'TOS',
  bruges: 'BRU', ghent: 'BRU', delft: 'RTM', leiden: 'AMS', sintra: 'LIS', coimbra: 'OPO', evora: 'LIS',
  bath: 'BRS', oxford: 'LHR', cambridge: 'LHR', york: 'LBA', chester: 'MAN', galway: 'SNN',
  hallstatt: 'SZG', lucerna: 'ZRH', berna: 'BRN', interlaken: 'BRN', heidelberg: 'FRA',
  'rothenburg-ob-der-tauber': 'NUE', dresda: 'DRS', 'cesky-krumlov': 'PRG', torun: 'BZG', zamosc: 'RZE',
  'veliko-tarnovo': 'SOF', nessebar: 'BOJ', trogir: 'SPU', parnu: 'TLL', rouen: 'PAR', bamberg: 'NUE',
  lubeck: 'HAM', regensburg: 'MUC', vik: 'KEF', kaunas: 'KUN', klaipeda: 'PLQ', trakai: 'VNO', cefalu: 'PMO',
  colmar: 'BSL', annecy: 'GVA', avignon: 'MRS', carcassonne: 'CCF', 'saint-malo': 'DNR',
  'mont-saint-michel': 'DNR', granada: 'GRX', cordoba: 'SVQ', ronda: 'AGP', toledo: 'MAD',
  'san-sebastian': 'EAS', 'santiago-de-compostela': 'SCQ', alesund: 'AES', uppsala: 'ARN', visby: 'VBY',
  bursa: 'YEI', goreme: 'NAV', edirne: 'IST', mardin: 'MQM',
};

function monthStartsBetween(start: Date, end: Date) {
  const months: string[] = [];
  const cursor = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), 1));
  while (cursor <= end && months.length <= 12) {
    months.push(`${cursor.getUTCFullYear()}-${String(cursor.getUTCMonth() + 1).padStart(2, '0')}`);
    cursor.setUTCMonth(cursor.getUTCMonth() + 1);
  }
  return months;
}

function addDays(date: Date, days: number) {
  return new Date(date.getTime() + days * 86_400_000);
}

function dateOnly(value: unknown): string | null {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T/.test(value)) return null;
  return value.slice(0, 10);
}

@Injectable()
export class FlightsService {
  constructor(private readonly config: ConfigService, private readonly prisma: PrismaService) {}

  async search(query: { cityId: string; start: string; end: string; stayDays: number }) {
    const token = this.config.get<string>('AVIASALES_TOKEN')?.trim();
    if (!token) {
      throw new ServiceUnavailableException({ status: 'provider_not_configured', message: 'Adaugă AVIASALES_TOKEN în variabilele de mediu ale API-ului pentru a încărca prețurile.' });
    }
    const start = new Date(`${query.start}T00:00:00Z`);
    const end = new Date(`${query.end}T00:00:00Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(query.start) || !/^\d{4}-\d{2}-\d{2}$/.test(query.end)
      || !Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()) || end < start
      || !Number.isInteger(query.stayDays) || query.stayDays < 1 || query.stayDays > 31) {
      throw new BadRequestException('Perioada și numărul de zile pentru zbor nu sunt valide.');
    }

    const city = await this.prisma.city.findUnique({ where: { id: query.cityId }, include: { airports: true } });
    if (!city) throw new BadRequestException('Orașul selectat nu există.');
    const destination = city.airports[0]?.iataCode?.trim() || cityAirportFallbacks[city.slug];
    if (!destination) return { cityId: city.id, cityName: city.name, results: [], status: 'airport_unavailable' };

    const departureMonths = monthStartsBetween(start, end);
    const monthPairs = [...new Set(departureMonths.flatMap((departureMonth) => {
      const monthStart = new Date(`${departureMonth}-01T00:00:00Z`);
      const monthEnd = new Date(Date.UTC(monthStart.getUTCFullYear(), monthStart.getUTCMonth() + 1, 0));
      const firstDepart = start > monthStart ? start : monthStart;
      const lastDepart = end < monthEnd ? end : monthEnd;
      return monthStartsBetween(addDays(firstDepart, query.stayDays), addDays(lastDepart, query.stayDays))
        .map((returnMonth) => `${departureMonth}|${returnMonth}`);
    }))];
    const requests = departureAirports.flatMap((origin) => monthPairs.map(async (pair) => {
      const [departureAt, returnAt] = pair.split('|');
      const url = new URL('https://api.travelpayouts.com/aviasales/v3/prices_for_dates');
      url.search = new URLSearchParams({
        origin,
        destination,
        departure_at: departureAt,
        return_at: returnAt,
        one_way: 'false',
        unique: 'false',
        sorting: 'price',
        direct: 'false',
        currency: 'eur',
        limit: '100',
        page: '1',
        token,
      }).toString();
      const response = await fetch(url, { signal: AbortSignal.timeout(12000), headers: { 'Accept-Encoding': 'gzip, deflate' } });
      if (!response.ok) throw new ServiceUnavailableException(`Travelpayouts a răspuns cu HTTP ${response.status}.`);
      const payload = await response.json() as { success?: boolean; data?: ProviderFare[]; currency?: string; error?: string };
      if (payload.success === false) throw new ServiceUnavailableException(payload.error || 'Travelpayouts nu a putut căuta ruta.');
      const fetchedAt = new Date().toISOString();
      return (Array.isArray(payload.data) ? payload.data : []).flatMap((fare): CachedFare[] => {
        const departDate = dateOnly(fare.departure_at);
        const returnDate = dateOnly(fare.return_at);
        if (!departDate || !returnDate || typeof fare.price !== 'number' || typeof fare.link !== 'string') return [];
        const depart = new Date(`${departDate}T00:00:00Z`);
        const ret = new Date(`${returnDate}T00:00:00Z`);
        const nights = Math.round((ret.getTime() - depart.getTime()) / 86_400_000);
        if (depart < start || depart > end || ret > end || nights !== query.stayDays) return [];
        const path = fare.link.startsWith('/') ? fare.link : `/${fare.link}`;
        return [{
          origin, destination, price: fare.price,
          currency: typeof fare.currency === 'string' ? fare.currency.toUpperCase() : (payload.currency || 'EUR').toUpperCase(),
          departureAt: departDate, returnAt: returnDate,
          stops: typeof fare.transfers === 'number' ? fare.transfers : 0,
          durationMinutes: typeof fare.duration === 'number' ? fare.duration : null,
          airline: typeof fare.airline === 'string' ? fare.airline : null,
          link: `https://www.aviasales.com${path}`,
          fetchedAt,
        }];
      });
    }));

    const batches = await Promise.allSettled(requests);
    const successful = batches.flatMap((batch) => batch.status === 'fulfilled' ? batch.value : []);
    if (!successful.length && batches.every((batch) => batch.status === 'rejected')) {
      throw new ServiceUnavailableException('Travelpayouts nu a răspuns pentru rutele alese. Încearcă din nou mai târziu.');
    }
    const unique = new Map<string, CachedFare>();
    for (const fare of successful.sort((a, b) => a.price - b.price)) {
      unique.set(`${fare.origin}|${fare.departureAt}|${fare.returnAt}|${fare.price}`, fare);
    }
    const fares = [...unique.values()];
    const cheapest = fares[0];
    const maxPrice = Math.max(...fares.map((fare) => fare.price));
    const maxStops = Math.max(...fares.map((fare) => fare.stops), 1);
    const knownDurations = fares.flatMap((fare) => fare.durationMinutes === null ? [] : [fare.durationMinutes]);
    const maxDuration = Math.max(...knownDurations, 1);
    const recommended = [...fares].sort((a, b) => {
      const score = (fare: CachedFare) => {
        const priceScore = maxPrice === cheapest.price ? 0 : (fare.price - cheapest.price) / (maxPrice - cheapest.price);
        const stopsScore = fare.stops / maxStops;
        const durationScore = fare.durationMinutes === null ? 0.5 : fare.durationMinutes / maxDuration;
        return priceScore * 0.6 + stopsScore * 0.25 + durationScore * 0.15;
      };
      return score(a) - score(b);
    })[0];
    const results: Array<CachedFare & { kind: 'cheapest' | 'recommended' }> = cheapest
      ? [{ ...cheapest, kind: 'cheapest' }]
      : [];
    if (recommended && recommended !== cheapest) results.push({ ...recommended, kind: 'recommended' as const });
    return { cityId: city.id, cityName: city.name, results, status: unique.size ? 'cached_prices' : 'no_cached_prices' };
  }
}
