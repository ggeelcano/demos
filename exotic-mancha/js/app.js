// Exotic Mancha: idiomas (ES del propio HTML, EN y FR de aquí), menú móvil, mapa y petición de tarifa por WhatsApp o correo.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const TEL = '34669365911', MAIL = 'ventas@exomancha.com';

  const EN = {
    'doc.t': 'Exotic Mancha, import and export of fresh fruit and vegetables',
    'salto': 'Skip to content', 'tope.dir': 'C/ Convento, 13, 16230 Villanueva de la Jara (Cuenca, Spain)',
    'nav.productos': 'Products', 'nav.logistica': 'Logistics', 'nav.empresa': 'Company', 'nav.contacto': 'Contact', 'nav.tarifa': 'Request a quote', 'nav.abrir': 'Open menu', 'nav.cerrar': 'Close menu',
    'hero.t': 'Import and export of fresh fruit and vegetables', 'hero.p': 'Wholesale and road transport from Villanueva de la Jara (Cuenca, Spain).', 'hero.b2': 'See products', 'hero.alt': 'Pineapple, mango, papaya, avocado and lime next to mushrooms and garlic',
    'prod.t': 'Products', 'prod.p': 'Ask us about this week’s availability and prices.', 'prod.pedir': 'Ask for a price',
    'f.tropical.n': 'Tropical fruit', 'f.tropical.d': 'Mango, papaya and pineapple', 'f.aguacate.n': 'Avocado and lime', 'f.aguacate.d': 'Hass avocado and lime',
    'f.hortaliza.n': 'Vegetables', 'f.hortaliza.d': 'Peppers, tomatoes and courgettes', 'f.ajo.n': 'Garlic and onion', 'f.ajo.d': 'Purple garlic and onions', 'f.setas.n': 'Mushrooms', 'f.setas.d': 'White button and portobello mushrooms', 'f.melon.n': 'Melon and watermelon', 'f.melon.d': 'Piel de sapo melon and watermelon',
    'prod.otro.t': 'Looking for something else?', 'prod.otro.p': 'Ask us and we will tell you whether we can source it and at what price.', 'prod.otro.b': 'Call +34 669 36 59 11',
    'logi.t': 'Logistics', 'logi.p1': 'As well as buying and selling, we take care of the road transport.', 'logi.p2': 'Villanueva de la Jara is 17 km from the A-3 motorway, between Madrid, Valencia and Murcia.', 'logi.lista': 'Road distances from our head office',
    'dest.valencia': 'Port of Valencia', 'dest.madrid': 'Mercamadrid', 'dest.murcia': 'Mercamurcia', 'dest.barcelona': 'Mercabarna', 'mapa.titulo': 'Road routes from Villanueva de la Jara',
    'emp.t': 'Company', 'emp.alt': 'Villanueva de la Jara at dusk, with its church lit up and car lights on the road', 'emp.p1': 'Exotic Mancha was founded in November 2021 in Villanueva de la Jara, in the La Manchuela area. We buy and sell fresh fruit and vegetables, in Spain and abroad.', 'emp.p2': 'We are a small team: you call and you talk directly to us.',
    'emp.razon': 'Company name', 'emp.act': 'Activity', 'emp.actv': 'Wholesale of fruit and vegetables and road haulage', 'emp.sede': 'Head office',
    'tar.t': 'Request a quote', 'tar.p': 'Tell us which product, how much and where you need it. We will reply with price and availability.', 'tar.tel': 'Phone and WhatsApp', 'tar.mail': 'Email', 'tar.dir': 'Address',
    'fo.prod': 'Products', 'fo.otro': 'Other', 'fo.cant': 'Quantity', 'fo.c0': 'Choose an option', 'fo.c1': 'A few boxes', 'fo.c2': 'One pallet', 'fo.c3': 'Several pallets', 'fo.c4': 'Full truckload', 'fo.dest': 'Destination', 'fo.destph': 'City and country', 'fo.cuando': 'When', 'fo.cuandoph': 'Next week', 'fo.emp': 'Company', 'fo.nom': 'Name', 'fo.tel': 'Phone', 'fo.mail': 'Email', 'fo.com': 'Comments', 'fo.comph': 'Sizes, varieties, box format…',
    'fo.priv': 'I have read and accept the <a href="aviso-legal.html#privacidad">privacy policy</a>.', 'fo.wa': 'Send via WhatsApp', 'fo.correo': 'Send by email',
    'pie.t': 'Import and export of fresh fruit and vegetables.', 'pie.legal': 'Legal notice and privacy',
    'm.hola': 'Hello, Exotic Mancha. I would like a quote.', 'm.asunto': 'Quote request', 'e.nom': 'Please enter your name.', 'e.contacto': 'Leave us a phone number or an email address.', 'e.mail': 'That email address does not look right.', 'e.priv': 'You need to accept the privacy policy.', 'ok.wa': 'WhatsApp has opened with your message. Just press send.', 'ok.mail': 'Your email program has opened with the message. Just press send.',
    'dest.algeciras': 'Port of Algeciras',
    'dest.perpinan': 'Perpignan (Saint-Charles)',
    'emp.pie': 'Villanueva de la Jara at dusk.',
    'emp.foto': 'Photo by Fotosmanchuela on Wikimedia Commons',
    'g.ex': 'What we bring in from abroad',
    'g.ma': 'What our own land grows',
    'f.boniato.n': 'Sweet potato and ginger',
    'f.boniato.d': 'Red sweet potato and fresh ginger',
    'f.pitahaya.n': 'Dragon fruit',
    'f.pitahaya.d': 'Red dragon fruit with white flesh',
  };
  const FR = {
    'doc.t': 'Exotic Mancha, import et export de fruits et légumes frais',
    'salto': 'Aller au contenu', 'tope.dir': 'C/ Convento, 13, 16230 Villanueva de la Jara (Cuenca, Espagne)',
    'nav.productos': 'Produits', 'nav.logistica': 'Logistique', 'nav.empresa': 'Entreprise', 'nav.contacto': 'Contact', 'nav.tarifa': 'Demander un tarif', 'nav.abrir': 'Ouvrir le menu', 'nav.cerrar': 'Fermer le menu',
    'hero.t': 'Import et export de fruits et légumes frais', 'hero.p': 'Vente en gros et transport routier depuis Villanueva de la Jara (Cuenca, Espagne).', 'hero.b2': 'Voir les produits', 'hero.alt': 'Ananas, mangue, papaye, avocat et citron vert à côté de champignons et d’ail',
    'prod.t': 'Produits', 'prod.p': 'Demandez-nous la disponibilité et les prix de la semaine.', 'prod.pedir': 'Demander un prix',
    'f.tropical.n': 'Fruits tropicaux', 'f.tropical.d': 'Mangue, papaye et ananas', 'f.aguacate.n': 'Avocat et citron vert', 'f.aguacate.d': 'Avocat Hass et citron vert',
    'f.hortaliza.n': 'Légumes', 'f.hortaliza.d': 'Poivrons, tomates et courgettes', 'f.ajo.n': 'Ail et oignon', 'f.ajo.d': 'Ail violet et oignons', 'f.setas.n': 'Champignons', 'f.setas.d': 'Champignon de Paris et portobello', 'f.melon.n': 'Melon et pastèque', 'f.melon.d': 'Melon piel de sapo et pastèque',
    'prod.otro.t': 'Vous cherchez un autre produit ?', 'prod.otro.p': 'Demandez-nous : nous vous dirons si nous pouvons l’obtenir et à quel prix.', 'prod.otro.b': 'Appeler le +34 669 36 59 11',
    'logi.t': 'Logistique', 'logi.p1': 'En plus d’acheter et de vendre, nous nous chargeons du transport routier.', 'logi.p2': 'Villanueva de la Jara se trouve à 17 km de l’autoroute A-3, entre Madrid, Valence et Murcie.', 'logi.lista': 'Distances routières depuis notre siège',
    'dest.valencia': 'Port de Valence', 'dest.madrid': 'Mercamadrid', 'dest.murcia': 'Mercamurcia', 'dest.barcelona': 'Mercabarna', 'mapa.titulo': 'Itinéraires routiers depuis Villanueva de la Jara',
    'emp.t': 'Entreprise', 'emp.alt': 'Villanueva de la Jara au crépuscule, avec son église illuminée et les phares des voitures sur la route', 'emp.p1': 'Exotic Mancha a été créée en novembre 2021 à Villanueva de la Jara, dans la région de La Manchuela. Nous achetons et vendons des fruits et légumes frais, en Espagne et à l’étranger.', 'emp.p2': 'Nous sommes une petite équipe : vous appelez et vous nous parlez directement.',
    'emp.razon': 'Raison sociale', 'emp.act': 'Activité', 'emp.actv': 'Commerce de gros de fruits et légumes et transport routier de marchandises', 'emp.sede': 'Siège',
    'tar.t': 'Demandez un tarif', 'tar.p': 'Dites-nous quel produit, quelle quantité et où vous en avez besoin. Nous vous répondrons avec le prix et la disponibilité.', 'tar.tel': 'Téléphone et WhatsApp', 'tar.mail': 'E-mail', 'tar.dir': 'Adresse',
    'fo.prod': 'Produits', 'fo.otro': 'Autre', 'fo.cant': 'Quantité', 'fo.c0': 'Choisissez une option', 'fo.c1': 'Quelques caisses', 'fo.c2': 'Une palette', 'fo.c3': 'Plusieurs palettes', 'fo.c4': 'Camion complet', 'fo.dest': 'Destination', 'fo.destph': 'Ville et pays', 'fo.cuando': 'Pour quand', 'fo.cuandoph': 'La semaine prochaine', 'fo.emp': 'Entreprise', 'fo.nom': 'Nom', 'fo.tel': 'Téléphone', 'fo.mail': 'E-mail', 'fo.com': 'Commentaires', 'fo.comph': 'Calibres, variétés, format de caisse…',
    'fo.priv': 'J’ai lu et j’accepte la <a href="aviso-legal.html#privacidad">politique de confidentialité</a>.', 'fo.wa': 'Envoyer par WhatsApp', 'fo.correo': 'Envoyer par e-mail',
    'pie.t': 'Import et export de fruits et légumes frais.', 'pie.legal': 'Mentions légales et confidentialité',
    'm.hola': 'Bonjour, Exotic Mancha. Je souhaite un tarif.', 'm.asunto': 'Demande de tarif', 'e.nom': 'Indiquez votre nom.', 'e.contacto': 'Laissez-nous un téléphone ou un e-mail.', 'e.mail': 'Cette adresse e-mail ne semble pas correcte.', 'e.priv': 'Vous devez accepter la politique de confidentialité.', 'ok.wa': 'WhatsApp s’est ouvert avec votre message. Il ne reste qu’à l’envoyer.', 'ok.mail': 'Votre messagerie s’est ouverte avec le message. Il ne reste qu’à l’envoyer.',
    'dest.algeciras': 'Port d’Algésiras',
    'dest.perpinan': 'Perpignan (Saint-Charles)',
    'emp.pie': 'Villanueva de la Jara au crépuscule.',
    'emp.foto': 'Photo de Fotosmanchuela sur Wikimedia Commons',
    'g.ex': 'Ce que nous importons',
    'g.ma': 'Ce que produit notre terre',
    'f.boniato.n': 'Patate douce et gingembre',
    'f.boniato.d': 'Patate douce rouge et gingembre frais',
    'f.pitahaya.n': 'Pitahaya',
    'f.pitahaya.d': 'Pitahaya rouge à chair blanche',
  };
  // El español sale del propio HTML; aquí solo lo que no está escrito en la página
  const ES = {
    'doc.t': document.title, 'nav.abrir': 'Abrir el menú', 'nav.cerrar': 'Cerrar el menú',
    'm.hola': 'Hola, Exotic Mancha. Quiero pedir tarifa.', 'm.asunto': 'Petición de tarifa', 'e.nom': 'Escribe tu nombre.', 'e.contacto': 'Déjanos un teléfono o un correo.', 'e.mail': 'Ese correo no parece correcto.', 'e.priv': 'Tienes que aceptar la política de privacidad.', 'ok.wa': 'Se ha abierto WhatsApp con tu mensaje. Solo falta enviarlo.', 'ok.mail': 'Se ha abierto tu correo con el mensaje. Solo falta enviarlo.',
  };
  const TIPOS = [['data-i18n', e => e.textContent, (e, v) => { e.textContent = v; }], ['data-i18n-html', e => e.innerHTML, (e, v) => { e.innerHTML = v; }],
    ['data-i18n-ph', e => e.placeholder, (e, v) => { e.placeholder = v; }], ['data-i18n-alt', e => e.alt, (e, v) => { e.alt = v; }],
    ['data-i18n-aria', e => e.getAttribute('aria-label'), (e, v) => e.setAttribute('aria-label', v)]];
  TIPOS.forEach(([a, leer]) => $$(`[${a}]`).forEach(e => { ES[e.getAttribute(a)] ??= leer(e); }));
  const IDIOMAS = { es: ES, en: EN, fr: FR };
  let lang = 'es';
  const t = k => IDIOMAS[lang][k] ?? ES[k] ?? k;

  function idioma(l, guardar) {
    lang = IDIOMAS[l] ? l : 'es';
    document.documentElement.lang = lang; document.title = t('doc.t');
    TIPOS.forEach(([a, , poner]) => $$(`[${a}]`).forEach(e => poner(e, t(e.getAttribute(a)))));
    $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    menu(false); $$('.err,.ok').forEach(e => { e.hidden = true; }); $$('.mal').forEach(e => e.classList.remove('mal'));
    if (guardar) try { localStorage.setItem('em-idioma', lang); } catch { }
  }

  // menú móvil
  const hamb = $('.hamb'), nav = $('#menu');
  function menu(abrir) { nav.classList.toggle('abierto', abrir); hamb.setAttribute('aria-expanded', String(abrir)); hamb.setAttribute('aria-label', t(abrir ? 'nav.cerrar' : 'nav.abrir')); }
  hamb.addEventListener('click', () => menu(hamb.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('abierto')) { menu(false); hamb.focus(); } });

  $$('[data-lang]').forEach(b => b.addEventListener('click', () => idioma(b.dataset.lang, true)));
  let inicial = null; try { inicial = localStorage.getItem('em-idioma'); } catch { }
  idioma(inicial || ({ en: 'en', fr: 'fr' })[(navigator.language || 'es').slice(0, 2)] || 'es');

  // «Pedir precio» deja marcado el producto en el formulario
  $$('[data-pedir]').forEach(a => a.addEventListener('click', () => { const c = $(`#c-${a.dataset.pedir}`); if (c) c.checked = true; }));

  // lista de distancias y mapa, enlazados
  $$('.dist li').forEach(li => {
    const marcar = on => $$(`.mapa [data-dest="${li.dataset.dest}"]`).forEach(e => e.classList.toggle('on', on));
    li.addEventListener('mouseenter', () => marcar(true)); li.addEventListener('mouseleave', () => marcar(false));
  });

  // portada: al bajar, las letras se hunden detrás del producto; arriba solo queda el símbolo mientras la marca grande está a la vista
  const marca = $('.marca'), cab = $('.cab'), quieto = matchMedia('(prefers-reduced-motion:reduce)');
  if (marca) {
    let pend = false;
    const mueve = () => { pend = false; const y = Math.min(scrollY, innerHeight); marca.style.setProperty('--baja', quieto.matches ? '0px' : (y * .22).toFixed(1) + 'px'); };
    addEventListener('scroll', () => { if (!pend) { pend = true; requestAnimationFrame(mueve); } }, { passive: true }); mueve();
    new IntersectionObserver(([e]) => cab.classList.toggle('solo-simbolo', e.isIntersecting), { rootMargin: '-80px 0px 0px 0px' }).observe(marca);
  }

  // petición de tarifa
  const form = $('#form');
  const fallo = (id, k, ...campos) => { const e = $('#' + id); e.hidden = !k; e.textContent = k ? t(k) : ''; campos.forEach(c => { c.classList.toggle('mal', !!k); c.setAttribute('aria-invalid', String(!!k)); }); return k ? campos[0] : null; };
  form.addEventListener('submit', e => {
    e.preventDefault();
    const f = form.elements, v = n => f[n].value.trim();
    const correoMal = v('mail') && !/^\S+@\S+\.\S+$/.test(v('mail'));
    const primero = [fallo('e-nom', v('nom') ? '' : 'e.nom', f.nom), fallo('e-contacto', correoMal ? 'e.mail' : v('tel') || v('mail') ? '' : 'e.contacto', ...(correoMal ? [f.mail] : [f.tel, f.mail])), fallo('e-priv', f.priv.checked ? '' : 'e.priv', f.priv)].find(Boolean);
    const ok = $('#f-ok'); ok.hidden = true;
    if (primero) { primero.focus(); return; }
    const prods = $$('.chips input:checked', form).map(c => c.nextElementSibling.textContent);
    const lineas = [[t('fo.prod'), prods.join(', ')], [t('fo.cant'), f.cant.selectedIndex ? f.cant.options[f.cant.selectedIndex].textContent : ''], [t('fo.dest'), v('dest')], [t('fo.cuando'), v('cuando')], [t('fo.emp'), v('emp')], [t('fo.nom'), v('nom')], [t('fo.tel'), v('tel')], [t('fo.mail'), v('mail')], [t('fo.com'), v('com')]]
      .filter(x => x[1]).map(x => `${x[0]}: ${x[1]}`);
    const texto = [t('m.hola'), ...lineas].join('\n');
    const porCorreo = e.submitter?.dataset.envio === 'mail';
    if (porCorreo) location.href = `mailto:${MAIL}?subject=${encodeURIComponent(t('m.asunto'))}&body=${encodeURIComponent(texto.replace(/\n/g, '\r\n'))}`;
    else window.open(`https://wa.me/${TEL}?text=${encodeURIComponent(texto)}`, '_blank', 'noopener');
    ok.textContent = t(porCorreo ? 'ok.mail' : 'ok.wa'); ok.hidden = false;
  });
})();
