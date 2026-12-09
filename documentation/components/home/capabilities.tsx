'use client';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Link from 'next/link';
import { useEffect, useRef, type ReactNode } from 'react';
import { lintRange } from '@/lib/lint-range';

interface Card {
  href: string;
  label: string;
  title: ReactNode;
  text: ReactNode;
  variant?: 'big' | 'dark wide' | 'wide';
  extra?: ReactNode;
}

function buildCards(lintRules: number): Card[] {
  return [
  {
    href: '/docs/comandos/generate',
    label: '/generate',
    title: <>Gera código<br />no padrão TOTVS.</>,
    text: 'MVC, REST, pontos de entrada, relatórios e jobs, com Protheus.doc.',
    variant: 'big',
    extra: (
      <div className="home-mini-code" aria-hidden="true">
        <span style={{ opacity: 0.9 }}>#include &quot;totvs.ch&quot;</span>
        <br />
        User Function ZA1CAD()
        <br />
        &nbsp;&nbsp;Local oBrowse := FWMBrowse():New()
        <br />
        &nbsp;&nbsp;oBrowse:SetAlias(&quot;ZA1&quot;)
      </div>
    ),
  },
  {
    href: '/docs/comandos/validate',
    label: '/review · /validate',
    title: 'Revisa e valida.',
    text: `Lint ${lintRange(lintRules)} e checagens de SX3, MVC e pontos de entrada.`,
  },
  {
    href: '/docs/comandos/migrate',
    label: '/migrate',
    title: 'Leva para TLPP.',
    text: '.prw procedural vira classe com namespace e relatório do que não migrou.',
  },
  {
    href: '/docs/comandos/diagnose',
    label: '/diagnose',
    title: 'Acha o erro.',
    text: 'Compilação, runtime, lock e log do AppServer.',
  },
  {
    href: '/docs/comandos/sxgen',
    label: '/sxgen',
    title: 'Dicionário SX.',
    text: 'SX2, SX3, SIX, SX6, SX7, SX9 em linguagem natural.',
  },
  {
    href: '/docs/referencia/validacao',
    label: 'Windows-1252',
    title: 'Acento sem corromper.',
    text: 'Edição de ponta a ponta de fontes CP1252, convertidos de volta no fim do turno.',
    variant: 'dark wide',
  },
  {
    href: '/docs/comandos/explain',
    label: 'Para consultores funcionais',
    title: 'Explica sem tecniquês.',
    text: (
      <>
        <code>/explain --level funcional</code>, <code>/process</code> e changelog pronto para o cliente.
      </>
    ),
    variant: 'wide',
    extra: (
      <div className="home-persona">
        {['Compras', 'Faturamento', 'Fiscal', 'Financeiro'].map((c) => (
          <span className="home-chip" key={c}>
            {c}
          </span>
        ))}
      </div>
    ),
  },
  {
    href: '/docs/comandos/smartx',
    label: '/smartx · /smartview',
    title: 'Smart X e Smart View.',
    text: 'Telas PO-UI por metadados e objetos de negócio.',
  },
  {
    href: '/docs/comandos/test',
    label: '/test · /advpr',
    title: 'Testes.',
    text: 'ProBat para TLPP e roteiros ADVPR.',
  },
];
}

export function Capabilities({ lintRules }: { lintRules: number }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(root);
    mm.add('(pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
      const cards = Array.from(root.querySelectorAll<HTMLElement>('[data-card]'));
      gsap.from(cards, {
        opacity: 0,
        y: 40,
        duration: 0.7,
        ease: 'power3.out',
        stagger: 0.08,
        scrollTrigger: { trigger: root.querySelector('[data-bento]'), start: 'top 85%', once: true },
      });
      const cleanups = cards.map((card) => {
        const rx = gsap.quickTo(card, 'rotationX', { duration: 0.4, ease: 'power3.out' });
        const ry = gsap.quickTo(card, 'rotationY', { duration: 0.4, ease: 'power3.out' });
        gsap.set(card, { transformPerspective: 900 });
        const move = (e: PointerEvent) => {
          const r = card.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5;
          const py = (e.clientY - r.top) / r.height - 0.5;
          ry(px * 12);
          rx(-py * 12);
        };
        const leave = () => {
          rx(0);
          ry(0);
        };
        card.addEventListener('pointermove', move);
        card.addEventListener('pointerleave', leave);
        return () => {
          card.removeEventListener('pointermove', move);
          card.removeEventListener('pointerleave', leave);
        };
      });
      return () => cleanups.forEach((c) => c());
    });
    return () => mm.revert();
  }, []);

  return (
    <section className="home-capabilities" data-section="capabilities" ref={ref}>
      <div className="home-sec-head">
        <h2>
          Tudo que o dia a dia
          <br />
          do Protheus pede.
        </h2>
      </div>
      <div className="home-bento" data-bento>
        {buildCards(lintRules).map((c) => (
          <Link href={c.href} key={c.href} data-card className={`home-card${c.variant ? ` ${c.variant.split(' ').map((v) => `is-${v}`).join(' ')}` : ''}`}>
            <span className="home-card-lbl">{c.label}</span>
            <h3>{c.title}</h3>
            <p>{c.text}</p>
            {c.extra}
          </Link>
        ))}
      </div>
    </section>
  );
}
