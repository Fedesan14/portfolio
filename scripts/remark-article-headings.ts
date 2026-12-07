import type { ArticleHeading } from '../src/features/blog/types';

type MarkdownNode = {
  type: string;
  depth?: number;
  value?: string;
  alt?: string;
  children?: MarkdownNode[];
  data?: Record<string, unknown>;
};

const textContent = (node: MarkdownNode): string =>
  node.children?.map(textContent).join('') ?? node.alt ?? node.value ?? '';

export function remarkArticleHeadings() {
  return (tree: MarkdownNode, file: { path: string }) => {
    if (!/[/\\]content[/\\]blog[/\\]/.test(file.path)) return;

    const headings: ArticleHeading[] = [];
    const ids = new Set<string>();
    const visit = (node: MarkdownNode) => {
      if (node.type === 'heading' && node.depth && node.depth >= 2) {
        const text = textContent(node).replace(/\s+/g, ' ').trim();
        const base =
          text
            .normalize('NFKD')
            .replace(/\p{M}/gu, '')
            .toLowerCase()
            .replace(/[^\p{L}\p{N}]+/gu, '-')
            .replace(/^-|-$/g, '') || 'section';
        let id = base;
        let suffix = 1;
        while (ids.has(id)) id = `${base}-${suffix++}`;
        ids.add(id);
        node.data = {
          ...node.data,
          hProperties: { ...(node.data?.hProperties ?? {}), id, tabIndex: -1 },
        };
        headings.push({ id, text, depth: node.depth });
      }
      node.children?.forEach(visit);
    };
    visit(tree);

    tree.children?.push({
      type: 'mdxjsEsm',
      value: '',
      data: {
        estree: {
          type: 'Program',
          sourceType: 'module',
          body: [
            {
              type: 'ExportNamedDeclaration',
              specifiers: [],
              source: null,
              declaration: {
                type: 'VariableDeclaration',
                kind: 'const',
                declarations: [
                  {
                    type: 'VariableDeclarator',
                    id: { type: 'Identifier', name: 'headings' },
                    init: {
                      type: 'ArrayExpression',
                      elements: headings.map((heading) => ({
                        type: 'ObjectExpression',
                        properties: Object.entries(heading).map(([key, value]) => ({
                          type: 'Property',
                          kind: 'init',
                          method: false,
                          shorthand: false,
                          computed: false,
                          key: { type: 'Identifier', name: key },
                          value: { type: 'Literal', value },
                        })),
                      })),
                    },
                  },
                ],
              },
            },
          ],
        },
      },
    });
  };
}
