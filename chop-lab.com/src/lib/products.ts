export type ProductKind = "chop" | "roller" | "basket" | "rails" | "stl" | "print";
export type ProductCategory = "custom" | "chops" | "storage" | "slab" | "digital";
export type ToolDrawing =
  | "chop"
  | "roller-10"
  | "roller-4"
  | "basket"
  | "rails"
  | "cutter"
  | "print";

export type Product = {
  slug: string;
  name: string;
  kind: ProductKind;
  category: ProductCategory;
  drawing: ToolDrawing;
  tagline: string;
  description: string;
  /** Keyword-forward H1 and page `<title>` subject for search intent. */
  headline: string;
  /** Keyword-rich meta description, distinct from the card `description`. */
  seoDescription: string;
  longDescription: string;
  basePrice: number;
  /** CAD design rate, in dollars per hour. */
  hourlyRate: number;
  /** Quoted CAD design hours. */
  estimatedHours: number;
  /** Print rate, in dollars per hour, for products priced by machine time. */
  printRate?: number;
  /** Quoted print hours; only meaningful alongside `printRate`. */
  estimatedPrintHours?: number;
  bestSeller?: boolean;
  /** Primary image, also the first entry of `gallery` when one exists. */
  image?: string;
  /** Extra product shots for the detail-page gallery. First entry is the hero. */
  gallery?: { src: string; alt: string }[];
  stlFile?: string;
  features: string[];
  digital?: boolean;
  specs: { label: string; value: string }[];
};

export const CATEGORIES: { id: ProductCategory; name: string; blurb: string }[] = [
  {
    id: "custom",
    name: "Custom printing",
    blurb: "Upload an STL or send a sketch for CAD review, slicing, and print.",
  },
  {
    id: "chops",
    name: "Chops & textures",
    blurb: "Custom stamps, logos, and continuous texture rollers.",
  },
  {
    id: "storage",
    name: "Storage",
    blurb: "Breathable hex-lattice baskets and lab organizers.",
  },
  {
    id: "slab",
    name: "Slab & handbuilding",
    blurb: "Interlocking rails, custom thickness and width.",
  },
  {
    id: "digital",
    name: "Digital files",
    blurb: "Download CAD models to print in your own studio.",
  },
];

