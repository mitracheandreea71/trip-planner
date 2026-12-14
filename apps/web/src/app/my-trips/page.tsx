'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Header } from '../../components/Header';
import { api, type City } from '../../lib/api';

type Trip={id:string;title:string;origin:string;budgetEur:number|null;destinations:{position:number;nights:number;city:City}[]};
type Favorite={id:string;city:City};
export default function MyTripsPage(){
  const [trips,setTrips]=useState<Trip[]>([]);const [favorites,setFavorites]=useState<Favorite[]>([]);const [error,setError]=useState('');
  useEffect(()=>{api<{items:Trip[]}>('/trips').then(data=>setTrips(data.items)).catch(()=>setError('Intră în cont pentru a vedea călătoriile salvate.'));api<{items:Favorite[]}>('/users/me/favorites').then(data=>setFavorites(data.items)).catch(()=>undefined)},[]);
  return <><Header/><main className="plan-page"><span className="eyebrow">COLECȚIA TA</span><h1>Călătoriile mele</h1><p className="lead">Vacanțele pe care le-ai început și locurile pe care le-ai salvat.</p>{error&&<div className="empty-state"><span>♡</span><div><b>{error}</b><p><Link href="/login">Intră în cont</Link> sau creează un plan nou.</p></div></div>}<h2 className="collection-heading">Itinerarele tale</h2><div className="saved-trips">{trips.map(trip=><Link className="saved-trip" href={`/trips/${trip.id}`} key={trip.id}><span className="eyebrow">{trip.origin} → {trip.destinations.map(item=>item.city.name).join(' → ')}</span><b>{trip.title}</b><small>{trip.destinations.reduce((total,item)=>total+item.nights,0)} nopți · {trip.destinations.length} orașe{trip.budgetEur?` · €${trip.budgetEur}`:''}</small></Link>)}</div><h2 className="collection-heading">Orașe favorite</h2><div className="saved-trips">{favorites.map(item=><Link className="saved-trip" href={`/plan-trip?city=${item.city.slug}`} key={item.id}><span className="eyebrow">{item.city.country.nameRo}</span><b>{item.city.name}</b><small>{item.city.recommendedDays} zile · €{item.city.estimatedDailyEur}/zi orientativ</small></Link>)}</div><Link className="search-button create-trip-link" href="/plan-trip">Planifică o vacanță ↗</Link></main></>;
}
