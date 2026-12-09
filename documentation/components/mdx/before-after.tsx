import type { ReactNode } from 'react';
import { Tabs } from 'fumadocs-ui/components/tabs';

export function BeforeAfter({
  items = ['Antes', 'Depois'],
  children,
}: {
  items?: string[];
  children: ReactNode;
}) {
  return (
    <div data-before-after>
      <Tabs items={items}>{children}</Tabs>
    </div>
  );
}
