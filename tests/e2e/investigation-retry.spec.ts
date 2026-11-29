import { expect, test } from '@playwright/test';
import { enterAccount, participant, setProviderFailure } from './fixtures';
import { expectInvestigationReport, initialResult, investigationPanel, registerOffer } from './offer';

test('mantiene el análisis ante un fallo del proveedor y reintenta el mismo trabajo', async ({ page, request }) => {
  const { credentials, domain, seller } = participant();

  try {
    await setProviderFailure(request, true);
    await page.goto('/register');
    await enterAccount(page, credentials, 'register');
    await registerOffer(page, seller, domain);
    const originalResult = await initialResult(page).innerText();
    const investigation = investigationPanel(page);

    await test.step('Fallo controlado con resultado inicial disponible', async () => {
      await investigation.getByRole('button', { name: 'Investigar', exact: true }).click();
      await expect(page).toHaveURL(/\?investigationId=[^&]+$/);
      await expect(investigation.getByText('Fallida', { exact: true })).toBeVisible();
      await expect(investigation.getByRole('alert')).toHaveText('El proveedor de análisis no está disponible.');
      await expect(initialResult(page)).toHaveText(originalResult, { useInnerText: true });
    });

    await test.step('Recuperación del proveedor y reintento manual', async () => {
      const originalUrl = page.url();
      await setProviderFailure(request, false);
      await investigation.getByRole('button', { name: 'Reintentar investigación' }).click();
      await expectInvestigationReport(page);
      await expect(page).toHaveURL(originalUrl);
      await expect(initialResult(page)).toHaveText(originalResult, { useInnerText: true });
    });
  } finally {
    await setProviderFailure(request, false);
  }
});
