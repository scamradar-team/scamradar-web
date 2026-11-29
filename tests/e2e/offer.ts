import { expect, type Page } from '@playwright/test';

export function initialResult(page: Page) {
  return page.getByRole('region', { name: 'Una orientación para decidir.' });
}

export function investigationPanel(page: Page) {
  return page.getByRole('region', { name: 'Investigación', exact: true });
}

export async function registerOffer(page: Page, seller: string, domain: string): Promise<string> {
  await page.getByRole('link', { name: 'Nuevo caso', exact: true }).click();
  await page.getByLabel('Texto de la oferta', { exact: true }).fill('Paga un anticipo.');
  await page.getByLabel('Vendedor declarado', { exact: true }).fill(seller);
  await page.getByLabel('Enlace de la oferta (opcional)', { exact: true }).fill(`https://${domain}/oferta`);
  await page.getByRole('button', { name: 'Evaluar oferta' }).click();
  await expect(page).toHaveURL(/\/cases\/(?!new(?:[/?#]|$))[^/?#]+$/);
  await expect(page.getByRole('heading', { name: 'La oferta, a la vista.' })).toBeVisible();
  await expect(initialResult(page)).toContainText(/\b(?:[1-9]\d?|100)\s*\/\s*100\b/, { useInnerText: true });
  const evidence = page.getByRole('region', { name: 'Reglas y evidencias' });
  await expect(evidence.getByText(/versión/i).first()).toBeVisible();
  await expect(evidence.getByText(/\bEvidencias: (?!Sin referencias)/).first()).toBeVisible();
  return new URL(page.url()).pathname;
}

export async function expectInvestigationReport(page: Page) {
  const investigation = investigationPanel(page);
  await expect(investigation.getByText('Completada', { exact: true })).toBeVisible();
  await expect(investigation.getByRole('heading', { name: 'Resumen', exact: true })).toBeVisible();
  await expect(investigation.getByRole('region', { name: 'Evidencia consultada' }).getByRole('list')).toBeVisible();
}
