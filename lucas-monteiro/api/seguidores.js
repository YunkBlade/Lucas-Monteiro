// Lê os seguidores do próprio perfil na API oficial do Instagram.
// Precisa da variável INSTAGRAM_TOKEN na Vercel. Sem ela, o site mostra o último número conferido.
module.exports = async (req, res) => {
  const token = process.env.INSTAGRAM_TOKEN;
  const responde = (corpo, segundos) => {
    res.setHeader('Cache-Control', `public, max-age=0, s-maxage=${segundos}, stale-while-revalidate=600`);
    res.status(200).json(corpo);
  };
  if (!token) return responde({ instagram: null }, 60);
  try {
    const r = await fetch('https://graph.instagram.com/me?fields=username,followers_count', {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(6000)
    });
    const d = await r.json();
    if (!r.ok || d.username !== 'luksmontt' || !Number.isInteger(d.followers_count)) {
      console.error('Instagram respondeu', r.status, d.error && d.error.code);
      return responde({ instagram: null }, 60);
    }
    return responde({ instagram: d.followers_count, em: new Date().toISOString() }, 600);
  } catch (e) {
    console.error('Instagram indisponível', e.name);
    return responde({ instagram: null }, 60);
  }
};
