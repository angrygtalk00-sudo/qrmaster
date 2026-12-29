import { useEffect, useMemo, useState, type MouseEvent as ReactMouseEvent } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, Clock3, Search } from 'lucide-react'
import {
  getQRFeatureArticle,
  qrFeaturesArticles,
  type QRFeatureArticle,
} from './data/qrFeaturesArticles'
import { AdSlot } from './AdSlot'
import { adsEnabled } from './config/adSlots'
import './FeaturesPages.css'

const siteUrl = 'https://qrmaster.website'
const socialImage = `${siteUrl}/guides/ss-content.png`
const publisher = {
  '@type': 'Organization',
  '@id': `${siteUrl}/#organization`,
  name: 'qrmaster',
  url: `${siteUrl}/`,
}

type PageDestination = 'generator' | 'guide' | 'features' | 'feature-article'

interface FeaturePageNavigation {
  onNavigate: (
    event: ReactMouseEvent<HTMLAnchorElement>,
    href: string,
    destination: PageDestination,
  ) => void
}

interface FeaturePageProps extends FeaturePageNavigation {
  onNavigateToArticle: (event: ReactMouseEvent<HTMLAnchorElement>, slug: string) => void
}

interface Metadata {
  title: string
  description: string
  url: string
  type: 'website' | 'article'
  keywords?: string[]
  robots?: string
}

function setPageMetadata(metadata: Metadata) {
  const previousTitle = document.title
  document.title = metadata.title
  const tags = [
    { attribute: 'name', key: 'description', content: metadata.description },
    { attribute: 'name', key: 'keywords', content: metadata.keywords?.join(', ') ?? 'free QR code generator, qrmaster' },
    { attribute: 'name', key: 'robots', content: metadata.robots ?? 'index,follow' },
    { attribute: 'property', key: 'og:title', content: metadata.title },
    { attribute: 'property', key: 'og:description', content: metadata.description },
    { attribute: 'property', key: 'og:type', content: metadata.type },
    { attribute: 'property', key: 'og:url', content: metadata.url },
    { attribute: 'property', key: 'og:site_name', content: 'qrmaster' },
    { attribute: 'property', key: 'og:image', content: socialImage },
    { attribute: 'name', key: 'twitter:card', content: 'summary_large_image' },
    { attribute: 'name', key: 'twitter:title', content: metadata.title },
    { attribute: 'name', key: 'twitter:description', content: metadata.description },
    { attribute: 'name', key: 'twitter:image', content: socialImage },
    { attribute: 'name', key: 'twitter:url', content: metadata.url },
  ]
  const previousTags = tags.map(({ attribute, key, content }) => {
    const selector = `meta[${attribute}="${key}"]`
    let element = document.head.querySelector<HTMLMetaElement>(selector)
    const created = !element
    if (!element) {
      element = document.createElement('meta')
      element.setAttribute(attribute, key)
      document.head.append(element)
    }
    const previousContent = element.getAttribute('content')
    element.setAttribute('content', content)
    return { element, created, previousContent }
  })
  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  const createdCanonical = !canonical
  if (!canonical) {
    canonical = document.createElement('link')
    canonical.rel = 'canonical'
    document.head.append(canonical)
  }
  const previousCanonical = canonical.href
  canonical.href = metadata.url

  return () => {
    document.title = previousTitle
    previousTags.forEach(({ element, created, previousContent }) => {
      if (created) element.remove()
      else if (previousContent === null) element.removeAttribute('content')
      else element.setAttribute('content', previousContent)
    })
    if (createdCanonical) canonical?.remove()
    else if (canonical) canonical.href = previousCanonical
  }
}

const hubDescription =
  'Explore practical QR code guides covering QR code history, static vs. dynamic codes, benefits, security, and safe scanning. Create a free QR code with qrmaster.'

function jsonLd(schema: Record<string, unknown>) {
  return { __html: JSON.stringify(schema).replace(/</g, '\\u003c') }
}

function hubSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${siteUrl}/features#collection`,
    name: 'QR Code Features and Guides | qrmaster',
    description: hubDescription,
    url: `${siteUrl}/features`,
    publisher,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: qrFeaturesArticles.map((article, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        url: `${siteUrl}/features/${article.slug}`,
        name: article.title,
      })),
    },
  }
}

function breadcrumbsSchema(article?: QRFeatureArticle) {
  const items = [
    { name: 'Home', url: `${siteUrl}/` },
    { name: 'Features', url: `${siteUrl}/features` },
  ]
  if (article) items.push({ name: article.title, url: `${siteUrl}/features/${article.slug}` })
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(({ name, url }, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name,
      item: url,
    })),
  }
}

