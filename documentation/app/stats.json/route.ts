import { getPluginStats } from '@/lib/plugin-stats';

export const dynamic = 'force-static';

export function GET(): Response {
  return Response.json(getPluginStats());
}
