// api/inscricao.js
// Página intermediária com Open Graph para preview no WhatsApp
// Busca dados do sorteio no Supabase e gera HTML com metatags corretas

export default async function handler(req, res) {
  const { id } = req.query;

  const SUPABASE_URL = process.env.SUPABASE_URL;
  const SUPABASE_KEY = process.env.SUPABASE_KEY;
  const APP_URL      = process.env.STREAMLIT_URL; // URL do app Streamlit
  const LOGO_URL     = process.env.LOGO_URL;

  // Se não tiver ID, redireciona para o app
  if (!id) {
    res.redirect(302, APP_URL);
    return;
  }

  let titulo    = "Sorteio — Grupo Só Alegria 🏃";
  let descricao = "Inscreva-se e concorra a prêmios incríveis!";
  let imagem    = LOGO_URL;

  // Busca dados do sorteio no Supabase
  try {
    const response = await fetch(
      `${SUPABASE_URL}/rest/v1/sorteios?id=eq.${id}&status=eq.true&select=titulo,descricao,url_imagem`,
      {
        headers: {
          "apikey":        SUPABASE_KEY,
          "Authorization": `Bearer ${SUPABASE_KEY}`,
          "Content-Type":  "application/json",
        },
      }
    );

    const data = await response.json();

    if (data && data.length > 0) {
      titulo    = data[0].titulo    || titulo;
      descricao = data[0].descricao || descricao;
      imagem    = data[0].url_imagem || imagem;
    }
  } catch (err) {
    console.error("Erro ao buscar sorteio:", err);
  }

  // URL de destino final no Streamlit
  const destino = `${APP_URL}/Inscricao?id=${id}`;

  // HTML com Open Graph + redirecionamento automático
  const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta http-equiv="refresh" content="0; url=${destino}" />

  <!-- Open Graph — lido pelo WhatsApp antes do redirect -->
  <meta property="og:title"       content="${titulo}" />
  <meta property="og:description" content="${descricao}" />
  <meta property="og:image"       content="${imagem}" />
  <meta property="og:url"         content="${destino}" />
  <meta property="og:type"        content="website" />
  <meta property="og:locale"      content="pt_BR" />

  <!-- Twitter / outros -->
  <meta name="twitter:card"        content="summary_large_image" />
  <meta name="twitter:title"       content="${titulo}" />
  <meta name="twitter:description" content="${descricao}" />
  <meta name="twitter:image"       content="${imagem}" />

  <title>${titulo}</title>
</head>
<body>
  <p>Redirecionando para a página de inscrição...</p>
  <a href="${destino}">Clique aqui se não for redirecionado automaticamente.</a>
</body>
</html>`;

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.status(200).send(html);
}
