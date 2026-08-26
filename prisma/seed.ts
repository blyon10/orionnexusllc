import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { type GarmentKind } from "../src/lib/visuals/garment-svg";

const prisma = new PrismaClient();

const colors = [
  { name: "Bone", hex: "#E8E2D6" },
  { name: "Black", hex: "#1A1916" },
  { name: "Olive", hex: "#5B6248" },
  { name: "Navy", hex: "#243044" },
  { name: "Charcoal", hex: "#4A4743" },
  { name: "Ecru", hex: "#F2EBDD" },
  { name: "Forest", hex: "#2F3D32" },
  { name: "Stone", hex: "#C4BBAE" },
];

const sizes = ["XS", "S", "M", "L", "XL", "XXL"];

type SeedProduct = {
  slug: string;
  name: string;
  kind: GarmentKind;
  description: string;
  shortDescription: string;
  priceCents: number;
  compareAtCents?: number;
  featured?: boolean;
  bestseller?: boolean;
  newArrival?: boolean;
  limited?: boolean;
  collections: string[];
  materials: string;
  colors: string[];
  photo: string;
  hoverPhoto: string;
};

const tees: SeedProduct[] = [
  {
    slug: "first-light-tee",
    name: "First Light Tee",
    kind: "tee",
    shortDescription: "New Year: a rising arc and FIRST LIGHT.",
    description:
      "A quiet mark for the first morning of the year. Gold serif on compact cotton, printed small enough to live in the wardrobe after January ends.",
    priceCents: 6800,
    featured: true,
    newArrival: true,
    collections: ["essentials"],
    materials: "100% cotton, 220gsm jersey, water-based print.",
    colors: ["Bone", "Black"],
    photo: "/products/first-light-tee.png",
    hoverPhoto: "/products/midnight-hour-hoodie.png",
  },
  {
    slug: "king-day-tee",
    name: "King Day Tee",
    kind: "tee",
    shortDescription: "MLK Day: THE DREAM IS WORK.",
    description:
      "Letterpress cream type on black cotton. A Martin Luther King Jr. Day piece that reads as work, not costume — the dream as daily labor.",
    priceCents: 7200,
    collections: ["archive"],
    materials: "100% cotton, 220gsm jersey, water-based print.",
    colors: ["Black", "Bone"],
    photo: "/products/king-day-tee.png",
    hoverPhoto: "/products/king-day-crew.png",
  },
  {
    slug: "quiet-heart-tee",
    name: "Quiet Heart Tee",
    kind: "tee",
    shortDescription: "Valentine's Day: a constellation heart.",
    description:
      "A fine gold-line heart drawn as stars, with PASTA STACK set underneath in spaced capitals. Adult Valentine's — no cartoon, no campaign pink.",
    priceCents: 7400,
    featured: true,
    collections: ["essentials", "limited"],
    materials: "100% cotton, 220gsm jersey, water-based print.",
    colors: ["Bone", "Black"],
    photo: "/products/quiet-heart-tee.png",
    hoverPhoto: "/products/quiet-heart-hoodie.png",
  },
  {
    slug: "two-houses-tee",
    name: "Two Houses Tee",
    kind: "tee",
    shortDescription: "Presidents' Day: twin pediments and 1776.",
    description:
      "Two small neo-classical roofs and the year 1776, printed ivory on navy. Architectural rather than patriotic costume.",
    priceCents: 7000,
    collections: ["archive"],
    materials: "100% cotton, 220gsm jersey, water-based print.",
    colors: ["Navy", "Bone"],
    photo: "/products/two-houses-tee.png",
    hoverPhoto: "/products/two-houses-crew.png",
  },
  {
    slug: "green-hour-tee",
    name: "Green Hour Tee",
    kind: "tee",
    shortDescription: "St. Patrick's Day: a geometric leaf and MARCH 17.",
    description:
      "A gold three-leaf mark reduced to geometry, with the date in tiny tracking. Forest cotton for the seventeenth of March.",
    priceCents: 6800,
    collections: ["essentials"],
    materials: "100% cotton, 220gsm jersey, water-based print.",
    colors: ["Forest", "Bone"],
    photo: "/products/green-hour-tee.png",
    hoverPhoto: "/products/green-hour-hoodie.png",
  },
  {
    slug: "sunday-morning-tee",
    name: "Sunday Morning Tee",
    kind: "tee",
    shortDescription: "Easter: a horizon line and RISE.",
    description:
      "A thin dawn line and a single word. Cut for Easter morning and the Sundays after it.",
    priceCents: 6400,
    collections: ["essentials", "summer"],
    materials: "100% cotton, 200gsm jersey, water-based print.",
    colors: ["Ecru", "Bone"],
    photo: "/products/sunday-morning-tee.png",
    hoverPhoto: "/products/sunday-morning-crew.png",
  },
  {
    slug: "first-toast-tee",
    name: "First Toast Tee",
    kind: "tee",
    shortDescription: "Mother's Day: HOME IS A TABLE.",
    description:
      "A sentence about gathering, not a greeting-card graphic. Warm serif on bone cotton for the second Sunday in May.",
    priceCents: 6800,
    collections: ["essentials"],
    materials: "100% cotton, 220gsm jersey, water-based print.",
    colors: ["Bone", "Ecru"],
    photo: "/products/first-toast-tee.png",
    hoverPhoto: "/products/first-toast-crew.png",
  },
  {
    slug: "folded-flag-tee",
    name: "Folded Flag Tee",
    kind: "tee",
    shortDescription: "Memorial Day: a folded triangle and REMEMBER.",
    description:
      "An abstract flag fold in ivory on black. Designed to be worn with restraint on the last Monday in May.",
    priceCents: 7200,
    collections: ["summer", "archive"],
    materials: "100% cotton, 220gsm jersey, water-based print.",
    colors: ["Black", "Navy"],
    photo: "/products/folded-flag-tee.png",
    hoverPhoto: "/products/folded-flag-crew.png",
  },
  {
    slug: "freedom-day-tee",
    name: "Freedom Day Tee",
    kind: "tee",
    shortDescription: "Juneteenth: JUNE 19 and a single star.",
    description:
      "Gold date and star on black cotton. A Juneteenth piece that stays in rotation after the nineteenth.",
    priceCents: 7400,
    featured: true,
    collections: ["summer", "archive"],
    materials: "100% cotton, 220gsm jersey, water-based print.",
    colors: ["Black", "Bone"],
    photo: "/products/freedom-day-tee.png",
    hoverPhoto: "/products/freedom-day-hoodie.png",
  },
  {
    slug: "independent-tee",
    name: "Independent Tee",
    kind: "tee",
    shortDescription: "Independence Day: JULY 4 as a constellation.",
    description:
      "The Fourth drawn as connected stars on navy cotton. PASTA STACK's Independence Day mark — lookbook, not costume.",
    priceCents: 7600,
    featured: true,
    bestseller: true,
    collections: ["summer", "essentials"],
    materials: "100% cotton, 220gsm jersey, water-based print.",
    colors: ["Navy", "Bone", "Black"],
    photo: "/products/independent-tee.png",
    hoverPhoto: "/products/independent-hoodie.png",
  },
  {
    slug: "labor-tee",
    name: "Labor Tee",
    kind: "tee",
    shortDescription: "Labor Day: BUILT NOT BORROWED.",
    description:
      "Industrial serif on charcoal cotton. A first-Monday-in-September piece about making rather than display.",
    priceCents: 6800,
    collections: ["summer"],
    materials: "100% cotton, 220gsm jersey, water-based print.",
    colors: ["Charcoal", "Black"],
    photo: "/products/labor-tee.png",
    hoverPhoto: "/products/labor-crew.png",
  },
  {
    slug: "harvest-moon-tee",
    name: "Harvest Moon Tee",
    kind: "tee",
    shortDescription: "Halloween: a crescent, stars, and HARVEST.",
    description:
      "Autumn night instead of costume. Cream moon and type on black cotton for October 31 and the week around it.",
    priceCents: 7400,
    newArrival: true,
    limited: true,
    collections: ["limited"],
    materials: "100% cotton, 220gsm jersey, water-based print.",
    colors: ["Black", "Charcoal"],
    photo: "/products/harvest-moon-tee.png",
    hoverPhoto: "/products/harvest-moon-hoodie.png",
  },
  {
    slug: "service-tee",
    name: "Service Tee",
    kind: "tee",
    shortDescription: "Veterans Day: a star and HONOR THE WATCH.",
    description:
      "A small star and a line about the watch, printed on olive cotton. November 11, without camouflage or hardware.",
    priceCents: 7200,
    collections: ["archive"],
    materials: "100% cotton, 220gsm jersey, water-based print.",
    colors: ["Olive", "Black"],
    photo: "/products/service-tee.png",
    hoverPhoto: "/products/service-crew.png",
  },
  {
    slug: "long-table-tee",
    name: "Long Table Tee",
    kind: "tee",
    shortDescription: "Thanksgiving: GIVE THANKS and a wheat line.",
    description:
      "Harvest type on bone cotton. Cut for the table in November and the leftovers in the days after.",
    priceCents: 6800,
    bestseller: true,
    collections: ["essentials"],
    materials: "100% cotton, 220gsm jersey, water-based print.",
    colors: ["Bone", "Ecru"],
    photo: "/products/long-table-tee.png",
    hoverPhoto: "/products/long-table-crew.png",
  },
  {
    slug: "winter-solstice-tee",
    name: "Winter Solstice Tee",
    kind: "tee",
    shortDescription: "Christmas: a gold star and NORTH.",
    description:
      "One star, one word. Christmas as winter light rather than a campaign tree. Gold on black cotton.",
    priceCents: 7600,
    limited: true,
    collections: ["limited", "essentials"],
    materials: "100% cotton, 220gsm jersey, water-based print.",
    colors: ["Black", "Bone"],
    photo: "/products/winter-solstice-tee.png",
    hoverPhoto: "/products/winter-solstice-hoodie.png",
  },
];

