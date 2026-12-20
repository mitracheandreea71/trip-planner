'use client';

import { useEffect, useState } from 'react';
import { API_URL, type City } from '../lib/api';

type Attraction = {
  id: string;
  name: string;
  description: string | null;
  category: string;
  visitHours: number;
};

type CityDetails = {
  attractions: Attraction[];
};

type BestTimeMonth = {
  month: number;
  monthName: string;
  score: number;
  averageTempC: number;
  rainfallMm: number;
  sunshineHours: number;
  estimatedDailyEur: number;
  crowdLevel: number;
};

type BestTimeResponse = {
  basedOn: string;
  months: BestTimeMonth[];
};

type CommonsPhoto = {
  src: string;
  title: string;
  descriptionUrl: string;
  creator: string;
  license: string;
};

type CommonsSearchResult = {
  pages?: Array<{
    key?: string;
    title?: string;
    thumbnail?: { mimetype?: string };
  }>;
};

type CommonsImageInfoResponse = {
  query?: {
    pages?: Record<string, {
      title?: string;
      imageinfo?: Array<{
        thumburl?: string;
        url?: string;
        descriptionurl?: string;
        extmetadata?: {
          Artist?: { value?: string };
          LicenseShortName?: { value?: string };
        };
      }>;
    }>;
  };
};

type DestinationDetailPanelProps = {
  city: City;
  onClose: () => void;
};

function isObjectRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isAttraction(value: unknown): value is Attraction {
  return isObjectRecord(value)
    && typeof value.id === 'string'
    && typeof value.name === 'string'
    && (typeof value.description === 'string' || value.description === null)
    && typeof value.category === 'string'
    && typeof value.visitHours === 'number';
}

function isCityDetails(value: unknown): value is CityDetails {
  return isObjectRecord(value)
    && Array.isArray(value.attractions)
    && value.attractions.every(isAttraction);
}

function isBestTimeMonth(value: unknown): value is BestTimeMonth {
  return isObjectRecord(value)
    && typeof value.month === 'number'
    && typeof value.monthName === 'string'
    && typeof value.score === 'number'
    && typeof value.averageTempC === 'number'
    && typeof value.rainfallMm === 'number'
    && typeof value.sunshineHours === 'number'
    && typeof value.estimatedDailyEur === 'number'
    && typeof value.crowdLevel === 'number';
}

function isBestTimeResponse(value: unknown): value is BestTimeResponse {
  return isObjectRecord(value)
    && typeof value.basedOn === 'string'
    && Array.isArray(value.months)
    && value.months.every(isBestTimeMonth);
}

