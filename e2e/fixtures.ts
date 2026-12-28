import { readFileSync } from 'node:fs';
import { expect, test as base, type Download, type Page } from '@playwright/test';
import { texts } from '../src/conteudo/i18n';

export { expect };
export const t = texts('pt');
export const KEY = 'interview-prep:v1';
export const BACKUP = `${KEY}:backup`;

// Roteiro fictício, com o mínimo para os fluxos.
export const SCRIPT = `# Roteiro de entrevista: Bia Exemplo, Loja Fictícia (V1)

## 1. A vaga

- **Cargo:** Analista de Testes
- **Quando:** Sexta-feira, às 15h
- **Formato:** Vídeo, 40 minutos
- **O que a vaga pede, em uma frase:** Cuidar da qualidade do site.
- **As três exigências principais:** Testes, Escrita, Organização

## 2. Tempo de resposta

Fale por até 60 segundos.

## 3. O que o recrutador deve lembrar

> Eu encontro a falha antes do cliente.

**Prova:** A lista de testes que a equipe usa.

## 4. Treine estas cinco primeiro

1. Fale sobre você (60s)

## 5. Perguntas prováveis

### Fale sobre você (60s)

> Testo sites há três anos.
>
> Gosto de explicar o que encontrei.

**Atenção:** Pare depois da segunda ideia.

### Por que esta vaga? (45s)

> Quero cuidar de um produto só.

**Se perguntarem mais:** Conte sobre o projeto atual.

## 6. Perguntas para o recrutador

1. Como a equipe testa hoje?

## 7. Frases úteis

- **Precisa pensar:** Vou pensar um instante.

## 8. Erros a evitar

| Evite | Prefira | Por quê |
|---|---|---|
| Falar demais | Parar no principal | Sobra tempo |

## 9. Antes da entrevista

- [ ] Testar o áudio
`;

// Todo teste também confere que o app não acessa outro endereço nem gera erro no console.
export const test = base.extend<{ guard: void }>({
  guard: [async ({ context }, use) => {
    const problems: string[] = [];
    context.on('request', r => {
      if (!/^(http:\/\/127\.0\.0\.1:5199\/|blob:|data:)/.test(r.url())) problems.push(`rede: ${r.url()}`);
    });
    context.on('console', m => { if (m.type() === 'error') problems.push(`console: ${m.text()}`); });
    context.on('weberror', e => problems.push(`erro: ${e.error().message}`));
    await use();
    expect(problems).toEqual([]);
  }, { auto: true }]
});

export async function importScript(page: Page, md = SCRIPT) {
  await page.getByRole('button', { name: t.tabPasteText }).click();
  await page.getByRole('textbox', { name: t.tabPasteText }).fill(md);
  await page.getByRole('button', { name: t.btnApplyScript }).click();
}

export const question = (page: Page, title: string) => page.getByRole('main').getByRole('heading', { name: title });
export const stored = (page: Page, key = KEY) => page.evaluate(k => localStorage.getItem(k), key);
export const content = async (d: Download) => readFileSync(await d.path(), 'utf8');
