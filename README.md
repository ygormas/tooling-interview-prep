# Interview Prep Studio

Ferramenta de treino para entrevistas. Você importa um roteiro em Markdown e pratica com cronômetro, teleprompter e debriefing.

*Interview practice tool: import a Markdown script and rehearse with a timer, a teleprompter and a debriefing form. The interface is available in Portuguese, English, Spanish and French.*

## Como usar

1. Preencha o modelo de coleta com seu perfil e a vaga.
2. Leve as respostas, o currículo e o modelo de roteiro para a IA que preferir.
3. Confira se cada resposta é verdadeira e importe o arquivo `.md`.

Os dois modelos e um exemplo fictício estão no próprio app. Use-o para treinar, não para ler respostas durante a entrevista.

## Privacidade

Roteiros e debriefings ficam só no `localStorage` do seu navegador. Não há login, servidor, banco de dados nem rastreamento, e a política de segurança do site bloqueia conexões externas.

- Limpar os dados do navegador apaga tudo. Exporte o que quiser guardar.
- Em computador compartilhado, use "Apagar meus dados" ao terminar.
- Ao usar uma IA para gerar o roteiro, valem as regras de privacidade dela.

## Desenvolvimento

Requer Node.js 24.

```bash
npm ci
npm run dev
npm run check
```

`npm run check` confere os tipos, roda os testes e gera o site em `dist/`.

| Arquivo | Função |
|---|---|
| `src/roadmap.ts` | Lê, valida e exporta o roteiro em Markdown |
| `src/storage.ts` | Salva e recupera os dados no navegador |
| `src/templates.ts` | Modelos e exemplo fictício |
| `src/i18n.ts` | Textos nos quatro idiomas |
| `src/App.tsx` | Telas |

No Windows, use uma pasta de caminho curto. Em caminhos muito longos, o TypeScript não encontra os próprios arquivos.

## Publicação

O site é estático. No Cloudflare Pages, use `npm run build` como comando e `dist` como pasta de saída. O arquivo `public/_headers` define os cabeçalhos de segurança, que o GitHub Pages não aplica.

## Segurança

Veja [SECURITY.md](SECURITY.md). Nunca envie roteiros, currículos ou fichas reais ao repositório.
