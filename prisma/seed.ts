import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { garmentSvg, type GarmentKind } from "../src/lib/visuals/garment-svg";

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
};

const tees: SeedProduct[] = [
  {
    slug: "heavyweight-box-tee",
    name: "Heavyweight Box Tee",
    kind: "tee",
    shortDescription: "A squared silhouette in dense cotton jersey.",
    description:
      "Cut with a dropped shoulder and a slightly cropped hem, the Heavyweight Box Tee is built from compact 240gsm cotton. It holds its shape after washing and is designed as a first layer you will reach for without thinking.",
    priceCents: 6800,
    featured: true,
    bestseller: true,
    collections: ["essentials", "summer"],
    materials: "100% organic cotton, 240gsm jersey.",
    colors: ["Bone", "Black", "Olive", "Navy"],
  },
  {
    slug: "classic-crew",
    name: "Classic Crew",
    kind: "tee",
    shortDescription: "A set-in sleeve crew with a clean rib collar.",
    description:
      "The Classic Crew is the quiet foundation of the wardrobe. Midweight jersey, a bound neckline, and a regular fit that sits close without clinging.",
    priceCents: 5400,
    bestseller: true,
    collections: ["essentials"],
    materials: "100% cotton, 200gsm jersey.",
    colors: ["Bone", "Black", "Charcoal"],
  },
  {
    slug: "relaxed-pocket-tee",
    name: "Relaxed Pocket Tee",
    kind: "tee",
    shortDescription: "An easy tee with a single chest pocket.",
    description:
      "A longer, easier drape with a patch pocket set slightly off-center. Intended to be worn untucked, over shorts or under a sweatshirt.",
    priceCents: 6200,
    newArrival: true,
    collections: ["summer"],
    materials: "100% cotton, 180gsm slub jersey.",
    colors: ["Ecru", "Olive", "Stone"],
  },
  {
    slug: "compact-knit-tee",
    name: "Compact Knit Tee",
    kind: "tee",
    shortDescription: "Fine-gauge knit with a closer body.",
    description:
      "Knit rather than cut-and-sew, this tee has a quieter surface and a slightly more tailored line through the shoulder.",
    priceCents: 7800,
    collections: ["archive"],
    materials: "100% cotton compact knit.",
    colors: ["Navy", "Black", "Bone"],
  },
  {
    slug: "vintage-wash-tee",
    name: "Vintage Wash Tee",
    kind: "tee",
    shortDescription: "Garment-washed for a broken-in hand feel.",
    description:
      "Each piece is washed to soften the cotton and mute the dye. Expect slight variation from piece to piece — that is the point.",
    priceCents: 6400,
    compareAtCents: 7800,
    collections: ["archive"],
    materials: "100% cotton, garment washed.",
    colors: ["Charcoal", "Forest", "Stone"],
  },
  {
    slug: "oversized-studio-tee",
    name: "Oversized Studio Tee",
    kind: "tee",
    shortDescription: "A long-line studio cut with an open neck.",
    description:
      "Designed for movement in the studio and stillness everywhere else. The armhole is dropped and the body is generously cut.",
    priceCents: 7200,
    featured: true,
    newArrival: true,
    collections: ["summer", "essentials"],
    materials: "100% cotton, 220gsm.",
    colors: ["Ecru", "Black", "Bone"],
  },
  {
    slug: "fine-jersey-tee",
    name: "Fine Jersey Tee",
    kind: "tee",
    shortDescription: "A lighter jersey for warmer days.",
    description:
      "Thin but not fragile. The Fine Jersey Tee is cut to layer under a sweatshirt or wear on its own in heat.",
    priceCents: 4800,
    collections: ["summer"],
    materials: "100% cotton, 160gsm.",
    colors: ["Bone", "Ecru", "Navy"],
  },
  {
    slug: "graphic-mark-tee",
    name: "Graphic Mark Tee",
    kind: "tee",
    shortDescription: "A small tonal mark, printed once.",
    description:
      "A limited run with a single tonal mark at the chest. Printed in-house on the Heavyweight Box Tee body.",
    priceCents: 7400,
    limited: true,
    featured: true,
    collections: ["limited"],
    materials: "100% cotton with water-based print.",
    colors: ["Black", "Bone"],
  },
  {
    slug: "longline-tee",
    name: "Longline Tee",
    kind: "tee",
    shortDescription: "Extended hem for a leaner vertical line.",
    description:
      "A longer body with a curved hem. Wear it as a tunic over trousers or as a simple extra length under a jacket.",
    priceCents: 6600,
    collections: ["essentials"],
    materials: "100% cotton, 200gsm.",
    colors: ["Stone", "Black", "Olive"],
  },
  {
    slug: "ribbed-neck-tee",
    name: "Ribbed Neck Tee",
    kind: "tee",
    shortDescription: "A heavier rib collar that keeps its shape.",
    description:
      "The collar is the detail: a dense 2x2 rib that resists collapse. Everything else is left quiet.",
    priceCents: 5800,
    collections: ["essentials"],
    materials: "100% cotton body, cotton rib collar.",
    colors: ["Forest", "Navy", "Bone"],
  },
];

