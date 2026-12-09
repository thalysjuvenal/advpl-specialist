'use client';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef, type ReactNode } from 'react';

const LABELS = ['Pedir', 'Gerar', 'Conferir', 'Entregar'];

export function HowItWorks({ lintRules }: { lintRules: number }) {
  const ref = useRef<HTMLElement>(null);

  const steps: { title: string; body: ReactNode }[] = [
    {
      title: 'Peça em português.',
      body: (
        <>
          Descreva a rotina, o ponto de entrada ou a dúvida. Ex.: <code>/generate cadastro MVC da ZA1</code>
        </>
      ),
    },
    {
      title: 'Gera seguindo o TDN.',
      body: (
        <>
          As skills trazem assinaturas reais, notação húngara, <code>totvs.ch</code> e Embedded SQL.
        </>
      ),
    },
    {
      title: 'O lint confere.',
      body: (
        <>
          {lintRules} regras rodam a cada edição. Achou <code>ConOut()</code>? Vira <code>FWLogMsg()</code> na hora.
        </>
      ),
    },
    { title: 'Volta em Windows-1252.', body: <>No fim do turno o fonte é reconvertido, com acentuação intacta.</> },
  ];

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    gsap.registerPlugin(ScrollTrigger);
    const pin = root.querySelector<HTMLElement>('[data-pin]')!;
    const track = root.querySelector<HTMLElement>('[data-track]')!;
    const fill = root.querySelector<HTMLElement>('[data-fill]')!;
    const dots = Array.from(root.querySelectorAll<HTMLElement>('[data-dot]'));
    const stepEls = Array.from(root.querySelectorAll<HTMLElement>('[data-step]'));

    const mm = gsap.matchMedia(root);
    mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      root.classList.add('is-pinned');
      const distance = () => Math.max(0, track.scrollWidth - pin.clientWidth + 80);
      const paint = (p: number) => {
        const idx = Math.min(3, Math.round(p * 3));
        gsap.set(fill, { width: `${p * 100}%` });
        dots.forEach((d, i) => d.classList.toggle('on', i <= idx));
        stepEls.forEach((s, i) => s.classList.toggle('on', i === idx));
      };
      paint(0);
      gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: pin,
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => paint(self.progress),
        },
      });
      // O navegador pula para a âncora antes de o pin ganhar altura: recalcula e rola de novo.
      let cancelled = false;
      const realign = () => {
        if (cancelled) return;
        ScrollTrigger.refresh();
        const alvo = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
        if (alvo) window.scrollTo({ top: alvo.getBoundingClientRect().top + window.scrollY, behavior: 'instant' });
      };
      document.fonts.ready.then(realign);
      return () => {
        cancelled = true;
        root.classList.remove('is-pinned');
        gsap.set(fill, { clearProps: 'width' });
        dots.forEach((d) => d.classList.remove('on'));
        stepEls.forEach((s) => s.classList.remove('on'));
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <section className="home-how" data-section="how" id="como-funciona" ref={ref}>
      <div className="home-how-pin" data-pin>
        <div className="home-how-head">
          <h2>
            Do pedido ao fonte
            <br />
            pronto para o TDS.
          </h2>
          <p>
            O lint confere só as linhas novas e nunca acusa o seu legado. A compilação continua sendo no TDS / extensão
            TOTVS do VS Code.
          </p>
        </div>
        <div className="home-how-track" data-track>
          {steps.map((s, i) => (
            <div className="home-step" data-step key={s.title}>
              <div className="home-step-num" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </div>
              <div>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="home-how-progress" aria-hidden="true">
          <div className="home-how-bar" />
          <div className="home-how-fill" data-fill />
          <div className="home-how-dots">
            {LABELS.map((l) => (
              <span key={l} data-dot>
                {l}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
