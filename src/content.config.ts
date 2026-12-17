import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const articles = defineCollection({
  loader: glob({
    // articles/collect/ は資料採取ガイド専用のコレクションで読み込む
    pattern: ['**/*.md', '!collect/**'],
    base: './articles',
    // Preserve exact filename casing & folder path to keep 100% URL compatibility
    generateId: ({ entry }) => entry.replace(/\.md$/i, ''),
  }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    tags: z.union([z.array(z.string()), z.string()]).optional().default([]),
    categories: z
      .union([
        z.array(z.union([z.string(), z.array(z.string())])),
        z.string(),
      ])
      .optional()
      .default([]),
    toc: z.boolean().optional().default(true),
    disableDisclaimer: z.boolean().optional().default(false),
  }),
});

// 資料採取ガイド: 日付やカテゴリを持たず、「最終更新日」を鮮度の目安にする
const collect = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './articles/collect',
    generateId: ({ entry }) => entry.replace(/\.md$/i, ''),
  }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    updated: z.coerce.date(),
    symptoms: z.array(z.string()).optional().default([]),
    toc: z.boolean().optional().default(true),
  }),
});

export const collections = { articles, collect };
