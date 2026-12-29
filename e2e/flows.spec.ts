import type { Page } from '@playwright/test';
import { BACKUP, KEY, SCRIPT, content, expect, importScript, question, stored, t, test } from './fixtures';
import { texts } from '../src/conteudo/i18n';

const openHistory = (page: Page) => page.getByRole('banner').getByRole('button', { name: t.myJobsBtn }).click();

test.describe('importar', () => {
  test('texto colado abre o treino e continua lá ao recarregar', async ({ page }) => {
    await page.goto('/');
    await importScript(page);
    await expect(question(page, 'Fale sobre você')).toBeVisible();
    await expect(page.getByRole('status')).toContainText(`${t.openedToast} 2`);
    await page.reload();
    await expect(question(page, 'Fale sobre você')).toBeVisible();
    await expect(page.getByText('Bia Exemplo • Loja Fictícia')).toBeVisible();
  });

  test('arquivo .md abre o treino, e outro tipo é recusado', async ({ page }) => {
    await page.goto('/');
    const input = page.locator('input[type=file]');
    await input.setInputFiles({ name: 'foto.png', mimeType: 'image/png', buffer: Buffer.from('x') });
    await expect(page.getByRole('status')).toContainText(t.fileType);
    await input.setInputFiles({ name: 'roteiro.md', mimeType: 'text/markdown', buffer: Buffer.from(SCRIPT) });
    await expect(question(page, 'Fale sobre você')).toBeVisible();
  });

  test('texto sem perguntas é recusado e nada é salvo', async ({ page }) => {
    await page.goto('/');
    await importScript(page, '# Lista de compras\n\n- Pão');
    await expect(page.getByRole('status')).toContainText(t.noQuestionsToast);
    await expect(page.getByRole('heading', { level: 1, name: t.setupTitle })).toBeVisible();
    expect(await stored(page)).toBeNull();
  });

  test('roteiro incompleto abre com o aviso do que falta', async ({ page }) => {
    await page.goto('/');
    await importScript(page, SCRIPT.replace(/## 7[\s\S]*?(?=## 8)/, '').replace('- **Quando:**', '- **Horóscopo:**'));
    const report = page.getByRole('dialog', { name: t.reportTitle });
    await expect(report).toContainText(t.rescueTitle);
    await expect(report).toContainText('Horóscopo');
    await report.getByRole('button', { name: t.understood }).click();
    await expect(report).toBeHidden();
  });
});

test.describe('treinar', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await importScript(page);
  });

  test('setas e botões trocam a pergunta, dando a volta', async ({ page }) => {
    await page.getByRole('button', { name: t.nextBtn }).click();
    await expect(question(page, 'Por que esta vaga?')).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await expect(question(page, 'Fale sobre você')).toBeVisible();
    await page.keyboard.press('ArrowLeft');
    await expect(question(page, 'Por que esta vaga?')).toBeVisible();
  });

  test('cronômetro inicia, avisa o ritmo, pausa e zera pelo teclado', async ({ page }) => {
    await page.clock.install();
    await page.reload();
    const banner = page.getByRole('banner');
    await expect(banner).toContainText('00:00');
    await page.keyboard.press('Space');
    await page.clock.runFor(46_000);
    await expect(banner).toContainText('00:46');
    await expect(banner).toContainText(t.paceWarn);
    await page.clock.runFor(16_000);
    await expect(banner).toContainText(t.paceOver);
    await page.keyboard.press('Space');
    await page.clock.runFor(5_000);
    await expect(banner).toContainText('01:02');
    await page.keyboard.press('r');
    await expect(banner).toContainText('00:00');
  });

  test('busca, Top 5 e materiais de apoio', async ({ page }) => {
    const side = page.getByRole('complementary');
    await page.keyboard.press('/');
    await page.keyboard.type('produto só');
    await expect(side.getByText('Por que esta vaga?')).toBeVisible();
    await expect(side.getByText('Fale sobre você')).toBeHidden();
    await side.getByRole('button', { name: t.clearSearch }).click();
    await side.getByRole('button', { name: t.tabTop5, exact: true }).click();
    await expect(side.getByText('Fale sobre você')).toBeVisible();
    await expect(side.getByText('Por que esta vaga?')).toBeHidden();
    await side.getByRole('button', { name: t.tabToAsk, exact: true }).click();
    await expect(page.getByRole('main')).toContainText('Como a equipe testa hoje?');
    await side.getByRole('button', { name: t.tabRescueAvoid, exact: true }).click();
    await expect(page.getByRole('main')).toContainText('Vou pensar um instante.');
    await page.getByRole('banner').getByRole('button', { name: t.avoidBtn }).click();
    await expect(page.getByRole('cell', { name: 'Parar no principal' })).toBeVisible();
  });

  test('detalhes da vaga abrem e fecham com Esc', async ({ page }) => {
    await page.getByRole('button', { name: 'Analista de Testes' }).click();
    const role = page.getByRole('dialog', { name: t.roleDetailsTitle });
    await expect(role).toContainText('Cuidar da qualidade do site.');
    await expect(role).toContainText('Organização');
    await page.keyboard.press('Escape');
    await expect(role).toBeHidden();
  });

  test('tamanho do texto e checklist', async ({ page }) => {
    await page.getByRole('button', { name: t.larger }).click();
    await expect(page.getByText('Testo sites há três anos.').locator('..')).toHaveCSS('font-size', '28px');
    await page.getByRole('button', { name: t.fullScript }).click();
    await page.getByRole('checkbox', { name: 'Testar o áudio' }).check();
    await page.reload();
    await page.getByRole('button', { name: t.fullScript }).click();
    await expect(page.getByRole('checkbox', { name: 'Testar o áudio' })).toBeChecked();
  });
});

