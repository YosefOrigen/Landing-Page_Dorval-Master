"""Genera las páginas derivadas del sitio a partir de public/index.html y public/propiedades.html.

Qué crea (todo dentro de public/):
  - propiedad/<id>.html           una página por propiedad (español)
  - en/index.html, en/propiedades.html, en/propiedad/<id>.html   versión en inglés
  - sitemap.xml                   con todas las direcciones y sus versiones de idioma

Uso (desde la carpeta del repositorio):  python scripts/generar-paginas.py
Volver a ejecutarlo cada vez que se cambie index.html o propiedades.html.
Las páginas generadas no se editan a mano: se sobrescriben.
"""
import html
import json
import re
from pathlib import Path

SITE = 'https://dorvalmasterrd.com'
PUB = Path(__file__).resolve().parent.parent / 'public'
MARK = '<!-- Página generada por scripts/generar-paginas.py: no editar a mano. -->'

META = {
    'index': {
        'es': ('Dorval Master Services Group SRL | Inmobiliaria y consultoría',
               'Dorval Master Services Group SRL integra desarrollo inmobiliario, administración de activos y consultoría empresarial.'),
        'en': ('Dorval Master Services Group SRL | Real estate and business consulting',
               'Dorval Master Services Group SRL brings together real estate development, asset management and business consulting in the Dominican Republic.'),
    },
    'propiedades': {
        'es': ('Propiedades | Dorval Master Services Group SRL',
               'Explora casas, villas y terrenos disponibles de Dorval Master Services Group.'),
        'en': ('Properties | Dorval Master Services Group SRL',
               'Explore houses, villas and land available from Dorval Master Services Group in the Dominican Republic.'),
    },
}


def read(name):
    return (PUB / name).read_text(encoding='utf8')


def write(rel, text):
    path = PUB / rel
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding='utf8', newline='\n')


def url_for(page, lang):
    """Dirección pública (bonita) de cada página."""
    base = '/en' if lang == 'en' else ''
    if page == 'index':
        return SITE + (base + '/' if base else '/')
    if page == 'propiedades':
        return SITE + base + '/propiedades'
    return SITE + base + '/propiedad/' + page


def text_of(fragment):
    return html.unescape(re.sub(r'<[^>]+>', ' ', fragment)).split() and ' '.join(html.unescape(re.sub(r'<[^>]+>', ' ', fragment)).split()) or ''


def bilingual(fragment, lang):
    """Devuelve el texto de un elemento con data-es/data-en en el idioma pedido."""
    m = re.search(r'data-es="([^"]*)"\s+data-en="([^"]*)"', fragment)
    if not m:
        return text_of(fragment)
    return text_of(m.group(1) if lang == 'es' else m.group(2))


def to_root_paths(doc):
    """Convierte rutas relativas (styles.css, images/…) en absolutas (/styles.css) para páginas en subcarpetas."""
    def fix(url):
        u = url.strip()
        if not u or re.match(r'^(https?:|mailto:|tel:|data:|#|/|javascript:)', u):
            return url
        u = re.sub(r'^index\.html', '/', u)
        u = u.replace('//#', '/#')
        if u.startswith('propiedades.html'):
            return '/propiedades' + u[len('propiedades.html'):]
        return u if u.startswith('/') else '/' + u

    def attr(m):
        name, val = m.group(1), m.group(2)
        if name == 'srcset':
            parts = [p.strip() for p in val.split(',')]
            val = ', '.join(fix(p.split(' ')[0]) + (' ' + ' '.join(p.split(' ')[1:]) if ' ' in p else '') for p in parts)
            return f'{name}="{val}"'
        return f'{name}="{fix(val)}"'

    return re.sub(r'\b(src|href|srcset|poster)="([^"]*)"', attr, doc)


