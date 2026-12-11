export type ContentFieldType = 'text' | 'textarea' | 'image' | 'url' | 'json';

export interface ContentField {
  key: string;
  label: string;
  type: ContentFieldType;
  i18nKey?: string;
  placeholder?: string;
  help?: string;
  defaultValue?: string;
  defaultValueTr?: string;
}

export interface ContentSectionDefinition {
  key: string;
  name: string;
  description: string;
  icon: string;
  sortOrder: number;
  fields: ContentField[];
}

const text = (
  key: string,
  label: string,
  i18nKeyOrOptions?: string | Partial<ContentField>,
  extra: Partial<ContentField> = {},
): ContentField => {
  const options = i18nKeyOrOptions && typeof i18nKeyOrOptions === 'object' ? i18nKeyOrOptions : {};
  const i18nKey = typeof i18nKeyOrOptions === 'string' ? i18nKeyOrOptions : undefined;
  return { key, label, type: 'text', i18nKey, ...options, ...extra };
};

const textarea = (
  key: string,
  label: string,
  i18nKeyOrOptions?: string | Partial<ContentField>,
  extra: Partial<ContentField> = {},
): ContentField => {
  const options = i18nKeyOrOptions && typeof i18nKeyOrOptions === 'object' ? i18nKeyOrOptions : {};
  const i18nKey = typeof i18nKeyOrOptions === 'string' ? i18nKeyOrOptions : undefined;
  return { key, label, type: 'textarea', i18nKey, ...options, ...extra };
};

const image = (
  key: string,
  label: string,
  i18nKeyOrOptions?: string | Partial<ContentField>,
  extra: Partial<ContentField> = {},
): ContentField => {
  const options = i18nKeyOrOptions && typeof i18nKeyOrOptions === 'object' ? i18nKeyOrOptions : {};
  const i18nKey = typeof i18nKeyOrOptions === 'string' ? i18nKeyOrOptions : undefined;
  return { key, label, type: 'image', i18nKey, ...options, ...extra };
};

const url = (
  key: string,
  label: string,
  i18nKeyOrOptions?: string | Partial<ContentField>,
  extra: Partial<ContentField> = {},
): ContentField => {
  const options = i18nKeyOrOptions && typeof i18nKeyOrOptions === 'object' ? i18nKeyOrOptions : {};
  const i18nKey = typeof i18nKeyOrOptions === 'string' ? i18nKeyOrOptions : undefined;
  return { key, label, type: 'url', i18nKey, ...options, ...extra };
};

const json = (
  key: string,
  label: string,
  i18nKeyOrOptions?: string | Partial<ContentField>,
  extra: Partial<ContentField> = {},
): ContentField => {
  const options = i18nKeyOrOptions && typeof i18nKeyOrOptions === 'object' ? i18nKeyOrOptions : {};
  const i18nKey = typeof i18nKeyOrOptions === 'string' ? i18nKeyOrOptions : undefined;
  return { key, label, type: 'json', i18nKey, ...options, ...extra };
};