export const PRODUCTS: Product[] = [
  {
    slug: "custom-3d-print",
    name: "Custom 3D Print — STL & CAD Service",
    kind: "print",
    category: "custom",
    drawing: "print",
    tagline: "Upload an STL or send a sketch — we CAD, slice, and print it.",
    description:
      "Upload an STL or send a sketch. We review the model, slice it for a 256 mm cube, and print it in PLA Matte or PETG.",
    headline: "Custom 3D Printing Service — Upload Your STL or Request CAD",
    seoDescription:
      "Custom 3D printing in PLA Matte or PETG — upload an STL or request CAD from a sketch. $3 base, $20/hr CAD design, and $2/hr print time. Local pickup in Sammamish and the Eastside, WA, or shipped anywhere in the US.",
    longDescription:
      "Send the file you already have or a sketch of what you need. Thomas reviews the model, repairs and slices it for the 256 mm cube build volume, then prints it in PLA Matte for detail or PETG for parts that need toughness and heat resistance. A print-ready STL carries no design time; if you only have a sketch, custom CAD is available at $20/hr. You get a Venmo invoice after the CAD and slice review — nothing is charged up front.",
    basePrice: 3,
    hourlyRate: 20,
    estimatedHours: 0,
    printRate: 2,
    estimatedPrintHours: 2,
    bestSeller: true,
    image: "/images/printer-action.jpg",
    features: [
      "Upload a print-ready STL — no design time added",
      "Custom CAD from a sketch at $20/hr",
      "PLA Matte for detail, PETG for structural parts",
      "Sliced for a 256 mm cube build volume",
      "Venmo invoice after CAD and slice review",
    ],
    specs: [
      { label: "Materials", value: "PLA Matte / PETG" },
      { label: "Build volume", value: "256 × 256 × 256 mm" },
      { label: "Pricing", value: "$3 base · $20/hr CAD · $2/hr print" },
    ],
  },
  {
    slug: "custom-chop-complex",
    name: "Custom Chop — Complex",
    kind: "chop",
    category: "chops",
    drawing: "chop",
    tagline: "High-fidelity detail from logos and original artwork.",
    description:
      "High-fidelity detail extraction for complex logos and original artwork. Our most requested piece.",
    headline: "Custom 3D-Printed Clay Stamp & Maker's Mark",
    seoDescription:
      "A custom 3D-printed clay stamp and maker's mark for potters. We extract high-fidelity detail from your logo or artwork and print it in PLA Matte for crisp impressions. Quotes start at $19 — $3 base plus CAD and print time.",
    longDescription:
      "The tool that defines your studio. We extract high-fidelity detail from your logos or original artwork and engineer it into a custom, ergonomic stamp — printed in specialized PLA Matte for clean, low-friction clay release every time.",
    basePrice: 3,
    hourlyRate: 20,
    estimatedHours: 0.75,
    printRate: 2,
    estimatedPrintHours: 0.5,
    image: "/images/chop-complex.jpg",
    gallery: [
      {
        src: "/images/chop-complex.jpg",
        alt: "A complex custom Chop Lab stamp and its crisp impression pressed into leather-hard clay",
      },
      {
        src: "/images/chop-complex-cad.jpg",
        alt: "CAD model of a complex custom chop showing the engraved face geometry",
      },
      {
        src: "/images/handle-options.jpg",
        alt: "Custom chop handles shown in the available color options",
      },
      {
        src: "/images/packaging.jpg",
        alt: "A finished Chop Lab tool packed and ready to ship",
      },
      {
        src: "/images/care-instructions.jpg",
        alt: "The care-instructions card included with a Chop Lab tool",
      },
    ],
    features: [
      "Adjustable face diameter",
      "Any logo, monogram, or original artwork",
      "Consistent depth and crisp edges on leather-hard clay",
      "Durable matte finish — no slipping, no sticking",
      "Ergonomic handle in your choice of color",
    ],
    specs: [
      { label: "Material", value: "PLA Matte" },
      { label: "Turnaround", value: "3–5 business days after approval" },
      { label: "Best for", value: "Logos, crests, illustrated marks" },
    ],
  },
  {
    slug: "custom-chop-simple",
    name: "Custom Chop — Simple",
    kind: "chop",
    category: "chops",
    drawing: "chop",
    tagline: "Initials, text, or a clean logo mark.",
    description:
      "Initials, text, or clean logo marks engineered for crisp, consistent impressions.",
    headline: "Custom Pottery Stamp for Initials & Logos",
    seoDescription:
      "A custom pottery stamp for initials, text, or a clean logo mark. Engineered for crisp, consistent impressions in leather-hard clay and printed in PLA Matte. Quotes start at $11.50 — $3 base plus CAD and print time.",
    longDescription:
      "Standard text, initials, or a clean logo mark, modeled so the impression reads clearly in leather-hard clay. Best when the design is a few letters or a simple mark — more than three letters raises the chance of impression issues.",
    basePrice: 3,
    hourlyRate: 15,
    estimatedHours: 0.5,
    printRate: 2,
    estimatedPrintHours: 0.5,
    image: "/images/chop-simple.jpg",
    gallery: [
      {
        src: "/images/chop-simple.jpg",
        alt: "A simple custom Chop Lab stamp and its clean impression in clay",
      },
      {
        src: "/images/handle-options.jpg",
        alt: "Custom chop handles shown in the available color options",
      },
      {
        src: "/images/packaging.jpg",
        alt: "A finished Chop Lab tool packed and ready to ship",
      },
      {
        src: "/images/care-instructions.jpg",
        alt: "The care-instructions card included with a Chop Lab tool",
      },
    ],
    features: [
      "Adjustable face diameter",
      "Initials, wordmarks, and simple icons",
      "Crisp, consistent impressions",
      "PLA Matte for clean clay release",
      "Ergonomic handle in your choice of color",
    ],
    specs: [
      { label: "Material", value: "PLA Matte" },
      { label: "Turnaround", value: "3–5 business days after approval" },
      { label: "Best for", value: "1–3 letters, simple marks" },
    ],
  },
  {
    slug: "texture-roller-10",
    name: "Texture Roller 10in",
    kind: "roller",
    category: "chops",
    drawing: "roller-10",
    tagline: "Seamless pattern across any slab.",
    description:
      "Continuous pattern rolling in honeycomb, brick, spiral, and more — seamless across any slab.",
    headline: "10-Inch Pottery Texture Roller",
    seoDescription:
      "A 10-inch pottery texture roller with seamless repeating patterns — honeycomb, brick, spiral, or your own design. Printed in PLA Matte for clean release across any clay slab.",
    longDescription:
      "A ten-inch roller with engineered, repeating geometry so the pattern tiles cleanly as you travel across a slab. Choose from the texture library — those patterns carry no design time — or send a pattern of your own for custom CAD at $12/hr.",
    basePrice: 3,
    hourlyRate: 12,
    estimatedHours: 0,
    printRate: 2,
    estimatedPrintHours: 3,
    image: "/images/roller-hex-10in.jpg",
    gallery: [
      {
        src: "/images/roller-hex-10in.jpg",
        alt: "A ten-inch honeycomb texture roller in the Chop Lab studio",
      },
      {
        src: "/images/roller-hex-closeup.jpg",
        alt: "Close detail of the honeycomb pattern on the roller surface",
      },
      {
        src: "/images/roller-hex-topdown.jpg",
        alt: "Top-down view of the ten-inch roller showing the seamless repeating pattern",
      },
      {
        src: "/images/roller-torque.jpg",
        alt: "The torque-flute spiral pattern rolled across a clay slab",
      },
      {
        src: "/images/roller-mason-4in.jpg",
        alt: "The masonry-block pattern available in the texture library",
      },
    ],
    features: [
      "Seamless repeating geometry",
      "Honeycomb, brick, spiral, and custom patterns",
      "Ten-inch rolling length",
      "Matte surface that does not drag in clay",
    ],
    specs: [
      { label: "Length", value: "10 in / 254 mm" },
      { label: "Material", value: "PLA Matte" },
      { label: "Patterns", value: "Library or custom" },
    ],
  },
  {
    slug: "texture-roller-4",
    name: "Texture Roller 4in",
    kind: "roller",
    category: "chops",
    drawing: "roller-4",
    tagline: "Compact roller for tiles and accent work.",
    description: "Compact texture roller for smaller pieces, tiles, and accent work.",
    headline: "4-Inch Pottery Texture Roller",
    seoDescription:
      "A compact 4-inch pottery texture roller for tiles, rims, and accent work. Same seamless pattern library as the full-length roller, printed in PLA Matte for low-friction release.",
    longDescription:
      "The same engineered patterns in a four-inch format — easier to control on tiles, rims, and smaller slabs where a full-length roller is more tool than you need. Library patterns carry no design time; custom pattern CAD is $12/hr.",
    basePrice: 3,
    hourlyRate: 12,
    estimatedHours: 0,
    printRate: 2,
    estimatedPrintHours: 3,
    image: "/images/roller-mason-4in.jpg",
    gallery: [
      {
        src: "/images/roller-mason-4in.jpg",
        alt: "A four-inch masonry-block texture roller in the Chop Lab studio",
      },
      {
        src: "/images/roller-mason-closeup.jpg",
        alt: "Close detail of the masonry-block pattern on the roller surface",
      },
      {
        src: "/images/roller-mason-topdown.jpg",
        alt: "Top-down view of the four-inch roller showing the seamless repeating pattern",
      },
      {
        src: "/images/roller-torque.jpg",
        alt: "The torque-flute spiral pattern rolled across a clay slab",
      },
      {
        src: "/images/roller-hex-10in.jpg",
        alt: "The honeycomb pattern available in the texture library",
      },
    ],
    features: [
      "Compact four-inch body",
      "Same seamless pattern library",
      "Ideal for tiles and accent bands",
      "PLA Matte, low-friction release",
    ],
    specs: [
      { label: "Length", value: "4 in / 102 mm" },
      { label: "Material", value: "PLA Matte" },
      { label: "Patterns", value: "Library or custom" },
    ],
  },
  {
    slug: "sponge-basket",
    name: "Sponge Basket",
    kind: "basket",
    category: "storage",
    drawing: "basket",
    tagline: "Hex-lattice storage that hangs on the bucket.",
    description:
      "Shallow, breathable hex-lattice storage — lets your sponges drain right into the bucket.",
    headline: "Pottery Wheel Sponge Holder & Tool Basket",
    seoDescription:
      "A pottery wheel sponge holder and tool basket that hangs on a standard water bucket. The breathable hex lattice drains sponges instead of letting them sit sour — sized to your bucket lip.",
    longDescription:
      "Engineered to hang on a standard pottery water bucket. The hex lattice lets sponges drain instead of sitting sour, and the hang geometry is sized from the thickness of your bucket's top lip.",
    basePrice: 3,
    hourlyRate: 10,
    estimatedHours: 0.25,
    printRate: 2,
    estimatedPrintHours: 1,
    stlFile: "/files/sponge-basket.stl",
    features: [
      "Hangs on a standard water bucket",
      "Breathable hex lattice",
      "Custom lip thickness",
      "Drains into the bucket, not the floor",
    ],
    specs: [
      { label: "Material", value: "PLA Matte" },
      { label: "Fit", value: "Measured to your bucket lip" },
      { label: "Use", value: "Sponges, ribs, small tools" },
    ],
  },
  {
    slug: "slab-rails",
    name: "Slab Thickness Rails",
    kind: "rails",
    category: "slab",
    drawing: "rails",
    tagline: "Interlocking rails for consistent slabs.",
    description:
      "10-inch interlocking rails — custom thickness and width for consistent slabs and tiles every time.",
    headline: "Pottery Slab Thickness Rails",
    seoDescription:
      "Interlocking 10-inch pottery slab thickness rails for consistent slabs and tiles every time. Custom thickness and width, printed in PLA Matte and easy to wipe down.",
    longDescription:
      "A matched pair of interlocking rails, ten inches long as standard. Set the thickness you throw to — or ask for a custom height — and roll slabs that actually match from edge to edge.",
    basePrice: 3,
    hourlyRate: 10,
    estimatedHours: 0,
    printRate: 2,
    estimatedPrintHours: 1,
    stlFile: "/files/interlocking-slab-rails.stl",
    features: [
      "Interlocking 10-inch pair",
      "Custom thickness and width",
      "Repeatable slabs and tiles",
      "PLA Matte, easy to wipe down",
    ],
    specs: [
      { label: "Length", value: "10 in / 254 mm standard" },
      { label: "Thickness", value: "Your spec, or a listed height" },
      { label: "Material", value: "PLA Matte" },
    ],
  },
  {
    slug: "stl-sponge-basket",
    name: "Sponge Basket — STL",
    kind: "stl",
    category: "digital",
    drawing: "basket",
    tagline: "Print the parametric basket in your own lab.",
    description: "Download the parametric model to 3D print in your own lab.",
    headline: "Sponge Basket STL — 3D-Printed Pottery Tool",
    seoDescription:
      "Download the parametric sponge basket STL and 3D print a pottery wheel sponge holder in your own lab. $5 base plus $1 per hour of quoted print time; file emailed after review.",
    longDescription:
      "The sponge basket as a digital file. You are purchasing an STL to print yourself. The file link and invoice are emailed after a short review. Pricing is a $5 base fee plus $1 per hour of quoted print time.",
    basePrice: 5,
    hourlyRate: 0,
    estimatedHours: 0,
    printRate: 1,
    estimatedPrintHours: 3,
    digital: true,
    stlFile: "/files/sponge-basket.stl",
    features: [
      "Parametric STL",
      "Print on your own machine",
      "File link emailed after review",
      "$5 base + $1 / hour of print time",
    ],
    specs: [
      { label: "Format", value: "STL" },
      { label: "Build volume max", value: "256 × 256 × 256 mm" },
      { label: "Delivery", value: "Email after quote" },
    ],
  },
  {
    slug: "stl-dual-bevel",
    name: "Dual Bevel Cutter — STL",
    kind: "stl",
    category: "digital",
    drawing: "cutter",
    tagline: "45° and 60° foot-ring cutter.",
    description: "45° & 60° foot ring cutter — download and print it yourself.",
    headline: "Dual Bevel Foot-Ring Cutter STL",
    seoDescription:
      "Download the dual bevel foot-ring cutter STL with 45° and 60° edges and 3D print it yourself. $5 base plus $1 per hour of quoted print time; file emailed after review.",
    longDescription:
      "A dual-bevel foot-ring cutter at 45° and 60°. Digital STL only — print it on your own machine. File link and invoice are emailed after review.",
    basePrice: 5,
    hourlyRate: 0,
    estimatedHours: 0,
    printRate: 1,
    estimatedPrintHours: 2,
    digital: true,
    stlFile: "/files/bevel-cutter.stl",
    features: [
      "45° and 60° cutting edges",
      "Foot-ring work on leather-hard pots",
      "STL for your printer",
      "Emailed after quote",
    ],
    specs: [
      { label: "Format", value: "STL" },
      { label: "Angles", value: "45° / 60°" },
      { label: "Delivery", value: "Email after quote" },
    ],
  },
  {
    slug: "stl-slab-rails",
    name: "Slab Thickness Rails — STL",
    kind: "stl",
    category: "digital",
    drawing: "rails",
    tagline: "Print the standard rail pair yourself.",
    description: "Download the standard slab rail model to print yourself.",
    headline: "Slab Thickness Rails STL for Pottery",
    seoDescription:
      "Download the interlocking slab thickness rails STL and 3D print a matched pottery rail pair in your own lab. $5 base plus $1 per hour of quoted print time; file emailed after review.",
    longDescription:
      "The standard interlocking slab-rail pair as an STL. Print it in your own lab. File link and invoice are emailed after review.",
    basePrice: 5,
    hourlyRate: 0,
    estimatedHours: 0,
    printRate: 1,
    estimatedPrintHours: 2.5,
    digital: true,
    stlFile: "/files/interlocking-slab-rails.stl",
    features: [
      "Standard interlocking pair",
      "STL for your printer",
      "File link emailed after review",
      "$5 base + $1 / hour of print time",
    ],
    specs: [
      { label: "Format", value: "STL" },
      { label: "Length", value: "10 in standard" },
      { label: "Delivery", value: "Email after quote" },
    ],
  },
];

