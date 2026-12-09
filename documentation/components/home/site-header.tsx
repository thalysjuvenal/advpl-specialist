import Link from 'next/link';
import { Logo } from '@/components/logo';
import { getPluginStats } from '@/lib/plugin-stats';

export function SiteHeader({ stars }: { stars: number }) {
  const { version } = getPluginStats();
  return (
    <header className="home-header">
      <Link href="/" className="home-logo" aria-label="advpl-specialist, início">
        <Logo />
        <span className="home-version">{`v${version}`}</span>
      </Link>
      <nav className="home-nav" aria-label="Principal">
        <Link href="/docs">Documentação</Link>
        <Link className="home-nav-extra" href="/docs/comandos/generate">Comandos</Link>
        <Link className="home-nav-extra" href="/docs/skills/advpl-code-generation">Skills</Link>
        <Link className="home-nav-extra" href="/docs/changelog">Novidades</Link>
      </nav>
      <div className="home-top-right">
        <a
          className="home-star-pill"
          href="https://github.com/thalysjuvenal/advpl-specialist"
          target="_blank"
          rel="noreferrer noopener"
        >
          {`★ ${stars} no GitHub`}
        </a>
        <a className="home-btn-dark" href="#instalar">
          Instalar
        </a>
      </div>
    </header>
  );
}
