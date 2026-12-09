import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import Link from 'fumadocs-core/link';
import { Logo } from '@/components/logo';
import type { RepoStats } from '@/lib/github-stats';

const GITHUB_URL = 'https://github.com/thalysjuvenal/advpl-specialist';

export function baseOptions(repo?: RepoStats, version?: string): BaseLayoutProps {
  return {
    nav: {
      // prefetch desligado: a home carrega GSAP e Lenis, que não devem vazar para as docs.
      title: (props) => (
        <Link {...props} prefetch={false}>
          <Logo />
          {version ? (
            <span className="rounded-full border px-1.5 py-0.5 font-mono text-[10px] text-fd-muted-foreground">
              {`v${version}`}
            </span>
          ) : null}
        </Link>
      ),
    },
    links: [
      {
        type: 'custom',
        children: (
          <Link
            href="/"
            prefetch={false}
            className="text-sm text-fd-muted-foreground transition-colors hover:text-fd-accent-foreground"
          >
            Home
          </Link>
        ),
      },
      { text: 'Novidades', url: '/docs/changelog' },
      ...(repo
        ? [
            {
              type: 'custom' as const,
              children: (
                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={`${repo.stars} estrelas no GitHub`}
                  className="text-sm text-fd-muted-foreground transition-colors hover:text-fd-accent-foreground"
                >
                  {`★ ${repo.stars}`}
                </a>
              ),
            },
          ]
        : []),
    ],
    githubUrl: GITHUB_URL,
  };
}
