interface ContentPreviewProps {
  sectionKey: string;
  locale: string;
  drafts: Record<string, string>;
}

function value(drafts: Record<string, string>, key: string, fallback = ''): string {
  const value = drafts[key];
  return typeof value === 'string' && value.trim() !== '' ? value : fallback;
}

export function ContentPreview({ sectionKey, locale, drafts }: ContentPreviewProps) {
  const isImage = (key: string) => {
    const image = value(drafts, key);
    return image ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={image} alt="" className="h-full w-full object-cover" />
    ) : null;
  };

  switch (sectionKey) {
    case 'home.hero': {
      const image = value(drafts, 'home.hero.image');
      const opacity = Number(value(drafts, 'home.hero.imageOpacity', '0.35')) || 0.35;
      return (
        <div className="relative min-h-[420px] overflow-hidden bg-[#3d2218] text-white">
          <div className="absolute inset-0 bg-[linear-gradient(135deg,#1a0f0a_0%,#3d2218_30%,#b8845a_70%,#f5e6d0_100%)]" />
          {image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={image}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
              style={{ opacity: Math.max(0, Math.min(1, opacity)) }}
            />
          )}
          <div className="absolute inset-0 bg-black/35" />
          <div className="relative flex min-h-[420px] items-center px-6 py-12 sm:px-12">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-200/80">
                {locale === 'tr' ? 'El yapımı' : 'Handcrafted'}
              </p>
              <h1 className="mt-4 font-playfair text-4xl font-bold leading-tight sm:text-5xl">
                {value(drafts, 'home.hero.title', 'Handcrafted copper art')}
              </h1>
              <p className="mt-4 text-base text-white/80 sm:text-lg">
                {value(drafts, 'home.hero.subtitle', 'Discover unique pieces made by master artisans.')}
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <span className="rounded-md bg-white px-5 py-3 text-sm font-semibold text-[#4a2a1a]">
                  {value(drafts, 'home.hero.ctaLabel', 'Shop the collection')}
                </span>
                <span className="rounded-md border border-white/40 px-5 py-3 text-sm font-semibold text-white">
                  {value(drafts, 'home.hero.ctaSecondaryLabel', 'Our story')}
                </span>
              </div>
              <div className="mt-8 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/10">
                  ★
                </span>
                <div>
                  <p className="text-sm font-medium text-white/90">
                    {value(drafts, 'home.hero.badgeText', 'Handcrafted by Master Artisans in Istanbul')}
                  </p>
                  <p className="text-xs text-white/50">
                    {value(drafts, 'home.hero.badgeSubtext', 'Since 1998')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    case 'home.about': {
      const image = value(drafts, 'home.about.image');
      const values = [
        {
          title: value(drafts, 'home.about.value1Title', 'Craftsmanship'),
          desc: value(drafts, 'home.about.value1Desc', 'Every piece is shaped and finished by hand.'),
        },
        {
          title: value(drafts, 'home.about.value2Title', 'Sustainability'),
          desc: value(drafts, 'home.about.value2Desc', 'Responsible materials and considered design.'),
        },
        {
          title: value(drafts, 'home.about.value3Title', 'Heritage'),
          desc: value(drafts, 'home.about.value3Desc', 'Techniques passed down through generations.'),
        },
      ];
      return (
        <div className="bg-[#faf7f2] px-6 py-10 sm:px-12">
          <div className="text-center">
            <h2 className="font-playfair text-3xl font-bold text-[#2a1810]">
              {value(drafts, 'home.about.title', 'Our story')}
            </h2>
            <p className="mt-2 font-playfair text-lg italic text-[#8b5e3c]">
              {value(drafts, 'home.about.subtitle', 'Art that lives in everyday use.')}
            </p>
          </div>
          <div className="mt-8 grid grid-cols-1 items-center gap-8 md:grid-cols-2">
            <div className="aspect-[4/3] overflow-hidden rounded-xl bg-[#2a1810]">
              {image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={image} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-white/50">
                  <span className="font-playfair text-6xl font-bold">C</span>
                </div>
              )}
            </div>
            <div className="space-y-3 text-sm leading-relaxed text-[#4a3a2e]">
              <p>{value(drafts, 'home.about.p1', 'We create copper objects...')}</p>
              <p>{value(drafts, 'home.about.p2', 'Each piece begins...')}</p>
              <p>{value(drafts, 'home.about.p3', 'Our workshop...')}</p>
              <p>{value(drafts, 'home.about.p4', 'From the first sketch...')}</p>
            </div>
          </div>
          <h3 className="mt-10 text-center font-playfair text-2xl font-bold text-[#2a1810]">
            {value(drafts, 'home.about.valuesTitle', 'What we believe')}
          </h3>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {values.map((item) => (
              <div key={item.title} className="rounded-lg border border-[#e4d8c9] bg-white p-5 text-center">
                <h4 className="font-playfair text-lg font-bold text-[#2a1810]">{item.title}</h4>
                <p className="mt-2 text-sm text-[#6b5a4b]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      );
    }

    case 'home.contact': {
      return (
        <div className="bg-[#f2ece4] px-6 py-10 sm:px-12">
          <div className="text-center">
            <h2 className="font-playfair text-3xl font-bold text-[#2a1810]">
              {value(drafts, 'home.contact.title', 'Get in touch')}
            </h2>
            <p className="mt-2 text-sm text-[#6b5a4b]">
              {value(drafts, 'home.contact.subtitle', 'Questions about a piece? We are here to help.')}
            </p>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
            <div className="space-y-4 rounded-xl border border-[#e0d2c2] bg-white p-6">
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-[#8b7a68]">
                  {value(drafts, 'home.contact.formNameLabel', 'Name')}
                </label>
                <div className="mt-1 h-11 rounded-md border border-[#d8c8b6] bg-[#faf7f2]" />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-[#8b7a68]">
                  {value(drafts, 'home.contact.formEmailLabel', 'Email')}
                </label>
                <div className="mt-1 h-11 rounded-md border border-[#d8c8b6] bg-[#faf7f2]" />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-[#8b7a68]">
                  {value(drafts, 'home.contact.formMessageLabel', 'Message')}
                </label>
                <div className="mt-1 h-24 rounded-md border border-[#d8c8b6] bg-[#faf7f2]" />
              </div>
              <div className="h-11 rounded-md bg-[#8b5e3c] px-4 py-2 text-center text-sm font-semibold text-white">
                {value(drafts, 'home.contact.submitLabel', 'Send message')}
              </div>
            </div>
            <div className="space-y-5 rounded-xl border border-[#e0d2c2] bg-white p-6 text-sm">
              <div>
                <p className="font-semibold text-[#2a1810]">
                  {value(drafts, 'home.contact.addressLabel', 'Address')}
                </p>
                <p className="mt-1 text-[#6b5a4b]">
                  {value(drafts, 'home.contact.addressValue', 'Istanbul, Turkey')}
                </p>
              </div>
              <div>
                <p className="font-semibold text-[#2a1810]">
                  {value(drafts, 'home.contact.phoneLabel', 'Phone')}
                </p>
                <p className="mt-1 text-[#6b5a4b]">
                  {value(drafts, 'home.contact.phoneValue', '+90 212 000 00 00')}
                </p>
              </div>
              <div>
                <p className="font-semibold text-[#2a1810]">
                  {value(drafts, 'home.contact.emailLabel', 'Email')}
                </p>
                <p className="mt-1 text-[#6b5a4b]">
                  {value(drafts, 'home.contact.emailValue', 'hello@coopperia.art')}
                </p>
              </div>
            </div>
          </div>
        </div>
      );
    }

    case 'navigation.footer': {
      const columns = [
        { title: value(drafts, 'navigation.footer.quickLinksTitle', 'Quick links'), items: [
          value(drafts, 'navigation.footer.footerHomeLabel', 'Home'),
          value(drafts, 'navigation.footer.footerShopLabel', 'Products'),
          value(drafts, 'navigation.footer.footerAboutLabel', 'About'),
        ]},
        { title: value(drafts, 'navigation.footer.customerServiceTitle', 'Customer service'), items: [
          value(drafts, 'navigation.footer.footerFaqLabel', 'FAQ'),
          value(drafts, 'navigation.footer.footerShippingReturnsLabel', 'Shipping & returns'),
          value(drafts, 'navigation.footer.footerPrivacyPolicyLabel', 'Privacy'),
          value(drafts, 'navigation.footer.footerTermsOfServiceLabel', 'Terms'),
        ]},
        { title: value(drafts, 'navigation.footer.accountTitle', 'Account'), items: [
          value(drafts, 'navigation.footer.loginLabel', 'Login'),
          value(drafts, 'navigation.footer.registerLabel', 'Register'),
        ]},
      ];
      return (
        <div className="bg-[#1f1a17] px-6 py-10 text-[#e8ddd0] sm:px-12">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-5">
            <div className="space-y-3 lg:col-span-2">
              <p className="font-playfair text-2xl font-bold">{value(drafts, 'navigation.footer.brandName', 'coopperia.art')}</p>
              <p className="font-playfair text-sm italic text-[#b8a898]">
                {value(drafts, 'navigation.footer.tagline', 'Where art meets utility.')}
              </p>
              <p className="text-sm text-[#a89888]">
                {value(drafts, 'navigation.footer.description', 'Handcrafted copper objects from Istanbul.')}
              </p>
              <div className="flex gap-2 pt-2">
                {['Instagram', 'Facebook', 'Twitter', 'Email'].map((label) => (
                  <span key={label} className="flex h-9 w-9 items-center justify-center rounded-full border border-[#3d3530] text-xs">
                    {label.slice(0, 1)}
                  </span>
                ))}
              </div>
            </div>
            {columns.map((column) => (
              <div key={column.title}>
                <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#c8b8a8]">
                  {column.title}
                </h4>
                <ul className="space-y-2 text-sm text-[#a89888]">
                  {column.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="lg:col-span-1">
              <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#c8b8a8]">
                {value(drafts, 'navigation.footer.newsletterTitle', 'Newsletter')}
              </h4>
              <p className="mb-3 text-sm text-[#a89888]">
                {value(drafts, 'navigation.footer.newsletterDesc', 'Get updates about new pieces.')}
              </p>
              <div className="flex gap-2">
                <div className="h-10 flex-1 rounded-md border border-[#3d3530] bg-[#2d2621]" />
                <div className="h-10 rounded-md bg-[#c4856a] px-3 text-sm text-white">
                  {value(drafts, 'navigation.footer.subscribeLabel', 'Subscribe')}
                </div>
              </div>
            </div>
          </div>
          <div className="mt-8 flex flex-col justify-between gap-2 border-t border-[#3d3530] pt-4 text-xs text-[#7a6a5a] sm:flex-row">
            <p>
              © {new Date().getFullYear()} {value(drafts, 'navigation.footer.brandName', 'coopperia.art')}.{' '}
              {value(drafts, 'navigation.footer.allRightsReserved', 'All rights reserved.')}
            </p>
            <p>{value(drafts, 'navigation.footer.followUs', 'Follow us')}</p>
          </div>
        </div>
      );
    }

    case 'contact.page': {
      return (
        <div className="bg-[#faf7f2] px-6 py-12 sm:px-12">
          <div className="mx-auto max-w-4xl text-center">
            <h1 className="font-playfair text-4xl font-bold text-[#2a1810]">
              {value(drafts, 'contact.page.title', 'Contact us')}
            </h1>
            <p className="mt-3 text-[#6b5a4b]">
              {value(drafts, 'contact.page.subtitle', 'Send us a message and we will reply soon.')}
            </p>
          </div>
          <div className="mx-auto mt-10 grid max-w-4xl grid-cols-1 gap-8 md:grid-cols-2">
            <div className="space-y-4 rounded-xl border border-[#e0d2c2] bg-white p-6">
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-[#8b7a68]">
                  {value(drafts, 'contact.page.nameLabel', 'Name')}
                </label>
                <div className="mt-1 h-11 rounded-md border border-[#d8c8b6] bg-[#faf7f2]" />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-[#8b7a68]">
                  {value(drafts, 'contact.page.emailLabel', 'Email')}
                </label>
                <div className="mt-1 h-11 rounded-md border border-[#d8c8b6] bg-[#faf7f2]" />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-[#8b7a68]">
                  {value(drafts, 'contact.page.messageLabel', 'Message')}
                </label>
                <div className="mt-1 h-28 rounded-md border border-[#d8c8b6] bg-[#faf7f2]" />
              </div>
              <div className="h-11 rounded-md bg-[#8b5e3c] px-4 py-2 text-center text-sm font-semibold text-white">
                {value(drafts, 'contact.page.submitLabel', 'Send message')}
              </div>
            </div>
            <div className="space-y-5 rounded-xl border border-[#e0d2c2] bg-white p-6 text-sm">
              <div>
                <p className="font-semibold text-[#2a1810]">
                  {value(drafts, 'contact.page.addressLabel', 'Address')}
                </p>
                <p className="mt-1 text-[#6b5a4b]">
                  {value(drafts, 'contact.page.addressValue', 'Istanbul, Turkey')}
                </p>
              </div>
              <div>
                <p className="font-semibold text-[#2a1810]">
                  {value(drafts, 'contact.page.phoneLabel', 'Phone')}
                </p>
                <p className="mt-1 text-[#6b5a4b]">
                  {value(drafts, 'contact.page.phoneValue', '+90 212 000 00 00')}
                </p>
              </div>
              <div>
                <p className="font-semibold text-[#2a1810]">
                  {value(drafts, 'contact.page.emailDetailLabel', 'Email')}
                </p>
                <p className="mt-1 text-[#6b5a4b]">
                  {value(drafts, 'contact.page.emailDetailValue', 'hello@coopperia.art')}
                </p>
              </div>
            </div>
          </div>
        </div>
      );
    }

    case 'shop.catalog': {
      return (
        <div className="bg-[#faf7f2] px-6 py-12 sm:px-12">
          <div className="mx-auto max-w-4xl text-center">
            <h1 className="font-playfair text-4xl font-bold text-[#2a1810]">
              {value(drafts, 'shop.catalog.title', 'Shop')}
            </h1>
            <p className="mt-3 text-[#6b5a4b]">
              {value(drafts, 'shop.catalog.subtitle', 'Explore our handcrafted collection.')}
            </p>
          </div>
          <div className="mx-auto mt-8 flex max-w-4xl flex-wrap items-center justify-center gap-3">
            <span className="rounded-full bg-[#8b5e3c] px-4 py-2 text-sm font-semibold text-white">
              {value(drafts, 'shop.catalog.filterAll', 'All')}
            </span>
            <span className="rounded-full border border-[#d8c8b6] px-4 py-2 text-sm">Showpieces</span>
            <span className="rounded-full border border-[#d8c8b6] px-4 py-2 text-sm">Dinnerware</span>
            <span className="mx-2 text-sm text-[#8b7a68]">
              {value(drafts, 'shop.catalog.sortLabel', 'Sort by')}
            </span>
          </div>
          <div className="mx-auto mt-10 max-w-4xl rounded-xl border border-dashed border-[#d8c8b6] bg-white p-10 text-center">
            <p className="font-playfair text-xl font-bold text-[#2a1810]">
              {value(drafts, 'shop.catalog.emptyTitle', 'No products found')}
            </p>
            <p className="mt-2 text-sm text-[#6b5a4b]">
              {value(drafts, 'shop.catalog.emptyText', 'Try adjusting your filters.')}
            </p>
          </div>
        </div>
      );
    }

    case 'seo': {
      return (
        <div className="bg-[#faf7f2] px-6 py-10 sm:px-12">
          <h2 className="font-playfair text-2xl font-bold text-[#2a1810]">SEO preview</h2>
          <div className="mt-4 overflow-hidden rounded-xl border border-[#e0d2c2] bg-white">
            <div className="border-b border-[#e0d2c2] bg-[#f2ece4] px-4 py-2 text-xs text-[#8b7a68]">
              Search result
            </div>
            <div className="p-4">
              <p className="text-xs text-[#6b5a4b]">coopperia.art</p>
              <p className="mt-1 text-lg font-semibold text-[#1a5fb4]">
                {value(drafts, 'seo.siteTitle', 'coopperia.art — Handcrafted Copper Art')}
              </p>
              <p className="mt-1 text-sm text-[#6b5a4b]">
                {value(drafts, 'seo.siteDescription', 'Handcrafted copper art and objects from Istanbul.')}
              </p>
              <p className="mt-3 text-xs text-[#8b7a68]">
                Keywords: {value(drafts, 'seo.keywords', 'copper art, handcrafted, Istanbul')}
              </p>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-[#e0d2c2] bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8b7a68]">Social card title</p>
              <p className="mt-1 text-sm font-semibold text-[#2a1810]">
                {value(drafts, 'seo.ogTitle', 'coopperia.art')}
              </p>
              <p className="mt-1 text-sm text-[#6b5a4b]">
                {value(drafts, 'seo.ogDescription', 'Handcrafted copper art and objects from Istanbul.')}
              </p>
            </div>
            <div className="rounded-xl border border-[#e0d2c2] bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8b7a68]">Twitter card</p>
              <p className="mt-1 text-sm font-semibold text-[#2a1810]">
                {value(drafts, 'seo.twitterTitle', 'coopperia.art')}
              </p>
              <p className="mt-1 text-sm text-[#6b5a4b]">
                {value(drafts, 'seo.twitterDescription', 'Handcrafted copper art and objects.')}
              </p>
            </div>
          </div>
        </div>
      );
    }

    default:
      return (
        <div className="bg-[#faf7f2] px-6 py-10">
          <p className="text-[#6b5a4b]">Preview is not available for this section.</p>
        </div>
      );
  }
}