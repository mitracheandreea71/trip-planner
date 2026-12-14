import Link from 'next/link';
import { AuthForm } from '../../components/AuthForm';

export default function SignupPage() { return <div className="auth-page"><header className="auth-header"><Link className="brand" href="/"><span className="brand-mark">r.</span> roamwise</Link><Link className="back-home" href="/">← Înapoi la explorare</Link></header><AuthForm mode="signup"/><footer className="auth-footer"><span>© Trip Planner · Planifică mai simplu.</span><span>Made for curious people ✳</span></footer></div>; }
