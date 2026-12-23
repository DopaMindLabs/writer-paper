import { handwriting, expect, reload, test } from './test';

for (const [width, height] of [[1280, 800], [390, 844]]) {
  test('draw, reopen, export and import at ' + width, async ({ page }) => {
    await page.setViewportSize({width, height});
    await handwriting(page);
    const button = (name: string) => page.getByRole('button', { name, exact: true });
    await expect(button('Pen')).toBeVisible();
    await expect(page.getByLabel('Page title')).toHaveValue('Alpine study');
    await page.screenshot({path: 'test-results/paper-' + width + '.png'});
    await button('New page').click();
    await page.getByLabel('Page title').fill('My study');
    await button('Grid').click();
    await button('Vermilion').click();
    await page.mouse.move(width / 3, height / 2);
    await page.mouse.down();
    await page.mouse.move(width * 0.6, height / 2 + 40, {steps: 12});
    await page.mouse.up();
    await button('Undo').click();
    await button('Redo').click();
    await expect(page.getByRole('main')).toHaveAttribute('aria-busy','false');
    await reload(page);
    await expect(page.getByLabel('Page title')).toHaveValue('My study');
    await expect(button('Grid')).toHaveAttribute('aria-pressed','true');
    await button('Export').click();
    const output = page.waitForEvent('download');
    await page.getByText('JSON', {exact:true}).click();
    const file = await output;
    expect(file.suggestedFilename()).toBe('My study.json');
    const bytes = await (await file.createReadStream()).toArray();
    expect(JSON.parse(Buffer.concat(bytes).toString()).strokes).toHaveLength(1);
    await button('Pages').click();
    await page.getByLabel('Import JSON').setInputFiles({
      name:'Reopened.json', mimeType:'application/json', buffer: Buffer.concat(bytes),
    });
    await expect(page.getByLabel('Page title')).toHaveValue('Reopened');
    await button('Pages').click();
    await button('Delete Reopened').click();
    await button('Delete').click();
    await expect(button('Reopened')).toHaveCount(0);
    await button('Alpine study').click();
    await expect(page.getByLabel('Page title')).toHaveValue('Alpine study');
  });
}
