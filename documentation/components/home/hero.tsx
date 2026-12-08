import Link from 'next/link';
import type { PluginStats } from '@/lib/plugin-stats';
import { TerminalDemo } from './terminal-demo';
import { Wordmark } from './wordmark';

export function Hero({ stats }: { stats: PluginStats }) {
  return (
    <section className="home-hero" data-section="hero">
      <svg className="home-contours" viewBox="0 0 1440 900" preserveAspectRatio="none" aria-hidden="true">
        <g fill="none" stroke="#0C1514" strokeOpacity=".12">
          {[160, 290, 430, 590, 770, 960].map((rx, i) => (
            <ellipse key={rx} cx="720" cy="520" rx={rx} ry={[120, 220, 330, 450, 580, 720][i]} />
          ))}
        </g>
      </svg>

      <div className="home-eyebrow">
        <span>
          Plugin para Claude Code · <b>TOTVS Protheus</b>
        </span>
        <span>v{stats.version} · MIT · Open Source</span>
      </div>

      <Wordmark />

      <div className="home-hero-grid">
        <div className="home-hero-left">
          <div className="home-for">
            <span>Para devs</span>
            <span>Para consultores</span>
          </div>
          <h1>
            <span className="home-h1-line">A IA que fala</span> <em>ADVPL</em> de verdade.
          </h1>
        </div>
        <TerminalDemo lintRules={stats.lintRules} />
        <div className="home-hero-right">
          <p>
            {stats.commands} comandos, {stats.agents} agentes e {stats.skills} skills que fazem o Claude Code gerar, revisar,
            migrar e validar código Protheus seguindo o TDN, sem inventar método nem campo de SX3.
          </p>
          <div className="home-ctas">
            <a className="home-btn-dark home-btn-acc" href="#instalar">
              Instalar em 1 minuto
            </a>
            <Link className="home-btn-line" href="/docs">
              Ver a documentação
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
