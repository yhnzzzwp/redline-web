// wa.me requires international digits, without the Indonesian trunk prefix.
export function normalizeWhatsAppPhone(value: string): string | null {
  if (!/^[+\d\s().-]*$/.test(value)) return null;
  let digits = value.replace(/\D/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  else if (digits.startsWith('0')) digits = '62' + digits.slice(1);
  if (digits.startsWith('620')) digits = '62' + digits.slice(3);
  return /^[1-9]\d{7,14}$/.test(digits) ? digits : null;
}

const DEFAULT_PHONE = '6285640203069';
export function storeWhatsAppPhone(): string {
  return normalizeWhatsAppPhone(process.env.NEXT_PUBLIC_WA_PHONE || DEFAULT_PHONE) ?? DEFAULT_PHONE;
}

export function createWhatsAppLink(productName: string, sku?: string): string {
  const skuText = sku ? `\nSKU: ${sku}` : '';
  const message = `Halo Redline, saya ingin bertanya tentang produk:\n\n*${productName}*${skuText}`;
  return `https://wa.me/${storeWhatsAppPhone()}?text=${encodeURIComponent(message)}`;
}

export function createGeneralWhatsAppLink(): string {
  const message = 'Halo Redline Komputer, saya ingin berkonsultasi mengenai servis / kebutuhan komputer.';
  return `https://wa.me/${storeWhatsAppPhone()}?text=${encodeURIComponent(message)}`;
}
