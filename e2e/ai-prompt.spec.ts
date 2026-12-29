import { expect, test } from '@playwright/test';

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

test('AIプロンプトのコピーと ChatGPT リンクが機能する', async ({ page }) => {
  await page.goto('/');

  await page.getByLabel('相談内容').fill('転職のタイミング');
  await page.getByRole('button', { name: 'この設定で占う' }).click();
  await page.getByRole('button', { name: '結果を見る' }).click();
  await expect(page.getByRole('heading', { name: '占い結果' })).toBeVisible();

  // ChatGPT リンクに相談内容やカード結果を含めない
  const chatgptLink = page.getByRole('link', { name: /ChatGPTを開く/ });
  await expect(chatgptLink).toHaveAttribute('href', 'https://chatgpt.com/');

  // コピー: aria-live 領域に完了通知が出て、クリップボードにプロンプトが入る
  await page.getByRole('button', { name: 'プロンプトをコピー' }).click();
  await expect(page.getByRole('status')).toHaveText(/プロンプトをコピーしました。/);

  const clipboardText = await page.evaluate(() => navigator.clipboard.readText());
  expect(clipboardText).toContain('# タロット総合鑑定の依頼');
  expect(clipboardText).toContain('転職のタイミング');
});

test('ケルト十字の長い相談でもURLは固定で、手動コピーできる', async ({ page }) => {
  const consultation = '架空の相談内容。'.repeat(50);
  await page.addInitScript(() => {
    Object.defineProperty(navigator.clipboard, 'writeText', {
      value: () => Promise.reject(new Error('Clipboard access denied')),
    });
  });
  await page.goto('/');
  await page.getByLabel('相談内容').fill(consultation);
  await page.getByRole('button', { name: /ケルト十字/ }).click();
  await page.getByRole('button', { name: 'この設定で占う' }).click();
  await page.getByRole('button', { name: '結果を見る' }).click();
  await expect(page.getByRole('heading', { name: '占い結果' })).toBeVisible();
  await expect(page.getByRole('link', { name: /ChatGPTを開く/ })).toHaveAttribute('href', 'https://chatgpt.com/');

  await page.getByRole('button', { name: 'プロンプトをコピー' }).click();
  await expect(page.getByRole('status')).toContainText('コピーに失敗しました。');
  const preview = page.getByRole('textbox', { name: 'コピーするプロンプト' });
  await expect(preview).toBeVisible();
  await expect(preview).toHaveValue(new RegExp(consultation));
  await expect(preview).toHaveValue(/ケルト十字/);
  await expect(preview).toHaveAttribute('readonly', '');
});
