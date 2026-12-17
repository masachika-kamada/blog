import type { APIRoute } from 'astro';
import {
  articleUrl,
  collectUrl,
  extractHeadingTexts,
  extractPlainText,
  formatDate,
  getAllCollectEntries,
  getAllPosts,
  getCollectProductLabel,
  getCollectProductSlug,
  normalizeCategories,
  normalizeTags,
  COLLECT_CONFIG,
} from '../lib/blog';

export const GET: APIRoute = async () => {
  const posts = await getAllPosts();
  const docs = posts.map((post) => ({
    title: post.data.title,
    url: articleUrl(post.id),
    date: formatDate(post.data.date),
    categories: normalizeCategories(post.data.categories).map((c) => c.join(' / ')),
    tags: normalizeTags(post.data.tags),
    headings: extractHeadingTexts(post.body),
    body: extractPlainText(post.body, 20000),
  }));

  // 資料採取ガイドも同じ検索対象にする（日付には最終更新日、カテゴリには製品名を使う）
  const collectEntries = await getAllCollectEntries();
  for (const entry of collectEntries) {
    docs.push({
      title: entry.data.title,
      url: collectUrl(entry.id),
      date: formatDate(entry.data.updated),
      categories: [`${COLLECT_CONFIG.headerLabel} / ${getCollectProductLabel(getCollectProductSlug(entry))}`],
      tags: entry.data.symptoms,
      headings: extractHeadingTexts(entry.body),
      body: extractPlainText(entry.body, 20000),
    });
  }

  return new Response(JSON.stringify(docs), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