const citySearchNames: Record<string, string> = {
  'roma': 'Rome',
  'venetia': 'Venice',
  'florenta': 'Florence',
  'lisabona': 'Lisbon',
  'copenhaga': 'Copenhagen',
  'nisa': 'Nice France',
  'cordoba': 'Cordoba Spain',
  'santiago-de-compostela': 'Santiago de Compostela Spain',
  'londra': 'London',
  'budapesta': 'Budapest',
  'praga': 'Prague',
  'viena': 'Vienna',
  'atena': 'Athens Greece',
  'lucerna': 'Lucerne Switzerland',
  'berna': 'Bern Switzerland',
  'munchen': 'Munich',
  'zurich': 'Zurich Switzerland',
  'dresda': 'Dresden',
  'cesky-krumlov': 'Cesky Krumlov',
  'varsovia': 'Warsaw',
  'wroclaw': 'Wroclaw',
  'gdansk': 'Gdansk',
  'rodos': 'Rhodes Greece',
  'reykjavik': 'Reykjavik Iceland',
  'brasov': 'Brasov Romania',
  'sighisoara': 'Sighisoara Romania',
  'belgrad': 'Belgrade Serbia',
  'krakow': 'Krakow Poland',
  'veliko-tarnovo': 'Veliko Tarnovo Bulgaria',
  'nessebar': 'Nesebar Bulgaria',
  'varna': 'Varna Bulgaria',
  'zadar': 'Zadar Croatia',
  'trogir': 'Trogir Croatia',
  'aarhus': 'Aarhus Denmark',
  'geneva': 'Geneva Switzerland',
  'parnu': 'Pärnu Estonia',
  'rouen': 'Rouen France',
  'marsilia': 'Marseille France',
  'hamburg': 'Hamburg Germany',
  'koln': 'Cologne Germany',
  'bamberg': 'Bamberg Germany',
  'lubeck': 'Lübeck Germany',
  'regensburg': 'Regensburg Germany',
  'salonic': 'Thessaloniki Greece',
  'vik': 'Vík Iceland',
  'torino': 'Turin Italy',
  'palermo': 'Palermo Italy',
  'bergamo': 'Bergamo Italy',
  'kaunas': 'Kaunas Lithuania',
  'klaipeda': 'Klaipėda Lithuania',
  'trakai': 'Trakai Lithuania',
  'valletta': 'Valletta Malta',
  'chester': 'Chester England',
  'budva': 'Budva Montenegro',
  'trondheim': 'Trondheim Norway',
  'alesund': 'Ålesund Norway',
  'tromso': 'Tromsø Norway',
  'poznan': 'Poznań Poland',
  'torun': 'Toruń Poland',
  'zamosc': 'Zamość Poland',
  'braga': 'Braga Portugal',
  'guimaraes': 'Guimarães Portugal',
  'lagos': 'Lagos Portugal',
  'ptuj': 'Ptuj Slovenia',
  'salamanca': 'Salamanca Spain',
  'segovia': 'Segovia Spain',
  'goteborg': 'Gothenburg Sweden',
  'uppsala': 'Uppsala Sweden',
  'visby': 'Visby Sweden',
  'malmo': 'Malmö Sweden',
  'leiden': 'Leiden Netherlands',
  'antalya': 'Antalya Turkey',
  'bursa': 'Bursa Turkey',
  'goreme': 'Göreme Cappadocia Turkey',
  'edirne': 'Edirne Turkey',
  'mardin': 'Mardin Turkey',
};

