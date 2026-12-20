'use client';

import { useEffect, useState } from 'react';
import { API_URL, type City } from '../lib/api';

type Attraction = {
  id: string;
  name: string;
  description: string | null;
  category: string;
  visitHours: number;
  sourceUrl?: string | null;
  photoUrl?: string | null;
  photoSourceUrl?: string | null;
};

type CityDetails = {
  attractions: Attraction[];
  photoUrl?: string | null;
  photoSourceUrl?: string | null;
  attractionsEnrichmentError?: string;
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
  description: string;
  descriptionUrl: string;
  creator: string;
  license: string;
  sourceType?: 'wikipedia';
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
          ImageDescription?: { value?: string };
        };
      }>;
    }>;
  };
};

type DestinationDetailPanelProps = {
  city: City;
  visited: boolean;
  onToggleVisited: () => void;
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
    && typeof value.visitHours === 'number'
    && (value.sourceUrl === undefined || value.sourceUrl === null || typeof value.sourceUrl === 'string')
    && (value.photoUrl === undefined || value.photoUrl === null || typeof value.photoUrl === 'string')
    && (value.photoSourceUrl === undefined || value.photoSourceUrl === null || typeof value.photoSourceUrl === 'string');
}

function isCityDetails(value: unknown): value is CityDetails {
  return isObjectRecord(value)
    && Array.isArray(value.attractions)
    && value.attractions.every(isAttraction)
    && (value.photoUrl === undefined || value.photoUrl === null || typeof value.photoUrl === 'string')
    && (value.photoSourceUrl === undefined || value.photoSourceUrl === null || typeof value.photoSourceUrl === 'string')
    && (value.attractionsEnrichmentError === undefined || typeof value.attractionsEnrichmentError === 'string');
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
  'salamanca': 'Salamanca',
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

const countrySearchNames: Record<string, string> = {
  AT: 'Austria', BA: 'Bosnia and Herzegovina', BE: 'Belgium', BG: 'Bulgaria',
  CH: 'Switzerland', CZ: 'Czechia', DE: 'Germany', DK: 'Denmark', EE: 'Estonia',
  ES: 'Spain', FI: 'Finland', FR: 'France', GB: 'United Kingdom', GR: 'Greece',
  HR: 'Croatia', HU: 'Hungary', IE: 'Ireland', IS: 'Iceland', IT: 'Italy',
  LT: 'Lithuania', LU: 'Luxembourg', LV: 'Latvia', ME: 'Montenegro',
  MK: 'North Macedonia', MT: 'Malta', NL: 'Netherlands', NO: 'Norway',
  PL: 'Poland', PT: 'Portugal', RO: 'Romania', RS: 'Serbia', SE: 'Sweden',
  SI: 'Slovenia', SK: 'Slovakia', TR: 'Turkey',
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
  searchUrl.searchParams.set('origin', '*');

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
      description: plainText(image.extmetadata?.ImageDescription?.value)
        || (file.title ?? file.key!).replace(/^File:/i, '').replace(/[_-]+/g, ' ').replace(/\.[a-z0-9]{2,5}$/i, ''),
      descriptionUrl: image.descriptionurl ?? `https://commons.wikimedia.org/wiki/${encodeURIComponent(file.key!)}`,
      creator: plainText(image.extmetadata?.Artist?.value) || 'Contribuitor Wikimedia Commons',
      license: plainText(image.extmetadata?.LicenseShortName?.value) || 'Licență Commons',
    }];
  });
  return photos.slice(0, 3);
}

function getAttractionReason(category: string, cityName: string) {
  switch (category) {
    case 'MUSEUM':
      return `Merită vizitat pentru colecțiile și poveștile care dau context istoriei și culturii din ${cityName}.`;
    case 'NATURE':
      return `Merită vizitat pentru peisaj, aer liber și o pauză de la ritmul centrului din ${cityName}.`;
    case 'NEIGHBORHOOD':
      return `Merită explorat pe jos pentru atmosfera locală și detaliile pe care le descoperi la fiecare pas în ${cityName}.`;
    case 'FOOD':
      return `Merită vizitat pentru gusturile și tradițiile culinare specifice zonei din ${cityName}.`;
    default:
      return `Merită vizitat pentru arhitectura și istoria care fac din acest loc un reper al orașului ${cityName}.`;
  }
}

