/*
  ============================================================
  produto.js — Interacoes da pagina de produto (template Venara)
  ============================================================

  O QUE FAZ:
  1. Galeria: troca a midia em destaque ao clicar numa miniatura.
  2. Sincronia variante -> galeria: ao trocar de variante, ativa a
     midia associada aquela variante (featured_media).
  3. Barra fixa mobile: adiciona a classe no <body> para reservar
     o espaco e liga o botao ao form de compra da pagina.

  O QUE NAO FAZ (de proposito):
  Nao altera preco, disponibilidade nem o input escondido da
  variante — isso continua sendo responsabilidade exclusiva de
  snippets/product-variant-selection.liquid, que roda em paralelo
  e nao foi modificado. Este arquivo so cuida do visual da galeria.

  OBSERVACOES:
  Sem dependencias externas. Se qualquer elemento esperado nao
  existir, a funcao sai silenciosamente e a pagina segue
  funcionando (o form nativo do Shopify nao depende deste JS).
*/
(function () {
  'use strict';

  function ativarMidia(raiz, mediaId) {
    if (!raiz || !mediaId) return;
    var slide = raiz.querySelector('.pv-galeria__slide[data-media-id="' + mediaId + '"]');
    if (!slide) return;

    raiz.querySelectorAll('.pv-galeria__slide').forEach(function (el) {
      el.classList.toggle('is-ativo', el === slide);
    });
    raiz.querySelectorAll('.pv-galeria__mini').forEach(function (el) {
      var ativo = el.dataset.mediaId === String(mediaId);
      el.classList.toggle('is-ativo', ativo);
      el.setAttribute('aria-selected', ativo ? 'true' : 'false');
    });
  }

  function iniciarGaleria(secao) {
    var galeria = secao.querySelector('[data-pv-galeria]');
    if (!galeria) return null;

    galeria.querySelectorAll('.pv-galeria__mini').forEach(function (botao) {
      botao.addEventListener('click', function () {
        ativarMidia(galeria, botao.dataset.mediaId);
      });
    });

    return galeria;
  }

  function iniciarSincroniaVariante(secao, galeria) {
    if (!galeria) return;

    var jsonEl = secao.querySelector('[data-variant-json]');
    if (!jsonEl) return;

    var variantes;
    try { variantes = JSON.parse(jsonEl.textContent); } catch (e) { return; }
    if (!Array.isArray(variantes)) return;

    function opcoesSelecionadas() {
      var opcoes = [];
      secao.querySelectorAll('.product__option').forEach(function (grupo) {
        var marcado = grupo.querySelector('input[type="radio"]:checked');
        if (marcado) opcoes.push(marcado.value);
      });
      return opcoes;
    }

    function sincronizar() {
      var opcoes = opcoesSelecionadas();
      var variante = variantes.find(function (v) {
        return v.options.length === opcoes.length && v.options.every(function (o, i) { return o === opcoes[i]; });
      });
      if (variante && variante.featured_media_id) {
        ativarMidia(galeria, variante.featured_media_id);
      }
    }

    secao.querySelectorAll('.product__option input[type="radio"]').forEach(function (input) {
      input.addEventListener('change', sincronizar);
    });
  }

  function iniciarBarraFixa(secao) {
    var barra = secao.querySelector('[data-pv-barra-fixa]');
    if (!barra) return;

    document.body.classList.add('pv-tem-barra-fixa');

    var gatilho = barra.querySelector('[data-pv-barra-acao]');
    var form = secao.querySelector('[data-type="add-to-cart-form"]');
    if (!gatilho || !form) return;

    gatilho.addEventListener('click', function () {
      var botao = form.querySelector('.pv-comprar__submit');
      if (botao && !botao.disabled) {
        botao.click();
      } else {
        form.scrollIntoView({ block: 'center' });
      }
    });
  }

  function iniciar() {
    document.querySelectorAll('[data-pv-produto]').forEach(function (secao) {
      var galeria = iniciarGaleria(secao);
      iniciarSincroniaVariante(secao, galeria);
      iniciarBarraFixa(secao);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar);
  } else {
    iniciar();
  }

  // O editor de temas recarrega sections isoladamente.
  document.addEventListener('shopify:section:load', iniciar);
})();