export const contentSections: ContentSectionDefinition[] = [
  {
    key: 'home.hero',
    name: 'Hero / Home',
    description: 'Main headline, description, buttons, artisan badge and hero background image.',
    icon: 'LayoutTemplate',
    sortOrder: 10,
    fields: [
      text('home.hero.title', 'Main heading', 'hero.title', {
        placeholder: 'Handcrafted copper art, made to last',
      }),
      textarea('home.hero.subtitle', 'Subheading / description', 'hero.subtitle'),
      text('home.hero.ctaLabel', 'Primary button label', 'hero.cta'),
      url('home.hero.ctaLink', 'Primary button link', {
        defaultValue: '/shop',
        placeholder: '/shop',
        help: 'Use a site-relative path such as /shop. The locale prefix is added automatically.',
      }),
      text('home.hero.ctaSecondaryLabel', 'Secondary button label', 'hero.ctaSecondary'),
      text('home.hero.ctaSecondarySection', 'Secondary button scroll target', {
        defaultValue: 'about',
        placeholder: 'about',
        help: 'Scroll target id on the home page: shop, about or contact.',
      }),
      text('home.hero.badgeText', 'Artisan badge text', 'hero.artisanBadge'),
      text('home.hero.badgeSubtext', 'Artisan badge subtext', 'hero.since'),
      text('home.hero.scrollLabel', 'Scroll indicator label', 'hero.scroll'),
      image('home.hero.image', 'Hero background image', {
        help: 'Optional. Leave empty to keep the copper gradient background.',
      }),
      text('home.hero.imageOpacity', 'Hero image opacity', {
        defaultValue: '0.35',
        placeholder: '0.35',
        help: 'A number from 0 to 1.',
      }),
    ],
  },
  {
    key: 'home.about',
    name: 'About / Home',
    description: 'Our story, image, paragraphs and the three core values shown on the home page.',
    icon: 'Info',
    sortOrder: 20,
    fields: [
      text('home.about.title', 'Section title', 'about.title'),
      textarea('home.about.subtitle', 'Section subtitle', 'about.subtitle'),
      image('home.about.image', 'About image', {
        help: 'Optional. Leave empty to keep the existing editorial placeholder.',
      }),
      textarea('home.about.p1', 'Paragraph 1', 'about.p1'),
      textarea('home.about.p2', 'Paragraph 2', 'about.p2'),
      textarea('home.about.p3', 'Paragraph 3', 'about.p3'),
      textarea('home.about.p4', 'Paragraph 4', 'about.p4'),
      text('home.about.valuesTitle', 'Values heading', 'about.values'),
      text('home.about.value1Title', 'Value 1 title', 'about.craftsmanship'),
      textarea('home.about.value1Desc', 'Value 1 description', 'about.craftsmanshipDesc'),
      text('home.about.value2Title', 'Value 2 title', 'about.sustainability'),
      textarea('home.about.value2Desc', 'Value 2 description', 'about.sustainabilityDesc'),
      text('home.about.value3Title', 'Value 3 title', 'about.heritage'),
      textarea('home.about.value3Desc', 'Value 3 description', 'about.heritageDesc'),
    ],
  },
  {
    key: 'home.contact',
    name: 'Contact / Home',
    description: 'Home-page contact heading, address, phone and email details.',
    icon: 'PhoneCall',
    sortOrder: 30,
    fields: [
      text('home.contact.title', 'Section title', 'contact.title'),
      textarea('home.contact.subtitle', 'Section subtitle', 'contact.subtitle'),
      text('home.contact.addressLabel', 'Address label', 'contact.address'),
      text('home.contact.addressValue', 'Address value', 'contact.addressValue'),
      text('home.contact.phoneLabel', 'Phone label', 'contact.phone'),
      text('home.contact.phoneValue', 'Phone value', 'contact.phoneValue'),
      text('home.contact.emailLabel', 'Email label', 'contact.emailLabel'),
      text('home.contact.emailValue', 'Email value', 'contact.emailValue'),
      text('home.contact.formNameLabel', 'Form name label', 'contact.name'),
      text('home.contact.formEmailLabel', 'Form email label', 'contact.email'),
      text('home.contact.formMessageLabel', 'Form message label', 'contact.message'),
      text('home.contact.submitLabel', 'Form submit label', 'contact.send'),
    ],
  },
  {
    key: 'navigation.footer',
    name: 'Navigation & Footer',
    description: 'Menu labels, footer columns, social links, newsletter copy and copyright.',
    icon: 'Navigation',
    sortOrder: 40,
    fields: [
      text('navigation.footer.brandName', 'Brand name', { defaultValue: 'coopperia.art' }),
      text('navigation.footer.tagline', 'Footer tagline', 'footer.tagline'),
      textarea('navigation.footer.description', 'Footer description', 'footer.description'),
      text('navigation.footer.quickLinksTitle', 'Quick links heading', 'footer.quickLinks'),
      text('navigation.footer.customerServiceTitle', 'Customer service heading', 'footer.customerService'),
      text('navigation.footer.accountTitle', 'Account heading', 'footer.account'),
      text('navigation.footer.newsletterTitle', 'Newsletter heading', 'footer.newsletter'),
      textarea('navigation.footer.newsletterDesc', 'Newsletter description', 'footer.newsletterDesc'),
      text('navigation.footer.emailPlaceholder', 'Newsletter placeholder', 'footer.emailPlaceholder'),
      text('navigation.footer.subscribeLabel', 'Newsletter button', 'footer.subscribe'),
      text('navigation.footer.loginLabel', 'Login link', 'footer.login'),
      text('navigation.footer.registerLabel', 'Register link', 'footer.register'),
      text('navigation.footer.footerHomeLabel', 'Footer home link', 'footer.home'),
      text('navigation.footer.footerShopLabel', 'Footer shop link', 'footer.products'),
      text('navigation.footer.footerAboutLabel', 'Footer about link', 'footer.about'),
      text('navigation.footer.footerJournalLabel', 'Footer journal link', 'footer.journal'),
      text('navigation.footer.footerContactLabel', 'Footer contact link', 'footer.contact'),
      text('navigation.footer.footerFaqLabel', 'FAQ link', 'footer.faq'),
      text('navigation.footer.footerShippingReturnsLabel', 'Shipping & returns link', 'footer.shippingReturns'),
      text('navigation.footer.footerPrivacyPolicyLabel', 'Privacy policy link', 'footer.privacyPolicy'),
      text('navigation.footer.footerTermsOfServiceLabel', 'Terms link', 'footer.termsOfService'),
      text('navigation.footer.footerContactUsLabel', 'Contact link', 'footer.contactUs'),
      text('navigation.footer.allRightsReserved', 'Copyright text', 'footer.allRightsReserved'),
      text('navigation.footer.followUs', 'Follow us text', 'footer.followUs'),
      url('navigation.footer.socialInstagram', 'Instagram URL', {
        defaultValue: 'https://instagram.com/',
      }),
      url('navigation.footer.socialFacebook', 'Facebook URL', {
        defaultValue: 'https://facebook.com/',
      }),
      url('navigation.footer.socialTwitter', 'Twitter URL', {
        defaultValue: 'https://twitter.com/',
      }),
      url('navigation.footer.socialEmail', 'Email URL', {
        defaultValue: 'mailto:hello@coopperia.art',
      }),
    ],
  },
  {
    key: 'navigation.header',
    name: 'Header Navigation',
    description: 'Header menu labels, account links and login/register actions.',
    icon: 'Menu',
    sortOrder: 25,
    fields: [
      text('navigation.header.home', 'Home link', 'nav.home'),
      text('navigation.header.shop', 'Shop link', 'nav.shop'),
      text('navigation.header.about', 'About link', 'nav.about'),
      text('navigation.header.contact', 'Contact link', 'nav.contact'),
      text('navigation.header.account', 'Account label', 'header.myAccount'),
      text('navigation.header.orders', 'Orders label', 'header.myOrders'),
      text('navigation.header.track', 'Track order label', 'header.trackCargo'),
      text('navigation.header.wishlist', 'Wishlist label', 'header.wishlist'),
      text('navigation.header.logout', 'Logout label', 'header.logout'),
      text('navigation.header.login', 'Login label', 'header.login'),
      text('navigation.header.register', 'Register label', 'header.register'),
    ],
  },
  {
    key: 'contact.page',
    name: 'Contact Page',
    description: 'Standalone contact page heading, form labels and contact details.',
    icon: 'Mail',
    sortOrder: 50,
    fields: [
      text('contact.page.title', 'Page title', 'contact.title'),
      textarea('contact.page.subtitle', 'Page subtitle', 'contact.subtitle'),
      text('contact.page.nameLabel', 'Name label', 'contact.name'),
      text('contact.page.emailLabel', 'Email label', 'contact.email'),
      text('contact.page.messageLabel', 'Message label', 'contact.message'),
      text('contact.page.submitLabel', 'Submit label', 'contact.send'),
      text('contact.page.addressLabel', 'Address label', 'contact.address'),
      text('contact.page.addressValue', 'Address value', 'contact.addressValue'),
      text('contact.page.phoneLabel', 'Phone label', 'contact.phone'),
      text('contact.page.phoneValue', 'Phone value', 'contact.phoneValue'),
      text('contact.page.emailDetailLabel', 'Email detail label', 'contact.emailLabel'),
      text('contact.page.emailDetailValue', 'Email detail value', 'contact.emailValue'),
      text('contact.page.sentSuccess', 'Success message', 'contact.sentSuccess'),
      text('contact.page.sentError', 'Error message', 'contact.sentError'),
    ],
  },
  {
    key: 'shop.catalog',
    name: 'Shop / Catalog',
    description: 'Shop heading, empty-state text and catalog control labels.',
    icon: 'Store',
    sortOrder: 60,
    fields: [
      text('shop.catalog.title', 'Page title', 'products.title'),
      textarea('shop.catalog.subtitle', 'Page subtitle', 'products.subtitle'),
      text('shop.catalog.emptyTitle', 'Empty state title', {
        defaultValue: 'No products found',
        defaultValueTr: 'Ürün bulunamadı',
      }),
      textarea('shop.catalog.emptyText', 'Empty state text', {
        defaultValue: 'Try adjusting your filters or check back soon.',
        defaultValueTr: 'Filtrelerinizi ayarlamayı deneyin ya da sonra tekrar kontrol edin.',
      }),
      text('shop.catalog.filterAll', 'All products filter', 'products.filterAll'),
      text('shop.catalog.sortLabel', 'Sort label', 'products.sortBy'),
      text('shop.catalog.viewDetails', 'View details label', 'products.viewDetails'),
      text('shop.catalog.inStock', 'In stock label', 'products.inStock'),
    ],
  },
  {
    key: 'seo',
    name: 'SEO Settings',
    description: 'Site title, descriptions, keywords and social sharing metadata.',
    icon: 'Search',
    sortOrder: 70,
    fields: [
      text('seo.siteTitle', 'Site title', { defaultValue: 'coopperia.art — Handcrafted Copper Art' }),
      textarea('seo.siteDescription', 'Site description', {
        defaultValue:
          'Discover handcrafted copper and art objects from Istanbul. Unique pieces for homes and collectors.',
      }),
      textarea('seo.keywords', 'Keywords (comma separated)', {
        defaultValue: 'copper art, handcrafted, Istanbul, home decor, ceramics',
      }),
      text('seo.ogTitle', 'Social sharing title', { defaultValue: 'coopperia.art' }),
      textarea('seo.ogDescription', 'Social sharing description', {
        defaultValue: 'Handcrafted copper art and objects from Istanbul.',
      }),
      url('seo.ogImage', 'Social sharing image', {
        defaultValue: '/images/og-default.jpg',
      }),
      text('seo.twitterTitle', 'Twitter title', { defaultValue: 'coopperia.art' }),
      textarea('seo.twitterDescription', 'Twitter description', {
        defaultValue: 'Handcrafted copper art and objects from Istanbul.',
      }),
    ],
  },
];

const sectionByKey = new Map(contentSections.map((section) => [section.key, section]));

export function getSectionDefinition(key: string): ContentSectionDefinition | undefined {
  return sectionByKey.get(key);
}

export function getFieldDefinition(sectionKey: string, fieldKey: string): ContentField | undefined {
  return sectionByKey.get(sectionKey)?.fields.find((field) => field.key === fieldKey);
}

export function getFieldType(type: ContentFieldType): 'TEXT' | 'TEXTAREA' | 'IMAGE' | 'URL' | 'JSON' {
  switch (type) {
    case 'textarea':
      return 'TEXTAREA';
    case 'image':
      return 'IMAGE';
    case 'url':
      return 'URL';
    case 'json':
      return 'JSON';
    default:
      return 'TEXT';
  }
}