function wikipediaFallbackPhoto(title: string, photoUrl?: string | null, sourceUrl?: string | null): CommonsPhoto | null {
  if (!photoUrl || !sourceUrl) return null;
  return {
    src: photoUrl,
    title,
    description: `Fotografie asociată cu ${title}.`,
    descriptionUrl: sourceUrl,
    creator: 'Wikipedia',
    license: 'verifică licența imaginii',
    sourceType: 'wikipedia',
  };
}

function getCrowdDescription(level: number) {
  if (level <= 2) return 'redusă';
  if (level <= 3) return 'moderată';
  return 'ridicată';
}

export function DestinationDetailPanel({ city, visited, onToggleVisited, onClose }: DestinationDetailPanelProps) {
  const [details, setDetails] = useState<CityDetails | null>(null);
  const [bestTime, setBestTime] = useState<BestTimeResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [detailError, setDetailError] = useState('');
  const [bestTimeError, setBestTimeError] = useState('');
  const [selectedAttractionId, setSelectedAttractionId] = useState<string | null>(null);
  const [photos, setPhotos] = useState<CommonsPhoto[]>([]);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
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
  }, [city]);

  const selectedAttraction = details?.attractions.find((item) => item.id === selectedAttractionId) ?? null;
  const searchCity = citySearchNames[city.slug] ?? city.name;
  const searchCountry = countrySearchNames[city.country.code] ?? city.country.code;
  const photoQuery = selectedAttraction
    ? `${attractionSearchNames[selectedAttraction.name] ?? `${selectedAttraction.name} ${searchCity}`} ${searchCountry}`
    : `${searchCity} ${searchCountry}`;
  const fallbackPhotoUrl = selectedAttraction ? selectedAttraction.photoUrl : details?.photoUrl;
  const fallbackPhotoSourceUrl = selectedAttraction ? selectedAttraction.photoSourceUrl : details?.photoSourceUrl;

  useEffect(() => {
    const controller = new AbortController();
    setPhotos([]);
    setCurrentPhotoIndex(0);
    setPhotoLoading(true);
    setPhotoError('');
    setFailedPhotoUrls(new Set());

    const persistedPhoto = wikipediaFallbackPhoto(
      selectedAttraction?.name ?? city.name,
      fallbackPhotoUrl,
      fallbackPhotoSourceUrl,
    );
    fetchCommonsPhotos(photoQuery, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        if (result.length > 0) {
          setPhotos(persistedPhoto
            ? [persistedPhoto, ...result.filter((photo) => photo.src !== persistedPhoto.src)]
            : result);
        } else if (persistedPhoto) {
          setPhotos([persistedPhoto]);
        }
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        if (persistedPhoto) {
          setPhotos([persistedPhoto]);
          return;
        }
        setPhotoError(error instanceof Error ? error.message : 'Fotografia nu este disponibilă momentan.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setPhotoLoading(false);
      });

    return () => controller.abort();
  }, [city.name, fallbackPhotoSourceUrl, fallbackPhotoUrl, photoQuery, selectedAttraction?.name]);

  const visiblePhotos = photos.filter((item) => !failedPhotoUrls.has(item.src));
  const currentPhoto = visiblePhotos[Math.min(currentPhotoIndex, Math.max(visiblePhotos.length - 1, 0))];

  useEffect(() => {
    if (currentPhotoIndex >= visiblePhotos.length) setCurrentPhotoIndex(Math.max(visiblePhotos.length - 1, 0));
  }, [currentPhotoIndex, visiblePhotos.length]);

  useEffect(() => {
    if (!photoLoading && photos.length > 0 && visiblePhotos.length === 0) {
      const alreadyUsingFallback = photos.some((item) => item.sourceType === 'wikipedia');
      const fallback = alreadyUsingFallback
        ? null
        : wikipediaFallbackPhoto(selectedAttraction?.name ?? city.name, fallbackPhotoUrl, fallbackPhotoSourceUrl);
      if (fallback) {
        setPhotos([fallback]);
        setFailedPhotoUrls(new Set());
      } else {
        setPhotoError('Fotografiile nu s-au putut încărca din sursa Wikimedia.');
      }
    }
  }, [city.name, fallbackPhotoSourceUrl, fallbackPhotoUrl, photoLoading, photos, selectedAttraction?.name, visiblePhotos.length]);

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
      {!selectedAttraction && (
        <button
          className={`destination-visited-toggle${visited ? ' visited' : ''}`}
          type="button"
          aria-pressed={visited}
          onClick={onToggleVisited}
        >
          <span aria-hidden="true">✓</span>
          {visited ? 'Oraș marcat ca vizitat' : 'Marchează orașul ca vizitat'}
        </button>
      )}

      <div className={`destination-detail-photo${photoLoading ? ' is-loading' : ''}`}>
        {currentPhoto ? (
          <div className="destination-photo-slide" key={currentPhoto.src}>
            <div className="destination-gallery-image">
              <img
                src={currentPhoto.src}
                alt={currentPhoto.description}
                loading="eager"
                onError={() => setFailedPhotoUrls((previous) => new Set(previous).add(currentPhoto.src))}
              />
              {visiblePhotos.length > 1 && <>
                <button
                  className="destination-gallery-nav previous"
                  type="button"
                  aria-label="Fotografia anterioară"
                  onClick={() => setCurrentPhotoIndex((index) => (index - 1 + visiblePhotos.length) % visiblePhotos.length)}
                >‹</button>
                <button
                  className="destination-gallery-nav next"
                  type="button"
                  aria-label="Fotografia următoare"
                  onClick={() => setCurrentPhotoIndex((index) => (index + 1) % visiblePhotos.length)}
                >›</button>
              </>}
              <span className="destination-photo-counter">{currentPhotoIndex + 1} / {visiblePhotos.length}</span>
            </div>
            <div className="destination-photo-caption">
              <p>{currentPhoto.description}</p>
              <a href={currentPhoto.descriptionUrl} target="_blank" rel="noreferrer">
                {currentPhoto.sourceType === 'wikipedia'
                  ? `${currentPhoto.creator} · ${currentPhoto.license}`
                  : `${currentPhoto.creator} · ${currentPhoto.license} · Wikimedia Commons`}
              </a>
            </div>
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
            <section className="destination-attraction-detail">
              <div>
                <span className="eyebrow">DESPRE OBIECTIV</span>
                <h3>Ce poți vedea</h3>
                <p>
                  {selectedAttraction.description || `Descoperă ${selectedAttraction.name}, unul dintre locurile de interes din ${city.name}.`}
                </p>
              </div>
              <div>
                <h3>De ce merită vizitat</h3>
                <p>{getAttractionReason(selectedAttraction.category, city.name)}</p>
              </div>
              {selectedAttraction.sourceUrl && (
                <a className="destination-attraction-source" href={selectedAttraction.sourceUrl} target="_blank" rel="noreferrer">
                  Sursă și detalii suplimentare: Wikipedia (CC BY-SA) →
                </a>
              )}
            </section>
            <a className="destination-plan-link" href={`/plan-trip?city=${encodeURIComponent(city.slug)}`}>
              Planifică o călătorie aici <span aria-hidden="true">→</span>
            </a>
          </>
        ) : (
          <>
            <section className="destination-stay-recommendation" aria-label="Durata recomandată a șederii">
              <span className="eyebrow">CÂT SĂ STAI</span>
              <strong>{city.recommendedDays} {city.recommendedDays === 1 ? 'zi' : 'zile'}</strong>
              <p>Timp recomandat pentru a explora principalele locuri și a te bucura de atmosfera orașului.</p>
            </section>
            <BestTimeSection bestTime={bestTime} error={bestTimeError} />
            {details?.attractionsEnrichmentError && (
              <p className="destination-detail-message" role="status">{details.attractionsEnrichmentError}</p>
            )}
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
                        <span>{attraction.description || 'Deschide pentru a afla ce poți vedea și de ce merită vizitat.'}</span>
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
        <h3>Perioadele cele mai frumoase</h3>
        <p>{error || 'Estimările sezoniere nu sunt disponibile momentan pentru această destinație.'}</p>
      </section>
    );
  }

  const periods = getRecommendedPeriods(bestTime.months);
  return (
    <section className="destination-best-time">
      <span className="eyebrow">CÂND SĂ VIZITEZI</span>
      <h3>Perioadele cele mai frumoase</h3>
      <div className="destination-best-periods">
        {periods.map((period) => {
          const averageScore = Math.round(period.reduce((total, month) => total + month.score, 0) / period.length);
          return (
            <article className="destination-best-period" key={period.map((month) => month.month).join('-')}>
              <strong>{formatMonthPeriod(period)}</strong>
              <p>{explainPeriod(period)}</p>
              <small>{averageScore}% potrivire estimată</small>
            </article>
          );
        })}
      </div>
      <p className="destination-estimate-note">
        Recomandări pentru oraș, calculate din {bestTime.basedOn}. Sunt estimări orientative, nu prognoze meteo.
      </p>
    </section>
  );
}

