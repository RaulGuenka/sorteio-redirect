// api/inscricao.js
// Página intermediária com Open Graph para preview no WhatsApp
// Busca dados do sorteio no Supabase e gera HTML com metatags corretas

// Sanitiza strings para uso seguro dentro de atributos HTML
function sanitizarHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\//g, "&#x2F;");
}

// Valida formato UUID v4
function validarUUID(id) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
}

export default async function handler(req, res) {
  const { id } = req.query;

  const SUPABASE_URL  = process.env.SUPABASE_URL;
  const SUPABASE_KEY  = process.env.SUPABASE_KEY;
  const APP_URL       = process.env.STREAMLIT_URL;
  const LOGO_URL      = process.env.LOGO_URL;

  // Se não tiver ID, redireciona para o app
  if (!id) {
    res.redirect(302, APP_URL);
    return;
  }

  // Valida formato UUID antes de qualquer uso
  if (!validarUUID(id)) {
    res.status(400).send("ID inválido.");
    return;
  }

  let titulo    = "Sorteio — Grupo Só Alegria 🏃";
  let descricao = "Inscreva-se e concorra a prêmios incríveis!";
  let imagem    = LOGO_URL;

  // Busca dados do sorteio no Supabase
  try {
    const response = await fetch(
      `${SUPABASE_URL}/rest/v1/sorteios?id=eq.${encodeURIComponent(id)}&status=eq.true&select=titulo,descricao,url_imagem`,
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

  // Sanitiza todos os dados antes de inserir no HTML
  const tituloSafe    = sanitizarHtml(titulo);
  const descricaoSafe = sanitizarHtml(descricao);
  const imagemSafe    = sanitizarHtml(imagem);
  const idSafe        = encodeURIComponent(id);

  // URL de destino final no Streamlit (ID já validado como UUID)
  const destino     = `${APP_URL}/Inscricao?id=${idSafe}`;
  const destinoSafe = sanitizarHtml(destino);

  const htmlContent = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta http-equiv="refresh" content="0; url=${destinoSafe}" />

  <!-- Open Graph — lido pelo WhatsApp antes do redirect -->
  <meta property="og:title"       content="${tituloSafe}" />
  <meta property="og:description" content="${descricaoSafe}" />
  <meta property="og:image"       content="${imagemSafe}" />
  <meta property="og:url"         content="${destinoSafe}" />
  <meta property="og:type"        content="website" />
  <meta property="og:locale"      content="pt_BR" />

  <!-- Twitter / outros -->
  <meta name="twitter:card"        content="summary_large_image" />
  <meta name="twitter:title"       content="${tituloSafe}" />
  <meta name="twitter:description" content="${descricaoSafe}" />
  <meta name="twitter:image"       content="${imagemSafe}" />

  <title>${tituloSafe}</title>
</head>
<body style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;margin:0;font-family:sans-serif;background:#fff7f0;">
  <p style="font-size:1.4rem;font-weight:600;color:#1A1A2E;">Redirecionando para a página de inscrição...</p>
  <a href="${destinoSafe}" style="font-size:1.1rem;color:#FF6B00;font-weight:600;">Clique aqui se não for redirecionado automaticamente.</a>
</body>
</html>`;

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.status(200).send(htmlContent);
}
