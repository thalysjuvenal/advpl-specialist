import type { ReactNode } from 'react';

export function Command({ tags, children }: { tags?: string[]; children: ReactNode }) {
  return (
    <div
      data-command
      className="not-prose my-6 overflow-hidden rounded-2xl border border-fd-border bg-fd-card p-2"
    >
      <div className="[&_figure]:my-0">{children}</div>
      {tags && tags.length > 0 ? (
        <div className="flex flex-wrap gap-2 px-2 pb-1 pt-3">
          {tags.map((tag) => (
            <span
              key={tag}
              data-tag
              className="rounded-full border border-fd-border bg-fd-secondary px-2.5 py-0.5 font-mono text-[11px] text-fd-muted-foreground"
            >
              {tag}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}