const attractionSearchNames: Record<string, string> = {
  'Colosseumul': 'Colosseum Rome',
  'Bazilica Sfântul Marcu': 'St Mark Basilica Venice',
  'Domul din Milano': 'Milan Cathedral',
  'Alhambra': 'Alhambra Granada',
  'Sagrada Família': 'Sagrada Familia Barcelona',
  'Muzeul Luvru': 'Louvre Museum Paris',
  'Turnul înclinat din Pisa': 'Leaning Tower of Pisa',
  'Palatul Pena': 'Pena Palace Sintra',
  'Podul Carol': 'Charles Bridge Prague',
  'Acropole': 'Acropolis Athens',
  'Hagia Sophia': 'Hagia Sophia Istanbul',
  'Catedrala din Santiago de Compostela': 'Santiago de Compostela Cathedral',
  'Palatul lui Dioclețian': 'Diocletian Palace Split',
  'Castelul Wawel': 'Wawel Castle Krakow',
  'Cetatea Tsarevets': 'Tsarevets Fortress Bulgaria',
  'Orașul vechi Nessebar': 'Nessebar Old Town Bulgaria',
  'Grădina Mării': 'Sea Garden Varna Bulgaria',
  'Orgile marine din Zadar': 'Sea Organ Zadar',
  'Catedrala Sfântul Laurențiu': 'Cathedral of St Lawrence Trogir',
  'Jet d’Eau': 'Jet d Eau Geneva',
  'Plaja Pärnu': 'Parnu Beach Estonia',
  'Catedrala din Rouen': 'Rouen Cathedral France',
  'Vieux-Port': 'Vieux-Port Marseille',
  'Elbphilharmonie': 'Elbphilharmonie Hamburg',
  'Catedrala din Köln': 'Cologne Cathedral',
  'Primăria veche din Bamberg': 'Old Town Hall Bamberg',
  'Holstentor': 'Holstentor Lubeck',
  'Podul de piatră din Regensburg': 'Stone Bridge Regensburg',
  'Turnul Alb din Salonic': 'White Tower Thessaloniki',
  'Biserica din Vík': 'Vik Church Iceland',
  'Mole Antonelliana': 'Mole Antonelliana Turin',
  'Catedrala din Palermo': 'Palermo Cathedral',
  'Città Alta': 'Citta Alta Bergamo',
  'Castelul Kaunas': 'Kaunas Castle',
  'Piața Teatrului din Klaipėda': 'Theatre Square Klaipeda',
  'Castelul insular Trakai': 'Trakai Island Castle',
  'Catedrala Sfântul Ioan': 'St Johns Co-Cathedral Valletta',
  'Zidurile orașului Chester': 'Chester City Walls',
  'Orașul vechi Budva': 'Budva Old Town',
  'Catedrala Nidaros': 'Nidaros Cathedral Trondheim',
  'Centrul Art Nouveau din Ålesund': 'Art Nouveau Centre Alesund',
  'Catedrala Arctică': 'Arctic Cathedral Tromso',
  'Piața veche din Poznań': 'Poznan Old Market Square',
  'Orașul vechi Toruń': 'Torun Old Town',
  'Primăria din Zamość': 'Zamosc Town Hall',
  'Bom Jesus do Monte': 'Bom Jesus do Monte Braga',
  'Castelul Guimarães': 'Guimaraes Castle Portugal',
  'Ponta da Piedade': 'Ponta da Piedade Lagos Portugal',
  'Castelul Ptuj': 'Ptuj Castle Slovenia',
  'Plaza Mayor din Salamanca': 'Plaza Mayor Salamanca',
  'Apeductul din Segovia': 'Segovia Aqueduct',
  'Haga': 'Haga Gothenburg Sweden',
  'Catedrala din Uppsala': 'Uppsala Cathedral',
  'Zidul medieval din Visby': 'Visby City Wall',
  'Turning Torso': 'Turning Torso Malmo',
  'Canalele din Leiden': 'Leiden canals Netherlands',
  'Kaleiçi': 'Kaleici Antalya Turkey',
  'Marea Moschee din Bursa': 'Grand Mosque Bursa Turkey',
  'Muzeul în aer liber Göreme': 'Goreme Open Air Museum',
  'Moscheea Selimiye': 'Selimiye Mosque Edirne Turkey',
  'Orașul vechi Mardin': 'Mardin Old City Turkey',
};

function plainText(markup?: string) {
  if (!markup) return '';
  return new DOMParser().parseFromString(markup, 'text/html').body.textContent?.trim() ?? '';
}

async function fetchCommonsPhotos(query: string, signal: AbortSignal): Promise<CommonsPhoto[]> {
  const searchUrl = new URL('https://commons.wikimedia.org/w/rest.php/v1/search/page');
  searchUrl.searchParams.set('q', query);
  searchUrl.searchParams.set('limit', '12');

  const searchResponse = await fetch(searchUrl, { signal });
  if (!searchResponse.ok) throw new Error('Fotografia nu este disponibilă momentan.');
  const searchData = await searchResponse.json() as CommonsSearchResult;
  const files = searchData.pages
    ?.filter((page) => page.key?.startsWith('File:') && page.thumbnail?.mimetype?.startsWith('image/'))
    .slice(0, 8) ?? [];
  if (!files.length) return [];

  const imageInfoUrl = new URL('https://commons.wikimedia.org/w/api.php');
  imageInfoUrl.searchParams.set('action', 'query');
  imageInfoUrl.searchParams.set('titles', files.map((file) => file.key).join('|'));
  imageInfoUrl.searchParams.set('prop', 'imageinfo');
  imageInfoUrl.searchParams.set('iiprop', 'url|extmetadata');
  imageInfoUrl.searchParams.set('iiurlwidth', '1000');
  imageInfoUrl.searchParams.set('format', 'json');
  imageInfoUrl.searchParams.set('origin', '*');

  const imageResponse = await fetch(imageInfoUrl, { signal });
  if (!imageResponse.ok) throw new Error('Detaliile fotografiei nu sunt disponibile momentan.');
  const imageData = await imageResponse.json() as CommonsImageInfoResponse;
  const imagePages = Object.values(imageData.query?.pages ?? {});

  const photos = files.flatMap((file) => {
    const normalizeTitle = (title: string) => title.replace(/^File:/i, '').replace(/_/g, ' ').toLocaleLowerCase();
    const page = imagePages.find((result) => result.title && normalizeTitle(result.title) === normalizeTitle(file.title ?? file.key ?? ''));
    const image = page?.imageinfo?.[0];
    if (!image?.thumburl && !image?.url) return [];
    return [{
      src: image.thumburl ?? image.url!,
      title: file.title ?? file.key!,
      descriptionUrl: image.descriptionurl ?? `https://commons.wikimedia.org/wiki/${encodeURIComponent(file.key!)}`,
      creator: plainText(image.extmetadata?.Artist?.value) || 'Contributor Wikimedia Commons',
      license: plainText(image.extmetadata?.LicenseShortName?.value) || 'Licență Commons',
    }];
  });
  const seenCreators = new Set<string>();
  return photos.filter((item) => {
    const creator = item.creator === 'Contributor Wikimedia Commons'
      ? item.title
      : item.creator.toLocaleLowerCase();
    if (seenCreators.has(creator)) return false;
    seenCreators.add(creator);
    return true;
  }).slice(0, 3);
}

