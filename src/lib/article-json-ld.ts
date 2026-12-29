import { languages, type Lang } from '@/lib/languages';
import { appName, blogAuthor } from '@/lib/shared';
import { absoluteUrl, siteUrl } from '@/lib/site-url';

interface ArticleInfo {
  /** Google reads these types, but not `TechArticle`: https://developers.google.com/search/docs/appearance/structured-data/article */
  type: 'Article' | 'BlogPosting';
  lang: Lang;
  title: string;
  description?: string;
  path: string;
  image: string;
  datePublished?: Date;
  dateModified?: Date;
}

export function getArticleJsonLd({ type, lang, title, description, path, image, datePublished, dateModified }: ArticleInfo) {
  return {
    '@type': type,
    headline: title,
    description,
    datePublished: datePublished?.toISOString(),
    dateModified: dateModified?.toISOString(),
    author: { '@type': 'Person', ...blogAuthor },
    publisher: { '@type': 'Organization', name: appName, url: siteUrl },
    image: absoluteUrl(image),
    url: absoluteUrl(path),
    inLanguage: languages[lang].tag,
  };
}
