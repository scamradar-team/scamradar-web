import { expect, test, type Page } from '@playwright/test';
import { administratorCredentials, enterAccount, participant, setProviderFailure } from './fixtures';
import { expectInvestigationReport, investigationPanel, registerOffer } from './offer';

const reviewReason = 'Validación controlada con datos de prueba.';

async function createReport(page: Page, domain: string): Promise<string> {
  await page.getByRole('link', { name: 'Reportar este dominio' }).click();
  await expect(page.getByLabel('Dominio', { exact: true })).toHaveValue(domain);
  await page.getByLabel('Descripción', { exact: true }).fill('La oferta de prueba solicita un anticipo.');
  await page.getByRole('button', { name: 'Enviar reporte' }).click();
  await expect(page.getByRole('heading', { name: domain, exact: true })).toBeVisible();
  await expect(page.getByText('Pendiente · sin verificar')).toBeVisible();
  return new URL(page.url()).pathname;
}

async function followDomain(page: Page, domain: string) {
  await page.getByRole('link', { name: 'Seguimiento' }).click();
  await page.getByLabel('Dominio', { exact: true }).fill(domain);
  await page.getByRole('button', { name: 'Seguir dominio' }).click();
  const followed = page.getByRole('listitem').filter({ hasText: domain });
  await expect(followed.getByRole('button', { name: 'Dejar de seguir' })).toBeVisible();
}

async function validateReport(page: Page, domain: string) {
  await page.getByRole('link', { name: 'Revisión', exact: true }).click();
  const report = page.getByRole('listitem').filter({ has: page.getByRole('heading', { name: domain, exact: true }) });
  await expect(report.getByText('Pendiente · sin verificar')).toBeVisible();
  await report.getByLabel('Decisión').selectOption('VALIDATED');
  await report.getByLabel('Motivo de la revisión').fill(reviewReason);
  await report.getByRole('button', { name: 'Guardar revisión' }).click();
  await expect(report).toHaveCount(0);
}

async function markDomainNotification(page: Page, domain: string) {
  await page.getByRole('link', { name: 'Avisos', exact: true }).click();
  const message = page.getByText('Hay un nuevo reporte validado para un dominio seguido.', { exact: true });
  const notification = page.getByRole('listitem').filter({ hasText: domain }).filter({ has: message });
  await expect(notification.getByText('Sin leer', { exact: true })).toBeVisible();
  await notification.getByRole('button', { name: 'Marcar como leída' }).click();
  await expect(notification.getByText('Leída', { exact: true })).toBeVisible();
}

test('registra, analiza, reporta, modera, notifica e investiga una oferta', async ({ page, browser, baseURL, request }) => {
  const adminCredentials = administratorCredentials();
  const { credentials, domain, seller } = participant();
  await setProviderFailure(request, false);

  await test.step('Registro, inicio de sesión e historial propio', async () => {
    await page.goto('/history');
    await expect(page).toHaveURL(/\/login$/);
    await page.getByRole('link', { name: 'Crea una cuenta' }).click();
    await enterAccount(page, credentials, 'register');
    await page.getByRole('button', { name: 'Salir', exact: true }).click();
    await expect(page).toHaveURL(/\/login$/);
    await enterAccount(page, credentials, 'login');
    await expect(page.getByRole('link', { name: 'Revisión', exact: true })).toHaveCount(0);
    await page.getByRole('link', { name: 'Historial', exact: true }).click();
    await expect(page.getByText('Todavía no has registrado ofertas.')).toBeVisible();
  });

  const casePath = await test.step('Caso, resultado inicial y evidencias', async () => {
    const path = await registerOffer(page, seller, domain);
    await expect(page.getByRole('region', { name: `Antecedentes de ${domain}` })
      .getByText('No se encontraron reportes de este dominio.')).toBeVisible();
    return path;
  });

  const reportPath = await test.step('Reporte pendiente y persistencia del seguimiento', async () => {
    const path = await createReport(page, domain);
    await followDomain(page, domain);
    return path;
  });

  await test.step('Moderación administrativa con motivo y aviso leído por el usuario', async () => {
    const adminPage = await browser.newPage({ baseURL });
    try {
      await adminPage.goto('/login');
      await enterAccount(adminPage, adminCredentials, 'login');
      await validateReport(adminPage, domain);
    } finally {
      await adminPage.close();
    }
    await page.bringToFront();
    await markDomainNotification(page, domain);
    await page.goBack();
    await page.goBack();
    await expect(page).toHaveURL(new URL(reportPath, baseURL).href);
    await expect(page.getByText('Revisión administrativa: validado')).toBeVisible();
    await expect(page.getByText(reviewReason)).toBeVisible();
  });

  await test.step('Investigación sobre el caso recuperado desde el historial', async () => {
    await page.getByRole('link', { name: 'Historial', exact: true }).click();
    await page.getByRole('link', { name: seller, exact: true }).click();
    await expect(page).toHaveURL(new URL(casePath, baseURL).href);
    await expect(page.getByRole('region', { name: `Antecedentes de ${domain}` })
      .getByText('Validado', { exact: true })).toBeVisible();
    await investigationPanel(page).getByRole('button', { name: 'Investigar', exact: true }).click();
    await expect(page).toHaveURL(/\?investigationId=[^&]+$/);
    await expectInvestigationReport(page);
    await expect(investigationPanel(page).getByText('Reporte validado sobre el dominio.')).toBeVisible();
    await page.getByRole('button', { name: 'Salir', exact: true }).click();
    await expect(page).toHaveURL(/\/login$/);
  });
});
