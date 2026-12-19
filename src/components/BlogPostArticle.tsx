import Image from "next/image";
import { BLOG_ARTWORK } from "@/lib/blogArtwork";
import type { Metadata } from "next";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import SeoLayout from "@/components/SeoLayout";
import type { BlogPost } from "@/lib/blog";
import { formatPostDate } from "@/lib/blog";
import { resolveBlogCover } from "@/lib/blogCover";
import { slugifyHeading } from "@/lib/blogToc";
import FinlyEmbed from "@/components/FinlyEmbed"; // FinlyWealth embeds experiment
import { finlyEmbedKeyFromText } from "@/lib/finlyEmbeds"; // FinlyWealth embeds experiment

const SITE_URL = "https://www.clearfin.ca";

function absoluteImageUrl(src?: string): string | undefined {
  if (!src) return undefined;
  return src.startsWith("http") ? src : SITE_URL + src;
}

export function buildBlogPostMetadata(
  post: BlogPost,
  path: string,
): Metadata {
  const coverImg = resolveBlogCover(post.slug, post.coverImg);

  return {
    title: post.metaTitle ?? post.title + " | ClearFin Blog",
    description: post.description,
    alternates: { canonical: path },
    openGraph: {
      title: post.title,
      description: post.description,
      type: "article",
      url: path,
      siteName: "ClearFin",
      locale: "en_CA",
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      images: coverImg
        ? [{ url: coverImg, alt: BLOG_ARTWORK[post.slug]?.alt ?? post.title, width: 1672, height: 941 }]
        : undefined,
    },
    twitter: coverImg
      ? {
          card: "summary_large_image",
          title: post.title,
          description: post.description,
          images: [coverImg],
        }
      : undefined,
  };
}

export default function BlogPostArticle({
  post,
  path,
}: {
  post: BlogPost;
  path: string;
}) {
  const coverImg = resolveBlogCover(post.slug, post.coverImg);
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": SITE_URL + path,
    },
    headline: post.title,
    description: post.description,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    author: {
      "@type": "Organization",
      name: post.author,
      url: SITE_URL + "/about#editorial",
    },
    publisher: {
      "@id": SITE_URL + "/#organization",
      "@type": "Organization",
      name: "ClearFin",
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: SITE_URL + "/logo.png",
      },
    },
    articleSection: post.tags,
    image: absoluteImageUrl(coverImg),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema).replace(/</g, "\\u003c") }}
      />
      <SeoLayout
        title={post.title}
        subtitle={post.description}
        breadcrumb={[
          { label: "Home", href: "/" },
          { label: "Blog", href: "/blog" },
          { label: post.title, href: path },
        ]}
        lastUpdated={formatPostDate(post.updatedAt)}
        author={post.author}
        eyebrow="ClearFin blog"
        heroImage={BLOG_ARTWORK[post.slug]?.hero ?? coverImg}
        heroImageAlt={BLOG_ARTWORK[post.slug]?.alt ?? post.title}
      >
        {post.slug === "best-credit-card-for-costco-canada" && !post.bodyMd?.includes("/tools/costco-rewards-calculator") && (
          <p>How much of your Costco budget goes to the warehouse, Costco.ca and gas? Enter those three amounts in the <a href="/tools/costco-rewards-calculator">Costco rewards calculator</a> to compare a full year of rewards after fees.</p>
        )}
        {post.slug === "credit-card-interest-rates-canada" && !post.bodyMd?.includes("/credit-cards/td-emerald") && (
          <p>Already have a TD Emerald Flex Rate Visa? See <a href="/credit-cards/td-emerald">how to check your TD Emerald interest rate</a> and what a change in TD Prime could cost you over 30 days.</p>
        )}
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            img: ({ alt, ...props }) => (
              // Markdown diagrams retain their full composition at every width.
              // eslint-disable-next-line @next/next/no-img-element
              <img {...props} alt={alt ?? ""} loading="lazy" style={{ width: "100%", height: "auto", borderRadius: 16 }} />
            ),
            h2: ({ children, ...props }) => {
              const text = Array.isArray(children)
                ? children.filter((child) => typeof child === "string").join("")
                : String(children ?? "");
              return (
                <h2 id={slugifyHeading(text)} {...props}>
                  {children}
                </h2>
              );
            },
            // Marks post tables so they can size to their content instead of
            // stretching to the column width. A wrapper div would be simpler
            // but SeoTableOfContents selects ".seo-content > h2" as a direct
            // child, and nesting the body would hide every heading from it.
            // FinlyWealth embeds experiment: a paragraph that is exactly
            // [[finly-embed:<key>]] becomes that tool. See src/lib/finlyEmbeds.ts.
            p: ({ children, ...props }) => {
              const embedKey = typeof children === "string" ? finlyEmbedKeyFromText(children) : null;
              return embedKey ? <FinlyEmbed embedKey={embedKey} /> : <p {...props}>{children}</p>;
            },
            table: ({ children, ...props }) => (
              <table className="blog-table" {...props}>
                {children}
              </table>
            ),
            a: ({ href, children, ...props }) => {
              const external = href?.startsWith("http");
              return (
                <a
                  href={href === "/credit-cards/cobalt" ? "/credit-cards/Amex-cobalt" : href}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noopener noreferrer" : undefined}
                  {...props}
                >
                  {children}
                </a>
              );
            },
          }}
        >
          {post.bodyMd}
        </ReactMarkdown>
        {post.slug === "credit-card-earn-rate-caps-canada" && (
          <p>See the <a href="/best-grocery-credit-cards-canada#grocery-study">ClearFin grocery study</a> for a worked example of two $6,000 budgets and four cards, with a downloadable spreadsheet.</p>
        )}
        {BLOG_ARTWORK[post.slug]?.guide ? (
          <figure style={{ margin: "40px 0" }}>
            <Image
              src={BLOG_ARTWORK[post.slug].guide!}
              alt={BLOG_ARTWORK[post.slug].guideAlt ?? "Article visual guide"}
              width={1200}
              height={1160}
              sizes="(max-width: 720px) 92vw, 800px"
              style={{ width: "100%", height: "auto", borderRadius: 16 }}
            />
          </figure>
        ) : null}
      </SeoLayout>
    </>
  );
}