test.describe('editar e exportar', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await importScript(page);
  });

  test('resposta em branco não é salva', async ({ page }) => {
    await page.getByRole('button', { name: t.editModalTitle }).click();
    const edit = page.getByRole('dialog', { name: t.editModalTitle });
    await edit.getByLabel(t.fBody).fill('  ');
    await edit.getByRole('button', { name: t.saveChanges }).click();
    await expect(edit.getByRole('alert')).toHaveText(t.emptyAnswer);
    await edit.getByRole('button', { name: t.cancel }).click();
    await expect(page.getByText('Testo sites há três anos.')).toBeVisible();
  });

  test('resposta editada é salva e volta igual depois de exportar e importar', async ({ page }) => {
    await page.getByRole('button', { name: t.editModalTitle }).click();
    const edit = page.getByRole('dialog', { name: t.editModalTitle });
    await edit.getByLabel(t.fQuestion, { exact: true }).fill('Quem é você?');
    await edit.getByLabel(t.fBody).fill('Primeira linha\nsegunda linha\n\n- item um\n- item dois');
    await edit.getByLabel(t.fWatch).fill('Respire\ne sorria');
    await edit.getByRole('button', { name: t.saveChanges }).click();
    await expect(page.getByRole('status')).toContainText(t.updatedToast);
    await page.reload();
    await expect(question(page, 'Quem é você?')).toBeVisible();

    const questions = async () => JSON.parse((await stored(page))!).jobs[0].roadmap.questions;
    const before = await questions();
    expect(before[0].paragraphs).toEqual(['Primeira linha\nsegunda linha', '- item um\n- item dois']);
    await page.getByRole('button', { name: t.fullScript }).click();
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: t.exportMdBtn }).click()
    ]);
    expect(download.suggestedFilename()).toBe('roteiro-loja-fictícia.md');
    await page.getByRole('button', { name: t.newScript }).click();
    await importScript(page, await content(download));
    await expect(question(page, 'Quem é você?')).toBeVisible();
    const strip = (qs: { id: string }[]) => qs.map(({ id: _id, ...q }) => q);
    expect(strip(await questions())).toEqual(strip(before));
  });
});

