import { SiteFooter } from '@/components/home/site-footer';
import { SiteHeader } from '@/components/home/site-header';
import { getRepoStats } from '@/lib/github-stats';
import './home.css';

export default async function Home() {
  const { stars } = await getRepoStats();
  return (
    <div className="home-root">
      <SiteHeader stars={stars} />
      <main style={{ minHeight: '60vh' }} />
      <SiteFooter />
    </div>
  );
}
