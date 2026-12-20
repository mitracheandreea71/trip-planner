'use client';

import { useEffect, useRef, useState } from 'react';
import 'mapbox-gl/dist/mapbox-gl.css';
import type { City } from '../lib/api';

export type EuropeMapStyle = 'light' | 'dark' | 'terrain';

const mapStyles: Record<EuropeMapStyle, string> = {
  light: 'mapbox://styles/mapbox/light-v11',
  dark: 'mapbox://styles/mapbox/dark-v11',
  terrain: 'mapbox://styles/mapbox/outdoors-v12',
};

type EuropeMapProps = {
  cities: City[];
  mapStyle: EuropeMapStyle;
  selectedCityId: string | null;
  onSelectCity: (cityId: string) => void;
  recenterVersion: number;
};

export default function EuropeMap({ cities, mapStyle, selectedCityId, onSelectCity, recenterVersion }: EuropeMapProps) {
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<import('mapbox-gl').Map | null>(null);
  const mapboxRef = useRef<typeof import('mapbox-gl').default | null>(null);
  const markersRef = useRef<import('mapbox-gl').Marker[]>([]);
  const markerElementsRef = useRef(new Map<string, HTMLButtonElement>());
  const onSelectCityRef = useRef(onSelectCity);
  const activeMapStyle = useRef<EuropeMapStyle>('light');
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    onSelectCityRef.current = onSelectCity;
  }, [onSelectCity]);

  useEffect(() => {
    const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
    if (!token || !container.current) return;
    let cancelled = false;
    import('mapbox-gl').then(({ default: mapboxgl }) => {
      if (cancelled || !container.current) return;
      mapboxgl.accessToken = token;
      mapboxRef.current = mapboxgl;
      const map = new mapboxgl.Map({
        container: container.current,
        style: mapStyles.light,
        center: [15, 49],
        zoom: 3.35,
        maxZoom: 12,
        attributionControl: false,
        dragRotate: false,
        pitchWithRotate: false,
      });
      mapRef.current = map;
      map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), 'top-right');
      map.addControl(new mapboxgl.AttributionControl({ compact: true }), 'bottom-right');
      map.once('load', () => {
        if (!cancelled) setMapReady(true);
      });
    });

    return () => {
      cancelled = true;
      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current = [];
      markerElementsRef.current.clear();
      mapRef.current?.remove();
      mapRef.current = null;
      mapboxRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const mapboxgl = mapboxRef.current;
    if (!mapReady || !map || !mapboxgl) return;

    markersRef.current.forEach((marker) => marker.remove());
    markerElementsRef.current.clear();
    markersRef.current = cities.map((city) => {
      const element = document.createElement('button');
      element.className = 'map-pin';
      element.setAttribute('aria-label', `Arată ${city.name}`);
      element.title = city.name;
      element.addEventListener('click', () => onSelectCityRef.current(city.id));
      markerElementsRef.current.set(city.id, element);

      const popupContent = document.createElement('div');
      popupContent.className = 'map-popup';
      const title = document.createElement('strong');
      title.textContent = city.name;
      const details = document.createElement('span');
      details.textContent = `${city.country.nameRo} · ${city.recommendedDays} zile · €${city.estimatedDailyEur}/zi`;
      const planLink = document.createElement('a');
      planLink.href = `/plan-trip?city=${encodeURIComponent(city.slug)}`;
      planLink.textContent = 'Planifică această călătorie →';
      popupContent.append(title, details, planLink);

      return new mapboxgl.Marker({ element, anchor: 'center' })
        .setLngLat([city.longitude, city.latitude])
        .setPopup(new mapboxgl.Popup({ offset: 18, closeButton: true }).setDOMContent(popupContent))
        .addTo(map);
    });
  }, [cities, mapReady]);

  useEffect(() => {
    markerElementsRef.current.forEach((element, cityId) => {
      element.classList.toggle('selected', selectedCityId === cityId);
    });
  }, [selectedCityId]);

  useEffect(() => {
    const map = mapRef.current;
    if (!mapReady || !map || activeMapStyle.current === mapStyle) return;
    map.setStyle(mapStyles[mapStyle]);
    activeMapStyle.current = mapStyle;
  }, [mapReady, mapStyle]);

  useEffect(() => {
    if (!mapReady || !recenterVersion) return;
    mapRef.current?.flyTo({ center: [15, 49], zoom: 3.35, duration: 1100 });
  }, [mapReady, recenterVersion]);

  useEffect(() => {
    if (!mapReady || !selectedCityId) return;
    const city = cities.find((item) => item.id === selectedCityId);
    if (city) mapRef.current?.flyTo({ center: [city.longitude, city.latitude], zoom: 6.2, duration: 1000 });
  }, [cities, mapReady, selectedCityId]);

  return (
    <div className="europe-map" ref={container} aria-label="Hartă Mapbox cu destinații europene">
      {!process.env.NEXT_PUBLIC_MAPBOX_TOKEN && (
        <div className="map-fallback">
          <span>EUROPA, LA O PRIVIRE</span>
          <strong>Harta interactivă</strong>
          <p>Adaugă NEXT_PUBLIC_MAPBOX_TOKEN în <code>apps/web/.env.local</code> ca să activezi harta și pinurile orașelor.</p>
        </div>
      )}
    </div>
  );
}
