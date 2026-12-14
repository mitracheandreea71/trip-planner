'use client';

import { useEffect, useMemo, useState } from 'react';
import { api, type City } from '../lib/api';
import EuropeMap from './EuropeMap';

export function DestinationExplorer() {
  const [cities, setCities] = useState<City[]>([]); const [favorites,setFavorites]=useState<Set<string>>(new Set());
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  useEffect(() => { api<{ items: City[] }>('/cities').then(data => setCities(data.items)).catch(() => setError('Nu s-au putut încărca orașele. Verifică dacă backendul și baza de date rulează.'));api<{items:{cityId:string}[]}>('/users/me/favorites').then(data=>setFavorites(new Set(data.items.map(item=>item.cityId)))).catch(()=>undefined); }, []);
  async function toggleFavorite(cityId:string){try{if(favorites.has(cityId)){await api(`/users/me/favorites?cityId=${cityId}`,{method:'DELETE'});setFavorites(previous=>{const next=new Set(previous);next.delete(cityId);return next})}else{await api('/users/me/favorites',{method:'POST',body:JSON.stringify({cityId})});setFavorites(previous=>new Set(previous).add(cityId))}}catch{setError('Autentifică-te pentru a salva orașe favorite.')}}
  const filtered = useMemo(() => cities.filter(city => `${city.name} ${city.country.nameRo}`.toLocaleLowerCase('ro').includes(query.toLocaleLowerCase('ro'))), [cities, query]);
  return <><div className="explorer-toolbar"><div><span className="eyebrow">EUROPE EXPLORER</span><h1>Unde te poartă cheful?</h1><p>Compară orașe și găsește ritmul potrivit pentru vacanța ta.</p></div><input className="explore-search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Caută oraș sau țară" aria-label="Caută oraș sau țară" /></div><EuropeMap cities={filtered}/>{error && <p className="api-error">{error}</p>}<div className="destination-grid">{filtered.map((city, index) => <article className="city-card" key={city.id}><div className={`city-image city-image-${index % 4}`}><span className="city-label">{city.country.code} · EUROPA</span><div className="city-arch"/></div><div className="city-body"><div className="city-top"><div><h2>{city.name}</h2><div className="city-country">{city.country.nameRo}</div></div><button className={`heart ${favorites.has(city.id)?'saved':''}`} aria-label="Salvează la favorite" onClick={()=>toggleFavorite(city.id)}>{favorites.has(city.id)?'♥':'♡'}</button></div><p className="city-description">{city.shortDescription}</p><div className="city-meta"><span>{city.recommendedDays} zile · €{city.estimatedDailyEur}/zi</span><a href={`/plan-trip?city=${city.slug}`}>Planifică →</a></div></div></article>)}</div></>;
}
