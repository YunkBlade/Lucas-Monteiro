(() => {
  const todos = (q) => document.querySelectorAll('#app ' + q);
  const num = (n) => n.toLocaleString('pt-BR');
  const conta = (el, de, ate) => {
    if (de === ate || matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = num(ate); return; }
    const t0 = performance.now();
    const passo = (t) => {
      const p = Math.min(1, Math.max(0, (t - t0) / 1100));
      el.textContent = num(Math.round(de + (ate - de) * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  };
  // Número novo do Instagram, quando a API estiver conectada
  fetch('/api/seguidores').then((r) => r.ok ? r.json() : {}).then((d) => {
    if (!Number.isInteger(d.instagram)) return;
    todos('[data-n="ig"]').forEach((el) => conta(el, Number(el.textContent.replace(/\D/g, '')), d.instagram));
    const q = new Date(d.em).toLocaleString('pt-BR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
    todos('[data-d="ig"]').forEach((el) => { el.textContent = 'Atualizado em ' + q; });
    todos('[data-nota]').forEach((el) => { el.textContent = 'Instagram atualizado em ' + q + '. TikTok conferido em 21 de dezembro de 2026.'; });
  }).catch(() => {});
  // Cartão oficial de cada rede: só carrega depois do toque
  const R = {
    ig: { nome: 'Instagram', src: 'https://www.instagram.com/luksmontt/embed/', alt: 480 },
    tt: { nome: 'TikTok', src: 'https://www.tiktok.com/embed/@luksmontt', alt: 500 }
  };
  todos('[data-vivo]').forEach((lugar) => {
    const k = lugar.dataset.vivo, r = R[k], caixa = document.querySelector('#app [data-cartao="' + k + '"]');
    caixa.id = 'cartao-' + k;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'k'; b.textContent = 'Ver ao vivo';
    b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', caixa.id); b.setAttribute('aria-label', 'Ver ao vivo no ' + r.nome);
    b.style.cssText = 'background:#1d1d1f;color:#f5f5f7;border:0;cursor:pointer;font-family:inherit;font-size:18px;font-weight:600;border-radius:99px;min-height:48px;padding:0 24px;display:flex;align-items:center';
    b.onclick = () => {
      const abre = caixa.hidden;
      if (abre) {
        const f = document.createElement('iframe');
        f.src = r.src; f.title = 'Perfil oficial de luksmontt no ' + r.nome; f.height = r.alt;
        caixa.replaceChildren(f);
      } else caixa.replaceChildren();
      caixa.hidden = !abre;
      b.setAttribute('aria-expanded', String(abre));
      b.textContent = abre ? 'Fechar' : 'Ver ao vivo';
      b.setAttribute('aria-label', (abre ? 'Fechar o cartão do ' : 'Ver ao vivo no ') + r.nome);
    };
    lugar.replaceChildren(b);
  });
})();
