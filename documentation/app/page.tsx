import { Capabilities } from '@/components/home/capabilities';
import { Community } from '@/components/home/community';
import { Hero } from '@/components/home/hero';
import { HowItWorks } from '@/components/home/how-it-works';
import { MotionProvider } from '@/components/home/motion-provider';
import { OtherAis } from '@/components/home/other-ais';
import { SiteFooter } from '@/components/home/site-footer';
import { SiteHeader } from '@/components/home/site-header';
import { Statement } from '@/components/home/statement';
import { getRepoStats } from '@/lib/github-stats';
import { getPluginStats } from '@/lib/plugin-stats';
import './home-base.css';
import './home.css';

export default async function Home() {
  const repo = await getRepoStats();
  const stats = getPluginStats();
  return (
    <div className="home-root">
      <MotionProvider>
        <SiteHeader stars={repo.stars} />
        <main>
          <Hero stats={stats} />
          <Statement />
          <HowItWorks lintRules={stats.lintRules} />
          <Capabilities lintRules={stats.lintRules} />
          <Community repo={repo} stats={stats} />
          <OtherAis />
        </main>
        <SiteFooter />
      </MotionProvider>
    </div>
  );
}
