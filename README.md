# Interview Prep Studio

Ferramenta de treino para entrevistas. Você importa um roteiro em Markdown e pratica com cronômetro, teleprompter e debriefing.

*Interview practice tool: import a Markdown script and rehearse with a timer, a teleprompter and a debriefing form. The interface is available in Portuguese, English, Spanish and French.*

> Projeto em desenvolvimento. A ferramenta vai receber ajustes ao longo do tempo.

## Como usar

**Etapa 1, fora da ferramenta:** baixe o modelo de coleta e use na IA que preferir para dar contexto sobre você, montar o currículo completo, revisá-lo e encontrar vagas.

**Etapa 2, para cada vaga:**

1. Adapte o currículo à vaga e se candidate.
2. Com a entrevista marcada, reúna o link e o texto completo da vaga.
3. Leve o modelo de roteiro, o currículo e os dados da vaga para sua IA e peça o roteiro em `.md`.
4. Confira se cada resposta é verdadeira e importe o arquivo.
5. Leia o roteiro mais de uma vez e treine em voz alta.

Os dois modelos, um exemplo fictício e o guia completo estão na primeira página do app. Use-o para treinar, não para ler respostas durante a entrevista.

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

`npm run check` roda o lint, confere os tipos, roda os testes e gera o site em `dist/`.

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
