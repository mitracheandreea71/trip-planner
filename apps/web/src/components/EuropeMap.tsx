'use client';

import { useEffect, useRef } from 'react';
import 'mapbox-gl/dist/mapbox-gl.css';
import type { City } from '../lib/api';

export default function EuropeMap({ cities }: { cities: City[] }) {
  const container = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
    if (!token || !container.current) return;
    let map: import('mapbox-gl').Map | undefined;
    let cancelled = false;
    import('mapbox-gl').then(({default: mapboxgl}) => {
      if(cancelled||!container.current)return;
      mapboxgl.accessToken = token;
      map = new mapboxgl.Map({ container: container.current, style: 'mapbox://styles/mapbox/light-v11', center: [15, 49], zoom: 3.35, attributionControl: false });
      map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), 'top-right');
      cities.forEach(city => {
        const marker = document.createElement('button');
        marker.className = 'map-pin'; marker.setAttribute('aria-label', city.name); marker.title = city.name;
        const popup=document.createElement('div');const title=document.createElement('strong');title.textContent=city.name;const info=document.createElement('span');info.textContent=`${city.country.nameRo} · ${city.recommendedDays} zile`;popup.append(title,document.createElement('br'),info);
        new mapboxgl.Marker({ element: marker }).setLngLat([city.longitude, city.latitude]).setPopup(new mapboxgl.Popup({ offset: 18 }).setDOMContent(popup)).addTo(map!);
      });
    });
    return () => {cancelled=true;map?.remove()};
  }, [cities]);
  return <div className="europe-map" ref={container}>{!process.env.NEXT_PUBLIC_MAPBOX_TOKEN && <div className="map-fallback"><span>EUROPA, LA O PRIVIRE</span><strong>Harta interactivă</strong><p>Adaugă NEXT_PUBLIC_MAPBOX_TOKEN în <code>apps/web/.env.local</code> ca să activezi harta și pinurile orașelor.</p></div>}</div>;
}
