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
  const popupRef = useRef<import('mapbox-gl').Popup | null>(null);
  const onSelectCityRef = useRef(onSelectCity);
  const citiesRef = useRef(cities);
  const selectedCityIdRef = useRef(selectedCityId);
  const mapStyleRef = useRef(mapStyle);
  const activeMapStyle = useRef<EuropeMapStyle>('light');
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    onSelectCityRef.current = onSelectCity;
    citiesRef.current = cities;
    selectedCityIdRef.current = selectedCityId;
    mapStyleRef.current = mapStyle;

    const source = mapRef.current?.getSource('destination-cities');
    if (source?.type === 'geojson') {
      source.setData(getCityFeatures(cities, selectedCityId));
    }
  }, [cities, mapStyle, onSelectCity, selectedCityId]);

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

      const handleClusterClick = (event: import('mapbox-gl').MapLayerMouseEvent) => {
        const cluster = event.features?.[0]?.toJSON();
        const clusterId = cluster?.properties?.cluster_id;
        if (!cluster || typeof clusterId !== 'number' || cluster.geometry.type !== 'Point') return;
        const [longitude, latitude] = cluster.geometry.coordinates;
        if (typeof longitude !== 'number' || typeof latitude !== 'number') return;
        const source = map.getSource('destination-cities');
        if (source?.type !== 'geojson') return;
        source.getClusterExpansionZoom(clusterId, (error, zoom) => {
          if (error) {
            console.error('Could not expand destination cluster.', error);
            return;
          }
          if (typeof zoom === 'number') map.easeTo({ center: [longitude, latitude], zoom });
        });
      };

      const handleCityClick = (event: import('mapbox-gl').MapLayerMouseEvent) => {
        const cityId = event.features?.[0]?.toJSON().properties?.cityId;
        if (typeof cityId !== 'string') return;
        const city = citiesRef.current.find((item) => item.id === cityId);
        if (!city) return;

        onSelectCityRef.current(city.id);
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

        popupRef.current?.remove();
        popupRef.current = new mapboxgl.Popup({ offset: 14, closeButton: true })
          .setLngLat([city.longitude, city.latitude])
          .setDOMContent(popupContent)
          .addTo(map);
      };

      const setPointerCursor = () => { map.getCanvas().style.cursor = 'pointer'; };
      const clearPointerCursor = () => { map.getCanvas().style.cursor = ''; };

      map.on('style.load', () => {
        if (cancelled) return;
        addDestinationLayers(map, citiesRef.current, selectedCityIdRef.current, mapStyleRef.current);
        map.off('click', 'destination-clusters', handleClusterClick);
        map.off('click', 'destination-points', handleCityClick);
        map.off('mouseenter', 'destination-clusters', setPointerCursor);
        map.off('mouseleave', 'destination-clusters', clearPointerCursor);
        map.off('mouseenter', 'destination-points', setPointerCursor);
        map.off('mouseleave', 'destination-points', clearPointerCursor);
        map.on('click', 'destination-clusters', handleClusterClick);
        map.on('click', 'destination-points', handleCityClick);
        map.on('mouseenter', 'destination-clusters', setPointerCursor);
        map.on('mouseleave', 'destination-clusters', clearPointerCursor);
        map.on('mouseenter', 'destination-points', setPointerCursor);
        map.on('mouseleave', 'destination-points', clearPointerCursor);
      });

      map.on('load', () => {
        if (!cancelled) setMapReady(true);
      });
    });

    return () => {
      cancelled = true;
      popupRef.current?.remove();
      popupRef.current = null;
      mapRef.current?.remove();
      mapRef.current = null;
      mapboxRef.current = null;
    };
  }, []);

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

function getCityFeatures(cities: City[], selectedCityId: string | null) {
  return {
    type: 'FeatureCollection' as const,
    features: cities.map((city) => ({
      type: 'Feature' as const,
      id: city.id,
      geometry: {
        type: 'Point' as const,
        coordinates: [city.longitude, city.latitude],
      },
      properties: {
        cityId: city.id,
        name: city.name,
        selected: city.id === selectedCityId,
      },
    })),
  };
}