const sweats: SeedProduct[] = [
  {
    slug: "midnight-hour-hoodie",
    name: "Midnight Hour Hoodie",
    kind: "sweatshirt",
    shortDescription: "New Year's Eve: 23:59 in gold.",
    description:
      "Thin gold numerals on black fleece. A December 31 hoodie that still works on ordinary midnights.",
    priceCents: 14800,
    newArrival: true,
    limited: true,
    collections: ["limited"],
    materials: "80% cotton, 20% polyester fleece, 420gsm, water-based print.",
    colors: ["Black", "Charcoal"],
    photo: "/products/midnight-hour-hoodie.png",
    hoverPhoto: "/products/first-light-tee.png",
  },
  {
    slug: "king-day-crew",
    name: "King Day Crew",
    kind: "sweatshirt",
    shortDescription: "MLK Day: THE DREAM IS WORK on fleece.",
    description:
      "The same line as the tee, set on charcoal fleece for colder January weeks.",
    priceCents: 13200,
    collections: ["archive"],
    materials: "80% cotton, 20% polyester fleece, 440gsm, water-based print.",
    colors: ["Charcoal", "Black"],
    photo: "/products/king-day-crew.png",
    hoverPhoto: "/products/king-day-tee.png",
  },
  {
    slug: "quiet-heart-hoodie",
    name: "Quiet Heart Hoodie",
    kind: "sweatshirt",
    shortDescription: "Valentine's Day: constellation heart on fleece.",
    description:
      "Gold-line stars forming a heart on ecru fleece. February 14 without a novelty graphic.",
    priceCents: 14200,
    collections: ["essentials", "limited"],
    materials: "80% cotton, 20% polyester fleece, 420gsm, water-based print.",
    colors: ["Ecru", "Bone"],
    photo: "/products/quiet-heart-hoodie.png",
    hoverPhoto: "/products/quiet-heart-tee.png",
  },
  {
    slug: "two-houses-crew",
    name: "Two Houses Crew",
    kind: "sweatshirt",
    shortDescription: "Presidents' Day: pediments on navy fleece.",
    description:
      "Twin roofs and 1776 on navy crew. Mid-February layering without a campaign flag.",
    priceCents: 13400,
    collections: ["archive"],
    materials: "80% cotton, 20% polyester fleece, 440gsm, water-based print.",
    colors: ["Navy", "Charcoal"],
    photo: "/products/two-houses-crew.png",
    hoverPhoto: "/products/two-houses-tee.png",
  },
  {
    slug: "green-hour-hoodie",
    name: "Green Hour Hoodie",
    kind: "sweatshirt",
    shortDescription: "St. Patrick's Day: gold leaf on forest fleece.",
    description:
      "A geometric shamrock reduced to a mark. Forest hoodie for March 17 and the week around it.",
    priceCents: 14400,
    collections: ["essentials"],
    materials: "80% cotton, 20% polyester fleece, 420gsm, water-based print.",
    colors: ["Forest", "Olive"],
    photo: "/products/green-hour-hoodie.png",
    hoverPhoto: "/products/green-hour-tee.png",
  },
  {
    slug: "sunday-morning-crew",
    name: "Sunday Morning Crew",
    kind: "sweatshirt",
    shortDescription: "Easter: RISE on bone fleece.",
    description:
      "Dawn line and a single word on a bone crew. Easter morning, then ordinary Sundays.",
    priceCents: 12800,
    collections: ["essentials", "summer"],
    materials: "100% cotton fleece, 400gsm, water-based print.",
    colors: ["Bone", "Ecru"],
    photo: "/products/sunday-morning-crew.png",
    hoverPhoto: "/products/sunday-morning-tee.png",
  },
  {
    slug: "first-toast-crew",
    name: "First Toast Crew",
    kind: "sweatshirt",
    shortDescription: "Mother's Day: HOME IS A TABLE on fleece.",
    description:
      "The May sentence on a bone crew. Intended for the table, not a gift-aisle graphic.",
    priceCents: 12800,
    collections: ["essentials"],
    materials: "100% cotton fleece, 400gsm, water-based print.",
    colors: ["Bone", "Ecru"],
    photo: "/products/first-toast-crew.png",
    hoverPhoto: "/products/first-toast-tee.png",
  },
  {
    slug: "folded-flag-crew",
    name: "Folded Flag Crew",
    kind: "sweatshirt",
    shortDescription: "Memorial Day: folded triangle on charcoal fleece.",
    description:
      "Abstract flag fold and REMEMBER. A last-Monday-in-May crew cut with restraint.",
    priceCents: 13600,
    collections: ["summer", "archive"],
    materials: "80% cotton, 20% polyester fleece, 440gsm, water-based print.",
    colors: ["Charcoal", "Black"],
    photo: "/products/folded-flag-crew.png",
    hoverPhoto: "/products/folded-flag-tee.png",
  },
  {
    slug: "freedom-day-hoodie",
    name: "Freedom Day Hoodie",
    kind: "sweatshirt",
    shortDescription: "Juneteenth: JUNE 19 on black fleece.",
    description:
      "Gold date and star above the pocket. A Juneteenth hoodie that does not expire on the twentieth.",
    priceCents: 14800,
    collections: ["summer", "archive"],
    materials: "80% cotton, 20% polyester fleece, 420gsm, water-based print.",
    colors: ["Black", "Navy"],
    photo: "/products/freedom-day-hoodie.png",
    hoverPhoto: "/products/freedom-day-tee.png",
  },
  {
    slug: "independent-hoodie",
    name: "Independent Hoodie",
    kind: "sweatshirt",
    shortDescription: "Independence Day: JULY 4 constellation on navy fleece.",
    description:
      "Stars spelling the Fourth. The Independence Day hoodie of the collection.",
    priceCents: 15400,
    featured: true,
    bestseller: true,
    collections: ["summer", "essentials"],
    materials: "80% cotton, 20% polyester fleece, 420gsm, water-based print.",
    colors: ["Navy", "Black"],
    photo: "/products/independent-hoodie.png",
    hoverPhoto: "/products/independent-tee.png",
  },
  {
    slug: "labor-crew",
    name: "Labor Crew",
    kind: "sweatshirt",
    shortDescription: "Labor Day: BUILT NOT BORROWED on charcoal fleece.",
    description:
      "Workshop type on a charcoal crew. First Monday in September, then the rest of the year.",
    priceCents: 13200,
    collections: ["summer"],
    materials: "80% cotton, 20% polyester fleece, 440gsm, water-based print.",
    colors: ["Charcoal", "Navy"],
    photo: "/products/labor-crew.png",
    hoverPhoto: "/products/labor-tee.png",
  },
  {
    slug: "harvest-moon-hoodie",
    name: "Harvest Moon Hoodie",
    kind: "sweatshirt",
    shortDescription: "Halloween: crescent moon on black fleece.",
    description:
      "HARVEST, a crescent, and night sky. October 31 as autumn rather than novelty.",
    priceCents: 15800,
    featured: true,
    bestseller: true,
    newArrival: true,
    limited: true,
    collections: ["limited"],
    materials: "80% cotton, 20% polyester fleece, 420gsm, water-based print.",
    colors: ["Black", "Charcoal"],
    photo: "/products/harvest-moon-hoodie.png",
    hoverPhoto: "/products/harvest-moon-tee.png",
  },
  {
    slug: "service-crew",
    name: "Service Crew",
    kind: "sweatshirt",
    shortDescription: "Veterans Day: HONOR THE WATCH on olive fleece.",
    description:
      "A star and a line about the watch. November 11 on olive, without costume military.",
    priceCents: 13800,
    collections: ["archive"],
    materials: "80% cotton, 20% polyester fleece, 420gsm, water-based print.",
    colors: ["Olive", "Forest"],
    photo: "/products/service-crew.png",
    hoverPhoto: "/products/service-tee.png",
  },
  {
    slug: "long-table-crew",
    name: "Long Table Crew",
    kind: "sweatshirt",
    shortDescription: "Thanksgiving: GIVE THANKS on bone fleece.",
    description:
      "Harvest type on a bone crew. Built for the long table in November.",
    priceCents: 12800,
    collections: ["essentials"],
    materials: "100% cotton fleece, 400gsm, water-based print.",
    colors: ["Bone", "Ecru"],
    photo: "/products/long-table-crew.png",
    hoverPhoto: "/products/long-table-tee.png",
  },
  {
    slug: "winter-solstice-hoodie",
    name: "Winter Solstice Hoodie",
    kind: "sweatshirt",
    shortDescription: "Christmas: a gold star and NORTH.",
    description:
      "One star, one word, black fleece. Christmas as north light. Limited winter run.",
    priceCents: 15800,
    featured: true,
    bestseller: true,
    limited: true,
    collections: ["limited", "essentials"],
    materials: "80% cotton, 20% polyester fleece, 420gsm, water-based print.",
    colors: ["Black", "Navy"],
    photo: "/products/winter-solstice-hoodie.png",
    hoverPhoto: "/products/winter-solstice-tee.png",
  },
];