function ArticleCard({
  article,
  onNavigateToArticle,
}: {
  article: QRFeatureArticle
  onNavigateToArticle: FeaturePageProps['onNavigateToArticle']
}) {
  const href = `/features/${article.slug}`
  return (
    <article className="feature-article-card">
      <div className="feature-article-meta">
        <span className="feature-category">{article.category}</span>
        <span><Clock3 size={14} /> {article.readTime} min read</span>
      </div>
      <h2>
        <a href={href} onClick={(event) => onNavigateToArticle(event, article.slug)}>{article.title}</a>
      </h2>
      <p>{article.description}</p>
      <a className="feature-read-link" href={href} onClick={(event) => onNavigateToArticle(event, article.slug)}>
        Read article <ArrowRight size={15} />
      </a>
    </article>
  )
}

export function FeaturesHubPage({ onNavigate, onNavigateToArticle }: FeaturePageProps) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All topics')
  const categories = useMemo(
    () => ['All topics', ...new Set(qrFeaturesArticles.map((article) => article.category))],
    [],
  )
  const filteredArticles = useMemo(() => {
    const query = search.trim().toLowerCase()
    return qrFeaturesArticles.filter((article) => {
      const matchesCategory = category === 'All topics' || article.category === category
      const searchable = [
        article.title,
        article.description,
        article.category,
        ...article.keywords,
      ].join(' ').toLowerCase()
      return matchesCategory && (!query || searchable.includes(query))
    })
  }, [category, search])

  useEffect(() => setPageMetadata({
    title: 'QR Code Features and Guides | qrmaster',
    description: hubDescription,
    url: `${siteUrl}/features`,
    type: 'website',
    keywords: ['QR code guides', 'QR code benefits', 'static vs dynamic QR code', 'QR code security'],
  }), [])

  return (
    <main className="features-page" aria-labelledby="features-title">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(hubSchema())} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(breadcrumbsSchema())} />
      <section className="features-hero">
        <div className={adsEnabled ? 'ad-hero-layout' : 'ad-hero-layout ad-hero-layout-no-ads'}>
          <div className="ad-hero-content">
            <span className="features-eyebrow"><BookOpen size={16} /> qrmaster · QR code library</span>
            <h1 id="features-title">QR Code Features and Guides</h1>
            <p>
              Clear, practical answers to common QR code questions—from the history of QR codes to static versus dynamic
              codes, everyday benefits, and safer scanning.
            </p>
            <div className="features-hero-links">
              <a href="/#builder" onClick={(event) => onNavigate(event, '/#builder', 'generator')}>
                Create a free QR code <ArrowRight size={16} />
              </a>
              <a href="/how-to-use" onClick={(event) => onNavigate(event, '/how-to-use', 'guide')}>Read the How to Use guide</a>
            </div>
          </div>
          <AdSlot slotName="features-hub" className="ad-hero-slot" />
        </div>
      </section>

      <section className="features-library" aria-labelledby="features-library-title">
        <div className="features-library-heading">
          <div>
            <span className="features-kicker">THE LIBRARY</span>
            <h2 id="features-library-title">Explore QR code topics</h2>
          </div>
          <span className="features-count">{filteredArticles.length} {filteredArticles.length === 1 ? 'article' : 'articles'}</span>
        </div>
        <div className="features-filters">
          <label className="features-search">
            <Search size={17} aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search QR code guides"
              aria-label="Search articles"
            />
          </label>
          <label className="features-category-filter">
            <span>Category</span>
            <select value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Filter by category">
              {categories.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
        </div>
        {filteredArticles.length ? (
          <div className="features-article-grid">
            {filteredArticles.map((article) => (
              <ArticleCard key={article.slug} article={article} onNavigateToArticle={onNavigateToArticle} />
            ))}
          </div>
        ) : (
          <p className="features-empty-state">No articles match that search. Try another term or choose “All topics.”</p>
        )}
      </section>

      <section className="features-footer-cta" aria-label="Create a QR code">
        <div>
          <span className="features-kicker">READY TO MAKE ONE?</span>
          <h2>Create and check a QR code in your browser</h2>
          <p>Choose a content type, customize the design, and export a PNG, SVG, or WebP.</p>
        </div>
        <a href="/#builder" onClick={(event) => onNavigate(event, '/#builder', 'generator')}>
          Open qrmaster <ArrowRight size={16} />
        </a>
      </section>
    </main>
  )
}

function articleSchema(article: QRFeatureArticle) {
  const articleUrl = `${siteUrl}/features/${article.slug}`
  const wordCount = article.sections.reduce(
    (count, section) => count
      + section.heading.split(/\s+/).length
      + section.paragraphs.join(' ').split(/\s+/).length
      + (section.bullets?.join(' ').split(/\s+/).length ?? 0),
    0,
  )
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${articleUrl}#article`,
    headline: article.title,
    description: article.description,
    image: socialImage,
    mainEntityOfPage: { '@type': 'WebPage', '@id': articleUrl },
    url: articleUrl,
    publisher,
    author: publisher,
    articleSection: article.category,
    keywords: article.keywords.join(', '),
    wordCount,
    timeRequired: `PT${article.readTime}M`,
    inLanguage: 'en',
  }
}