function getRecommendedPeriods(months: BestTimeMonth[]) {
  const orderedMonths = [...months].sort((a, b) => a.month - b.month);
  const highestScore = Math.max(...orderedMonths.map((month) => month.score));
  const threshold = Math.min(highestScore, Math.max(65, highestScore - 12));
  const recommendedMonths = orderedMonths.filter((month) => month.score >= threshold);
  const selectedMonths = recommendedMonths.length > 0
    ? recommendedMonths
    : [...orderedMonths].sort((a, b) => b.score - a.score).slice(0, 3).sort((a, b) => a.month - b.month);
  const periods: BestTimeMonth[][] = [];

  for (const month of selectedMonths) {
    const currentPeriod = periods[periods.length - 1];
    if (currentPeriod && currentPeriod[currentPeriod.length - 1].month === month.month - 1) {
      currentPeriod.push(month);
    } else {
      periods.push([month]);
    }
  }

  if (periods.length > 1 && periods[0][0].month === 1 && periods[periods.length - 1].at(-1)?.month === 12) {
    const firstPeriod = periods.shift()!;
    const lastPeriod = periods.pop()!;
    periods.unshift([...lastPeriod, ...firstPeriod]);
  }

  return periods;
}

function formatMonthPeriod(period: BestTimeMonth[]) {
  if (period.length === 1) return period[0].monthName;
  return `${period[0].monthName} – ${period[period.length - 1].monthName}`;
}

function explainPeriod(period: BestTimeMonth[]) {
  const average = (select: (month: BestTimeMonth) => number) => (
    period.reduce((total, month) => total + select(month), 0) / period.length
  );
  const temperature = Math.round(average((month) => month.averageTempC));
  const sunshine = Math.round(average((month) => month.sunshineHours));
  const rainfall = Math.round(average((month) => month.rainfallMm));
  const crowdLevel = Math.round(average((month) => month.crowdLevel));
  const weatherReason = temperature >= 18 && temperature <= 25
    ? 'temperaturi plăcute pentru plimbări'
    : temperature > 25
      ? 'vreme caldă, potrivită pentru activități în aer liber'
      : 'vreme mai răcoroasă, bună pentru explorarea orașului';
  const reasons = [weatherReason, `${sunshine} ore de soare pe zi`];
  if (rainfall < 45) reasons.push('precipitații reduse');
  reasons.push(`aglomerație ${getCrowdDescription(crowdLevel)}`);
  return `În medie ${temperature}°C, ${reasons.join(', ')}.`;
}
