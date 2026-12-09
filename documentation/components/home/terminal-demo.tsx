'use client';

import { gsap } from 'gsap';
import { useEffect, useRef } from 'react';
import { isFinePointer, prefersReducedMotion } from '@/lib/motion';

export interface DemoLine {
  html: string;
  holdMs: number;
}

// Linhas da demonstração. O número de regras vem do repositório, não de texto fixo.
export function demoLines(lintRules: number): readonly DemoLine[] {
  return [
    { html: '<span class="t-prompt">❯</span> /advpl-specialist:generate cadastro MVC de veículos na ZA1', holdMs: 900 },
    { html: '<span class="t-dim">●</span> Lendo skills: <span class="t-acc">advpl-code-generation</span> · <span class="t-acc">protheus-reference</span>', holdMs: 700 },
    { html: '<span class="t-dim">●</span> Escrevendo <span class="t-str">ZA1CAD.prw</span>', holdMs: 500 },
    { html: '  <span class="t-dim">1</span> <span class="t-kw">#include</span> <span class="t-str">"totvs.ch"</span>', holdMs: 160 },
    { html: '  <span class="t-dim">2</span> <span class="t-kw">#include</span> <span class="t-str">"fwmvcdef.ch"</span>', holdMs: 160 },
    { html: '  <span class="t-dim">4</span> <span class="t-kw">User Function</span> ZA1CAD()', holdMs: 160 },
    { html: '  <span class="t-dim">5</span>     <span class="t-kw">Local</span> oBrowse := FWMBrowse():New()', holdMs: 160 },
    { html: '  <span class="t-dim">…</span>', holdMs: 600 },
    { html: `<span class="t-dim">●</span> Lint nas linhas novas (${lintRules} regras)`, holdMs: 700 },
    { html: '  <span class="t-err">✖ ADV003</span> linha 38  ConOut() → use FWLogMsg()', holdMs: 1000 },
    { html: '<span class="t-dim">●</span> Corrigindo… <span class="t-ok">✔ 0 erros · 0 avisos</span>', holdMs: 900 },
    { html: '<span class="t-dim">●</span> Fim do turno: ZA1CAD.prw salvo em Windows-1252', holdMs: 1200 },
    { html: '  <span class="t-dim">Compile no TDS para validar.</span>', holdMs: 3200 },
  ];
}

const MAX_TILT = 4;

export function TerminalDemo({ lintRules }: { lintRules: number }) {
  const termRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const lines = demoLines(lintRules);

  useEffect(() => {
    const term = termRef.current;
    const body = bodyRef.current;
    if (!term || !body || prefersReducedMotion()) return;

    const els = Array.from(body.querySelectorAll<HTMLElement>('[data-demo-line]'));
    const holds = demoLines(lintRules).map((l) => l.holdMs);
    let timer: ReturnType<typeof setTimeout> | undefined;
    let next = 0;
    let visible = false;
    let disposed = false;

    const ctx = gsap.context(() => {
      gsap.set(els, { opacity: 0, y: 4 });

      // `pending`: a linha atual já apareceu e sua pausa ainda não terminou.
      let pending = false;

      const advance = () => {
        if (disposed) return;
        pending = false;
        if (next >= els.length) {
          gsap.set(els, { opacity: 0, y: 4 });
          next = 0;
        }
        show();
      };

      const show = () => {
        if (disposed) return;
        const el = els[next];
        gsap.to(el, { opacity: 1, y: 0, duration: 0.25 });
        const hold = holds[next];
        next += 1;
        pending = true;
        timer = setTimeout(advance, hold);
      };

      // Retomar: se havia pausa em andamento, ela recomeça inteira (inclusive os 3200 ms finais).
      const resume = () => {
        if (pending) timer = setTimeout(advance, holds[next - 1]);
        else show();
      };

      const io = new IntersectionObserver(([entry]) => {
        if (disposed) return;
        visible = entry.isIntersecting;
        clearTimeout(timer);
        if (visible) resume();
      });
      io.observe(term);

      // Inclinação só com mouse e tela larga.
      let tilt: (() => void) | undefined;
      if (isFinePointer() && window.matchMedia('(min-width: 768px)').matches) {
        const onMove = (e: MouseEvent) => {
          const r = term.getBoundingClientRect();
          const nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
          const ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
          gsap.to(term, { rotationY: nx * MAX_TILT, rotationX: -ny * MAX_TILT, transformPerspective: 900, duration: 0.4, overwrite: 'auto' });
        };
        const onLeave = () => gsap.to(term, { rotationY: 0, rotationX: 0, duration: 0.6, overwrite: 'auto' });
        term.addEventListener('mousemove', onMove);
        term.addEventListener('mouseleave', onLeave);
        tilt = () => {
          term.removeEventListener('mousemove', onMove);
          term.removeEventListener('mouseleave', onLeave);
        };
      }

      return () => {
        io.disconnect();
        tilt?.();
      };
    }, term);

    return () => {
      disposed = true;
      clearTimeout(timer);
      // Tweens de timers e eventos são repetidos; `ctx.add` faria `ctx.data` crescer sem limite, então são mortos aqui.
      gsap.killTweensOf(els);
      gsap.killTweensOf(term);
      ctx.revert();
    };
  }, [lintRules]);

  return (
    <div ref={termRef} className="home-term" role="group" aria-label="Demonstração do plugin no terminal">
      <div className="home-term-bar">
        <i />
        <i />
        <i />
        <span>claude · ~/fontes/protheus</span>
      </div>
      <div ref={bodyRef} className="home-term-body">
        {lines.map((l, i) => (
          <div key={i} data-demo-line className="home-term-line" dangerouslySetInnerHTML={{ __html: l.html }} />
        ))}
      </div>
    </div>
  );
}
