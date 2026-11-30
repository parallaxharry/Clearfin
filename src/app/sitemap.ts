import type { MetadataRoute } from "next";
import { getAllCardIds } from "@/lib/cardDetail";
import { getPosts, getPostPath } from "@/lib/blog";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://www.clearfin.ca";
  const now = new Date();
  const seoRefresh = new Date("2026-07-26");

  const posts = await getPosts();
  const blogPages: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/blog`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    ...posts.map((p) => ({
      url: `${baseUrl}${getPostPath(p)}`,
      lastModified: new Date(p.updatedAt),
      changeFrequency: "monthly" as const,
      priority: 0.75,
    })),
  ];

  // Every active card detail page. The legacy public id "cobalt" redirects to
  // the catalog-backed canonical id "Amex-cobalt", so do not publish both in
  // the sitemap while the catalog id is being normalized.
  const cardIds = (await getAllCardIds()).filter((id) => id !== "cobalt");
  const cardPages: MetadataRoute.Sitemap = cardIds.map((id) => ({
    url: `${baseUrl}/credit-cards/${encodeURIComponent(id)}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  return [
    {
      url: baseUrl,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${baseUrl}/best-credit-cards-canada`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/credit-cards`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/best-credit-card-for-everyday-spending-in-canada-2026-picks`,
      lastModified: new Date("2026-07-25"),
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/credit-card-calculator-canada`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/compare-credit-cards-canada`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/early-access`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/best-cashback-credit-cards-canada`,
      lastModified: new Date("2026-11-30"),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/best-travel-credit-cards-canada`,
      lastModified: new Date("2026-11-30"),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/best-points-credit-cards-canada`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/best-grocery-credit-cards-canada`,
      lastModified: seoRefresh,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/best-no-fee-credit-cards-canada`,
      lastModified: new Date("2026-11-30"),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/best-student-credit-cards-canada`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/credit-card-rewards-canada-guide`,
      lastModified: seoRefresh,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/faq`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/disclosures`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    ...blogPages,
    ...cardPages,
  ];
}
