# Histórico de mudanças

Formato: [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/).
Versionamento: [SemVer](https://semver.org/lang/pt-BR/).

## [Não publicado]

### Adicionado

- PRD, modelo de ameaças, decisões técnicas e regras de arquitetura em `docs/`.
- Lint verifica os imports entre camadas, o acesso ao armazenamento, as chamadas de rede comuns e o HTML injetado, com testes das violações.
- Testes dos fluxos principais no navegador, no CI.

### Alterado

- Moretti Ready substitui a marca PrepStudio. A aba e as instruções de revisão acompanham o idioma da interface. Os dados anteriores continuam compatíveis (PRO-260).
- O cronômetro reorganiza os controles em telas estreitas. O exemplo continua disponível sem alterar indicadores ou filtros de resultado.
- Duplicar o exemplo não soma mais nos indicadores nem nos filtros por resultado, e o aviso do histórico diz isso. A vaga duplicada ganha uma marca opcional nos dados salvos (PRO-261).
- A cópia de dados ilegíveis baixa como `moretti-ready-copia.txt` (PRO-261).
- Código dividido em camadas, com portas para o armazenamento e a saída de texto, casos de uso testados sem navegador e telas em componentes. Essa divisão não mudou o formato salvo.
- README com as seções do padrão. O modelo de ameaças saiu do `SECURITY.md` e foi para `docs/`.

### Corrigido

- No debriefing, a nota 5 cabe na tela em celulares de 320 px (PRO-261).
- Os títulos da tela inicial e do histórico seguem a ordem, sem pular nível (PRO-261).

## [0.2.0] - 2026-12-28

### Adicionado

- Botão para baixar a cópia dos dados que o app não conseguiu ler.
- Tabela de títulos e rótulos em quatro idiomas no modelo de roteiro.
- Relatório de importação avisa sobre campos da vaga que não reconhece.
- Lint com oxlint no `npm run check` e no CI.
- CI: título do PR, erros de análise do Semgrep e checagem única `ci`. Dependabot semanal.

### Alterado

- Tema claro em tons pastel, sem branco puro.
- Uma resposta não pode mais ser salva em branco.

### Corrigido

- Exportar e importar preserva quebras de linha e parágrafos de respostas, avisos e continuações.
- Roteiros em inglês, espanhol e francês mantêm data, resumo e exigências da vaga.
- O aviso de dados ilegíveis só fala em cópia quando ela existe. Sem cópia, nada é gravado por cima até a pessoa escolher.
- Dados danificados por outra aba não apagam mais o que está aberto.
- Roteiro com mais de 500 itens em uma lista é recusado com aviso, em vez de perder itens ao recarregar.
- Sugestões de perguntas para o recrutador, na lista lateral, funcionam pelo teclado.
- Contraste dos textos coloridos no tema claro e dos botões verdes.

## [0.1.0] - 2026-12-27

### Adicionado

- Primeira versão: importação de roteiro em Markdown, cronômetro, teleprompter, debriefing e guia do processo, em quatro idiomas, com os dados só no navegador.
