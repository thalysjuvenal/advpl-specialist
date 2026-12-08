import { CopyButton } from './copy-button';

const AGENTES = ['Claude Code', 'GitHub Copilot', 'Cursor', 'Gemini CLI', 'Codex', '+70 agentes'];

const CLAUDE_CODE_COMANDOS = [
  '/plugin marketplace add thalysjuvenal/advpl-specialist',
  '/plugin install advpl-specialist@thalysjuvenal-advpl-specialist',
];
const OUTRAS_IAS_COMANDO = 'npx skills add thalysjuvenal/advpl-specialist';

export function OtherAis() {
  return (
    <section className="home-install-sec" id="instalar" data-section="install">
      <div className="home-sec-head">
        <h2>
          Não usa Claude Code?
          <br />
          Funciona mesmo assim.
        </h2>
      </div>
      <div className="home-marquee">
        <div className="home-marquee-in">
          {AGENTES.map((nome) => (
            <span key={nome}>{nome}</span>
          ))}
          {AGENTES.map((nome) => (
            <span key={`dup-${nome}`} aria-hidden="true" data-dup>
              {nome}
            </span>
          ))}
        </div>
      </div>
      <div className="home-install">
        <div className="home-cmd">
          <div className="home-cmd-h">Claude Code</div>
          <CopyButton text={CLAUDE_CODE_COMANDOS.join('\n')} />
          <span className="t-dim"># dentro do Claude Code</span>
          {CLAUDE_CODE_COMANDOS.map((c) => (
            <code key={c}>{c}</code>
          ))}
        </div>
        <div className="home-cmd">
          <div className="home-cmd-h">Outras IAs</div>
          <CopyButton text={OUTRAS_IAS_COMANDO} />
          <span className="t-dim"># no terminal do projeto</span>
          <code>{OUTRAS_IAS_COMANDO}</code>
        </div>
      </div>
    </section>
  );
}
