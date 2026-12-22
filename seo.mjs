// Single source of truth for SEO: site address, page titles/descriptions,
// canonical + language URLs and structured data.
// Used by app.js (browser), scripts/prerender.mjs (build) and server/ (Cloudflare).

// If the domain ever changes, change ONLY this line and rebuild.
export const SITE_URL = 'https://asasjepun.my';

// Malay lives at /..., English at /en/...
export const PAGES = {
  'home': {
    my: ['Belajar Bahasa Jepun dari Kosong untuk Pemula | AsasJepun', 'Belajar bahasa Jepun percuma dari kosong dalam Bahasa Melayu. Carta hiragana & katakana dengan audio, asas kanji, panduan JLPT dan laluan pembelajaran lengkap.'],
    en: ['Learn Japanese from Scratch: Free Beginner Guide | AsasJepun', 'Learn Japanese for free, step by step. Hiragana and katakana charts with audio, kanji basics, a JLPT guide and a complete roadmap for beginners.'],
  },
  'introduction': {
    my: ['Pengenalan Bahasa Jepun: Asas untuk Pemula | AsasJepun', 'Baru nak mula belajar bahasa Jepun? Fahami sistem tulisan, sebutan dan bagaimana bahasa Jepun berfungsi sebelum anda melangkah lebih jauh.'],
    en: ['Introduction to Japanese: The Basics for Beginners | AsasJepun', 'New to Japanese? Understand the writing systems, pronunciation and how the language works before you go further.'],
  },
  'introduction/jlpt': {
    my: ['Apa Itu JLPT? Tahap N5 hingga N1 Dijelaskan | AsasJepun', 'Panduan JLPT dalam Bahasa Melayu: apa itu ujian JLPT, beza tahap N5, N4, N3, N2 dan N1, serta bahagian yang diuji.'],
    en: ['What Is the JLPT? Levels N5 to N1 Explained | AsasJepun', 'A clear guide to the Japanese Language Proficiency Test: what it is, how levels N5 to N1 differ and what each section tests.'],
  },
  'kana': {
    my: ['Carta Hiragana & Katakana dengan Audio | AsasJepun', 'Carta huruf Jepun hiragana dan katakana yang lengkap dengan romaji. Klik mana-mana huruf untuk dengar sebutannya.'],
    en: ['Hiragana & Katakana Charts with Audio | AsasJepun', 'Complete hiragana and katakana charts with romaji. Click any character to hear how it is pronounced.'],
  },
  'kana/long-vowel': {
    my: ['Vokal Panjang Bahasa Jepun (Chouon) | AsasJepun', 'Belajar vokal panjang dalam hiragana dan katakana, dengan contoh audio seperti obasan dan obaasan supaya anda tak tersalah sebut.'],
    en: ['Japanese Long Vowels (Chouon) Explained | AsasJepun', 'How long vowels work in hiragana and katakana, with audio examples such as obasan and obaasan.'],
  },
  'kana/tenten-maru': {
    my: ['Tenten & Maru: Dakuten dan Handakuten | AsasJepun', 'Fahami tenten (dakuten) dan maru (handakuten): bagaimana tanda kecil menukar bunyi hiragana dan katakana, lengkap dengan audio.'],
    en: ['Tenten & Maru: Dakuten and Handakuten | AsasJepun', 'How the small tenten (dakuten) and maru (handakuten) marks change hiragana and katakana sounds, with audio.'],
  },
  'kana/small-characters': {
    my: ['Kana Kecil: Sokuon っ dan Youon ゃゅょ | AsasJepun', 'Belajar kana kecil bahasa Jepun: sokuon (っ), youon (ゃ, ゅ, ょ) dan katakana kecil untuk perkataan asing.'],
    en: ['Small Kana: Sokuon っ and Youon ゃゅょ | AsasJepun', 'Learn the small kana: sokuon (っ), youon (ゃ, ゅ, ょ) and small katakana for foreign words.'],
  },
  'kanji-rules': {
    my: ['Belajar Kanji: Onyomi, Kunyomi & Furigana | AsasJepun', 'Apa itu kanji dan cara menghafalnya. Beza onyomi dan kunyomi, furigana, kanji yang serupa dan tips memorisasi untuk pemula.'],
    en: ['Learn Kanji: Onyomi, Kunyomi & Furigana | AsasJepun', 'What kanji is and how to remember it: onyomi vs kunyomi, furigana, lookalike kanji and memory tips for beginners.'],
  },
  'kanji/radical': {
    my: ['Radikal Kanji (Bushu) dan Maknanya | AsasJepun', 'Senarai radikal kanji yang biasa berserta makna dan contoh. Kenal radikal supaya kanji lebih mudah diingat.'],
    en: ['Kanji Radicals (Bushu) and Their Meanings | AsasJepun', 'Common kanji radicals with meanings and examples. Learn the building blocks that make kanji easier to remember.'],
  },
  'kanji/stroke-order': {
    my: ['Susunan Strok Kanji: Peraturan Asas | AsasJepun', 'Peraturan asas susunan strok kanji berserta contoh bergambar, supaya tulisan anda kemas dan betul.'],
    en: ['Kanji Stroke Order: The Basic Rules | AsasJepun', 'The basic rules of kanji stroke order with illustrated examples, so you write each character correctly.'],
  },
  'kanji/kanji-names': {
    my: ['Kanji dalam Nama Jepun | AsasJepun', 'Kenapa bacaan nama Jepun susah diteka? Kenali kanji jinmeiyou dan contoh nama Jepun yang biasa bersama maksudnya.'],
    en: ['Kanji in Japanese Names | AsasJepun', 'Why are Japanese names so hard to read? Meet jinmeiyou kanji and common Japanese names with their meanings.'],
  },
  'self-study': {
    my: ['Cara Belajar Bahasa Jepun Sendiri | AsasJepun', 'Panduan belajar bahasa Jepun sendiri di rumah: prinsip teras, rutin harian dan tips supaya anda kekal konsisten.'],
    en: ['How to Learn Japanese by Yourself | AsasJepun', 'A practical guide to self-studying Japanese at home: core principles, a daily routine and tips for staying consistent.'],
  },
  'self-study/anki': {
    my: ['Cara Guna Anki untuk Vocab Bahasa Jepun | AsasJepun', 'Cara guna Anki dan mining vocab untuk menghafal kosa kata bahasa Jepun dengan teknik ulangan berjarak (SRS).'],
    en: ['How to Use Anki for Japanese Vocabulary | AsasJepun', 'How to use Anki and vocabulary mining to remember Japanese words with spaced repetition (SRS).'],
  },
  'self-study/immersion': {
    my: ['Belajar Bahasa Jepun dengan Anime & Immersion | AsasJepun', 'Belajar bahasa Jepun secara semula jadi melalui input yang boleh difahami: anime, drama, podcast dan bahan bacaan.'],
    en: ['Learn Japanese with Anime & Immersion | AsasJepun', 'Learn Japanese naturally through comprehensible input: anime, drama, podcasts and reading material.'],
  },
  'self-study/ai': {
    my: ['Belajar Bahasa Jepun dengan AI | AsasJepun', 'Cara guna AI seperti ChatGPT untuk belajar bahasa Jepun, dengan contoh prompt yang boleh terus disalin.'],
    en: ['Learn Japanese with AI | AsasJepun', 'How to use AI tools such as ChatGPT to study Japanese, with prompts you can copy straight away.'],
  },
  'roadmap': {
    my: ['Roadmap Belajar Bahasa Jepun: Kosong ke N1 | AsasJepun', 'Laluan pembelajaran bahasa Jepun langkah demi langkah, dari hiragana hingga JLPT N1, dengan anggaran masa untuk setiap fasa.'],
    en: ['Japanese Learning Roadmap: Zero to N1 | AsasJepun', 'A step-by-step Japanese roadmap from hiragana to JLPT N1, with an estimated time for every phase.'],
  },
  'kelas': {
    my: ['Kelas Bahasa Jepun Online: 1-on-1 & Berkumpulan | AsasJepun', 'Kelas bahasa Jepun online dengan Uthman untuk pemula di Malaysia. 1-on-1 RM200 atau berkumpulan RM150 sebulan, 4 kelas sebulan melalui Google Meet.'],
    en: ['Online Japanese Classes in Malaysia: 1-on-1 & Group | AsasJepun', 'Online Japanese classes with Uthman for beginners in Malaysia. 1-on-1 for RM200 or group for RM150 a month, with 4 classes a month on Google Meet.'],
  },
  'resources': {
    my: ['Sumber Belajar Bahasa Jepun Terbaik | AsasJepun', 'Kamus, apps, deck Anki, podcast, website dan channel YouTube pilihan untuk belajar bahasa Jepun.'],
    en: ['Best Resources to Learn Japanese | AsasJepun', 'Hand-picked dictionaries, apps, Anki tools, podcasts, websites and YouTube channels for learning Japanese.'],
  },
  'blog': {
    my: ['Blog Bahasa & Budaya Jepun | AsasJepun', 'Artikel tentang pembelajaran bahasa Jepun dan budaya Jepun untuk pelajar Malaysia.'],
    en: ['Japanese Language & Culture Blog | AsasJepun', 'Articles about learning Japanese and Japanese culture, written for Malaysian learners.'],
  },
  'about': {
    my: ['Tentang AsasJepun', 'Kenali AsasJepun dan Uthman, pengasas laman belajar bahasa Jepun untuk pelajar Malaysia.'],
    en: ['About AsasJepun', 'Meet AsasJepun and Uthman, the founder of this Japanese learning site for Malaysians.'],
  },
  'privacy-policy': {
    my: ['Dasar Privasi | AsasJepun', 'Dasar privasi laman web AsasJepun.'],
    en: ['Privacy Policy | AsasJepun', 'Privacy policy for the AsasJepun website.'],
  },
  'terms': {
    my: ['Terma & Syarat | AsasJepun', 'Terma dan syarat penggunaan laman web AsasJepun.'],
    en: ['Terms & Conditions | AsasJepun', 'Terms and conditions for using the AsasJepun website.'],
  },
};

