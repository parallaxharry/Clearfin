import type { MetadataRoute } from "next";
import { getAllCardIds } from "@/lib/cardDetail";
import { getPosts, getPostPath } from "@/lib/blog";
import { getAllCoverage } from "@/lib/coverageFiles";
import { SITUATIONS } from "@/lib/coverageModel";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://www.clearfin.ca";
  const seoRefresh = new Date("2026-07-26");

  const posts = await getPosts();
  const blogPages: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/blog`, changeFrequency: "weekly", priority: 0.8 },
    ...posts.map((p) => ({
      url: `${baseUrl}${getPostPath(p)}`,
      lastModified: new Date(p.updatedAt),
      changeFrequency: "monthly" as const,
      priority: 0.75,
    })),
  ];

  // Coverage checker: index, card hubs, card × situation pages, and situation
  // hubs that list at least one card. lastModified is the certificate check date.
  const coverageFiles = getAllCoverage();
  const coveragePages: MetadataRoute.Sitemap = coverageFiles.length
    ? [
        { url: `${baseUrl}/coverage`, changeFrequency: "monthly", priority: 0.8 },
        ...(coverageFiles.some((f) => f.trip) ? [{ url: `${baseUrl}/coverage/trip-planner`, changeFrequency: "monthly" as const, priority: 0.8 }] : []),
        ...coverageFiles.flatMap((file) => [
          { url: `${baseUrl}/coverage/${file.slug}`, lastModified: new Date(file.checkedAt), changeFrequency: "monthly" as const, priority: 0.7 },
          ...Object.keys(file.coverages).map((situation) => ({
            url: `${baseUrl}/coverage/${file.slug}/${situation}`,
            lastModified: new Date(file.checkedAt),
            changeFrequency: "monthly" as const,
            priority: 0.7,
          })),
        ]),
        ...SITUATIONS.filter((s) => coverageFiles.some((f) => f.coverages[s.slug]?.status === "included")).map((s) => ({
          url: `${baseUrl}/coverage/situation/${s.slug}`,
          changeFrequency: "monthly" as const,
          priority: 0.75,
        })),
      ]
    : [];

  // Every active card detail page. The legacy public id "cobalt" redirects to
  // the catalog-backed canonical id "Amex-cobalt", so do not publish both in
  // the sitemap while the catalog id is being normalized.
  const cardIds = (await getAllCardIds()).filter((id) => id !== "cobalt");
  const cardPages: MetadataRoute.Sitemap = cardIds.map((id) => ({
    url: `${baseUrl}/credit-cards/${encodeURIComponent(id)}`,

    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  return [
    {
      url: baseUrl,

      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${baseUrl}/best-credit-cards-canada`,

      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/credit-cards`,

      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/best-credit-card-for-everyday-spending-in-canada-2026-picks`,
      lastModified: new Date("2026-07-25"),
      changeFrequency: "monthly",
      priority: 0.85,
    },
    { url: `${baseUrl}/tools/costco-rewards-calculator`, changeFrequency: "monthly", priority: 0.85 },
    { url: `${baseUrl}/tools/two-card-calculator`, changeFrequency: "monthly", priority: 0.85 },
    { url: `${baseUrl}/tools/grocery-card-finder`, changeFrequency: "monthly", priority: 0.85 },
    { url: `${baseUrl}/tools`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/tools/annual-fee-calculator`, changeFrequency: "monthly", priority: 0.85 },
    {
      url: `${baseUrl}/credit-card-calculator-canada`,

      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/compare-credit-cards-canada`,

      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/early-access`,

      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/best-cashback-credit-cards-canada`,
      lastModified: new Date("2026-12-15"),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/best-travel-credit-cards-canada`,
      lastModified: new Date("2026-12-15"),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/best-points-credit-cards-canada`,

      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/best-grocery-credit-cards-canada`,
      lastModified: new Date("2026-12-15"),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/best-no-fee-credit-cards-canada`,
      lastModified: new Date("2026-12-15"),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/best-student-credit-cards-canada`,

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
      lastModified: new Date("2026-12-15"),

      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/contact`,

      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/faq`,

      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/privacy`,

      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/disclosures`,

      changeFrequency: "yearly",
      priority: 0.3,
    },
    ...blogPages,
    ...cardPages,
    ...coveragePages,
  ];
}