const sweats: SeedProduct[] = [
  {
    slug: "heavy-fleece-crew",
    name: "Heavy Fleece Crew",
    kind: "sweatshirt",
    shortDescription: "Brush-backed fleece with a set-in sleeve.",
    description:
      "A substantial crew in loopback fleece. Rib at the cuff, collar, and hem is dense enough to last. This is the sweatshirt that becomes a default.",
    priceCents: 12800,
    featured: true,
    bestseller: true,
    collections: ["essentials"],
    materials: "80% cotton, 20% polyester fleece, 460gsm.",
    colors: ["Bone", "Charcoal", "Navy"],
  },
  {
    slug: "classic-hoodie",
    name: "Classic Hoodie",
    kind: "sweatshirt",
    shortDescription: "A balanced hood, kangaroo pocket, and clean drawcord.",
    description:
      "Cut to sit straight through the body with enough room in the hood to feel considered rather than costume. Metal eyelets, cotton drawcord.",
    priceCents: 13800,
    bestseller: true,
    collections: ["essentials"],
    materials: "80% cotton, 20% polyester fleece, 420gsm.",
    colors: ["Black", "Bone", "Forest"],
  },
  {
    slug: "cropped-crew",
    name: "Cropped Crew",
    kind: "sweatshirt",
    shortDescription: "A shorter body with a wide rib hem.",
    description:
      "The Cropped Crew hits closer to the waist. Designed to pair with a higher-rise trouser without extra bulk.",
    priceCents: 11800,
    newArrival: true,
    collections: ["summer"],
    materials: "100% cotton fleece, 400gsm.",
    colors: ["Ecru", "Olive", "Stone"],
  },
  {
    slug: "zip-hoodie",
    name: "Zip Hoodie",
    kind: "sweatshirt",
    shortDescription: "A full zip with a covered placket.",
    description:
      "A through-zip that can be worn open over a tee. The zipper is reverse-coil so the face of the garment stays quiet.",
    priceCents: 14800,
    collections: ["essentials"],
    materials: "80% cotton, 20% polyester, 420gsm.",
    colors: ["Black", "Navy", "Charcoal"],
  },
  {
    slug: "relaxed-mock-neck",
    name: "Relaxed Mock Neck",
    kind: "sweatshirt",
    shortDescription: "A low mock neck without a hood or pocket.",
    description:
      "Reduced to a column of fleece. No hardware, no graphics. The mock neck is low enough to layer.",
    priceCents: 13200,
    featured: true,
    collections: ["archive"],
    materials: "100% cotton fleece, 440gsm.",
    colors: ["Bone", "Forest", "Black"],
  },
  {
    slug: "vintage-wash-sweat",
    name: "Vintage Wash Sweat",
    kind: "sweatshirt",
    shortDescription: "Pigment-dyed and washed for a faded surface.",
    description:
      "Color sits in the cotton rather than on it. The wash process is controlled, but no two pieces are identical.",
    priceCents: 12400,
    compareAtCents: 14800,
    collections: ["archive"],
    materials: "100% cotton, pigment dyed.",
    colors: ["Olive", "Charcoal", "Stone"],
  },
  {
    slug: "oversized-hoodie",
    name: "Oversized Hoodie",
    kind: "sweatshirt",
    shortDescription: "Dropped shoulder, deep hood, extra length in the sleeve.",
    description:
      "Built for a larger shape without becoming shapeless. The pocket is set lower. The hem is slightly curved.",
    priceCents: 15400,
    newArrival: true,
    collections: ["essentials", "limited"],
    materials: "80% cotton, 20% polyester, 460gsm.",
    colors: ["Black", "Ecru", "Navy"],
  },
  {
    slug: "quarter-zip",
    name: "Quarter Zip",
    kind: "sweatshirt",
    shortDescription: "A half-placket fleece with a stand collar.",
    description:
      "Useful as a third piece when a hoodie is too much. The zipper stops at the chest, leaving the body uninterrupted.",
    priceCents: 14200,
    collections: ["essentials"],
    materials: "80% cotton, 20% polyester, 400gsm.",
    colors: ["Navy", "Bone", "Forest"],
  },
  {
    slug: "sherpa-lined-crew",
    name: "Sherpa-Lined Crew",
    kind: "sweatshirt",
    shortDescription: "Seasonal fleece with a sherpa interior.",
    description:
      "A colder-month crew. The exterior stays smooth; the interior is a low-pile sherpa. Not intended as year-round wear.",
    priceCents: 16800,
    limited: true,
    collections: ["limited"],
    materials: "Cotton fleece shell, polyester sherpa lining.",
    colors: ["Charcoal", "Forest"],
  },
  {
    slug: "graphic-sweat",
    name: "Graphic Sweat",
    kind: "sweatshirt",
    shortDescription: "Limited print on the Heavy Fleece Crew.",
    description:
      "A small-run print on the back shoulder. Produced in a numbered batch and not restocked once sizes are gone.",
    priceCents: 15800,
    limited: true,
    featured: true,
    collections: ["limited"],
    materials: "Cotton fleece with water-based print.",
    colors: ["Black", "Bone"],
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

const ALT_PHOTOS: Partial<Record<GarmentKind, Record<string, string>>> = {
  tee: { Bone: "/products/tee-bone-alt.png" },
  sweatshirt: { Black: "/products/hoodie-black-alt.png" },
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
  const photo = catalogFor(product.kind)[colorName];
  if (photo && existsSync(publicFile(photo))) return photo;
  return `/products/${product.slug}-${colorName.toLowerCase()}.svg`;
}

async function writeProductImages(product: SeedProduct) {
  const dir = path.join(process.cwd(), "public", "products");
  await mkdir(dir, { recursive: true });
  const files: string[] = [];
  for (const [index, colorName] of product.colors.entries()) {
    const color = colors.find((item) => item.name === colorName);
    if (!color) continue;
    const photo = catalogFor(product.kind)[colorName];
    if (photo && existsSync(publicFile(photo))) {
      files.push(photo);
      if (index === 0) {
        const alt =
          ALT_PHOTOS[product.kind]?.[colorName] ?? "/brand/fabric-cotton.png";
        if (existsSync(publicFile(alt))) files.push(alt);
      }
      continue;
    }
    const file = `${product.slug}-${color.name.toLowerCase()}.svg`;
    await writeFile(
      path.join(dir, file),
      garmentSvg({
        kind: product.kind,
        fill: color.hex,
        label: `${product.name} ${color.name}`,
      }),
      "utf8",
    );
    files.push(`/products/${file}`);
    if (index === 0) {
      const hover = `${product.slug}-${color.name.toLowerCase()}-alt.svg`;
      await writeFile(
        path.join(dir, hover),
        garmentSvg({
          kind: product.kind,
          fill: color.hex,
          label: product.name,
        }),
        "utf8",
      );
      files.push(`/products/${hover}`);
    }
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
      description: "Everyday tees in compact cotton.",
      sortOrder: 1,
    },
  });
  const sweatshirts = await prisma.category.create({
    data: {
      slug: "sweatshirts",
      name: "Sweatshirts",
      description: "Fleece layers cut with restraint.",
      sortOrder: 2,
    },
  });

  const collections = await Promise.all(
    [
      {
        slug: "essentials",
        name: "Essentials",
        description: "The permanent wardrobe.",
        story: "Pieces designed to stay in rotation rather than in a season.",
        featured: true,
        sortOrder: 1,
      },
      {
        slug: "summer",
        name: "Summer",
        description: "Lighter weights and open shapes.",
        featured: true,
        sortOrder: 2,
      },
      {
        slug: "archive",
        name: "Archive",
        description: "Washed and considered repeats.",
        sortOrder: 3,
      },
      {
        slug: "limited",
        name: "Limited",
        description: "Short runs that are not restocked.",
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
          "Ships from the studio when in stock. Delivery estimates are placeholders until carrier accounts are configured.",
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
    where: { slug: "heavyweight-box-tee" },
  });
  if (firstProduct && customerId) {
    await prisma.review.create({
      data: {
        productId: firstProduct.id,
        userId: customerId,
        rating: 5,
        title: "The weight is right",
        comment:
          "Holds its shape and the cotton feels substantial without being stiff. I bought a second color.",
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