test.describe('debriefing e vagas', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await importScript(page);
  });

  test('debriefing salva sozinho, exporta e aparece no histórico', async ({ page }) => {
    await page.getByRole('banner').getByRole('button', { name: t.debriefBtn }).click();
    await page.getByRole('button', { name: t.resPositive }).click();
    await page.getByRole('button', { name: t.yesOption, exact: true }).click();
    await page.getByLabel(t.feedbackLabel).fill('Gostaram dos exemplos.');
    await page.getByLabel(t.q1HowWasIt).fill('Conversa tranquila.');
    await page.getByRole('button', { name: '5/5' }).click();
    await page.getByLabel(t.q3DoDifferently).fill('Falar mais devagar.');
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: t.exportDebriefMdBtn }).click()
    ]);
    const md = await content(download);
    for (const s of ['Conversa tranquila.', 'Gostaram dos exemplos.', 'Falar mais devagar.']) expect(md).toContain(s);

    await page.reload();
    await openHistory(page);
    const main = page.getByRole('main');
    await expect(main).toContainText('Conversa tranquila.');
    await expect(main).toContainText('Falar mais devagar.');
    await expect(main).toContainText('5.0 / 5');
    await main.getByRole('button', { name: `${t.filterNegative} (0)` }).click();
    await expect(main.getByRole('button', { name: t.openStudioBtn })).toHaveCount(0);
    await main.getByRole('button', { name: `${t.filterPositive} (1)` }).click();
    await main.getByRole('button', { name: t.openDebriefBtn }).click();
    await expect(page.getByLabel(t.q1HowWasIt)).toHaveValue('Conversa tranquila.');
  });

  test('"Nova vaga" pelo teclado leva ao começo da tela inicial', async ({ page }) => {
    await openHistory(page);
    await page.getByRole('button', { name: t.newJobBtn }).press('Enter');
    await expect(page.getByRole('heading', { level: 1, name: t.setupTitle })).toBeVisible();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: t.myJobsBtn })).toBeFocused();
  });

  test('duplica, troca de vaga e exclui até voltar ao início', async ({ page }) => {
    await openHistory(page);
    const main = page.getByRole('main');
    await main.getByRole('button', { name: t.duplicateJobBtn }).click();
    await expect(page.getByRole('status')).toContainText(t.dupToast);
    await expect(main.getByText('V1-COPY')).toBeVisible();
    await main.getByRole('button', { name: t.openStudioBtn }).first().click();
    await expect(page.getByRole('banner')).toContainText('V1-COPY');

    await openHistory(page);
    const confirm = page.getByRole('dialog', { name: t.deleteTitle });
    await main.getByRole('button', { name: t.deleteJobBtn }).first().click();
    await confirm.getByRole('button', { name: t.cancel }).click();
    await expect(main.getByRole('button', { name: t.deleteJobBtn })).toHaveCount(2);
    await main.getByRole('button', { name: t.deleteJobBtn }).first().click();
    await confirm.getByRole('button', { name: t.deleteJobBtn }).click();
    await expect(main.getByText('V1-COPY')).toBeHidden();
    await main.getByRole('button', { name: t.deleteJobBtn }).click();
    await confirm.getByRole('button', { name: t.deleteJobBtn }).click();
    await expect(page.getByRole('heading', { level: 1, name: t.setupTitle })).toBeVisible();
    expect(JSON.parse((await stored(page))!).jobs).toEqual([]);
  });

  test('apagar meus dados limpa o navegador', async ({ page }) => {
    await openHistory(page);
    await page.getByRole('button', { name: t.wipeBtn }).click();
    await page.getByRole('dialog', { name: t.wipeTitle }).getByRole('button', { name: t.wipeBtn }).click();
    await expect(page.getByRole('status')).toContainText(t.wiped);
    expect(await stored(page)).toBeNull();
    await page.reload();
    await expect(page.getByRole('heading', { level: 1, name: t.setupTitle })).toBeVisible();
  });
});