function ArticleBreadcrumbs({
  article,
  onNavigate,
}: {
  article?: QRFeatureArticle
  onNavigate: FeaturePageNavigation['onNavigate']
}) {
  return (
    <nav className="feature-breadcrumbs" aria-label="Breadcrumb">
      <ol>
        <li><a href="/" onClick={(event) => onNavigate(event, '/', 'generator')}>Home</a></li>
        <li><a href="/features" onClick={(event) => onNavigate(event, '/features', 'features')}>Features</a></li>
        {article && <li aria-current="page">{article.title}</li>}
      </ol>
    </nav>
  )
}

export function FeatureArticlePage({
  slug,
  onNavigate,
  onNavigateToArticle,
}: FeaturePageProps & { slug: string }) {
  const article = getQRFeatureArticle(slug)
  const articleUrl = `${siteUrl}/features/${slug}`

  useEffect(() => setPageMetadata(article
    ? {
        title: `${article.title} | qrmaster`,
        description: article.description,
        url: articleUrl,
        type: 'article',
        keywords: article.keywords,
      }
    : {
        title: 'Article Not Found | qrmaster',
        description: 'This qrmaster QR code article could not be found.',
        url: articleUrl,
        type: 'website',
        robots: 'noindex,follow',
      }), [article, articleUrl])

  if (!article) {
    return (
      <main className="features-page feature-not-found">
        <ArticleBreadcrumbs onNavigate={onNavigate} />
        <section className="features-hero">
          <span className="features-eyebrow"><BookOpen size={16} /> qrmaster · QR code library</span>
          <h1>Article not found</h1>
          <p>That QR code guide is unavailable. Browse the published articles or return to the QR code generator.</p>
          <div className="features-hero-links">
            <a href="/features" onClick={(event) => onNavigate(event, '/features', 'features')}>Browse Features</a>
            <a href="/#builder" onClick={(event) => onNavigate(event, '/#builder', 'generator')}>Open qrmaster</a>
          </div>
        </section>
      </main>
    )
  }

  const relatedArticles = article.relatedSlugs
    .map((relatedSlug) => getQRFeatureArticle(relatedSlug))
    .filter((related): related is QRFeatureArticle => Boolean(related))

  return (
    <main className="features-page feature-detail-page" aria-labelledby="article-title">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(articleSchema(article))} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(breadcrumbsSchema(article))} />
      <ArticleBreadcrumbs article={article} onNavigate={onNavigate} />
      <article className="feature-article">
        <header className="feature-article-header">
          <div className="feature-article-meta">
            <span className="feature-category">{article.category}</span>
            <span><Clock3 size={14} /> {article.readTime} min read</span>
          </div>
          <h1 id="article-title">{article.title}</h1>
          <p className="feature-article-lede">{article.description}</p>
          <div className="feature-keywords" aria-label="Article topics">
            {article.keywords.map((keyword) => <span key={keyword}>{keyword}</span>)}
          </div>
        </header>

        <aside className="feature-takeaways" aria-labelledby="takeaways-title">
          <h2 id="takeaways-title">Key Takeaways</h2>
          <ul>{article.keyTakeaways.map((takeaway) => <li key={takeaway}>{takeaway}</li>)}</ul>
        </aside>
        <AdSlot slotName="feature-article-takeaways" className="in-page-ad-slot" />

        <div className="feature-article-body">
          {article.sections.map((section, index) => (
            <section key={section.heading} aria-labelledby={`article-section-${index}`}>
              <h2 id={`article-section-${index}`}>{section.heading}</h2>
              {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              {section.bullets && (
                <ul>{section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
              )}
            </section>
          ))}
        </div>

        <nav className="feature-article-links" aria-label="More QR code resources">
          <a href="/how-to-use" onClick={(event) => onNavigate(event, '/how-to-use', 'guide')}>
            <ArrowLeft size={15} /> How to Use qrmaster
          </a>
          <a href="/#builder" onClick={(event) => onNavigate(event, '/#builder', 'generator')}>
            Create a free QR code <ArrowRight size={15} />
          </a>
        </nav>
      </article>

      <AdSlot slotName="feature-article-related" className="in-page-ad-slot" />
      <section className="feature-related" aria-labelledby="related-title">
        <div className="features-library-heading">
          <div>
            <span className="features-kicker">KEEP EXPLORING</span>
            <h2 id="related-title">Related Articles</h2>
          </div>
          <a href="/features" onClick={(event) => onNavigate(event, '/features', 'features')}>All Features <ArrowRight size={15} /></a>
        </div>
        <div className="features-article-grid">
          {relatedArticles.map((related) => (
            <ArticleCard key={related.slug} article={related} onNavigateToArticle={onNavigateToArticle} />
          ))}
        </div>
      </section>
    </main>
  )
}
