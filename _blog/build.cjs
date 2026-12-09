const fs = require('node:fs');
const path = require('node:path');
const { marked } = require('marked');

const site = 'https://geekafterfive.com';
const name = 'Geek After Five';
const tagline = 'The technology changes. The curiosity doesn’t.';
const publish = process.argv.includes('--publish');
const assets = path.join(__dirname, '..', 'assets');
const output = publish ? path.join(__dirname, '..') : path.join(__dirname, 'dist');
const postsDir = path.join(__dirname, 'posts');
const escape = (value) => value.replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));
const posts = fs.readdirSync(postsDir).filter((file) => file.endsWith('.md')).map((file) => {
  const source = fs.readFileSync(path.join(postsDir, file), 'utf8');
  const [, metadata, body] = source.match(/^---\s*\n([\s\S]+?)\n---\s*\n([\s\S]*)$/);
  const title = metadata.match(/^title: "(.*)"$/m)[1];
  const date = metadata.match(/^date: (.+)$/m)[1];
  const day = date.slice(0, 10);
  const slug = file.slice(11, -3);
  const url = '/' + day.replaceAll('-', '/') + '/' + slug + '/';
  const cleaned = body.replace(/^<script async src="\/\/platform\.twitter\.com\/widgets\.js"[^\n]*<\/script>\n/gm, '');
  return { title, date, day, url, body: marked.parse(cleaned) };
}).sort((a, b) => b.day.localeCompare(a.day));

const [latest, older] = posts;
const about = fs.readFileSync(path.join(__dirname, 'about.md'), 'utf8').trim();

function write(file, content) {
  const destination = path.join(output, file);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.writeFileSync(destination, content);
}

function page(title, body, canonical) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${escape(tagline)}">
  <meta name="color-scheme" content="light dark">
  ${canonical ? `<link rel="canonical" href="${site}${canonical}">` : ''}
  <link rel="alternate" type="application/rss+xml" title="${name}" href="/feed.xml">
  <script>
    try {
      const saved = localStorage.getItem('gaf-theme');
      if (saved === 'light' || saved === 'dark') document.documentElement.dataset.theme = saved;
    } catch {}
  </script>
  <link rel="stylesheet" href="/assets/site.css">
  <script src="/assets/site.js" defer></script>
  <title>${escape(title)}</title>
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  <header class="site-header">
    <div class="shell topbar">
      <a class="brand" href="/">${name}</a>
      <nav aria-label="Site" class="site-nav">
        <details class="post-menu">
          <summary>Posts</summary>
          <ul>${posts.map((post) => `<li><a href="${post.url}">${escape(post.title)}</a></li>`).join('')}</ul>
        </details>
        <a href="/feed.xml">RSS</a>
        <button class="theme-toggle" type="button" aria-label="Dark mode" aria-pressed="false" title="Toggle dark mode" hidden>
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">
            <path class="moon" d="M20.8 15A9.2 9.2 0 0 1 9 3.2 9.2 9.2 0 1 0 20.8 15Z"/>
            <g class="sun"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></g>
          </svg>
        </button>
      </nav>
    </div>
  </header>
  <main id="main" class="shell" tabindex="-1">${body}</main>
  <footer class="shell site-footer"><a href="/">${name}</a><div><a href="/about/">About</a><a href="/feed.xml">RSS</a></div></footer>