function getCrowdDescription(level: number) {
  if (level <= 2) return 'redusă';
  if (level <= 3) return 'moderată';
  return 'ridicată';
}

function formatVisitHours(hours: number) {
  const formattedHours = hours.toLocaleString('ro-RO', { maximumFractionDigits: 1 });
  return `${formattedHours} ${hours === 1 ? 'oră' : 'ore'}`;
}

export function DestinationDetailPanel({ city, onClose }: DestinationDetailPanelProps) {
  const [details, setDetails] = useState<CityDetails | null>(null);
  const [bestTime, setBestTime] = useState<BestTimeResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [detailError, setDetailError] = useState('');
  const [bestTimeError, setBestTimeError] = useState('');
  const [selectedAttractionId, setSelectedAttractionId] = useState<string | null>(null);
  const [photos, setPhotos] = useState<CommonsPhoto[]>([]);
  const [photoLoading, setPhotoLoading] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const [failedPhotoUrls, setFailedPhotoUrls] = useState<Set<string>>(new Set());

  useEffect(() => {
    const controller = new AbortController();
    setDetails(null);
    setBestTime(null);
    setSelectedAttractionId(null);
    setLoading(true);
    setDetailError('');
    setBestTimeError('');

    const citySlug = encodeURIComponent(city.slug);
    const cityRequest = fetch(`${API_URL}/cities/${citySlug}`, { credentials: 'include', signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error('Nu s-au putut încărca detaliile acestei destinații.');
        const data: unknown = await response.json();
        if (!isCityDetails(data)) throw new Error('Răspunsul destinației nu conține o listă validă de atracții.');
        return data;
      });
    const bestTimeRequest = fetch(`${API_URL}/cities/${citySlug}/best-time`, { credentials: 'include', signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error('Recomandarea sezonieră nu este disponibilă momentan.');
        const data: unknown = await response.json();
        if (!isBestTimeResponse(data)) throw new Error('Răspunsul recomandării sezoniere nu este valid.');
        return data;
      });

    Promise.allSettled([cityRequest, bestTimeRequest])
      .then(([cityResult, bestTimeResult]) => {
        if (cityResult.status === 'rejected') throw cityResult.reason;
        setDetails(cityResult.value);
        if (bestTimeResult.status === 'fulfilled') {
          setBestTime(bestTimeResult.value);
        } else if (!controller.signal.aborted) {
          setBestTimeError(
            bestTimeResult.reason instanceof Error
              ? bestTimeResult.reason.message
              : 'Recomandarea sezonieră nu este disponibilă momentan.',
          );
        }
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setDetailError(error instanceof Error ? error.message : 'Nu s-au putut încărca detaliile acestei destinații.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [city.slug]);

  const selectedAttraction = details?.attractions.find((item) => item.id === selectedAttractionId) ?? null;
  const searchCity = citySearchNames[city.slug] ?? `${city.name} ${city.country.nameRo}`;
  const photoQuery = selectedAttraction
    ? `${attractionSearchNames[selectedAttraction.name] ?? selectedAttraction.name} ${searchCity}`
    : `${searchCity} city landmark`;

  useEffect(() => {
    const controller = new AbortController();
    setPhotos([]);
    setPhotoLoading(true);
    setPhotoError('');
    setFailedPhotoUrls(new Set());

    fetchCommonsPhotos(photoQuery, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setPhotos(result);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setPhotoError(error instanceof Error ? error.message : 'Fotografia nu este disponibilă momentan.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setPhotoLoading(false);
      });

    return () => controller.abort();
  }, [photoQuery]);

  const visiblePhotos = photos.filter((item) => !failedPhotoUrls.has(item.src));

  useEffect(() => {
    if (!photoLoading && photos.length > 0 && visiblePhotos.length === 0) {
      setPhotoError('Fotografiile nu s-au putut încărca din Wikimedia Commons.');
    }
  }, [photoLoading, photos.length, visiblePhotos.length]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (selectedAttractionId) setSelectedAttractionId(null);
        else onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, selectedAttractionId]);

  return (
    <aside className="destination-detail-panel" aria-label={`Detalii despre ${city.name}`}>
      <div className="destination-detail-toolbar">
        {selectedAttraction ? (
          <button type="button" className="destination-detail-back" onClick={() => setSelectedAttractionId(null)}>
            <span aria-hidden="true">←</span> {city.name}
          </button>
        ) : (
          <span className="eyebrow">DESCOPERĂ EUROPA</span>
        )}
        <button type="button" className="destination-detail-close" onClick={onClose} aria-label="Închide detaliile destinației">
          ×
        </button>
      </div>

      <div className="destination-detail-heading">
        <span className="destination-detail-country">{city.country.nameRo} · {city.country.code}</span>
        <h2>{selectedAttraction?.name ?? city.name}</h2>
        {!selectedAttraction && <p>{city.shortDescription}</p>}
      </div>

      <div className={`destination-detail-photo${photoLoading ? ' is-loading' : ''}`}>
        {visiblePhotos.length > 0 ? (
          <div className={`destination-photo-gallery${visiblePhotos.length === 1 ? ' single' : ''}${visiblePhotos.length === 2 ? ' two' : ''}`}>
            {visiblePhotos.map((item, index) => (
              <div className={`destination-gallery-image${index === 0 ? ' primary' : ''}`} key={item.src}>
                <img
                  src={item.src}
                  alt={selectedAttraction?.name ?? `${city.name}, ${city.country.nameRo}`}
                  loading={index === 0 ? 'eager' : 'lazy'}
                  onError={() => setFailedPhotoUrls((previous) => new Set(previous).add(item.src))}
                />
                <a className="destination-photo-credit" href={item.descriptionUrl} target="_blank" rel="noreferrer">
                  {item.creator} · {item.license} · Wikimedia Commons
                </a>
              </div>
            ))}
          </div>
        ) : (
          <div className="destination-photo-placeholder">
            <span aria-hidden="true">{photoLoading ? '◌' : '✦'}</span>
            <span>{photoLoading ? 'Se caută o fotografie…' : 'Imagine indisponibilă'}</span>
          </div>
        )}
      </div>
      {photoError && <p className="destination-photo-error" role="status">{photoError}</p>}

      <div className="destination-detail-content">
        {loading && <p className="destination-detail-message" role="status">Se încarcă detaliile destinației…</p>}
        {detailError && <p className="destination-detail-error" role="alert">{detailError}</p>}

        {selectedAttraction ? (
          <>
            <p className="destination-attraction-description">
              {selectedAttraction.description || `Un reper de neratat în ${city.name}. Verifică programul actual înainte de vizită.`}
            </p>
            <p className="destination-visit-duration">⏱ Aproximativ {formatVisitHours(selectedAttraction.visitHours)} de vizită</p>
            <BestTimeSection bestTime={bestTime} error={bestTimeError} />
            <a className="destination-plan-link" href={`/plan-trip?city=${encodeURIComponent(city.slug)}`}>
              Planifică o călătorie aici <span aria-hidden="true">→</span>
            </a>
          </>
        ) : (
          <>
            {!loading && details && details.attractions.length === 0 && (
              <p className="destination-detail-message">Nu există încă atracții recomandate pentru acest oraș.</p>
            )}
            {details && details.attractions.length > 0 && (
              <section className="destination-attractions" aria-labelledby="destination-attractions-heading">
                <div className="destination-section-heading">
                  <div>
                    <span className="eyebrow">DE EXPLORAT</span>
                    <h3 id="destination-attractions-heading">Locuri de descoperit</h3>
                  </div>
                  <span>{details.attractions.length} {details.attractions.length === 1 ? 'loc' : 'locuri'}</span>
                </div>
                <div className="destination-attraction-list">
                  {details.attractions.map((attraction) => (
                    <button
                      type="button"
                      className="destination-attraction-card"
                      key={attraction.id}
                      onClick={() => setSelectedAttractionId(attraction.id)}
                    >
                      <span className="destination-attraction-icon" aria-hidden="true">
                        {attraction.category === 'NATURE' ? '✿' : attraction.category === 'FOOD' ? '☕' : '✧'}
                      </span>
                      <span className="destination-attraction-copy">
                        <strong>{attraction.name}</strong>
                        <span>{attraction.description || 'Vezi fotografii și perioada recomandată pentru vizită.'}</span>
                      </span>
                      <span className="destination-attraction-arrow" aria-hidden="true">→</span>
                    </button>
                  ))}
                </div>
              </section>
            )}
            <a className="destination-plan-link" href={`/plan-trip?city=${encodeURIComponent(city.slug)}`}>
              Planifică o călătorie aici <span aria-hidden="true">→</span>
            </a>
          </>
        )}
      </div>
    </aside>
  );
}

function BestTimeSection({ bestTime, error }: { bestTime: BestTimeResponse | null; error: string }) {
  if (!Array.isArray(bestTime?.months) || bestTime.months.length === 0) {
    return (
      <section className="destination-best-time">
        <span className="eyebrow">CÂND SĂ VIZITEZI</span>
        <h3>Perioada potrivită</h3>
        <p>{error || 'Estimările sezoniere nu sunt disponibile momentan pentru această destinație.'}</p>
      </section>
    );
  }

  const topMonth = bestTime.months[0];
  return (
    <section className="destination-best-time">
      <span className="eyebrow">CÂND SĂ VIZITEZI</span>
      <h3>Perioada potrivită</h3>
      <p className="destination-best-time-summary">
        {bestTime.months.map((month) => month.monthName).join(' · ')}
      </p>
      <p className="destination-best-time-reason">
        {topMonth.monthName} este alegerea principală: aproximativ {Math.round(topMonth.averageTempC)}°C,
        {' '}{Math.round(topMonth.sunshineHours)} ore de soare pe zi și {Math.round(topMonth.rainfallMm)} mm de precipitații.
        {' '}Aglomerația estimată este {getCrowdDescription(topMonth.crowdLevel)}.
      </p>
      <div className="destination-season-metrics">
        {bestTime.months.map((month) => (
          <div className="destination-season-month" key={month.month}>
            <strong>{month.monthName.slice(0, 3)}</strong>
            <span>{Math.round(month.averageTempC)}°</span>
            <small>{month.score}% potrivire</small>
          </div>
        ))}
      </div>
      <p className="destination-estimate-note">
        Recomandare pentru oraș, calculată din {bestTime.basedOn}; vremea și aglomerația sunt estimări orientative, nu prognoze.
        Verifică programul și zilele de închidere ale atracției înainte de vizită.
      </p>
    </section>
  );
}
