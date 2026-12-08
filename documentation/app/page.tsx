import { Hero } from '@/components/home/hero';
import { MotionProvider } from '@/components/home/motion-provider';
import { SiteFooter } from '@/components/home/site-footer';
import { SiteHeader } from '@/components/home/site-header';
import { getRepoStats } from '@/lib/github-stats';
import { getPluginStats } from '@/lib/plugin-stats';
import './home.css';

export default async function Home() {
  const { stars } = await getRepoStats();
  return (
    <div className="home-root">
      <MotionProvider>
        <SiteHeader stars={stars} />
        <main>
          <Hero stats={getPluginStats()} />
        </main>
        <SiteFooter />
      </MotionProvider>
    </div>
  );
}
