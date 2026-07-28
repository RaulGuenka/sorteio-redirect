# Sorteio Redirect — Open Graph para WhatsApp

Página intermediária hospedada no Vercel que gera previews corretos
no WhatsApp ao compartilhar links de inscrição dos sorteios.

## Como funciona

1. Admin compartilha: `https://seu-projeto.vercel.app/inscricao?id=UUID`
2. WhatsApp lê o HTML com as metatags Open Graph (título, descrição, imagem)
3. Usuário clica → é redirecionado automaticamente para o Streamlit

## Estrutura

```
sorteio-redirect/
├── api/
│   └── inscricao.js   ← Serverless function (busca dados + gera HTML)
├── vercel.json        ← Configuração de rotas
├── package.json
└── README.md
```
