import { createAppUser } from '../src/lib/supabase/provision';
import { PrismaClient, Role, OrderStatus, PaymentStatus, Prisma } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create categories
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { slug: 'showpieces' },
      update: {},
      create: {
        name: 'Showpieces',
        slug: 'showpieces',
        description: 'Stunning copper art pieces that command attention',
        order: 1,
        isActive: true,
      },
    }),
    prisma.category.upsert({
      where: { slug: 'dinnerware' },
      update: {},
      create: {
        name: 'Dinnerware',
        slug: 'dinnerware',
        description: 'Elegant table settings crafted from pure copper',
        order: 2,
        isActive: true,
      },
    }),
    prisma.category.upsert({
      where: { slug: 'serving-ware' },
      update: {},
      create: {
        name: 'Serving Ware',
        slug: 'serving-ware',
        description: 'Beautiful serving pieces for memorable gatherings',
        order: 3,
        isActive: true,
      },
    }),
    prisma.category.upsert({
      where: { slug: 'limited-editions' },
      update: {},
      create: {
        name: 'Limited Editions',
        slug: 'limited-editions',
        description: 'Rare, numbered pieces for discerning collectors',
        order: 4,
        isActive: true,
      },
    }),
  ]);

  console.log('✅ Categories created');

  const [showpieces, dinnerware, servingWare, limitedEditions] = categories;

  // Create products
  const products = [
    // Showpieces
    {
      slug: 'hammered-copper-vase',
      name: 'Hammered Copper Vase',
      shortDesc: 'A stunning hand-hammered vase with intricate patterns',
      description: 'This breathtaking hammered copper vase is a true work of art. Each piece is individually crafted by our master artisans, featuring unique hammer marks that create mesmerizing light reflections. The tall, elegant form makes it a perfect centerpiece for any room.',
      price: 285.00,
      originalPrice: 340.00,
      sku: 'SP-001',
      stock: 15,
      weight: 1.2,
      dimensions: { height: 35, diameter: 15 },
      materials: '100% pure copper, hand-hammered finish',
      careInstructions: 'Hand wash with mild soap. Polish with copper cleaner to maintain shine.',
      images: [
        'https://placehold.co/600x600/1a4a4a/ffffff?text=Copper+Vase',
        'https://placehold.co/600x600/1a4a4a/ffffff?text=Vase+Side',
        'https://placehold.co/600x600/1a4a4a/ffffff?text=Vase+Detail',
      ],
      isActive: true,
      isFeatured: true,
      categoryId: showpieces.id,
    },
    {
      slug: 'copper-tree-of-life-sculpture',
      name: 'Copper Tree of Life Sculpture',
      shortDesc: 'An intricate copper sculpture symbolizing growth and life',
      description: 'The Tree of Life sculpture is a masterful representation of interconnectedness and growth. Hand-crafted from a single sheet of copper, the branches spread organically with remarkable detail. Each leaf is individually shaped, making every sculpture truly one-of-a-kind.',
      price: 420.00,
      sku: 'SP-002',
      stock: 8,
      weight: 1.8,
      dimensions: { height: 45, width: 30 },
      materials: '100% pure copper, patina finish',
      careInstructions: 'Dust regularly with a soft cloth. Use copper-specific wax for patina.',
      images: [
        'https://placehold.co/600x600/1a4a4a/ffffff?text=Tree+of+Life',
        'https://placehold.co/600x600/1a4a4a/ffffff?text=Tree+Detail',
      ],
      isActive: true,
      isFeatured: true,
      categoryId: showpieces.id,
    },
    {
      slug: 'geometric-copper-bowl',
      name: 'Geometric Copper Bowl',
      shortDesc: 'Modern geometric patterns on a classic copper form',
      description: 'This geometric copper bowl bridges the gap between contemporary design and traditional craftsmanship. The precision-cut geometric patterns along the rim create a stunning visual effect.',
      price: 195.00,
      sku: 'SP-003',
      stock: 12,
      weight: 0.8,
      dimensions: { diameter: 25, height: 10 },
      materials: '100% pure copper, polished interior, brushed exterior',
      careInstructions: 'Hand wash with mild soap and dry immediately.',
      images: [
        'https://placehold.co/600x600/1a4a4a/ffffff?text=Geometric+Bowl',
        'https://placehold.co/600x600/1a4a4a/ffffff?text=Bowl+Angle',
      ],
      isActive: true,
      categoryId: showpieces.id,
    },
    // Dinnerware
    {
      slug: 'copper-dinner-plate-set',
      name: 'Copper Dinner Plate Set (4pc)',
      shortDesc: 'Elegant hammered dinner plates for refined dining',
      description: 'Elevate your dining experience with this set of four hand-hammered copper dinner plates. Each plate features a unique hammer pattern that creates beautiful light play. Food-safe lacquer coating ensures durability.',
      price: 165.00,
      sku: 'DW-001',
      stock: 20,
      weight: 2.5,
      dimensions: { diameter: 28 },
      materials: '100% pure copper with food-safe lacquer coating',
      careInstructions: 'Hand wash recommended. Avoid abrasive scrubbers.',
      images: [
        'https://placehold.co/600x600/c4856a/3d2010?text=Copper+Plates',
        'https://placehold.co/600x600/c4856a/3d2010?text=Plates+Set',
      ],
      isActive: true,
      isFeatured: true,
      categoryId: dinnerware.id,
    },
    {
      slug: 'copper-goblet-pair',
      name: 'Copper Goblet Pair',
      shortDesc: 'Handcrafted goblets perfect for special occasions',
      description: 'These stunning copper goblets add a touch of medieval elegance to any table setting. Hand-crafted with a hammered stem and polished bowl. Stainless steel interior lining ensures they are safe for all beverages.',
      price: 89.00,
      sku: 'DW-002',
      stock: 25,
      weight: 0.6,
      dimensions: { height: 18, capacity: 350 },
      materials: 'Pure copper exterior, stainless steel interior lining',
      careInstructions: 'Hand wash and dry immediately.',
      images: [
        'https://placehold.co/600x600/c4856a/3d2010?text=Copper+Goblets',
        'https://placehold.co/600x600/c4856a/3d2010?text=Goblet+Detail',
      ],
      isActive: true,
      categoryId: dinnerware.id,
    },
    {
      slug: 'copper-soup-bowl-set',
      name: 'Copper Soup Bowl Set (4pc)',
      shortDesc: 'Artfully crafted soup bowls with hammered texture',
      description: 'Serve your soups in style with these hand-hammered copper bowls. The warm glow of copper enhances the presentation of any dish. Tin-lined interior ensures food safety.',
      price: 125.00,
      originalPrice: 155.00,
      sku: 'DW-003',
      stock: 18,
      weight: 1.2,
      dimensions: { diameter: 16, depth: 8 },
      materials: 'Pure copper with tin interior lining',
      careInstructions: 'Hand wash with gentle soap. Do not use in microwave.',
      images: [
        'https://placehold.co/600x600/c4856a/3d2010?text=Soup+Bowls',
        'https://placehold.co/600x600/c4856a/3d2010?text=Bowl+Interior',
      ],
      isActive: true,
      categoryId: dinnerware.id,
    },
    // Serving Ware
    {
      slug: 'copper-serving-tray',
      name: 'Ornate Copper Serving Tray',
      shortDesc: 'A grand tray for elegant entertaining',
      description: 'This ornate copper serving tray transforms any gathering into a special occasion. The hand-embossed border features traditional floral motifs. Two sturdy copper handles make carrying easy.',
      price: 210.00,
      sku: 'SW-001',
      stock: 10,
      weight: 2.0,
      dimensions: { length: 50, width: 30, height: 4 },
      materials: '100% pure copper, hand-embossed, lacquered finish',
      careInstructions: 'Wipe with a damp cloth. Polish with copper cleaner.',
      images: [
        'https://placehold.co/600x600/7a9a7a/ffffff?text=Serving+Tray',
        'https://placehold.co/600x600/7a9a7a/ffffff?text=Tray+Handles',
      ],
      isActive: true,
      isFeatured: true,
      categoryId: servingWare.id,
    },
    {
      slug: 'copper-tea-pot',
      name: 'Traditional Copper Teapot',
      shortDesc: 'A beautifully crafted teapot for the perfect brew',
      description: 'Brew your tea in style with this traditional copper teapot. The hammered body conducts heat evenly. The long spout provides a smooth pour, while the wooden handle stays cool. Tin-lined for pure flavor.',
      price: 175.00,
      sku: 'SW-002',
      stock: 14,
      weight: 1.0,
      dimensions: { height: 22, capacity: 1200 },
      materials: 'Pure copper body, tin-lined interior, wooden handle',
      careInstructions: 'Hand wash only. Dry thoroughly after each use.',
      images: [
        'https://placehold.co/600x600/7a9a7a/ffffff?text=Copper+Teapot',
        'https://placehold.co/600x600/7a9a7a/ffffff?text=Teapot+Spout',
      ],
      isActive: true,
      categoryId: servingWare.id,
    },
    {
      slug: 'copper-sugar-creamer-set',
      name: 'Copper Sugar & Creamer Set',
      shortDesc: 'A charming set for your tea or coffee service',
      description: 'Complete your tea service with this charming copper sugar bowl and creamer set. Both pieces feature matching hammered patterns and delicate pouring spouts. Includes a small copper spoon.',
      price: 78.00,
      sku: 'SW-003',
      stock: 0,
      weight: 0.5,
      dimensions: { sugarDiameter: 10, creamerDiameter: 8, height: 12 },
      materials: '100% pure copper, lacquered finish, includes copper spoon',
      careInstructions: 'Hand wash with mild soap. Dry immediately.',
      images: [
        'https://placehold.co/600x600/7a9a7a/ffffff?text=Sugar+Set',
        'https://placehold.co/600x600/7a9a7a/ffffff?text=Creamer+Detail',
      ],
      isActive: false,
      categoryId: servingWare.id,
    },
    // Limited Editions
    {
      slug: 'sultan-copper-jug',
      name: 'The Sultan Edition Copper Jug',
      shortDesc: "A numbered collector's piece with royal engravings",
      description: 'Introducing the Sultan Edition, our most prestigious limited release. Only 50 pieces worldwide, each individually numbered and accompanied by a certificate of authenticity. The intricate hand-engraved floral and geometric patterns draw inspiration from Ottoman palace art.',
      price: 450.00,
      sku: 'LE-001',
      stock: 50,
      weight: 1.5,
      dimensions: { height: 30, diameter: 14 },
      materials: '99.9% pure copper, 24k gold-plated accents, hand-engraved',
      careInstructions: 'Display piece. Wipe gently with a soft, dry cloth. Store in the provided case.',
      images: [
        'https://placehold.co/600x600/6b2d3e/ffffff?text=Sultan+Jug',
        'https://placehold.co/600x600/6b2d3e/ffffff?text=Jug+Engraving',
        'https://placehold.co/600x600/6b2d3e/ffffff?text=Jug+Base',
      ],
      isActive: true,
      isFeatured: true,
      categoryId: limitedEditions.id,
    },
    {
      slug: 'phoenix-copper-bowl',
      name: 'The Phoenix Rising Bowl',
      shortDesc: 'A masterpiece depicting the legendary phoenix',
      description: 'The Phoenix Rising Bowl captures the moment of rebirth in stunning copper relief. Limited to 100 pieces, this collector item features a hand-chased phoenix design that wraps around the entire bowl.',
      price: 380.00,
      sku: 'LE-002',
      stock: 100,
      weight: 2.1,
      dimensions: { diameter: 35, height: 12 },
      materials: 'Pure copper with controlled oxidation, hand-chased relief',
      careInstructions: 'Display only. Avoid touching the surface directly. Dust with soft brush.',
      images: [
        'https://placehold.co/600x600/6b2d3e/ffffff?text=Phoenix+Bowl',
        'https://placehold.co/600x600/6b2d3e/ffffff?text=Phoenix+Detail',
      ],
      isActive: true,
      isFeatured: true,
      categoryId: limitedEditions.id,
    },
    {
      slug: 'ottoman-copper-ewer',
      name: 'Ottoman Heritage Copper Ewer',
      shortDesc: 'Inspired by 16th century Ottoman court ewers',
      description: 'The Ottoman Heritage Ewer pays homage to the magnificent copperwork of the 16th century Ottoman court. Limited to 75 pieces, this replica features traditional tulip and arabesque motifs. The gracefully curved spout and ornate handle showcase the pinnacle of coppersmithing art.',
      price: 320.00,
      sku: 'LE-003',
      stock: 75,
      weight: 1.9,
      dimensions: { height: 35, width: 18 },
      materials: 'Pure copper, silver inlay accents, hand-embossed',
      careInstructions: 'Gentle hand wash only. Polish silver inlay with silver cloth.',
      images: [
        'https://placehold.co/600x600/6b2d3e/ffffff?text=Ottoman+Ewer',
        'https://placehold.co/600x600/6b2d3e/ffffff?text=Ewer+Handle',
      ],
      isActive: true,
      isFeatured: true,
      categoryId: limitedEditions.id,
    },
  ];

  for (const product of products) {
    await prisma.product.upsert({
      where: { slug: product.slug },
      update: product,
      create: product,
    });
  }

  console.log('✅ Products created');

  // Create SiteSettings
  await prisma.siteSettings.upsert({
    where: { id: 'singleton' },
    update: {},
    create: {
      id: 'singleton',
      siteName: 'coopperia.art',
      siteDescription: 'Handcrafted copper masterpieces that elevate everyday living.',
      contactEmail: 'hello@coopperia.art',
      contactPhone: '+90 (212) 555 0199',
      address: 'Istanbul, Turkey',
      freeShippingThreshold: 150.00,
      discountThreshold: 250.00,
      discountRate: 0.10,
      currency: 'USD',
    },
  });

  console.log('✅ Site settings created');

  // Create admin user. The password is NEVER hardcoded — supply it via the
  // ADMIN_PASSWORD environment variable; skip creation if it isn't set.
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (adminPassword) {
    const existingAdmin = await prisma.user.findUnique({ where: { email: 'admin@coopperia.art' } });
    if (!existingAdmin) {
      await createAppUser({ email: 'admin@coopperia.art', name: 'Admin User', password: adminPassword, role: Role.ADMIN });
    }
    // Existing unlinked accounts migrate on sign-in only after their current
    // password is verified. Seeding must never reset an existing identity.
    console.log('✅ Admin user ensured');
  } else {
    console.warn('⚠️  ADMIN_PASSWORD not set — skipping admin creation. Set ADMIN_PASSWORD to create/seed the admin account.');
  }

  console.log('🎉 Database seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });