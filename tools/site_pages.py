"""Makes the website's page for each language, and its sitemap, so search engines find every language at its own URL.

site/index.html is the English page and the source of the others: an element's text comes from site/i18n/<code>.json
by its data-i key, an image's alt by data-alt and a meta tag's content by data-content. The block between the
<!-- seo --> marks (canonical, hreflang, og:locale, JSON-LD) is written into every page, the English one included.
Run it after changing site/index.html or site/i18n:   python tools/site_pages.py
"""
import html
import json
import re
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent / 'site'
URL = 'https://mrtinotano.github.io/Exilewright/'
# code: (html lang / hreflang, og:locale)
LANGS = {'en': ('en', 'en_US'), 'es': ('es', 'es_ES'), 'pt': ('pt', 'pt_BR'), 'fr': ('fr', 'fr_FR'),
         'de': ('de', 'de_DE'), 'ru': ('ru', 'ru_RU'), 'ja': ('ja', 'ja_JP'), 'ko': ('ko', 'ko_KR'),
         'th': ('th', 'th_TH'), 'zh': ('zh-Hant', 'zh_TW'), 'tr': ('tr', 'tr_TR')}
SEO = re.compile(r'(<!-- seo: made by tools/site_pages.py -->\n).*?(<!-- /seo -->)', re.S)


def url(code):
    return URL if code == 'en' else f'{URL}{code}/'


def seo(code, desc):
    lines = [f'<link rel="canonical" href="{url(code)}">']
    lines += [f'<link rel="alternate" hreflang="{h}" href="{url(c)}">' for c, (h, _) in LANGS.items()]
    lines.append(f'<link rel="alternate" hreflang="x-default" href="{URL}">')
    lines.append(f'<meta property="og:url" content="{url(code)}">')
    lines.append(f'<meta property="og:locale" content="{LANGS[code][1]}">')
    lines += [f'<meta property="og:locale:alternate" content="{o}">' for c, (_, o) in LANGS.items() if c != code]
    ld = {'@context': 'https://schema.org', '@type': 'SoftwareApplication', 'name': 'Exilewright',
          'url': url(code), 'description': desc, 'applicationCategory': 'GameApplication',
          'operatingSystem': 'Windows, macOS', 'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'USD'},
          'downloadUrl': 'https://github.com/mrtinotano/Exilewright/releases/latest',
          'image': URL + 'img/og.jpg', 'screenshot': URL + 'img/og.jpg', 'inLanguage': LANGS[code][0],
          'availableLanguage': [h for h, _ in LANGS.values()], 'license': 'https://opensource.org/licenses/MIT',
          'isAccessibleForFree': True}
    lines.append('<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False).replace('</', '<\\/')
                 + '</script>')
    return '\n'.join(lines) + '\n'


def page(src, code):
    d = {} if code == 'en' else json.loads((SITE / 'i18n' / f'{code}.json').read_text(encoding='utf-8'))
    s = src
    if d:
        missing = sorted(set(re.findall(r'data-(?:i|alt|content)="([^"]+)"', s)) - set(d))
        assert not missing, f'{code}.json lacks {missing}'
        # the translations are this site's own files: their <b> and <a href> go in as they are
        s = re.sub(r'(<(\w+)\b[^>]*\bdata-i="([^"]+)"[^>]*>)(.*?)(</\2>)',
                   lambda m: m[1] + d[m[3]] + m[5], s, flags=re.S)
        s = re.sub(r'<[^>]*\bdata-(alt|content)="([^"]+)"[^>]*>',
                   lambda m: re.sub(rf'(?<=\s){m[1]}="[^"]*"', lambda _: f'{m[1]}="{html.escape(d[m[2]])}"', m[0]), s)
        s = s.replace('<html lang="en">', f'<html lang="{LANGS[code][0]}">')
        s = s.replace(f'<option value="{code}">', f'<option value="{code}" selected>')
        # one folder down: the page's own files are one level up
        s = re.sub(r'\b(src|href)="(?!https?:|#|/|\.\./)([^"]+)"', r'\1="../\2"', s)
    desc = re.search(r'<meta name="description"[^>]*content="([^"]*)"', s)[1]
    return SEO.sub(lambda m: m[1] + seo(code, html.unescape(desc)) + m[2], s)


def main():
    src = (SITE / 'index.html').read_text(encoding='utf-8')
    assert SEO.search(src), 'site/index.html lacks the <!-- seo --> block'
    for code in LANGS:
        out = SITE / 'index.html' if code == 'en' else SITE / code / 'index.html'
        out.parent.mkdir(exist_ok=True)
        out.write_text(page(src, code), encoding='utf-8', newline='\n')
    alts = ''.join(f'\n    <xhtml:link rel="alternate" hreflang="{h}" href="{url(c)}"/>' for c, (h, _) in LANGS.items())
    alts += f'\n    <xhtml:link rel="alternate" hreflang="x-default" href="{URL}"/>'
    urls = ''.join(f'\n  <url>\n    <loc>{url(c)}</loc>{alts}\n  </url>' for c in LANGS)
    (SITE / 'sitemap.xml').write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" '
        f'xmlns:xhtml="http://www.w3.org/1999/xhtml">{urls}\n</urlset>\n', encoding='utf-8', newline='\n')
    # the same pages as plain text, one URL per line, which search engines also take
    (SITE / 'sitemap.txt').write_text(''.join(url(c) + '\n' for c in LANGS), encoding='utf-8', newline='\n')


if __name__ == '__main__':
    main()
