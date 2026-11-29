import { randomUUID } from 'node:crypto';
import { expect, type APIRequestContext, type Page } from '@playwright/test';

export interface Credentials {
  email: string;
  password: string;
}

function requireEnvironment(name: string): string {
  const value = process.env[name];
  if (!value?.trim()) throw new Error(`Falta la variable de prueba ${name}.`);
  return value;
}

export function administratorCredentials(): Credentials {
  return { email: requireEnvironment('E2E_ADMIN_EMAIL'), password: requireEnvironment('E2E_ADMIN_PASSWORD') };
}

export function participant() {
  const id = randomUUID();
  return {
    credentials: { email: `e2e-${id}@example.test`, password: `E2e!${randomUUID()}` },
    domain: `e2e-${id}.example.test`,
    seller: `Vendedor de prueba ${id}`,
  };
}

export async function enterAccount(page: Page, credentials: Credentials, mode: 'register' | 'login') {
  const heading = mode === 'register' ? 'Crea tu cuenta.' : 'Vuelve con calma.';
  await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible();
  try {
    await page.getByLabel('Correo electrónico', { exact: true }).fill(credentials.email);
    await page.getByLabel('Contraseña', { exact: true }).fill(credentials.password);
    if (mode === 'register') {
      await page.getByLabel('Confirmar contraseña', { exact: true }).fill(credentials.password);
    }
  } catch {
    throw new Error('No se pudieron completar los campos de acceso.');
  }
  await page.getByRole('button', { name: mode === 'register' ? 'Crear cuenta' : 'Iniciar sesión' }).click();
  await expect(page.getByRole('navigation', { name: 'Navegación principal' })).toBeVisible();
}

export async function setProviderFailure(request: APIRequestContext, fail: boolean) {
  const response = await request.put(requireEnvironment('E2E_PROVIDER_CONTROL_URL'), {
    data: { fail },
    headers: { Authorization: `Bearer ${requireEnvironment('E2E_PROVIDER_CONTROL_TOKEN')}` },
    maxRedirects: 0,
    timeout: 10_000,
  }).catch(() => {
    throw new Error('No se pudo contactar el control del proveedor de prueba.');
  });
  expect(response.ok(), `El control del proveedor de prueba respondió HTTP ${response.status()}.`).toBe(true);
}
