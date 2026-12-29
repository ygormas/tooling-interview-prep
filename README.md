# Moretti Ready

*Sua história merece ser bem contada.*

## O que é

O Moretti Ready é o novo nome do PrepStudio. Seus roteiros continuam disponíveis no mesmo navegador e endereço. Você importa um roteiro em Markdown e pratica com cronômetro, teleprompter e debriefing.

*Interview practice tool: import a Markdown script and rehearse with a timer, a teleprompter and a debriefing form. The interface is available in Portuguese, English, Spanish and French.*

## Para quem

Pessoas em processo seletivo que querem treinar as respostas em voz alta. Não precisa de conta.

## Estado atual

Versão 0.2.0, em desenvolvimento e aberta ao público. O que mudou em cada versão está no [CHANGELOG.md](CHANGELOG.md).

- [PRD](docs/prd.md): problema, escopo e o que fica de fora
- [Modelo de ameaças](docs/threat-model.md)
- [Decisões técnicas](docs/adr/)

## Como usar

**Etapa 1, fora da ferramenta:** baixe o modelo de coleta e use na IA que preferir para dar contexto sobre você, montar o currículo completo, revisá-lo e encontrar vagas.

**Etapa 2, para cada vaga:**

1. Adapte o currículo à vaga e se candidate.
2. Com a entrevista marcada, reúna o link e o texto completo da vaga.
3. Leve o modelo de roteiro, o currículo e os dados da vaga para sua IA e peça o roteiro em `.md`.
4. Confira se cada resposta é verdadeira e importe o arquivo.
5. Leia o roteiro mais de uma vez e treine em voz alta.

Os dois modelos, um exemplo fictício e o guia completo estão na primeira página do app. O exemplo em português fica disponível no histórico, fora dos indicadores e filtros de resultado. Use-o para treinar, não para ler respostas durante a entrevista.

### Privacidade

Roteiros e debriefings ficam só no `localStorage` do seu navegador. Não há login, servidor, banco de dados nem rastreamento, e a política de segurança do site bloqueia conexões externas.

- Limpar os dados do navegador apaga tudo. Exporte o que quiser guardar.
- Em computador compartilhado, use "Apagar meus dados" ao terminar.
- Ao usar uma IA para gerar o roteiro, valem as regras de privacidade dela.

### Desenvolvimento

Requer Node.js 24.

```bash
npm ci
npm run dev
npm run check
```

`npm run check` roda o lint, confere os tipos, roda os testes e gera o site em `dist/`.

`npm run test:e2e` testa os fluxos principais no Chromium. Na primeira vez, rode antes `npx playwright install chromium`.

| Pasta | Função |
|---|---|
| `src/dominio/` | Lê, valida e exporta o roteiro em Markdown, e define a vaga salva |
| `src/conteudo/` | Textos nos quatro idiomas, modelos e exemplo fictício |
| `src/casos/` | Casos de uso: importar, editar, treinar, salvar e rever o histórico |
| `src/portas/`, `src/adaptadores/` | O que o app pede ao navegador, e como o navegador atende |
| `src/tela/` | Telas em React |

Quem pode importar o quê está em [docs/arquitetura/regras.md](docs/arquitetura/regras.md), e o lint confere.

No Windows, use uma pasta de caminho curto. Em caminhos muito longos, o TypeScript não encontra os próprios arquivos.

### Segurança

Veja [SECURITY.md](SECURITY.md). Nunca envie roteiros, currículos ou fichas reais ao repositório.

## Onde está publicado

https://entrevista.morettilabs.com.br, no Cloudflare Pages. Cada merge na `main` publica o site, e cada PR ganha uma prévia.

O comando é `npm run build` e a pasta de saída é `dist`. O arquivo `public/_headers` define os cabeçalhos de segurança, que o GitHub Pages não aplica.

## O que falta

- Testar com leitor de tela.
- Testar com roteiros gerados por IA em inglês, espanhol e francês.
- Reduzir os controles do cabeçalho no computador.