def set_head(doc, page, lang, title, desc, image=None, extra_head=''):
    doc = re.sub(r'<html lang="[^"]*"', f'<html lang="{lang}"', doc, count=1)
    doc = re.sub(r'<title>.*?</title>', f'<title>{html.escape(title, quote=False)}</title>', doc, count=1, flags=re.S)
    doc = re.sub(r'(<meta name="description" content=")[^"]*', lambda m: m.group(1) + html.escape(desc), doc, count=1)
    doc = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m.group(1) + html.escape(title), doc, count=1)
    doc = re.sub(r'(<meta property="og:description" content=")[^"]*', lambda m: m.group(1) + html.escape(desc), doc, count=1)
    doc = re.sub(r'(<meta property="og:url" content=")[^"]*', lambda m: m.group(1) + url_for(page, lang), doc, count=1)
    doc = re.sub(r'(<link rel="canonical" href=")[^"]*', lambda m: m.group(1) + url_for(page, lang), doc, count=1)
    doc = re.sub(r'(<meta property="og:locale" content=")[^"]*', lambda m: m.group(1) + ('en_US' if lang == 'en' else 'es_DO'), doc, count=1)
    if image:
        doc = re.sub(r'(<meta property="og:image" content=")[^"]*', lambda m: m.group(1) + image, doc, count=1)
        doc = re.sub(r'\s*<meta property="og:image:(width|height)" content="[^"]*">', '', doc)
    doc = add_alternates(doc, page)
    if extra_head:
        doc = doc.replace('</head>', extra_head + '\n</head>', 1)
    return doc


def add_alternates(doc, page):
    doc = re.sub(r'\s*<link rel="alternate" hreflang="[^"]*" href="[^"]*">', '', doc)
    links = (f'\n  <link rel="alternate" hreflang="es" href="{url_for(page, "es")}">'
             f'\n  <link rel="alternate" hreflang="en" href="{url_for(page, "en")}">'
             f'\n  <link rel="alternate" hreflang="x-default" href="{url_for(page, "es")}">')
    return re.sub(r'(<link rel="canonical" href="[^"]*">)', lambda m: m.group(1) + links, doc, count=1)


def translate(doc):
    """Pone en el HTML el texto inglés de cada elemento bilingüe y los textos accesibles."""
    def swap(m):
        tag, es, en = m.group(1), m.group(2), m.group(3)
        return tag + en

    # Contenido: la etiqueta de apertura con data-es/data-en va seguida de su texto en español.
    pattern = re.compile(r'(<[a-zA-Z0-9]+\b[^>]*?data-es="([^"]*)"\s+data-en="([^"]*)"[^>]*>)')
    out, pos = [], 0
    for m in pattern.finditer(doc):
        out.append(doc[pos:m.end()])
        es, en = m.group(2), m.group(3)
        rest = doc[m.end():]
        if rest.startswith(es):
            out.append(en)
            pos = m.end() + len(es)
        else:
            pos = m.end()
    out.append(doc[pos:])
    doc = ''.join(out)
    doc = re.sub(r'aria-label="[^"]*"(\s+data-label-es="[^"]*"\s+data-label-en="([^"]*)")',
                 lambda m: f'aria-label="{m.group(2)}"' + m.group(1), doc)
    doc = re.sub(r'(data-label-es="[^"]*"\s+data-label-en="([^"]*)"[^>]*?)aria-label="[^"]*"',
                 lambda m: m.group(1) + f'aria-label="{m.group(2)}"', doc)
    doc = doc.replace('<span class="active">ES</span><i></i><span>EN</span>', '<span>ES</span><i></i><span class="active">EN</span>')
    doc = doc.replace('title="Switch language to English"', 'title="Cambiar idioma a español"')
    doc = doc.replace('aria-label="Navegación principal"', 'aria-label="Main navigation"')
    doc = doc.replace('aria-label="Abrir menú"', 'aria-label="Open menu"')
    doc = doc.replace('aria-label="Dorval, inicio"', 'aria-label="Dorval, home"')
    # El script de la página termina de ajustar mensajes de WhatsApp y textos dinámicos al cargar.
    doc = doc.replace('<script src="/mejoras.js" defer></script>',
                      '<script>document.addEventListener("DOMContentLoaded",function(){if(typeof setLanguage==="function")setLanguage("en")})</script>\n  <script src="/mejoras.js" defer></script>', 1)
    return doc


def english_links(doc):
    """Enlaces internos de una página inglesa apuntan a la versión inglesa."""
    doc = re.sub(r'href="/(#[^"]*)?"', lambda m: f'href="/en/{m.group(1) or ""}"', doc)
    doc = re.sub(r'href="/propiedades(#[^"]*)?"', lambda m: f'href="/en/propiedades{m.group(1) or ""}"', doc)
    doc = re.sub(r'href="/propiedad/', 'href="/en/propiedad/', doc)
    return doc


