import type { OfferInput } from '../../api/case-types';

export interface OfferValues { offerText: string; declaredSeller: string; offerUrl: string }
export type OfferErrors = Partial<Record<keyof OfferValues, string>>;

export function validateOffer(values: OfferValues): OfferErrors {
  const errors: OfferErrors = {};
  if (!values.offerText.trim()) errors.offerText = 'Copia el texto de la oferta.';
  else if (values.offerText.trim().length > 10000) errors.offerText = 'El texto admite hasta 10000 caracteres.';
  if (!values.declaredSeller.trim()) errors.declaredSeller = 'Indica el vendedor declarado en la oferta.';
  else if (values.declaredSeller.trim().length > 200) errors.declaredSeller = 'El vendedor admite hasta 200 caracteres.';
  if (values.offerUrl.trim()) {
    try {
      const url = new URL(values.offerUrl.trim());
      if (values.offerUrl.trim().length > 2048 || /[\s\u0000-\u001f]/u.test(values.offerUrl.trim()) ||
        !['http:', 'https:'].includes(url.protocol) || url.username || url.password) throw new Error();
    } catch { errors.offerUrl = 'Ingresa un enlace HTTP o HTTPS válido, sin credenciales.'; }
  }
  return errors;
}
export function toOfferInput(values: OfferValues): OfferInput {
  return { offerText: values.offerText.trim(), declaredSeller: values.declaredSeller.trim(),
    ...(values.offerUrl.trim() ? { offerUrl: values.offerUrl.trim() } : {}) };
}
