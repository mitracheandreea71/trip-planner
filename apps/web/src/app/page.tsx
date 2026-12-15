import Link from 'next/link';
import { Header } from '../components/Header';
import { Reveal } from '../components/Reveal';

const principles = [
  {
    number: '01',
    title: 'Explorează',
    description: 'Descoperă destinații și locuri noi, alese pentru felul în care îți place să călătorești.',
    icon: '⌖',
  },
  {
    number: '02',
    title: 'Planifică',
    description: 'Adună ideile și organizează-ți vacanțele într-un singur loc, în ritmul tău.',
    icon: '↗',
  },
  {
    number: '03',
    title: 'Inspiră-te',
    description: 'Găsește un motiv nou să pleci și transformă-l în următoarea ta poveste.',
    icon: '✳',
  },
];

export default function HomePage() {
  return (
    <div className="home-page">
      <Header variant="home" />
      <main>
        <section className="home-hero" aria-labelledby="hero-title">
          <div className="home-hero-image" role="img" aria-label="Coastă mediteraneeană scăldată în lumina apusului" />
          <div className="home-hero-shade" />
          <div className="home-flight-path" aria-hidden="true"><span>✈</span></div>
          <div className="home-hero-content">
            <span className="home-kicker home-kicker-light"><i /> CĂLĂTORII CU SENS</span>
            <h1 id="hero-title">Mai mult decât o călătorie.<br /><em>O experiență planificată de tine.</em></h1>
            <p>Descoperă destinații, găsește inspirație și organizează-ți următoarea aventură într-un singur loc.</p>
            <Link className="home-button home-button-light" href="/explore">Descoperă Trip Planner <span aria-hidden="true">↗</span></Link>
          </div>
          <span className="home-image-caption">EUROPA · NOI POVEȘTI TE AȘTEAPTĂ</span>
        </section>

        <Reveal>
          <section className="home-intro" id="despre" aria-labelledby="intro-title">
            <div className="home-intro-label"><span className="home-kicker">DESPRE TRIP PLANNER</span><span className="home-rule" /></div>
            <div className="home-intro-copy">
              <h2 id="intro-title">Mai puțin timp căutând.<br /><em>Mai mult timp trăind.</em></h2>
              <p>Trip Planner reunește explorarea destinațiilor și planificarea vacanțelor într-un spațiu simplu, făcut pentru călători curioși. Pornești de la o idee, descoperi ce ți se potrivește și îți conturezi propriul drum.</p>
            </div>
          </section>
        </Reveal>

        <Reveal>
          <section className="home-principles" aria-labelledby="principles-title">
            <div className="home-section-heading">
              <span className="home-kicker">CĂLĂTORIA ÎNCEPE CU O IDEE</span>
              <h2 id="principles-title">Trei pași. Lumea ta de descoperit.</h2>
            </div>
            <div className="home-principle-grid">
              {principles.map((principle) => (
                <article className="home-principle" key={principle.number}>
                  <div className="home-principle-top"><span>{principle.number}</span><span className="home-principle-icon" aria-hidden="true">{principle.icon}</span></div>
                  <h3>{principle.title}</h3>
                  <p>{principle.description}</p>
                  <span className="home-principle-line" />
                </article>
              ))}
            </div>
          </section>
        </Reveal>

      </main>

      <footer className="home-footer">
        <Link className="home-brand" href="/" aria-label="Trip Planner, pagina principală"><span className="home-brand-mark">T</span><span>TRIP <b>PLANNER</b></span></Link>
        <p>Mai multă lume de văzut. Mai multe povești de trăit.</p>
        <nav aria-label="Linkuri footer"><Link href="/explore">Descoperă</Link><Link href="/login">Contul tău</Link><a href="#despre">Despre noi</a></nav>
        <span className="home-copyright">© {new Date().getFullYear()} Trip Planner</span>
      </footer>
    </div>
  );
}