test.describe('proteger os dados', () => {
  test('dados ilegíveis: guarda a cópia e deixa baixar', async ({ page }) => {
    await page.addInitScript(k => { if (!sessionStorage.getItem('ok')) { sessionStorage.setItem('ok', '1'); localStorage.setItem(k, '{quebrado'); } }, KEY);
    await page.goto('/');
    await expect(page.getByRole('alert')).toContainText(t.damaged);
    expect(await stored(page, BACKUP)).toBe('{quebrado');
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('alert').getByRole('button', { name: t.downloadCopy }).click()
    ]);
    expect(download.suggestedFilename()).toBe('moretti-ready-copia.txt');
    expect(await content(download)).toBe('{quebrado');
    await expect(page.getByRole('alert')).toBeHidden();
    await page.reload();
    await expect(page.getByRole('main').getByRole('button', { name: t.downloadCopy })).toBeVisible();
  });

  test('sem espaço para a cópia, nada é gravado por cima até a pessoa escolher', async ({ page }) => {
    await page.addInitScript(([k, b]) => {
      localStorage.setItem(k, '{quebrado');
      const set = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key, value) {
        if (key === b) throw new DOMException('cheio', 'QuotaExceededError');
        set.call(this, key, value);
      };
    }, [KEY, BACKUP]);
    await page.goto('/');
    await expect(page.getByRole('alert')).toContainText(t.damagedNoCopy);
    await importScript(page);
    await expect(question(page, 'Fale sobre você')).toBeVisible();
    expect(await stored(page)).toBe('{quebrado');
    await page.getByRole('alert').getByRole('button', { name: t.discardOld }).click();
    await expect(page.getByRole('alert')).toBeHidden();
    expect(JSON.parse((await stored(page))!).jobs).toHaveLength(1);
  });

  test('sem conseguir salvar, avisa e não diz que salvou', async ({ page }) => {
    await page.addInitScript(() => {
      Storage.prototype.setItem = () => { throw new DOMException('cheio', 'QuotaExceededError'); };
    });
    await page.goto('/');
    await importScript(page);
    await expect(page.getByRole('alert')).toContainText(t.saveFailed);
    await expect(page.getByRole('status')).not.toContainText(t.openedToast);
  });

  test('a mudança em uma aba aparece na outra', async ({ page, context }) => {
    await page.goto('/');
    await importScript(page);
    const other = await context.newPage();
    await other.goto('/');
    await other.getByRole('button', { name: t.editModalTitle }).click();
    const edit = other.getByRole('dialog', { name: t.editModalTitle });
    await edit.getByLabel(t.fBody).fill('Texto da outra aba.');
    await edit.getByRole('button', { name: t.saveChanges }).click();
    await expect(page.getByText('Texto da outra aba.')).toBeVisible();
  });
});

test('idioma e tema ficam salvos', async ({ page }) => {
  await page.goto('/');
  await importScript(page);
  await page.getByRole('combobox', { name: t.language }).selectOption('fr');
  await page.getByRole('button', { name: 'Utiliser le thème clair' }).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.getByRole('button', { name: 'Utiliser le thème sombre' })).toBeVisible();
});

