import Link from 'next/link';
import { AuthForm } from '../../components/AuthForm';
import { ThemeSelector } from '../../components/ThemeSelector';

export default function SignupPage() { return <div className="auth-page"><header className="auth-header"><Link className="home-brand" href="/" aria-label="Trip Planner, pagina principală"><span className="home-brand-mark">T</span><span>TRIP <b>PLANNER</b></span></Link><div className="auth-header-actions"><ThemeSelector/><Link className="back-home" href="/">← Înapoi la explorare</Link></div></header><AuthForm mode="signup"/><footer className="auth-footer"><span>© Trip Planner · Călătorii cu sens.</span><span>Mai multă lume de văzut ✳</span></footer></div>; }
