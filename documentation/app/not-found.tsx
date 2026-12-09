import type { Metadata } from 'next';
import Link from 'next/link';
import { Logo } from '@/components/logo';
import './home-base.css';
import './not-found.css';

export const metadata: Metadata = { title: 'Página não encontrada' };

export default function NotFound() {
  return (
    <div className="home-root nf-root">
      <header className="nf-top">
        <Link href="/" className="home-logo" aria-label="advpl-specialist, início">
          <Logo />
        </Link>
      </header>
      <main className="nf-main">
        <p className="nf-code" aria-hidden="true">
          404
        </p>
        <h1 className="nf-title">Página não encontrada.</h1>
        <p className="nf-text">O endereço pode ter mudado ou nunca ter existido. Volte para a home ou siga para a documentação.</p>
        <div className="nf-actions">
          <Link href="/" className="home-btn-dark">
            Ir para a home
          </Link>
          <Link href="/docs" className="nf-link">
            Abrir a documentação
          </Link>
        </div>
      </main>
    </div>
  );
}