test.describe('celular', () => {
  test.use({ viewport: { width: 375, height: 740 } });

  test('lista e opções abrem pelos botões, sem rolagem lateral', async ({ page }) => {
    await page.goto('/');
    await importScript(page);
    const side = page.getByRole('complementary');
    await expect(side).toBeHidden();
    await page.getByRole('button', { name: t.listBtn, exact: true }).click();
    await side.getByRole('button', { name: 'Por que esta vaga?' }).click();
    await expect(side).toBeHidden();
    await expect(question(page, 'Por que esta vaga?')).toBeVisible();
    await page.getByRole('button', { name: t.optionsBtn, exact: true }).click();
    await expect(page.getByRole('button', { name: t.larger })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
});

test('a demonstração continua acessível sem somar um processo', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(`Moretti Ready · ${t.pageTitle}`);
  await page.getByRole('button', { name: t.btnLoadDemo }).click();
  await openHistory(page);
  await expect(page.getByText(t.demoNote)).toBeVisible();
  await expect(page.getByText(t.statTotalJobs).locator('..')).toContainText('0');
  await expect(page.getByRole('button', { name: t.filterAll })).toContainText('(1)');
});

test('a cópia do exemplo não soma nos indicadores, nem depois do debriefing e de recarregar', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: t.btnLoadDemo }).click();
  await openHistory(page);
  await page.getByTitle(t.duplicateJobBtn).click();
  await expect(page.getByRole('button', { name: t.filterAll })).toContainText('(2)');
  await page.getByRole('button', { name: t.openDebriefBtn }).first().click();
  await page.getByRole('button', { name: t.saveDebriefBtn }).click();
  await page.reload();
  await openHistory(page);
  await expect(page.getByRole('button', { name: t.filterAll })).toContainText('(2)');
  await expect(page.getByText(t.statTotalJobs).locator('..')).toContainText('0');
  await expect(page.getByRole('button', { name: t.filterPending })).toContainText('(0)');
});

for (const width of [320, 375]) {
  test(`cronômetro em francês cabe em ${width}px antes do foco`, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 });
    await page.goto('/');
    await page.getByRole('combobox').selectOption('fr');
    await page.getByRole('button', { name: /Voir un exemple/ }).click();
    const header = page.getByRole('banner');
    await expect(header.getByRole('button', { name: 'Démarrer' })).toBeVisible();
    await page.evaluate(() => document.fonts.ready.then(() => true));
    for (const name of ['Démarrer', 'Zéro']) {
      await expect(header.getByRole('button', { name, exact: true })).toBeInViewport({ ratio: 1 });
    }
  });
}

for (const [width, height] of [[1366, 768], [1280, 800]]) {
  test(`navegação do exemplo visível ao abrir o treino em ${width} × ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.getByRole('button', { name: t.btnLoadDemo }).click();
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { name: 'Fale sobre você' })).toBeVisible();
    await page.evaluate(() => document.fonts.ready.then(() => true));
    for (const name of [t.prevBtn, t.nextBtn]) {
      await expect(main.getByRole('button', { name, exact: true })).toBeInViewport({ ratio: 1 });
    }
    expect(await main.evaluate(el => el.scrollTop)).toBe(0);
  });
}

for (const lang of ['pt', 'en', 'es', 'fr'] as const) {
  test(`as cinco notas cabem em 320px antes do foco (${lang})`, async ({ page }) => {
    const l = texts(lang);
    await page.setViewportSize({ width: 320, height: 740 });
    await page.goto('/');
    await page.getByRole('combobox').selectOption(lang);
    await page.getByRole('button', { name: l.btnLoadDemo }).click();
    await page.getByRole('button', { name: l.optionsBtn, exact: true }).click();
    await page.getByRole('banner').getByRole('button', { name: /^Debriefing/ }).click();
    await page.evaluate(() => document.fonts.ready.then(() => true));
    for (const n of [1, 2, 3, 4, 5]) {
      const box = (await page.getByRole('button', { name: `${n}/5`, exact: true }).boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(320);
    }
    await page.getByRole('button', { name: '5/5', exact: true }).click();
    await expect(page.getByRole('button', { name: '5/5', exact: true })).toHaveAttribute('aria-pressed', 'true');
  });
}

test('os títulos não pulam nível no início e no histórico', async ({ page }) => {
  const levels = () => page.locator('h1, h2, h3, h4, h5, h6').evaluateAll(hs => hs.map(h => Number(h.tagName[1])));
  const ordered = (ls: number[]) => ls[0] === 1 && ls.every((l, i) => i === 0 || l <= ls[i - 1] + 1);
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  expect(ordered(await levels())).toBe(true);
  await page.getByRole('button', { name: t.btnLoadDemo }).click();
  await openHistory(page);
  expect(ordered(await levels())).toBe(true);
});
