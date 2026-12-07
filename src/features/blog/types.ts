import type { ComponentType } from 'react';

export type ArticleHeading = { id: string; text: string; depth: number };
export type MDXModule = { default: ComponentType; headings?: ArticleHeading[] };
