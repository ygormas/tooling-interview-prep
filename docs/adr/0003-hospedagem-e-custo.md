# 0003 — Cloudflare Pages, com cabeçalhos de segurança

- Data: 2026-12-28
- Origem: claude · 2026-12-28
- Status: aceita, com o merge do PR que traz este arquivo

## Contexto

O site é estático e depende de cabeçalhos HTTP, porque `frame-ancestors` não funciona em CSP
escrita no HTML.

## Decisão

Cloudflare Pages ligado ao repositório. Cada merge na `main` publica em
https://entrevista.morettilabs.com.br, e cada PR ganha uma prévia. Os cabeçalhos ficam em
`public/_headers`.

**Custo mensal estimado:** zero no plano gratuito, sem contar o domínio, que já existia. O plano
gratuito permite 500 builds por mês
([limites](https://developers.cloudflare.com/pages/platform/limits/), consultados em 28/12/2026).
As prévias também gastam builds.

## Alternativas consideradas

- **GitHub Pages:** simples e gratuito, mas não aplica cabeçalhos próprios.

## Consequências

- O merge na `main` é a publicação. Não há etapa de homologação além da prévia do PR.
- Para voltar atrás, reverta o PR ou publique de novo uma versão anterior no painel do Cloudflare.
- Trocar de hospedagem exige recriar os cabeçalhos no novo lugar.
