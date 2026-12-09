'use client';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef } from 'react';
import { avatarUrl, contributors } from '@/lib/contributors';
import type { RepoStats } from '@/lib/github-stats';
import type { PluginStats } from '@/lib/plugin-stats';

export function Community({ repo, stats }: { repo: RepoStats; stats: PluginStats }) {
  const ref = useRef<HTMLElement>(null);
  const [major = '', minor = '', patch = ''] = stats.version.split('.');

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(root);
    mm.add('(prefers-reduced-motion: no-preference)', (context) => {
      const els = Array.from(root.querySelectorAll<HTMLElement>('[data-count]'));
      const finais = els.map((el) => el.textContent ?? '');
      const trigger = ScrollTrigger.create({
        trigger: root.querySelector('[data-stats]'),
        start: 'top 85%',
        once: true,
        onEnter: () => {
          els.forEach((el) => {
            const alvo = Number(el.dataset.count);
            const obj = { v: 0 };
            el.textContent = '0';
            // Criado depois do setup do matchMedia: `context.add` o registra para o revert.
            context.add(() =>
              gsap.to(obj, {
                v: alvo,
                duration: 1.6,
                ease: 'power2.out',
                onUpdate: () => {
                  el.textContent = String(Math.round(obj.v));
                },
                onComplete: () => {
                  el.textContent = String(alvo);
                },
              }),
            );
          });
        },
      });
      return () => {
        trigger.kill();
        els.forEach((el, i) => {
          el.textContent = finais[i];
        });
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <section className="home-community" data-section="community" ref={ref}>
      <div className="home-sec-head">
        <h2>
          Feito pela comunidade
          <br />
          Protheus.
        </h2>
        <span className="home-sec-note">números lidos do GitHub no build</span>
      </div>
      <div className="home-stats" data-stats>
        <div className="home-stat">
          <b data-count={repo.stars}>{repo.stars}</b>
          <span>estrelas no GitHub</span>
        </div>
        <div className="home-stat">
          <b data-count={repo.forks}>{repo.forks}</b>
          <span>forks</span>
        </div>
        <div className="home-stat">
          <b data-count={stats.lintRules}>{stats.lintRules}</b>
          <span>regras de lint</span>
        </div>
        <div className="home-stat">
          <b>
            {major}.{minor}
            {patch && <sup>.{patch}</sup>}
          </b>
          <span>versão atual</span>
        </div>
      </div>
      <div className="home-people">
        {contributors.map((c) => (
          <div className="home-person" key={c.handle}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={avatarUrl(c.handle)} alt="" width={44} height={44} loading="lazy" />
            <div>
              <h3>{c.name}</h3>
              <small>
                {c.name !== c.handle && <>@{c.handle} · </>}
                <a href={c.refUrl} target="_blank" rel="noreferrer noopener">
                  {c.ref}
                </a>
              </small>
              <p>{c.contribution}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
