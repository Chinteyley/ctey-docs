import { defineConfig } from 'fumadocs-mdx/config';

export default defineConfig({
  mdxOptions: {
    providerImportSource: '@/mdx-components',
    // Repo cards and diagrams hold nothing to search, and rendering them for the index throws.
    remarkStructureOptions: { filterElement: () => false },
  },
});