def properties(src):
    items = []
    for m in re.finditer(r'<article class="featured-property catalog-entry" id="([^"]+)">(.*?)</article>', src, re.S):
        pid, body = m.group(1), m.group(2)
        h3 = re.search(r'<h3[^>]*>.*?</h3>', body, re.S).group(0)
        loc = re.search(r'<p class="property-location"[^>]*>.*?</p>', body, re.S)
        intro = re.search(r'<p class="property-intro"[^>]*>.*?</p>', body, re.S)
        price = re.search(r'<p class="property-price"><strong>(.*?)</strong>', body, re.S)
        img = re.search(r'<img[^>]*src="([^"]+)"', body)
        items.append({
            'id': pid, 'article': m.group(0),
            'title': {l: bilingual(h3, l) for l in ('es', 'en')},
            'location': {l: (bilingual(loc.group(0), l) if loc else '') for l in ('es', 'en')},
            'intro': {l: (bilingual(intro.group(0), l) if intro else '') for l in ('es', 'en')},
            'price': text_of(price.group(1)) if price else '',
            'image': img.group(1) if img else 'og-image.jpg',
        })
    return items


def og_image(path):
    """Para compartir se prefiere la foto JPEG original; si no existe, la WebP."""
    p = path.lstrip('/')
    stem = re.sub(r'-(480|960|1600)\.webp$', '', p)
    for ext in ('.jpg', '.jpeg', '.png', '.JPG', '.JPEG'):
        if (PUB / (stem + ext)).exists():
            return SITE + '/' + stem + ext
    return SITE + '/' + p


def property_page(src, prop, others):
    pid = prop['id']
    article = prop['article']
    article = re.sub(r'\s*<a class="property-link"[^>]*>.*?</a>', '', article, flags=re.S)
    article = re.sub(r'<h3(\b[^>]*)>(.*?)</h3>', r'<h1\1>\2</h1>', article, count=1, flags=re.S)
    article = article.replace('<details', '<details open', 1) if '<details open' not in article else article
    def card(o):
        return (f'<li><a href="/propiedad/{o["id"]}"><img src="{o["image"]}" alt="" loading="lazy" width="480" height="300">'
                f'<span data-es="{html.escape(o["title"]["es"])}" data-en="{html.escape(o["title"]["en"])}">{html.escape(o["title"]["es"])}</span>'
                f'<small>{html.escape(o["price"])}</small></a></li>')
    section = (
        '<section class="projects section-wrap property-catalog" id="listado">\n'
        '      <nav class="breadcrumb" aria-label="Ruta" data-label-es="Ruta" data-label-en="Breadcrumb">'
        '<a href="index.html" data-es="Inicio" data-en="Home">Inicio</a><span aria-hidden="true">›</span>'
        '<a href="propiedades.html" data-es="Propiedades" data-en="Properties">Propiedades</a><span aria-hidden="true">›</span>'
        f'<span aria-current="page" data-es="{html.escape(prop["title"]["es"])}" data-en="{html.escape(prop["title"]["en"])}">{html.escape(prop["title"]["es"])}</span></nav>\n'
        f'      {article}\n'
        '      <section class="other-properties" aria-labelledby="otras-title">'
        '<h2 id="otras-title" data-es="Otras propiedades" data-en="Other properties">Otras propiedades</h2>'
        f'<ul class="other-list">{"".join(card(o) for o in others)}</ul></section>\n'
        '    </section>')
    doc = re.sub(r'<section class="projects section-wrap property-catalog" id="listado">.*?(?=\s*<section class="contact-band")',
                 section, src, count=1, flags=re.S)
    doc = doc.replace('<body class="catalog-page">', '<body class="catalog-page property-page">', 1)
    return doc


