import defaultMdxComponents from 'fumadocs-ui/mdx';
import { Tab, Tabs } from 'fumadocs-ui/components/tabs';
import type { MDXComponents } from 'mdx/types';
import { BeforeAfter } from './mdx/before-after';
import { Command } from './mdx/command';
import { CompilePending } from './mdx/compile-pending';

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    Command,
    BeforeAfter,
    CompilePending,
    Tab,
    Tabs,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
