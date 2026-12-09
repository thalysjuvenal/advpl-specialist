import { source } from '@/lib/source';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { baseOptions } from '@/lib/layout.shared';
import { getPluginStats } from '@/lib/plugin-stats';
import { withSeparatorCounts } from '@/lib/sidebar-tree';
import { getRepoStats } from '@/lib/github-stats';
import type { ReactNode } from 'react';

export default async function Layout({ children }: { children: ReactNode }) {
  const repo = await getRepoStats();
  const { version, commands, agents, skills } = getPluginStats();
  return (
    <DocsLayout
      tree={withSeparatorCounts(source.getPageTree(), { Comandos: commands, Agentes: agents, Skills: skills })}
      {...baseOptions(repo, version)}
      sidebar={{
        footer: (
          <div className="text-xs text-fd-muted-foreground text-center py-2 border-t">
            Criado por{' '}
            <a
              href="https://github.com/thalysjuvenal"
              target="_blank"
              rel="noreferrer noopener"
              className="font-medium text-fd-foreground hover:underline"
            >
              Thalys Augusto
            </a>
          </div>
        ),
      }}
    >
      {children}
    </DocsLayout>
  );
}