export function getProduct(slug: string) {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function productsIn(category: ProductCategory) {
  return PRODUCTS.filter((p) => p.category === category);
}

export function quoteFor(product: Product, hours = product.estimatedHours) {
  const design = product.hourlyRate * hours;
  const printing = (product.printRate ?? 0) * (product.estimatedPrintHours ?? 0);
  return product.basePrice + design + printing;
}

export const PROCESS = [
  {
    n: "01",
    title: "Submit specs",
    body: "Use the configurator to send a logo, sketch, or exact dimensions. No back-and-forth email thread to get started.",
  },
  {
    n: "02",
    title: "CAD & quote",
    body: "Thomas reviews the request, builds the parametric model, and emails an exact quote within one to two days.",
  },
  {
    n: "03",
    title: "Fabrication",
    body: "Once you approve, the tool is printed in-lab from PLA Matte — or PETG for structural parts that need the heat resistance.",
  },
  {
    n: "04",
    title: "Shipped",
    body: "Your tool arrives ready for the studio. Digital orders get an STL link instead of a box.",
  },
] as const;

export const FAQS = [
  {
    q: "What materials do you print with?",
    a: "For pottery tools, we exclusively use PLA Matte. It offers excellent detail, low friction, and a great tactile grip. For custom structural prints, we offer PETG for higher heat resistance and durability.",
  },
  {
    q: "Are your prints food safe?",
    a: "FDM 3D prints have microscopic layer lines that can harbor bacteria. Our tools are designed for working with raw clay, not for direct long-term contact with food or drink.",
  },
  {
    q: "How long does a custom chop take?",
    a: "Usually 3 to 5 business days from the time your artwork is approved. Complex logos may require a CAD redesign which can add 1–2 days.",
  },
  {
    q: "Can I send a massive STL file?",
    a: "Our maximum build volume is 256 × 256 × 256 mm. If your part is larger, it will need to be sliced into multiple interlocking pieces before you send the STL.",
  },
  {
    q: "How do I pay?",
    a: "Payment is not collected at order time. Thomas will review your request, engineer the CAD model, and send a final invoice by email before any production begins.",
  },
] as const;

export const HANDLE_COLORS = [
  { id: "white", name: "Matte White", swatch: "bg-surface", recommended: true },
  { id: "clay", name: "Clay", swatch: "bg-clay", recommended: false },
  { id: "charcoal", name: "Charcoal", swatch: "bg-kiln", recommended: false },
  { id: "oxide", name: "Iron Oxide", swatch: "bg-primary", recommended: false },
] as const;

export const SLAB_THICKNESSES_MM = [3, 6, 8, 10, 12.7, 15, 20] as const;