def listing_ld(prop, lang):
    digits = re.sub(r'[^\d.]', '', prop['price'])
    data = {
        '@context': 'https://schema.org', '@type': 'RealEstateListing',
        'name': prop['title'][lang], 'description': prop['intro'][lang],
        'url': url_for(prop['id'], lang), 'image': og_image(prop['image']), 'inLanguage': lang,
        'provider': {'@type': 'RealEstateAgent', 'name': 'Dorval Master Services Group SRL', 'url': SITE + '/'},
    }
    if digits:
        data['offers'] = {'@type': 'Offer', 'price': digits, 'priceCurrency': 'USD'}
    if prop['location'][lang]:
        data['contentLocation'] = {'@type': 'Place', 'name': prop['location'][lang], 'address': {'@type': 'PostalAddress', 'addressCountry': 'DO'}}
    return '  <script type="application/ld+json">' + json.dumps(data, ensure_ascii=False).replace('<', '\\u003c') + '</script>'


def stamp(doc):
    return doc.replace('<head>', '<head>\n  ' + MARK, 1) if MARK not in doc else doc


def add_property_links(src, props, in_index=False):
    """Enlace "Ver ficha completa" en cada propiedad del catálogo y de la portada."""
    for p in props:
        if in_index:
            m = re.search(r'(<article class="featured-property"[^>]*>(?:(?!</article>).)*?' + re.escape('>' + html.escape(p['title']['es'], quote=False) + '</h3>') + r'(?:(?!</article>).)*?)(<p class="property-intro"[^>]*>.*?</p>)', src, re.S)
        else:
            m = re.search(r'(<article class="featured-property catalog-entry" id="' + re.escape(p['id']) + r'">(?:(?!</article>).)*?)(<p class="property-intro"[^>]*>.*?</p>)', src, re.S)
        if not m or 'class="property-link"' in src[m.start():src.find('</article>', m.start())]:
            continue
        link = (f'<a class="property-link" href="/propiedad/{p["id"]}" data-es="Ver ficha completa →" data-en="View full listing →">Ver ficha completa →</a>')
        src = src[:m.end()] + link + src[m.end():]
    return src


def sitemap(pages):
    rows = []
    for page in pages:
        alts = ''.join(f'\n    <xhtml:link rel="alternate" hreflang="{l}" href="{url_for(page, l)}"/>' for l in ('es', 'en'))
        for lang in ('es', 'en'):
            rows.append(f'  <url>\n    <loc>{url_for(page, lang)}</loc>{alts}\n  </url>')
    return ('<?xml version="1.0" encoding="UTF-8"?>\n'
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
            + '\n'.join(rows) + '\n</urlset>\n')


def main():
    index, catalog = read('index.html'), read('propiedades.html')
    props = properties(catalog)

    # Fuentes en español: enlaces a cada ficha y etiquetas de idioma.
    catalog = add_alternates(add_property_links(catalog, props), 'propiedades')
    index = add_alternates(add_property_links(index, props, in_index=True), 'index')
    write('propiedades.html', catalog)
    write('index.html', index)

    # Inglés de las dos páginas principales.
    for page, src in (('index', index), ('propiedades', catalog)):
        t, d = META[page]['en']
        doc = set_head(to_root_paths(src), page, 'en', t, d)
        write(f'en/{"index" if page == "index" else "propiedades"}.html', stamp(english_links(translate(doc))))

    # Una página por propiedad, en los dos idiomas.
    for p in props:
        others = [o for o in props if o['id'] != p['id']]
        base = to_root_paths(property_page(catalog, p, others))
        for lang in ('es', 'en'):
            title = f'{p["title"][lang]} · {p["location"][lang] or ("Dominican Republic" if lang == "en" else "República Dominicana")} | Dorval Master'
            desc = ' '.join(x for x in (p['intro'][lang], p['price'] and (('Price: ' if lang == 'en' else 'Precio: ') + p['price'])) if x)
            doc = set_head(base, p['id'], lang, title, desc[:300], og_image(p['image']), listing_ld(p, lang))
            if lang == 'en':
                doc = english_links(translate(doc))
                write(f'en/propiedad/{p["id"]}.html', stamp(doc))
            else:
                write(f'propiedad/{p["id"]}.html', stamp(doc))

    write('sitemap.xml', sitemap(['index', 'propiedades'] + [p['id'] for p in props]))
    print(f'{len(props)} propiedades · páginas generadas en es/en · sitemap con {(2 + len(props)) * 2} direcciones')


if __name__ == '__main__':
    main()
