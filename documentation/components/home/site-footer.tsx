import Link from 'next/link';

export function SiteFooter() {
  return (
    <footer className="home-footer" data-section="footer">
      <div className="home-foot-grid">
        <p className="home-foot-lead">Uma IA que entende o nosso ERP.</p>
        <div>
          <h3>Documentação</h3>
          <ul>
            <li><Link href="/docs">Começar</Link></li>
            <li><Link href="/docs/comandos/generate">Comandos</Link></li>
            <li><Link href="/docs/skills/advpl-code-generation">Skills</Link></li>
            <li><Link href="/docs/changelog">Novidades</Link></li>
          </ul>
        </div>
        <div>
          <h3>Projeto</h3>
          <ul>
            <li>
              <a href="https://github.com/thalysjuvenal/advpl-specialist" target="_blank" rel="noreferrer noopener">
                Repositório no GitHub
              </a>
            </li>
            <li><Link href="/docs/contribuicao">Como contribuir</Link></li>
          </ul>
        </div>
        <div>
          <h3>Autor</h3>
          <ul>
            <li>
              <a href="https://github.com/thalysjuvenal" target="_blank" rel="noreferrer noopener">
                GitHub
              </a>
            </li>
            <li>
              <a href="https://www.linkedin.com/in/thalysjuvenal" target="_blank" rel="noreferrer noopener">
                LinkedIn
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="home-foot-word" aria-hidden="true">
        advpl<span className="dash">-</span>specialist
      </div>
      <div className="home-legal">
        Protheus, ADVPL, TLPP e TOTVS são produtos e marcas registradas da TOTVS S.A. Este plugin é um projeto
        independente, sem vínculo com a TOTVS.
      </div>
    </footer>
  );
}
