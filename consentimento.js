/* 2Rodas Club: aviso de cookies com bloqueio real.
 * Nada de medição ou publicidade carrega antes do "Aceitar". Quem recusa não é rastreado pelo navegador.
 * Para ligar o pixel e a tag, preencha os códigos abaixo: eles só carregam depois do aceite.
 * A escolha fica guardada neste navegador por 180 dias e pode ser trocada pelo link "Preferências de cookies".
 */
(function () {
  'use strict';
  var CONFIG = {
    pixelMeta: '584624378945680', // pixel do 2Rodas Club (o mesmo da API de conversões)
    googleAds: '',      // ex.: 'AW-1234567890'
    googleAdsCompra: '', // rótulo da conversão de compra, ex.: 'AW-1234567890/AbCdEfGh'
    validadeDias: 180,
    chave: 'rc_consentimento_v1'
  };

  /* Google: modo de consentimento negado por padrão, antes de qualquer tag */
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  window.gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied', wait_for_update: 500 });

  function ler() {
    try {
      var v = JSON.parse(localStorage.getItem(CONFIG.chave) || 'null');
      if (v && (v.escolha === 'aceito' || v.escolha === 'recusado') && Date.now() - v.quando < CONFIG.validadeDias * 864e5) return v.escolha;
    } catch (x) {}
    return null;
  }
  function gravar(escolha) {
    try { localStorage.setItem(CONFIG.chave, JSON.stringify({ escolha: escolha, quando: Date.now() })); } catch (x) {}
  }

  var carregou = false;
  function carregarRastreio() {
    if (carregou) return; carregou = true;
    window.gtag('consent', 'update', { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted', analytics_storage: 'granted' });
    if (CONFIG.googleAds) {
      var g = document.createElement('script'); g.async = true; g.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(CONFIG.googleAds);
      document.head.appendChild(g);
      window.gtag('js', new Date()); window.gtag('config', CONFIG.googleAds);
    }
    if (CONFIG.pixelMeta) {
      /* código oficial do pixel da Meta, carregado só depois do aceite */
      !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      window.fbq('consent', 'grant'); window.fbq('init', CONFIG.pixelMeta); window.fbq('track', 'PageView');
    }
    var p = location.pathname;
    if (p === '/' || /\/(index|checkout-proprio)\.html$/.test(p) || /\/lp-2rodas-club\/?$/.test(p)) evento('ViewContent', { content_name: '2Rodas Club', currency: 'BRL' });
    document.dispatchEvent(new CustomEvent('rc:consentimento', { detail: 'aceito' }));
  }

  var css = '' +
    '#rcCookies{position:fixed;left:16px;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:9999;max-width:560px;margin:0 auto;' +
    'background:#141414;color:#f4f2ee;border:1px solid rgba(255,255,255,.18);border-radius:18px;padding:18px 18px 16px;' +
    'box-shadow:0 24px 60px -12px rgba(0,0,0,.8);font:400 14px/1.5 Montserrat,system-ui,sans-serif;transform:translateY(16px);opacity:0;transition:transform .3s cubic-bezier(.2,.8,.2,1),opacity .3s}' +
    '#rcCookies.on{transform:none;opacity:1}' +
    '#rcCookies h2{margin:0 0 6px;font-size:15px;font-weight:800;letter-spacing:.01em}' +
    '#rcCookies p{margin:0;color:#dad7d1}' +
    '#rcCookies a{color:#ff4038;text-decoration:underline;text-underline-offset:3px}' +
    '#rcCookies .rc-b{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px}' +
    '#rcCookies button{min-height:48px;border-radius:999px;font:800 13px/1 Montserrat,system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;cursor:pointer;' +
    'border:1.5px solid rgba(255,255,255,.35);background:transparent;color:#fff;touch-action:manipulation}' +
    '#rcCookies button:hover{border-color:#fff}' +
    '#rcCookies button:focus-visible,[data-cookies]:focus-visible{outline:2px solid #ff4038;outline-offset:3px}' +
    '@media (prefers-reduced-motion:reduce){#rcCookies{transition:none}}';

  function mostrar() {
    var box = document.getElementById('rcCookies');
    if (!box) {
      var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
      box = document.createElement('section');
      box.id = 'rcCookies'; box.setAttribute('role', 'region'); box.setAttribute('aria-label', 'Aviso de cookies');
      box.innerHTML = '<h2>A sua privacidade é importante para nós.</h2>' +
        '<p>Usamos cookies para medir as visitas e personalizar anúncios, com parceiros como Meta e Google. ' +
        'Você pode mudar sua escolha quando quiser em Preferências de cookies. <a href="privacidade.html#cookies">Saiba mais</a>.</p>' +
        '<div class="rc-b"><button type="button" data-rc="recusado">Recusar</button><button type="button" data-rc="aceito">Aceitar</button></div>';
      document.body.appendChild(box);
      box.addEventListener('click', function (e) {
        var b = e.target.closest('[data-rc]'); if (!b) return;
        var escolha = b.getAttribute('data-rc');
        var anterior = ler();
        gravar(escolha); esconder();
        if (escolha === 'aceito') carregarRastreio();
        else if (anterior === 'aceito' || carregou) location.reload(); // tira o que já tinha carregado
      });
    }
    box.hidden = false;
    requestAnimationFrame(function () { box.classList.add('on'); });
  }
  function esconder() {
    var box = document.getElementById('rcCookies'); if (!box) return;
    box.classList.remove('on'); setTimeout(function () { box.hidden = true; }, 300);
  }

  /* Eventos de medição: só saem se a pessoa aceitou os cookies. A compra também vai pelo servidor (API de conversões). */
  function evento(nome, dados, idEvento) {
    if (!carregou) return;
    dados = dados || {};
    try { if (CONFIG.pixelMeta && window.fbq) window.fbq('track', nome, dados, idEvento ? { eventID: idEvento } : undefined); } catch (x) {}
    try {
      if (!CONFIG.googleAds) return;
      var g = { ViewContent: 'view_item', AddToCart: 'add_to_cart', InitiateCheckout: 'begin_checkout', Purchase: 'purchase' }[nome];
      if (g) window.gtag('event', g, { value: dados.value, currency: dados.currency || 'BRL', transaction_id: idEvento });
      if (nome === 'Purchase' && CONFIG.googleAdsCompra) window.gtag('event', 'conversion', { send_to: CONFIG.googleAdsCompra, value: dados.value, currency: 'BRL', transaction_id: idEvento });
    } catch (x) {}
  }

  /* Origem do clique no anúncio: guardada só neste navegador (90 dias, validade do clique no Google) e enviada com o pedido.
     O servidor usa para avisar Google Ads e Meta da venda, sem depender de cookie de terceiros. */
  var CHAVE_ORIGEM = 'rc_origem_v1';
  try {
    var q = new URLSearchParams(location.search), nova = {};
    ['gclid', 'gbraid', 'wbraid', 'fbclid', 'utm_source', 'utm_medium', 'utm_campaign'].forEach(function (k) { var v = q.get(k); if (v) nova[k] = v.slice(0, 300); });
    if (Object.keys(nova).length) {
      var velha = JSON.parse(localStorage.getItem(CHAVE_ORIGEM) || '{}') || {};
      if (nova.fbclid && nova.fbclid !== velha.fbclid) nova.fbc = 'fb.1.' + Date.now() + '.' + nova.fbclid;
      Object.keys(nova).forEach(function (k) { velha[k] = nova[k]; });
      velha.quando = Date.now();
      localStorage.setItem(CHAVE_ORIGEM, JSON.stringify(velha));
    }
  } catch (x) {}
  function origem() {
    var o = {};
    try { o = JSON.parse(localStorage.getItem(CHAVE_ORIGEM) || '{}') || {}; if (o.quando && Date.now() - o.quando > 90 * 864e5) o = {}; } catch (x) { o = {}; }
    var m = document.cookie.match(/(?:^|; )_fbp=([^;]+)/); if (m) o.fbp = decodeURIComponent(m[1]);
    m = document.cookie.match(/(?:^|; )_fbc=([^;]+)/); if (m && !o.fbc) o.fbc = decodeURIComponent(m[1]);
    delete o.quando; delete o.fbclid;
    return o;
  }

  window.rcCookies = { abrir: mostrar, escolha: ler };
  window.rcOrigem = origem;
  window.rcEvento = evento;
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-cookies]'); if (!a) return;
    e.preventDefault(); mostrar();
  });

  function iniciar() {
    var e = ler();
    if (e === 'aceito') carregarRastreio();
    else if (!e) mostrar();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
