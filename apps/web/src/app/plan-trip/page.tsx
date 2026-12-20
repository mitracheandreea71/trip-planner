'use client';

import { Suspense, useEffect, useState, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Header } from '../../components/Header';
import { AuthGate } from '../../components/AuthGate';
import { Reveal } from '../../components/Reveal';
import { Skeleton } from '../../components/Skeleton';
import { api, type City } from '../../lib/api';

function Planner() {
  const params = useSearchParams();
  const router = useRouter();
  const [cities, setCities] = useState<City[]>([]);
  const [chosen, setChosen] = useState<string[]>([]);
  const [origin, setOrigin] = useState('București');
  const [budget, setBudget] = useState('800');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [stayDays, setStayDays] = useState('7');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [citiesLoading, setCitiesLoading] = useState(true);
  const periodNights = startDate && endDate
    ? Math.round((Date.parse(`${endDate}T00:00:00Z`) - Date.parse(`${startDate}T00:00:00Z`)) / 86_400_000)
    : 0;
  const maxStayDays = periodNights > 0 ? Math.min(periodNights, 14) : 14;
  const duration = Math.min(Number(stayDays) || 1, maxStayDays);
  const filteredCities = cities.filter((city) => city.recommendedDays <= duration);
  const filteredCityIds = filteredCities.map((city) => city.id).join('|');

  useEffect(() => {
    if (periodNights > 0 && Number(stayDays) > maxStayDays) setStayDays(String(maxStayDays));
  }, [maxStayDays, periodNights, stayDays]);

  useEffect(() => {
    if (citiesLoading) return;
    const visibleIds = new Set(filteredCityIds ? filteredCityIds.split('|') : []);
    setChosen((current) => {
      const next = current.filter((id) => visibleIds.has(id));
      return next.length === current.length ? current : next;
    });
  }, [citiesLoading, filteredCityIds]);

  useEffect(() => {
    let active = true;
    api<{ items: City[] }>('/cities')
      .then((data) => {
        if (!active) return;
        setCities(data.items);
        const slug = params.get('city');
        const city = data.items.find((item) => item.slug === slug);
        if (city) setChosen([city.id]);
      })
      .catch(() => {
        if (active) setError('Orașele nu sunt disponibile. Pornește backendul și baza de date.');
      })
      .finally(() => {
        if (active) setCitiesLoading(false);
      });
    return () => { active = false; };
  }, [params]);

  function toggle(id: string) {
    setChosen((value) => value.includes(id)
      ? value.filter((item) => item !== id)
      : value.length < 4 ? [...value, id] : value);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    if (chosen.length === 0) {
      setError('Alege cel puțin un oraș pentru itinerar.');
      return;
    }

    const form = new FormData(event.currentTarget);
    const nights = chosen.map((_, index) => Number(form.get(`nights-${index}`) || 2));
    const totalNights = nights.reduce((total, value) => total + value, 0);
    if (periodNights <= 0) {
      setError('Data întoarcerii trebuie să fie după data plecării.');
      return;
    }
    if (duration > periodNights || totalNights > periodNights || totalNights > duration) {
      setError('Durata șederii și nopțile alese trebuie să încapă în perioada concediului.');
      return;
    }

    setBusy(true);
    try {
      const result = await api<{ id: string }>('/trips', {
        method: 'POST',
        body: JSON.stringify({
          title: chosen.map((id) => cities.find((city) => city.id === id)?.name).join(' → '),
          origin,
          startDate,
          endDate,
          budgetEur: Number(budget),
          travelers: Number(form.get('travelers')),
          destinations: chosen.map((cityId, index) => ({
            cityId,
            nights: nights[index],
          })),
        }),
      });
      router.push(`/trips/${result.id}`);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Nu am putut salva itinerarul.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="plan-page">
        <span className="eyebrow">PLANIFICATOR MULTI-CITY</span>
        <h1>Vacanța ta, legată frumos.</h1>
        <p className="lead">Alege orașele, împarte nopțile și construiește itinerarul într-un singur loc.</p>
        <Reveal>
          <form className="trip-form" onSubmit={submit}>
            <div className="trip-fields">
              <label>Oraș de plecare<input value={origin} onChange={(event) => setOrigin(event.target.value)} required /></label>
              <label>Data plecării<input name="startDate" type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} required /></label>
              <label>Data întoarcerii<input name="endDate" type="date" min={startDate || undefined} value={endDate} onChange={(event) => setEndDate(event.target.value)} required /></label>
              <label>Zile de ședere dorite<input name="stayDays" type="number" min="1" max={maxStayDays} value={stayDays} onChange={(event) => setStayDays(event.target.value)} required /></label>
              <label>Buget total (€)<input type="number" min="1" value={budget} onChange={(event) => setBudget(event.target.value)} /></label>
              <label>Călători<input name="travelers" type="number" min="1" max="12" defaultValue="1" /></label>
            </div>
            <h2>Alege destinațiile (maximum 4)</h2>
            <p className="form-footnote">Sunt afișate orașele cu o durată recomandată de cel mult {duration} zile.</p>
            {error && <p className="api-error" role="alert">{error}</p>}
            <div className="city-picker" aria-busy={citiesLoading}>
              {citiesLoading ? [0, 1, 2, 3].map((item) => (
                <div className="city-option skeleton-city-option" key={item} aria-hidden="true">
                  <Skeleton className="skeleton-line skeleton-line-title" />
                  <Skeleton className="skeleton-line skeleton-line-short" />
                </div>
              )) : filteredCities.length === 0 ? (
                <p className="form-footnote">Nu există orașe potrivite pentru durata aleasă.</p>
              ) : filteredCities.map((city) => (
                <label className={`city-option ${chosen.includes(city.id) ? 'selected' : ''}`} key={city.id}>
                  <input type="checkbox" checked={chosen.includes(city.id)} onChange={() => toggle(city.id)} />
                  <span><b>{city.name}</b><small>{city.country.nameRo} · recomandat {city.recommendedDays} zile</small></span>
                  <span className="pick-mark">{chosen.includes(city.id) ? '✓' : '+'}</span>
                </label>
              ))}
            </div>
            {chosen.length > 0 && (
              <div className="route-preview">
                <b>Traseul tău</b>
                <p>{chosen.map((id, index) => `${index + 1}. ${cities.find((city) => city.id === id)?.name}`).join('  →  ')}</p>
                <div className="night-fields">
                  {chosen.map((id, index) => (
                    <label key={id}>
                      {cities.find((city) => city.id === id)?.name}
                      <select name={`nights-${index}`} defaultValue={cities.find((city) => city.id === id)?.recommendedDays || 2}>
                        {Array.from({ length: Math.max(1, Math.min(14, duration)) }, (_, index) => index + 1).map((night) => <option key={night} value={night}>{night} nopți</option>)}
                      </select>
                    </label>
                  ))}
                </div>
              </div>
            )}
            <button className="build-button" disabled={busy || citiesLoading}>
              {busy ? 'Se salvează…' : 'Salvează itinerarul'} <span>↗</span>
            </button>
            <p className="form-footnote">Ai nevoie de un cont pentru a salva itinerarul.</p>
          </form>
        </Reveal>
    </main>
  );
}

export default function PlanTripPage() {
  return (
    <>
      <Header />
      <Suspense fallback={<main className="loading-state" role="status"><div><Skeleton className="skeleton-line skeleton-line-title" /><p>Se încarcă planificatorul…</p></div></main>}>
        <AuthGate><Planner /></AuthGate>
      </Suspense>
    </>
  );
}