</body>
</html>
`;
}

function article(post, { home = false, next } = {}) {
  const heading = home ? 'h2' : 'h1';
  const title = escape(post.title);
  const body = home ? post.body.replace(/<(\/?)(h[2-5])\b/g, (_, close, tag) => `<${close}h${Number(tag[1]) + 1}`) : post.body;
  const date = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' })
    .format(new Date(post.day + 'T12:00:00Z'));
  return `<article class="entry">
    <header class="entry-header">
      <time datetime="${post.day}">${date}</time>
      <${heading} class="entry-title">${home ? `<a href="${post.url}">${title}</a>` : title}</${heading}>
    </header>
    <div class="prose">${body}</div>
    ${next ? `<nav class="next-post" aria-label="Next article"><span>Keep reading</span><a href="${next.url}">${escape(next.title)} <span aria-hidden="true">↗</span></a></nav>` : ''}
  </article>`;
}

write('index.html', page(name, `<section class="intro" aria-labelledby="tagline">
  <h1 id="tagline">The technology changes.<br> <em>The curiosity doesn’t.</em></h1>
  <p>${escape(about.split('\n\n')[0])}</p>
  <ul class="profile-links" aria-label="About and social profiles">
    <li><a href="/about/">About me</a></li>
    <li><a class="social-link" href="https://x.com/jakerobinson" aria-label="X (Twitter)">
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.64 7.584H.47l8.6-9.835L0 1.154h7.594l5.243 6.932 6.064-6.933zm-1.29 19.492h2.039L6.488 3.24H4.3l13.31 17.405z"/></svg>
    </a></li>
    <li><a class="social-link" href="https://www.linkedin.com/in/jakerobinson" aria-label="LinkedIn">
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20.45 2H3.55C2.7 2 2 2.68 2 3.52v16.96c0 .84.7 1.52 1.55 1.52h16.9c.85 0 1.55-.68 1.55-1.52V3.52C22 2.68 21.3 2 20.45 2ZM7.93 18.74H4.96V9.19h2.97v9.55ZM6.44 7.89a1.72 1.72 0 1 1 0-3.44 1.72 1.72 0 0 1 0 3.44Zm12.31 10.85h-2.97V14.1c0-1.11-.02-2.53-1.54-2.53-1.54 0-1.78 1.2-1.78 2.45v4.72H9.49V9.19h2.86v1.31h.04a3.13 3.13 0 0 1 2.81-1.54c3 0 3.55 1.97 3.55 4.55v5.23Z"/></svg>
    </a></li>
    <li><a class="social-link" href="https://github.com/jakerobinson" aria-label="GitHub">
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48l-.01-1.86c-2.78.6-3.37-1.18-3.37-1.18-.45-1.16-1.11-1.46-1.11-1.46-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.64-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.03a9.55 9.55 0 0 1 5.01 0c1.91-1.3 2.75-1.03 2.75-1.03.55 1.38.2 2.4.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.84-2.34 4.69-4.57 4.94.36.31.68.92.68 1.85l-.01 2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"/></svg>
    </a></li>
  </ul>
</section>
${article(latest, { home: true, next: older })}`, '/'));

for (const [index, post] of posts.entries()) {
  write(post.url.slice(1) + 'index.html', page(`${post.title} · ${name}`, article(post, { next: posts[index + 1] }), post.url));
}

write('about/index.html', page(`About Jake Robinson · ${name}`,
  `<article class="entry"><h1 class="entry-title">About me</h1><div class="prose">${marked.parse(about)}</div></article>`, '/about/'));

write('404.html', page(`Page not found · ${name}`,
  '<section class="entry"><h1 class="entry-title">Page not found</h1><div class="prose"><p>This page may have been retired. The current writing is on the <a href="/">home page</a>.</p></div></section>'));

write('feed.xml', `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
  <title>${name}</title>
  <link>${site}/</link>
  <atom:link href="${site}/feed.xml" rel="self" type="application/rss+xml" />
  <description>${escape(tagline)}</description>
  ${posts.map((post) => `<item>
    <title>${escape(post.title)}</title>
    <link>${site}${post.url}</link>
    <guid>${site}${post.url}</guid>
    <pubDate>${new Date(post.date).toUTCString()}</pubDate>
    <description>${escape(post.body)}</description>
  </item>`).join('\n')}
</channel></rss>
`);
if (!publish) fs.cpSync(assets, path.join(output, 'assets'), { recursive: true });