function addDestinationLayers(
  map: import('mapbox-gl').Map,
  cities: City[],
  selectedCityId: string | null,
  style: EuropeMapStyle,
) {
  addDestinationPinImage(map, 'destination-pin', '#7668f5', '#4b8ff5');
  addDestinationPinImage(map, 'destination-pin-selected', '#ed7197', '#f4a261');

  const source = map.getSource('destination-cities');
  if (!source) {
    map.addSource('destination-cities', {
      type: 'geojson',
      data: getCityFeatures(cities, selectedCityId),
      cluster: true,
      clusterMaxZoom: 6,
      clusterRadius: 46,
    });
  } else if (source.type === 'geojson') {
    source.setData(getCityFeatures(cities, selectedCityId));
  }

  if (!map.getLayer('destination-clusters')) map.addLayer({
    id: 'destination-clusters',
    type: 'circle',
    source: 'destination-cities',
    filter: ['has', 'point_count'],
    paint: {
      'circle-color': ['step', ['get', 'point_count'], '#7167f5', 10, '#4d8cf2', 30, '#ec7198'],
      'circle-radius': ['step', ['get', 'point_count'], 18, 10, 23, 30, 28],
      'circle-stroke-color': '#ffffff',
      'circle-stroke-width': 3,
      'circle-opacity': 0.94,
    },
  });
  if (!map.getLayer('destination-cluster-count')) map.addLayer({
    id: 'destination-cluster-count',
    type: 'symbol',
    source: 'destination-cities',
    filter: ['has', 'point_count'],
    layout: {
      'text-field': ['get', 'point_count_abbreviated'],
      'text-size': 12,
      'text-font': ['Open Sans Bold', 'Arial Unicode MS Bold'],
    },
    paint: { 'text-color': '#ffffff' },
  });
  if (!map.getLayer('destination-points')) map.addLayer({
    id: 'destination-points',
    type: 'symbol',
    source: 'destination-cities',
    filter: ['!', ['has', 'point_count']],
    layout: {
      'icon-image': ['case', ['get', 'selected'], 'destination-pin-selected', 'destination-pin'],
      'icon-size': ['case', ['get', 'selected'], 0.9, 0.78],
      'icon-anchor': 'bottom',
      'icon-allow-overlap': true,
      'icon-ignore-placement': true,
    },
  });
  if (!map.getLayer('destination-point-labels')) map.addLayer({
    id: 'destination-point-labels',
    type: 'symbol',
    source: 'destination-cities',
    filter: ['!', ['has', 'point_count']],
    minzoom: 5,
    layout: {
      'text-field': ['get', 'name'],
      'text-size': 11,
      'text-offset': [0, 1.35],
      'text-font': ['Open Sans Semibold', 'Arial Unicode MS Regular'],
      'text-allow-overlap': false,
    },
    paint: {
      'text-color': style === 'dark' ? '#ffffff' : '#263248',
      'text-halo-color': style === 'dark' ? '#253044' : '#ffffff',
      'text-halo-width': 1.5,
    },
  });
  map.setPaintProperty('destination-point-labels', 'text-color', style === 'dark' ? '#ffffff' : '#263248');
  map.setPaintProperty('destination-point-labels', 'text-halo-color', style === 'dark' ? '#253044' : '#ffffff');
}

function addDestinationPinImage(map: import('mapbox-gl').Map, name: string, topColor: string, bottomColor: string) {
  if (map.hasImage(name)) return;

  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 76;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Could not create the destination pin icon.');

  const gradient = context.createLinearGradient(12, 4, 50, 72);
  gradient.addColorStop(0, topColor);
  gradient.addColorStop(1, bottomColor);

  context.beginPath();
  context.moveTo(32, 73);
  context.bezierCurveTo(27, 65, 8, 43, 8, 27);
  context.bezierCurveTo(8, 13.7, 18.7, 3, 32, 3);
  context.bezierCurveTo(45.3, 3, 56, 13.7, 56, 27);
  context.bezierCurveTo(56, 43, 37, 65, 32, 73);
  context.closePath();
  context.fillStyle = gradient;
  context.shadowColor = 'rgb(27 37 74 / 38%)';
  context.shadowBlur = 8;
  context.shadowOffsetY = 3;
  context.fill();
  context.shadowColor = 'transparent';
  context.lineWidth = 4;
  context.strokeStyle = '#ffffff';
  context.stroke();

  context.beginPath();
  context.arc(32, 27, 8, 0, Math.PI * 2);
  context.fillStyle = '#ffffff';
  context.fill();

  map.addImage(name, context.getImageData(0, 0, canvas.width, canvas.height), { pixelRatio: 2 });
}
