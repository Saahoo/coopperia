export function formatPrice(value: number, locale: string = 'en'): string {
  const numberLocale = locale === 'tr' ? 'tr-TR' : 'en-US';
  return new Intl.NumberFormat(numberLocale, {
    style: 'currency',
    currency: 'TRY',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

const CATEGORY_NAMES: Record<string, string> = {
  showpieces: 'Gösterimlikler',
  dinnerware: 'Sofra Takımları',
  'serving-ware': 'Servis Ürünleri',
  'limited-editions': 'Sınırlı Üretim',
  kitchenware: 'Mutfak Malzemeleri',
};

export function getCategoryName(
  category: { name: string; slug: string },
  locale: string
): string {
  if (locale !== 'tr') return category.name;
  return CATEGORY_NAMES[category.slug] || category.name;
}