const TEE_PHOTOS: Record<string, string> = {
  Bone: "/products/tee-bone.png",
  Black: "/products/tee-black.png",
  Olive: "/products/tee-olive.png",
  Navy: "/products/tee-navy.png",
  Charcoal: "/products/tee-charcoal.png",
  Ecru: "/products/tee-ecru.png",
  Forest: "/products/tee-forest.png",
  Stone: "/products/tee-stone.png",
};

const SWEAT_PHOTOS: Record<string, string> = {
  Bone: "/products/crew-bone.png",
  Charcoal: "/products/crew-charcoal.png",
  Navy: "/products/crew-navy.png",
  Black: "/products/hoodie-black.png",
  Forest: "/products/hoodie-forest.png",
  Ecru: "/products/hoodie-ecru.png",
  Olive: "/products/hoodie-olive.png",
  Stone: "/products/crew-stone.png",
};

function sku(slug: string, color: string, size: string) {
  return `ONX-${slug}-${color.slice(0, 3)}-${size}`.toUpperCase();
}

function publicFile(url: string) {
  return path.join(process.cwd(), "public", url.replace(/^\//, ""));
}

function catalogFor(kind: GarmentKind) {
  return kind === "tee" ? TEE_PHOTOS : SWEAT_PHOTOS;
}

function imageForColor(product: SeedProduct, colorName: string) {
  if (existsSync(publicFile(product.photo))) return product.photo;
  const photo = catalogFor(product.kind)[colorName];
  if (photo && existsSync(publicFile(photo))) return photo;
  return `/products/${product.slug}-${colorName.toLowerCase()}.svg`;
}

async function writeProductImages(product: SeedProduct) {
  const dir = path.join(process.cwd(), "public", "products");
  await mkdir(dir, { recursive: true });
  const files: string[] = [];
  const primary = existsSync(publicFile(product.photo))
    ? product.photo
    : imageForColor(product, product.colors[0] ?? "Bone");
  files.push(primary);
  if (
    product.hoverPhoto &&
    product.hoverPhoto !== primary &&
    existsSync(publicFile(product.hoverPhoto))
  ) {
    files.push(product.hoverPhoto);
  }
  return files;
}

async function main() {
  await prisma.orderItem.deleteMany();
  await prisma.inventoryReservation.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.wishlistItem.deleteMany();
  await prisma.wishlist.deleteMany();
  await prisma.review.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.collectionProduct.deleteMany();
  await prisma.product.deleteMany();
  await prisma.collection.deleteMany();
  await prisma.category.deleteMany();
  await prisma.coupon.deleteMany();
  await prisma.newsletterSubscriber.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.passwordResetToken.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.address.deleteMany();
  await prisma.user.deleteMany();

  const tshirts = await prisma.category.create({
    data: {
      slug: "t-shirts",
      name: "T-Shirts",
      description: "Holiday tees in compact cotton.",
      sortOrder: 1,
    },
  });
  const sweatshirts = await prisma.category.create({
    data: {
      slug: "sweatshirts",
      name: "Sweatshirts",
      description: "Holiday fleece with seasonal marks.",
      sortOrder: 2,
    },
  });

  const collections = await Promise.all(
    [
      {
        slug: "essentials",
        name: "American Calendar",
        description: "Marks for the year, cut to stay in rotation.",
        story: "New Year, Valentine's, Easter, Mother's Day, Thanksgiving — the days that return.",
        featured: true,
        sortOrder: 1,
      },
      {
        slug: "summer",
        name: "Summer Holidays",
        description: "Memorial Day through Labor Day.",
        story: "Warm-weather American days: remembrance, Juneteenth, Independence, labor.",
        featured: true,
        sortOrder: 2,
      },
      {
        slug: "archive",
        name: "Heritage",
        description: "MLK Day, Presidents' Day, Veterans Day.",
        sortOrder: 3,
      },
      {
        slug: "limited",
        name: "Night & Winter",
        description: "Halloween, Christmas, and New Year's Eve.",
        featured: true,
        sortOrder: 4,
      },
    ].map((collection) => prisma.collection.create({ data: collection })),
  );
  const collectionMap = Object.fromEntries(
    collections.map((collection) => [collection.slug, collection.id]),
  );

  const allProducts = [
    ...tees.map((product) => ({ ...product, categoryId: tshirts.id })),
    ...sweats.map((product) => ({ ...product, categoryId: sweatshirts.id })),
  ];

  for (const product of allProducts) {
    const images = await writeProductImages(product);
    const created = await prisma.product.create({
      data: {
        slug: product.slug,
        name: product.name,
        description: product.description,
        shortDescription: product.shortDescription,
        categoryId: product.categoryId,
        priceCents: product.priceCents,
        compareAtCents: product.compareAtCents,
        materials: product.materials,
        careInstructions:
          "Machine wash cold with like colors. Hang dry. Do not bleach. Cool iron if needed.",
        fitNotes:
          product.kind === "tee"
            ? "Regular to relaxed fit. If you prefer a closer shape, consider sizing down."
            : "Relaxed fit through the body. Size down for a neater outline.",
        shippingInformation:
          "Orders are typically processed within 1-3 business days and shipped with tracking for U.S. customers.",
        tags: [product.kind, ...product.collections],
        featured: Boolean(product.featured),
        bestseller: Boolean(product.bestseller),
        newArrival: Boolean(product.newArrival),
        limited: Boolean(product.limited),
        seoTitle: product.name,
        seoDescription: product.shortDescription,
        images: {
          create: images.map((url, index) => ({
            url,
            alt: `${product.name} studio view`,
            sortOrder: index,
            isPrimary: index === 0,
          })),
        },
        variants: {
          create: product.colors.flatMap((colorName) => {
            const color = colors.find((item) => item.name === colorName);
            return sizes.map((size) => ({
              size,
              color: colorName,
              colorHex: color?.hex ?? "#CCC",
              sku: sku(product.slug, colorName, size),
              inventory: product.limited ? (size === "M" || size === "L" ? 8 : 3) : 24,
              imageUrl: imageForColor(product, colorName),
            }));
          }),
        },
      },
    });

    for (const slug of product.collections) {
      const collectionId = collectionMap[slug];
      if (!collectionId) continue;
      await prisma.collectionProduct.create({
        data: { collectionId, productId: created.id },
      });
    }
  }

  const seedDemoUsers = process.env.SEED_DEMO_USERS !== "false";
  const passwordHash = await bcrypt.hash(
    process.env.SEED_ADMIN_PASSWORD ?? "ChangeMe_Admin_123",
    12,
  );

  const admin = await prisma.user.create({
    data: {
      email: "admin@example.com",
      name: "Studio Admin",
      passwordHash,
      role: "ADMIN",
      emailVerified: new Date(),
    },
  });

  let customerId: string | null = null;
  if (seedDemoUsers) {
    const customerHash = await bcrypt.hash(
      process.env.SEED_CUSTOMER_PASSWORD ?? "ChangeMe_Customer_123",
      12,
    );
    const customer = await prisma.user.create({
      data: {
        email: "customer@example.com",
        name: "Alex Rivera",
        passwordHash: customerHash,
        role: "CUSTOMER",
        emailVerified: new Date(),
      },
    });
    customerId = customer.id;
  }

  const firstProduct = await prisma.product.findFirst({
    where: { slug: "independent-tee" },
  });
  if (firstProduct && customerId) {
    await prisma.review.create({
      data: {
        productId: firstProduct.id,
        userId: customerId,
        rating: 5,
        title: "The print sits quietly",
        comment:
          "Heavy cotton and a mark that does not shout. I wore it through the Fourth and kept it in rotation.",
        verified: false,
        published: true,
      },
    });
  }

  await prisma.coupon.createMany({
    data: [
      {
        code: "WELCOME10",
        type: "PERCENTAGE",
        value: 10,
        minOrderCents: 8000,
        maxUses: 500,
        active: true,
      },
      {
        code: "STUDIO20",
        type: "FIXED",
        value: 2000,
        minOrderCents: 15000,
        maxUses: 100,
        active: true,
      },
    ],
  });

  console.info("Seed complete.");
  console.info("Admin login: admin@example.com");
  if (seedDemoUsers) {
    console.info("Customer login: customer@example.com");
  }
  console.info(`Admin user id: ${admin.id}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