// Pages you share by link only: they work, but stay out of Google and the sitemap
export const UNLISTED = {
  'feedback': {
    my: ['Maklum Balas Kelas | AsasJepun', 'Borang maklum balas untuk pelajar yang sudah tamat kelas bahasa Jepun dengan Uthman.'],
    en: ['Class Feedback | AsasJepun', 'Feedback form for students who have finished their Japanese class with Uthman.'],
  },
};

const PRIVATE = /^\/(admin|new-post|api)(\/|$)/;
export const htmlLang = lang => (lang === 'en' ? 'en' : 'ms');
export const langFromPath = path => (/^\/en(\/|$)/.test(path) ? 'en' : 'my');
export const stripLang = path => path.replace(/^\/en(?=\/|$)/, '') || '/';

// "/kana" -> "/en/kana" in English. Admin pages, the API and files keep one address.
export function localizePath(path, lang) {
  const [, name, rest] = stripLang(path).match(/^([^?#]*)(.*)$/);
  if (PRIVATE.test(name) || /\.\w+$/.test(name) || lang !== 'en') return name + rest;
  return (name === '/' ? '/en' : '/en' + name) + rest;
}

export function routeFromPath(pathname) {
  const path = stripLang(pathname).replace(/\/$/, '');
  return !path || path === '/home' ? 'home' : path.slice(1);
}

export const pageUrl = (route, lang) =>
  SITE_URL + localizePath(route === 'home' ? '/' : '/' + route, lang);

export function pageMeta(route, lang, post = null) {
  const isPost = /^(blog|culture)\/./.test(route);
  const key = route === 'culture' ? 'blog' : route;
  const page = PAGES[key];
  const indexable = Boolean(page || post);
  const path = isPost ? route.replace(/^culture\//, 'blog/') : key;
  let [title, description] = (page || UNLISTED[key] || PAGES[isPost ? 'blog' : 'home'])[lang];
  if (post) {
    title = `${post.title} | AsasJepun`;
    description = post.excerpt || description;
  } else if (PRIVATE.test('/' + route)) {
    title = 'Admin | AsasJepun';
  } else if (!page && !UNLISTED[key] && !isPost) {
    title = lang === 'en' ? 'Page not found | AsasJepun' : 'Halaman tidak dijumpai | AsasJepun';
  }
  return {
    title, description, indexable,
    lang: htmlLang(lang),
    canonical: pageUrl(path, lang),
    alternates: { ms: pageUrl(path, 'my'), en: pageUrl(path, 'en') },
    image: `${SITE_URL}/og-image-${lang}.png`,
    type: post ? 'article' : 'website',
    jsonLd: indexable ? structuredData(path, lang, title, description, post) : null,
  };
}

function structuredData(route, lang, title, description, post) {
  const org = {
    '@type': 'Organization', '@id': SITE_URL + '/#org', name: 'AsasJepun', url: SITE_URL + '/',
    logo: SITE_URL + '/logo.png',
    sameAs: ['https://www.threads.com/@uthmannn_', 'https://linktr.ee/uthmannn_', 'https://ko-fi.com/uthmannn_'],
  };
  const url = pageUrl(route, lang);
  if (route === 'home') {
    return { '@context': 'https://schema.org', '@type': 'WebSite', name: 'AsasJepun', url, description, inLanguage: htmlLang(lang), publisher: org };
  }
  const name = s => s.split(' | ')[0];
  const crumbs = [[lang === 'en' ? 'Home' : 'Laman Utama', pageUrl('home', lang)]];
  const parentKey = { kanji: 'kanji-rules' }[route.split('/')[0]] || route.split('/')[0];
  if (route.includes('/') && PAGES[parentKey]) crumbs.push([name(PAGES[parentKey][lang][0]), pageUrl(parentKey, lang)]);
  crumbs.push([name(title), url]);
  const graph = [{
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map(([n, item], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item })),
  }];
  if (route === 'kelas') {
    const offer = (name, price) => ({ '@type': 'Offer', name, price, priceCurrency: 'MYR', category: 'Subscription', url });
    graph.push({
      '@type': 'Course', name: name(title), description, url, provider: org, inLanguage: htmlLang(lang),
      offers: [offer('1-on-1', '200'), offer(lang === 'en' ? 'Group' : 'Berkumpulan', '150')],
      hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'Online', instructor: { '@type': 'Person', name: 'Uthman' } },
    });
  }
  if (post) {
    graph.push({
      '@type': 'BlogPosting', headline: post.title, description, url, inLanguage: htmlLang(lang),
      ...(post.publishDate && { datePublished: post.publishDate }),
      ...(post.updatedAt && { dateModified: String(post.updatedAt).slice(0, 10) }),
      author: post.author && post.author !== 'Admin' ? { '@type': 'Person', name: post.author } : org,
      publisher: org,
    });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Everything between the SEO markers in index.html
export function headHtml(m) {
  const tag = (attr, name, content) => `<meta ${attr}="${name}" content="${esc(content)}" data-seo>`;
  return [
    `<title data-seo>${esc(m.title)}</title>`,
    tag('name', 'description', m.description),
    ...(m.indexable ? [
      `<link rel="canonical" href="${esc(m.canonical)}" data-seo>`,
      `<link rel="alternate" hreflang="ms" href="${esc(m.alternates.ms)}" data-seo>`,
      `<link rel="alternate" hreflang="en" href="${esc(m.alternates.en)}" data-seo>`,
      `<link rel="alternate" hreflang="x-default" href="${esc(m.alternates.ms)}" data-seo>`,
    ] : [tag('name', 'robots', 'noindex')]),
    tag('property', 'og:type', m.type),
    tag('property', 'og:site_name', 'AsasJepun'),
    tag('property', 'og:locale', m.lang === 'en' ? 'en_US' : 'ms_MY'),
    tag('property', 'og:title', m.title),
    tag('property', 'og:description', m.description),
    ...(m.indexable ? [tag('property', 'og:url', m.canonical)] : []),
    tag('property', 'og:image', m.image),
    tag('property', 'og:image:width', '1200'),
    tag('property', 'og:image:height', '630'),
    tag('name', 'twitter:card', 'summary_large_image'),
    ...(m.jsonLd ? [`<script type="application/ld+json" data-seo>${JSON.stringify(m.jsonLd).replace(/</g, '\\u003c')}</script>`] : []),
  ].join('\n    ');
}

// Browser: swap the tags after an in-app navigation
export function applyMeta(doc, meta) {
  doc.head.querySelectorAll('[data-seo]').forEach(el => el.remove());
  doc.head.insertAdjacentHTML('beforeend', headHtml(meta));
}

export function sitemapXml(entries) {
  const urls = entries.flatMap(({ route, lastmod }) => ['my', 'en'].map(lang => `  <url>
    <loc>${esc(pageUrl(route, lang))}</loc>${lastmod ? `\n    <lastmod>${esc(lastmod)}</lastmod>` : ''}
    <xhtml:link rel="alternate" hreflang="ms" href="${esc(pageUrl(route, 'my'))}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${esc(pageUrl(route, 'en'))}"/>
  </url>`));
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`;
}
