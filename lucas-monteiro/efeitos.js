(() => {
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const raiz = document.documentElement, $ = (q) => document.querySelector(q);
  // No celular, a barra do navegador muda a altura da tela durante a rolagem. A altura usada nos efeitos
  // só é medida de novo quando a largura muda (girar o aparelho). No computador, sempre que a janela muda.
  const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  let larga = raiz.clientWidth, aoMedir = () => {};
  const mede = () => { raiz.style.setProperty('--alt', innerHeight + 'px'); aoMedir(); };
  // Link direto para uma seção (luksmontt.vercel.app/marcas): abre já no lugar, sem percorrer a página.
  // A rolagem suave só liga depois que a página carregou.
  const ida = (performance.getEntriesByType('navigation')[0] || {}).type || 'navigate';
  const alvo = ida === 'navigate' && location.hash.length > 1 && document.getElementById(location.hash.slice(1));
  let mexeu = false;
  const chega = () => { if (alvo && !mexeu) alvo.scrollIntoView({ behavior: 'instant', block: 'start' }); };
  if (alvo) ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach((t) => addEventListener(t, () => { mexeu = true; }, { once: true, passive: true }));
  addEventListener('DOMContentLoaded', chega);
  if (document.fonts) document.fonts.ready.then(chega);
  addEventListener('load', () => { chega(); requestAnimationFrame(() => raiz.classList.add('suave')); });
  mede(); addEventListener('resize', () => { const w = raiz.clientWidth; if (mouse || w !== larga) { larga = w; mede(); } });
  // Barra do topo no celular: a linha das páginas some descendo e volta subindo
  if ($('.pags')) {
    let pedido = 0, antes = scrollY, sobe = false;
    const olha = () => {
      pedido = 0;
      if (Math.abs(scrollY - antes) > 6) { sobe = scrollY < antes; antes = scrollY; }
      raiz.classList.toggle('desce', !sobe && scrollY > 80);
    };
    const pede = () => { if (!pedido) pedido = requestAnimationFrame(olha); };
    addEventListener('scroll', pede, { passive: true }); addEventListener('resize', pede); olha();
  }
  // Setas das faixas que rolam para o lado
  const ic = (d) => `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  document.querySelectorAll('#app [data-setas]').forEach((setas) => {
    const faixa = setas.previousElementSibling, nome = faixa.classList.contains('dia') ? ['Momento anterior', 'Próximo momento'] : ['Arte anterior', 'Próxima arte'];
    setas.className = 'setas';
    setas.innerHTML = `<button type="button" aria-label="${nome[0]}">${ic('M12 4l-6 6 6 6')}</button><button type="button" aria-label="${nome[1]}">${ic('M8 4l6 6-6 6')}</button>`;
    const [v, p] = setas.children;
    const anda = (s) => faixa.scrollBy({ left: s * (faixa.firstElementChild.offsetWidth + 14), behavior: calmo ? 'auto' : 'smooth' });
    const estado = () => {
      const max = faixa.scrollWidth - faixa.clientWidth;
      v.disabled = faixa.scrollLeft < 4; p.disabled = faixa.scrollLeft > max - 4; setas.style.display = max < 8 ? 'none' : '';
    };
    v.onclick = () => anda(-1); p.onclick = () => anda(1);
    faixa.addEventListener('scroll', estado, { passive: true }); addEventListener('resize', estado); addEventListener('load', estado); estado();
  });
  // Arte em tela cheia
  const galeria = $('#app .galeria');
  if (galeria && window.HTMLDialogElement) {
    const d = document.createElement('dialog'); d.className = 'lupa'; d.setAttribute('aria-label', 'Arte ampliada');
    d.innerHTML = '<img alt=""><button type="button">Fechar</button>';
    document.body.append(d);
    galeria.addEventListener('click', (e) => {
      const b = e.target.closest('.arte'); if (!b) return;
      const de = b.querySelector('img'), im = d.firstChild; im.src = de.currentSrc || de.src; im.alt = de.alt; d.showModal();
    });
    d.addEventListener('click', () => d.close());
  }
  if (calmo) return;
  // Números que contam quando aparecem
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      const el = e.target, txt = el.textContent, m = txt.match(/^([\d.]+)(,\d+)?(.*)$/);
      if (!m) return;
      const casas = m[2] ? m[2].length - 1 : 0, fim = Number(m[1].replace(/\./g, '') + (m[2] || '').replace(',', '.')), t0 = performance.now();
      const f = (t) => {
        const p = Math.min(1, Math.max(0, (t - t0) / 1100));
        el.textContent = p < 1 ? (fim * (1 - Math.pow(1 - p, 4))).toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas }) + m[3] : txt;
        if (p < 1) requestAnimationFrame(f);
      };
      requestAnimationFrame(f);
    }), { threshold: .6 });
    document.querySelectorAll('#app .pn').forEach((el) => io.observe(el));
  }
  // Looks: a rolagem troca o boné, e o toque continua funcionando
  const moda = $('#moda'), palco = $('#app .palco'), c = window.__c;
  if (moda && palco && c) {
    aoMedir = () => raiz.classList.toggle('presa', innerHeight >= 560); aoMedir();
    const medida = () => {
      const topo = moda.getBoundingClientRect().top + moda.firstElementChild.offsetHeight + 26;
      const total = moda.offsetHeight - moda.firstElementChild.offsetHeight - 26 - palco.offsetHeight;
      return { andou: palco.getBoundingClientRect().top - topo, total };
    };
    let ult = 0, ped = 0;
    addEventListener('scroll', () => {
      if (ped || !raiz.classList.contains('presa')) return;
      ped = requestAnimationFrame(() => {
        ped = 0;
        const { andou, total } = medida();
        const k = Math.max(0, Math.min(4, Math.floor(andou / total * 5)));
        if (k !== ult) { ult = k; if (c.state.k !== k) c.setState({ k }); }
      });
    }, { passive: true });
    moda.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b || !raiz.classList.contains('presa')) return;
      const { andou, total } = medida(); if (andou <= 1) return;
      const k = [...b.parentNode.querySelectorAll('button')].indexOf(b);
      ult = k; scrollTo({ top: scrollY + (k + .5) / 5 * total - andou, behavior: 'instant' });
    });
  }
})();
