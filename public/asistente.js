// Asistente virtual de Dorval Master.
// 1) Menús y respuestas programadas: funcionan siempre, sin límites.
// 2) Preguntas libres: las responde la IA de Cloudflare (/api/asistente). Si no hay cuota o falla,
//    el asistente vuelve al menú y ofrece WhatsApp.
// 3) Voz: escucha con el micrófono y lee las respuestas en voz alta (voz del navegador, gratis).
// Datos de propiedades y empresa: /asistente-datos.json (también los usa la IA).
(() => {
  if (window.__dorvalAsistente) return;
  window.__dorvalAsistente = true;

  const KEY_LANG = 'dorval-asistente-idioma';
  const KEY_VOZ = 'dorval-asistente-voz';
  const T = {
    es: {
      abrir: 'Abrir asistente virtual', cerrar: 'Cerrar asistente', titulo: 'Asistente Dorval Master', estado: 'En línea',
      burbuja: '¿Te ayudo a encontrar tu propiedad?',
      hola: '¡Hola! Soy el Asistente Dorval Master. Te ayudo con propiedades, precios, visitas y nuestros servicios. ¿Qué buscas?',
      cambio: 'Perfecto, seguimos en español.',
      placeholder: 'Escribe tu pregunta…', enviar: 'Enviar', microfono: 'Hablar por micrófono', escuchando: 'Te escucho…',
      vozOn: 'Desactivar voz', vozOff: 'Activar voz', idioma: 'Change to English',
      menu: { propiedades: 'Ver propiedades', presupuesto: 'Por presupuesto', zona: 'Por zona', tipo: 'Casas, villas o terrenos', alquiler: 'Alquiler', servicios: 'Servicios', visita: 'Agendar una visita', whatsapp: 'Hablar por WhatsApp', inicio: 'Menú principal' },
      listaProp: 'Estas son las propiedades disponibles. Toca una para ver los detalles:',
      presu: '¿Cuál es tu presupuesto aproximado?', p1: 'Hasta US$500,000', p2: 'US$500,000 a 3 millones', p3: 'Más de US$3 millones',
      zonaQ: '¿En qué zona te interesa?', zonas: { 'punta-cana': 'Punta Cana', 'casa-de-campo': 'Casa de Campo', 'playa-nueva-romana': 'Playa Nueva Romana', otra: 'Otras zonas' },
      tipoQ: '¿Qué tipo de propiedad buscas?', tipos: { casa: 'Casas', villa: 'Villas', terreno: 'Terrenos' },
      encontradas: (n) => n === 1 ? 'Encontré 1 propiedad:' : `Encontré ${n} propiedades:`,
      ninguna: 'Ahora mismo no tengo propiedades publicadas con ese criterio, pero un asesor puede buscar opciones para ti.',
      alquilerTxt: 'Tenemos esta villa disponible para renta a corto plazo. Las tarifas y fechas se confirman por WhatsApp:',
      precio: 'Precio', ubicacion: 'Ubicación', masDetalles: 'Más detalles', verFicha: 'Ver ficha completa', whatsapp: 'Escribir por WhatsApp',
      serviciosTxt: (e) => e,
      visitaTxt: 'Con gusto. Escríbenos por WhatsApp y coordinamos la visita en el horario que te convenga. También puedes llamar al 1809-265-0215 o escribir a Ventasdorvalmaster@gmail.com.',
      visitaMsg: 'Hola, quisiera agendar una visita a una propiedad.',
      asesorMsg: 'Hola, vengo de la web y quisiera hablar con un asesor.',
      pensando: 'Escribiendo…',
      sinIA: 'Esa pregunta la responde mejor un asesor. Escríbenos por WhatsApp y te contestamos enseguida, o elige una opción del menú.',
      otraCosa: '¿Te ayudo con algo más?',
      aviso: 'Asistente automático: confirma precios y disponibilidad con un asesor.',
      verAqui: 'Ver en esta página', similares: 'Propiedades similares', similaresTxt: 'Estas opciones se parecen:', irA: (s) => `Ir a ${s}`,
      enPagina: (n) => `¡Hola! Veo que estás mirando ${n}. Te dejo un resumen. Pregúntame lo que quieras sobre ella: precio, espacios, visitas…`,
      sugProp: [['¿Qué incluye?', 'incluye'], ['¿Se puede negociar el precio?', 'precio']], asesorConfirma: 'Un asesor te lo confirma por WhatsApp.', fotoDe: (n, i, k) => `${n}, foto ${i} de ${k}`,
      llevando: (s) => `Te llevo a ${s}.`,
    },
    en: {
      abrir: 'Open virtual assistant', cerrar: 'Close assistant', titulo: 'Dorval Master Assistant', estado: 'Online',
      burbuja: 'Can I help you find a property?',
      hola: "Hi! I'm the Dorval Master Assistant. I can help with properties, prices, viewings and our services. What are you looking for?",
      cambio: "Great, let's continue in English.",
      placeholder: 'Type your question…', enviar: 'Send', microfono: 'Speak into the microphone', escuchando: "I'm listening…",
      vozOn: 'Turn voice off', vozOff: 'Turn voice on', idioma: 'Cambiar a español',
      menu: { propiedades: 'See properties', presupuesto: 'By budget', zona: 'By area', tipo: 'Houses, villas or land', alquiler: 'Rentals', servicios: 'Services', visita: 'Schedule a viewing', whatsapp: 'Chat on WhatsApp', inicio: 'Main menu' },
      listaProp: 'These are the available properties. Tap one to see the details:',
      presu: "What's your approximate budget?", p1: 'Up to US$500,000', p2: 'US$500,000 to 3 million', p3: 'Over US$3 million',
      zonaQ: 'Which area are you interested in?', zonas: { 'punta-cana': 'Punta Cana', 'casa-de-campo': 'Casa de Campo', 'playa-nueva-romana': 'Playa Nueva Romana', otra: 'Other areas' },
      tipoQ: 'What type of property are you looking for?', tipos: { casa: 'Houses', villa: 'Villas', terreno: 'Land' },
      encontradas: (n) => n === 1 ? 'I found 1 property:' : `I found ${n} properties:`,
      ninguna: "I don't have any listed properties that match right now, but an advisor can look for options for you.",
      alquilerTxt: 'This villa is available for short-term rental. Rates and dates are confirmed on WhatsApp:',
      precio: 'Price', ubicacion: 'Location', masDetalles: 'More details', verFicha: 'See full listing', whatsapp: 'Message on WhatsApp',
      serviciosTxt: (e) => e,
      visitaTxt: "Happy to help. Message us on WhatsApp and we'll arrange the viewing at a time that suits you. You can also call 1809-265-0215 or email Ventasdorvalmaster@gmail.com.",
      visitaMsg: "Hello, I'd like to schedule a property viewing.",
      asesorMsg: "Hello, I'm coming from your website and I'd like to talk to an advisor.",
      pensando: 'Typing…',
      sinIA: 'An advisor can answer that best. Message us on WhatsApp and we will reply right away, or choose an option from the menu.',
      otraCosa: 'Anything else I can help with?',
      aviso: 'Automated assistant: please confirm prices and availability with an advisor.',
      verAqui: 'See it on this page', similares: 'Similar properties', similaresTxt: 'These options are similar:', irA: (s) => `Go to ${s}`,
      enPagina: (n) => `Hi! I see you're looking at ${n}. Here's a summary. Ask me anything about it: price, spaces, viewings…`,
      sugProp: [['What does it include?', 'incluye'], ['Is the price negotiable?', 'precio']], asesorConfirma: 'An advisor will confirm it on WhatsApp.', fotoDe: (n, i, k) => `${n}, photo ${i} of ${k}`,
      llevando: (s) => `Taking you to ${s}.`,
    },
  };

  let lang = (() => { try { const s = localStorage.getItem(KEY_LANG); if (s === 'es' || s === 'en') return s; } catch (e) {} return document.documentElement.lang === 'en' ? 'en' : 'es'; })();
  let voz = (() => { try { return localStorage.getItem(KEY_VOZ) !== 'off'; } catch (e) { return true; } })();
  let datos = null;
  let historial = []; // para la IA: [{role, content}]
  let abierto = false;
  let iniciado = false;
  let ocupado = false;
  let ultima = null; // última propiedad mostrada (contexto para la IA)

  const t = () => T[lang];
  const wa = (msg) => `https://wa.me/${(datos && datos.empresa.whatsapp) || '18092650215'}?text=${encodeURIComponent(msg)}`;
  const ficha = (p) => (lang === 'en' ? '/en' : '') + '/propiedad/' + p.id;
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

  // ---------- Interfaz ----------
  const css = document.createElement('link');
  css.rel = 'stylesheet'; css.href = '/asistente.css';
  document.head.appendChild(css);

  const el = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
  const icon = (path) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
  const I = {
    close: 'M6 6l12 12M18 6 6 18',
    send: 'M3 20.5 21 12 3 3.5l2.5 7.2L14 12l-8.5 1.3Z',
    mic: 'M12 15a3.5 3.5 0 0 0 3.5-3.5v-5a3.5 3.5 0 0 0-7 0v5A3.5 3.5 0 0 0 12 15Zm6-3.5a6 6 0 0 1-12 0M12 17.5V21m-3.5 0h7',
    vozOn: 'M4 9v6h4l5 4V5L8 9Zm12.5-1.5a6 6 0 0 1 0 9M15 10a2.5 2.5 0 0 1 0 4',
    vozOff: 'M4 9v6h4l5 4V5L8 9Zm12 1 5 5m0-5-5 5',
  };

  const LOGO = '<img class="dva-logo" src="/asistente-icono-blanco.png" alt="" width="30" height="30"><span class="dva-online" aria-hidden="true"></span>';
  const root = el('div', 'dva');
  root.setAttribute('data-open', 'false');
  root.innerHTML = `
    <div class="dva-hint" hidden><span></span><button type="button" class="dva-hint-x" aria-label="×">×</button></div>
    <button type="button" class="dva-launcher" aria-expanded="false" aria-controls="dva-panel">${LOGO}</button>
    <section class="dva-panel" id="dva-panel" role="dialog" aria-modal="false" hidden>
      <header class="dva-head">
        <span class="dva-avatar" aria-hidden="true"><img src="/asistente-icono-azul.png" alt="" width="26" height="26"></span>
        <div class="dva-title"><strong></strong><small></small></div>
        <button type="button" class="dva-lang" title=""><span data-l="es">ES</span><i></i><span data-l="en">EN</span></button>
        <button type="button" class="dva-icon dva-voz"></button>
        <button type="button" class="dva-icon dva-close">${icon(I.close)}</button>
      </header>
      <div class="dva-log" role="log" aria-live="polite"></div>
      <div class="dva-chips"></div>
      <form class="dva-form" autocomplete="off">
        <button type="button" class="dva-icon dva-mic" hidden>${icon(I.mic)}</button>
        <input class="dva-input" type="text" maxlength="400" enterkeyhint="send">
        <button type="submit" class="dva-icon dva-send">${icon(I.send)}</button>
      </form>
      <p class="dva-aviso"></p>
    </section>`;
  document.body.appendChild(root);
  document.documentElement.classList.add('dva-activo'); // oculta el botón flotante de WhatsApp: el asistente lo reemplaza

  const $ = (s) => root.querySelector(s);
  const launcher = $('.dva-launcher'), panel = $('.dva-panel'), log = $('.dva-log'), chips = $('.dva-chips');
  const form = $('.dva-form'), input = $('.dva-input'), micBtn = $('.dva-mic'), vozBtn = $('.dva-voz'), langBtn = $('.dva-lang');
  const hint = $('.dva-hint');

  function pintarTextos() {
    const x = t();
    launcher.setAttribute('aria-label', x.abrir);
    panel.setAttribute('aria-label', x.titulo);
    $('.dva-title strong').textContent = x.titulo;
    $('.dva-title small').textContent = x.estado;
    $('.dva-close').setAttribute('aria-label', x.cerrar);
    input.placeholder = x.placeholder;
    input.setAttribute('aria-label', x.placeholder);
    $('.dva-send').setAttribute('aria-label', x.enviar);
    micBtn.setAttribute('aria-label', x.microfono);
    langBtn.setAttribute('aria-label', x.idioma); langBtn.title = x.idioma;
    langBtn.querySelectorAll('span').forEach((s) => s.classList.toggle('on', s.dataset.l === lang));
    $('.dva-aviso').textContent = x.aviso;
    hint.querySelector('span').textContent = x.burbuja;
    pintarVoz();
  }
  function pintarVoz() {
    vozBtn.innerHTML = icon(voz ? I.vozOn : I.vozOff);
    vozBtn.setAttribute('aria-label', voz ? t().vozOn : t().vozOff);
    vozBtn.setAttribute('aria-pressed', String(voz));
    vozBtn.title = vozBtn.getAttribute('aria-label');
  }

  // ---------- Mensajes ----------
  // Deja la última pregunta arriba y su respuesta debajo, para leerla desde el principio.
  let marca = null;
  function scroll() { requestAnimationFrame(() => { log.scrollTop = marca ? Math.min(marca.offsetTop - 8, log.scrollHeight) : log.scrollHeight; }); }
  function decir(texto, { hablar = true } = {}) {
    const b = el('div', 'dva-msg dva-bot');
    b.textContent = texto;
    log.appendChild(b); scroll();
    if (hablar) leer(texto);
    return b;
  }
  function usuario(texto) { marca = el('div', 'dva-msg dva-user', texto); log.appendChild(marca); scroll(); }
  function enlaces(lista) {
    const w = el('div', 'dva-links');
    lista.forEach(([txt, href, cls]) => {
      const a = el('a', 'dva-link' + (cls ? ' ' + cls : ''), txt);
      a.href = href;
      if (/^https?:/.test(href)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
      w.appendChild(a);
    });
    log.appendChild(w); scroll();
  }
  function opciones(lista) {
    chips.innerHTML = '';
    lista.forEach(([txt, fn]) => {
      const c = el('button', 'dva-chip', txt);
      c.type = 'button';
      c.addEventListener('click', () => { usuario(txt); fn(); });
      chips.appendChild(c);
    });
  }

  // ---------- Voz ----------
  const synth = window.speechSynthesis;
  function vozPara(l) {
    if (!synth) return null;
    const vs = synth.getVoices();
    const pref = l === 'en' ? ['en-US', 'en-GB', 'en'] : ['es-DO', 'es-US', 'es-MX', 'es-419', 'es-ES', 'es'];
    for (const p of pref) { const v = vs.find((x) => x.lang && x.lang.replace('_', '-').toLowerCase().startsWith(p.toLowerCase())); if (v) return v; }
    return null;
  }
  function leer(texto) {
    if (!voz || !synth || !abierto) return;
    try {
      synth.cancel();
      const u = new SpeechSynthesisUtterance(texto.replace(/US\$/g, lang === 'en' ? 'US $' : 'US$ ').slice(0, 600));
      u.lang = lang === 'en' ? 'en-US' : 'es-DO';
      const v = vozPara(lang); if (v) u.voice = v;
      u.rate = 1.02;
      synth.speak(u);
    } catch (e) {}
  }
  if (synth && synth.onvoiceschanged !== undefined) synth.onvoiceschanged = () => {};
  if (!synth) vozBtn.hidden = true;

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null, escuchando = false;
  if (SR) {
    micBtn.hidden = false;
    micBtn.addEventListener('click', () => {
      if (escuchando) { rec && rec.stop(); return; }
      if (synth) synth.cancel();
      rec = new SR();
      rec.lang = lang === 'en' ? 'en-US' : 'es-DO';
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      let final = '';
      rec.onstart = () => { escuchando = true; micBtn.classList.add('on'); input.placeholder = t().escuchando; };
      rec.onresult = (e) => {
        let txt = '';
        for (let i = 0; i < e.results.length; i++) { txt += e.results[i][0].transcript; if (e.results[i].isFinal) final = txt; }
        input.value = txt;
      };
      rec.onerror = () => {};
      rec.onend = () => {
        escuchando = false; micBtn.classList.remove('on'); input.placeholder = t().placeholder;
        const q = (final || input.value).trim();
        if (q) { input.value = ''; preguntar(q); }
      };
      try { rec.start(); } catch (e) {}
    });
  }

  // ---------- Flujos del menú ----------
  function menu() {
    const m = t().menu;
    opciones([
      [m.propiedades, verPropiedades],
      [m.presupuesto, porPresupuesto],
      [m.zona, porZona],
      [m.tipo, porTipo],
      [m.alquiler, alquiler],
      [m.servicios, servicios],
      [m.visita, visita],
      [m.whatsapp, irWhatsapp],
    ]);
  }
  function volver(extra = []) { opciones([...extra, [t().menu.propiedades, verPropiedades], [t().menu.visita, visita], [t().menu.inicio, () => { decir(t().otraCosa); menu(); }]]); }
  const precioCorto = (p) => p.precio >= 1e6 ? `US$${(p.precio / 1e6).toLocaleString('en-US')}M` : `US$${p.precio.toLocaleString('en-US')}`;

  function listar(props, intro) {
    if (!props.length) {
      decir(t().ninguna);
      enlaces([[t().whatsapp, wa(t().asesorMsg), 'dva-wa']]);
      volver(); return;
    }
    decir(intro || t().encontradas(props.length));
    if (props.length === 1) { tarjeta(props[0]); sugerirProp(props[0]); return; }
    carrusel(props);
    opciones([...props.map((p) => [`${p[lang].nombre} · ${precioCorto(p)}`, () => propiedad(p)]), [t().menu.inicio, () => { decir(t().otraCosa); menu(); }]]);
  }
  function verPropiedades() { listar(datos.propiedades, t().listaProp); }
  function porPresupuesto() {
    decir(t().presu);
    const f = (a, b) => () => listar(datos.propiedades.filter((p) => p.precio >= a && p.precio < b));
    opciones([[t().p1, f(0, 500000)], [t().p2, f(500000, 3000000)], [t().p3, f(3000000, Infinity)]]);
  }
  function porZona() {
    decir(t().zonaQ);
    opciones(Object.entries(t().zonas).map(([k, v]) => [v, () => listar(datos.propiedades.filter((p) => p.zona === k))]));
  }
  function porTipo() {
    decir(t().tipoQ);
    opciones(Object.entries(t().tipos).map(([k, v]) => [v, () => listar(datos.propiedades.filter((p) => p.tipo === k))]));
  }
  function propiedad(p, detalle = false) {
    const d = p[lang];
    ultima = p.id;
    if (detalle) {
      decir(d.detalles);
      enlaces([[t().verFicha, ficha(p)], [t().whatsapp, wa(d.mensaje), 'dva-wa']]);
      volver([[t().similares, () => similares(p)]]);
      return;
    }
    decir(`${d.nombre}: ${d.resumen.split('. ')[0].replace(/\.$/, '')}. ${t().precio}: ${d.precio.replace(/\.$/, '')}.`);
    tarjeta(p);
    sugerirProp(p);
  }
  function sugerirProp(p) {
    ultima = p.id;
    opciones([
      [t().masDetalles, () => propiedad(p, true)],
      ...t().sugProp.map(([q, clave]) => [q, () => { usuario(q); preguntar(q, { yaMostrada: true, clave }); }]),
      [t().menu.visita, visita],
      [t().similares, () => similares(p)],
      [t().menu.inicio, () => { decir(t().otraCosa); menu(); }],
    ]);
  }
  function similares(p) {
    const otros = datos.propiedades.filter((x) => x.id !== p.id)
      .sort((a, b) => (a.tipo === p.tipo ? 0 : 1) - (b.tipo === p.tipo ? 0 : 1) || Math.abs(Math.log(a.precio / p.precio)) - Math.abs(Math.log(b.precio / p.precio)))
      .slice(0, 3);
    listar(otros, t().similaresTxt);
  }

  // ---------- Tarjetas de propiedad y secciones de la web ----------
  function enEstaPagina(id) {
    const n = document.getElementById(id);
    return n && !root.contains(n) ? n : null;
  }
  function llevarA(nodo, nombre) {
    decir(t().llevando(nombre), { hablar: false });
    if (matchMedia('(max-width: 650px)').matches) cerrar(); // en celular se cierra para dejar ver la sección
    nodo.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }
  function seccion(clave) {
    const s = datos.secciones && datos.secciones[clave];
    if (!s) return;
    const nombre = s[lang];
    const nodo = s.ancla && enEstaPagina(s.ancla);
    const b = el('button', 'dva-link dva-sec', t().irA(nombre) + ' →');
    b.type = 'button';
    b.addEventListener('click', () => {
      if (nodo) llevarA(nodo, nombre);
      else location.href = (lang === 'en' ? '/en' : '') + s.url;
    });
    const w = el('div', 'dva-links'); w.appendChild(b); log.appendChild(w); scroll();
  }
  function tarjeta(p, compacta = false) {
    const d = p[lang];
    const c = el('article', 'dva-card' + (compacta ? ' dva-card-mini' : ''));
    const g = el('div', 'dva-gal');
    const fotos = compacta ? p.fotos.slice(0, 1) : p.fotos;
    fotos.forEach((src, i) => {
      const img = el('img'); img.src = src; img.loading = 'lazy'; img.decoding = 'async';
      img.alt = t().fotoDe(d.nombre, i + 1, fotos.length); img.width = 480; img.height = 320;
      g.appendChild(img);
    });
    const tag = el('span', 'dva-price', precioCorto(p));
    const wrapG = el('div', 'dva-galwrap'); wrapG.append(g, tag);
    if (fotos.length > 1) { const n = el('span', 'dva-count', `1/${fotos.length}`); wrapG.appendChild(n); g.addEventListener('scroll', () => { n.textContent = `${Math.round(g.scrollLeft / g.clientWidth) + 1}/${fotos.length}`; }, { passive: true }); }
    c.appendChild(wrapG);
    const body = el('div', 'dva-cbody');
    body.append(el('strong', 'dva-cname', d.nombre), el('span', 'dva-cloc', d.ubicacion));
    if (!compacta) { const ds = el('div', 'dva-facts'); d.datos.forEach((x) => ds.appendChild(el('span', '', x))); body.appendChild(ds); }
    const acc = el('div', 'dva-cact');
    const aqui = enEstaPagina(p.id);
    if (aqui && !compacta) { const b = el('button', 'dva-link', t().verAqui); b.type = 'button'; b.addEventListener('click', () => llevarA(aqui, d.nombre)); acc.appendChild(b); }
    const f = el('a', 'dva-link', compacta ? (lang === 'en' ? 'View' : 'Ver') : t().verFicha);
    f.href = ficha(p);
    if (compacta) { f.addEventListener('click', (e) => { e.preventDefault(); usuario(d.nombre); propiedad(p); }); }
    acc.appendChild(f);
    if (!compacta) { const w = el('a', 'dva-link dva-wa', 'WhatsApp'); w.href = wa(d.mensaje); w.target = '_blank'; w.rel = 'noopener noreferrer'; acc.appendChild(w); }
    body.appendChild(acc);
    c.appendChild(body);
    log.appendChild(c); scroll();
    return c;
  }
  function carrusel(props) {
    const w = el('div', 'dva-carrusel');
    log.appendChild(w);
    props.forEach((p) => { const c = tarjeta(p, true); w.appendChild(c); });
    scroll();
  }
  function alquiler() {
    const r = datos.propiedades.filter((p) => p.alquiler);
    if (r.length === 1) { decir(t().alquilerTxt); tarjeta(r[0]); sugerirProp(r[0]); return; }
    listar(r);
  }
  function servicios() {
    decir(datos.empresa[lang]);
    enlaces([[t().whatsapp, wa(lang === 'en' ? "Hello, I'd like information about your services." : 'Hola, quisiera información sobre sus servicios.'), 'dva-wa']]);
    seccion('servicios');
    volver();
  }
  function irWhatsapp() {
    decir(lang === 'en' ? 'Opening WhatsApp so you can talk to an advisor.' : 'Te abro WhatsApp para que hables con un asesor.');
    enlaces([[t().whatsapp, wa(t().asesorMsg), 'dva-wa']]);
    window.open(wa(t().asesorMsg), '_blank', 'noopener');
    volver();
  }
  function visita() {
    decir(t().visitaTxt);
    const p = ultima && datos.propiedades.find((x) => x.id === ultima);
    enlaces([[t().whatsapp, wa(p ? p[lang].mensaje : t().visitaMsg), 'dva-wa'], ['1809-265-0215', 'tel:+18092650215'], ['Email', 'mailto:Ventasdorvalmaster@gmail.com']]);
    volver();
  }

  // ---------- Preguntas escritas o habladas ----------
  // Respuesta rápida sin IA para preguntas cortas y claras. Devuelve una función o null.
  function intencion(q) {
    const s = norm(q);
    const pals = s.split(/\s+/).filter(Boolean).length;
    const P = (id) => () => propiedad(datos.propiedades.find((p) => p.id === id));
    const reglas = [
      [/palma/, P('casa-de-la-palma')],
      [/nueva romana|playa nueva/, P('residencia-playa-nueva-romana')],
      [/primaveral ?lv\b/, P('villa-primaveral-lv')],
      [/primaveral ?4|primaveral cuatro/, P('villa-primaveral-4')],
      [/primaveral ?3|primaveral tres/, P('casa-primaveral-3')],
      [/primaveral/, () => listar(datos.propiedades.filter((p) => p.id.includes('primaveral')))],
      [/amueblad|tobogan|furnished|waterslide/, P('villa-amueblada')],
      [/golf/, P('villa-casa-de-campo')],
      [/lujo|exclusiv|chavon|luxury|35 ?m/, P('villa-exclusiva-casa-de-campo')],
      [/solar|terreno|lote|\bland\b|\blot\b/, P('solar-casa-de-campo')],
      [/alquil|renta|rent/, alquiler],
      [/punta cana/, () => listar(datos.propiedades.filter((p) => p.zona === 'punta-cana'))],
      [/casa de campo/, () => listar(datos.propiedades.filter((p) => p.zona === 'casa-de-campo'))],
      [/presupuesto|budget/, porPresupuesto],
      [/servicio|consultor|contab|fiscal|impuesto|service|consult|account|\btax/, servicios],
      [/visita|cita|whatsapp|asesor|contact|telefono|llamar|correo|email|viewing|visit|advisor|agent|call|phone/, visita],
      [/propiedad|casas?\b|villas?\b|precio|cuanto|venta|comprar|propert|house|home|price|buy|sale/, verPropiedades],
      [/^(hola|buenas|buenos dias|buenas tardes|hi|hello|hey|good (morning|afternoon))\b/, () => { decir(t().hola); menu(); }],
      [/^(menu|inicio|start|ayuda|help)$/, () => { decir(t().otraCosa); menu(); }],
    ];
    for (const [re, fn] of reglas) if (re.test(s)) return { fn, corta: pals <= 3 };
    return null;
  }

  function escribiendo() { const b = el('div', 'dva-msg dva-bot dva-typing'); b.setAttribute('aria-label', t().pensando); b.innerHTML = '<i></i><i></i><i></i>'; log.appendChild(b); scroll(); return b; }

  async function preguntar(q, { yaMostrada = false, clave = null } = {}) {
    if (ocupado) return;
    if (!yaMostrada) usuario(q);
    chips.innerHTML = '';
    const local = yaMostrada ? null : intencion(q);
    // Pregunta corta que el menú ya cubre: respuesta inmediata, sin gastar cuota de IA.
    if (local && local.corta) { local.fn(); return; }
    ocupado = true;
    const tip = escribiendo();
    try {
      const ctrl = new AbortController();
      const tm = setTimeout(() => ctrl.abort(), 20000);
      const r = await fetch('/api/asistente', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idioma: lang, pagina: propiedadDePagina(), ultima, mensajes: [...historial, { role: 'user', content: q }].slice(-8) }),
        signal: ctrl.signal,
      });
      clearTimeout(tm);
      const j = r.ok ? await r.json() : null;
      tip.remove();
      if (!j || !j.respuesta) throw new Error('sin respuesta');
      historial.push({ role: 'user', content: q }, { role: 'assistant', content: j.respuesta });
      historial = historial.slice(-8);
      decir(j.respuesta);
      const ps = (j.propiedades || []).map((id) => datos.propiedades.find((x) => x.id === id)).filter(Boolean).slice(0, 4);
      // Si la respuesta es sobre la propiedad que ya está en pantalla, no se repite la tarjeta.
      const nuevas = yaMostrada ? ps.filter((p) => p.id !== ultima) : ps;
      if (nuevas.length === 1) tarjeta(nuevas[0]);
      else if (nuevas.length > 1) carrusel(nuevas);
      (j.secciones || []).slice(0, 2).forEach(seccion);
      if (ps.length === 1) sugerirProp(ps[0]);
      else { if (!ps.length) enlaces([[t().whatsapp, wa(t().asesorMsg), 'dva-wa']]); volver(); }
    } catch (e) {
      tip.remove();
      // Sin IA (cuota agotada, sin conexión o error): menú o WhatsApp.
      if (local) local.fn();
      else if (yaMostrada && ultima) {
        const p = datos.propiedades.find((x) => x.id === ultima);
        decir(clave === 'precio' ? `${t().precio}: ${p[lang].precio} ${t().asesorConfirma}` : p[lang].detalles);
        enlaces([[t().whatsapp, wa(p[lang].mensaje), 'dva-wa']]);
        sugerirProp(p);
      }
      else { decir(t().sinIA); enlaces([[t().whatsapp, wa(t().asesorMsg), 'dva-wa']]); menu(); }
    } finally { ocupado = false; }
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = input.value.trim();
    if (!q || !datos) return;
    input.value = '';
    preguntar(q);
  });

  // ---------- Abrir, cerrar, idioma, voz ----------
  function propiedadDePagina() {
    const m = location.pathname.match(/\/propiedad\/([a-z0-9-]+?)(?:\.html)?\/?$/);
    return m ? m[1] : null;
  }
  async function cargar() {
    if (datos) return;
    const r = await fetch('/asistente-datos.json', { cache: 'no-cache' });
    datos = await r.json();
  }
  async function abrir() {
    abierto = true;
    hint.hidden = true;
    try { sessionStorage.setItem('dva-hint', '1'); } catch (e) {}
    root.setAttribute('data-open', 'true');
    panel.hidden = false;
    launcher.setAttribute('aria-expanded', 'true');
    launcher.innerHTML = icon(I.close);
    if (!iniciado) {
      try { await cargar(); } catch (e) { decir(t().sinIA, { hablar: false }); enlaces([[t().whatsapp, wa(t().asesorMsg), 'dva-wa']]); return; }
      iniciado = true;
      const pg = propiedadDePagina() && datos.propiedades.find((x) => x.id === propiedadDePagina());
      if (pg) { decir(t().enPagina(pg[lang].nombre)); tarjeta(pg); sugerirProp(pg); }
      else { decir(t().hola); menu(); }
      requestAnimationFrame(() => requestAnimationFrame(() => { log.scrollTop = 0; }));
    }
    if (matchMedia('(pointer: fine)').matches) setTimeout(() => input.focus({ preventScroll: true }), 60); // en celular no abre el teclado solo
  }
  function cerrar() {
    abierto = false;
    if (synth) synth.cancel();
    if (rec && escuchando) rec.stop();
    root.setAttribute('data-open', 'false');
    panel.hidden = true;
    launcher.setAttribute('aria-expanded', 'false');
    launcher.innerHTML = LOGO;
    launcher.focus();
  }
  launcher.addEventListener('click', () => (abierto ? cerrar() : abrir()));
  $('.dva-close').addEventListener('click', cerrar);
  root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && abierto) cerrar(); });
  hint.addEventListener('click', (e) => {
    if (e.target.closest('.dva-hint-x')) { hint.hidden = true; try { sessionStorage.setItem('dva-hint', '1'); } catch (err) {} return; }
    abrir();
  });

  langBtn.addEventListener('click', () => {
    lang = lang === 'es' ? 'en' : 'es';
    try { localStorage.setItem(KEY_LANG, lang); } catch (e) {}
    pintarTextos();
    if (iniciado) { decir(t().cambio); menu(); }
  });
  vozBtn.addEventListener('click', () => {
    voz = !voz;
    try { localStorage.setItem(KEY_VOZ, voz ? 'on' : 'off'); } catch (e) {}
    if (!voz && synth) synth.cancel();
    pintarVoz();
  });

  pintarTextos();
  launcher.innerHTML = LOGO;
  // Invitación discreta una vez por visita, a los 6 segundos.
  let visto = false; try { visto = sessionStorage.getItem('dva-hint') === '1'; } catch (e) {}
  if (!visto) setTimeout(() => { if (!abierto) hint.hidden = false; }, 6000);
})();
