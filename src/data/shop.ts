export type Category = "Home & Living" | "Textiles" | "Accessories" | "Pantry";

export type ProductOption = {
  name: string;
  values: string[];
};

export type Product = {
  id: string;
  name: string;
  category: Category;
  price: number;
  compareAt?: number;
  rating: number;
  reviews: number;
  badge?: "Bestseller" | "New" | "Limited" | "Small batch";
  image: string;
  alt: string;
  short: string;
  description: string;
  details: string[];
  maker: string;
  options: ProductOption[];
  stock: number;
  featured?: boolean;
};

export type CartLine = {
  key: string;
  productId: string;
  qty: number;
  option: string;
};

export type CustomerDetails = {
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  district: string;
  notes: string;
  payment: "cod" | "bkash";
};

export type PlacedOrder = {
  id: string;
  createdAt: string;
  customer: CustomerDetails;
  lines: { name: string; option: string; qty: number; price: number; image: string }[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
};

export const FREE_SHIPPING_THRESHOLD = 5000;
export const DHAKA_SHIPPING = 80;
export const OUTSIDE_SHIPPING = 130;
export const PROMO_CODE = "SILK10";
export const PROMO_PERCENT = 10;

/** All 64 districts of Bangladesh, so any customer can check out. */
export const BD_DISTRICTS = [
  "Bagerhat", "Bandarban", "Barguna", "Barishal", "Bhola", "Bogura", "Brahmanbaria",
  "Chandpur", "Chapainawabganj", "Chattogram", "Chuadanga", "Cox's Bazar", "Cumilla",
  "Dhaka", "Dinajpur", "Faridpur", "Feni", "Gaibandha", "Gazipur", "Gopalganj",
  "Habiganj", "Jamalpur", "Jashore", "Jhalokathi", "Jhenaidah", "Joypurhat", "Khagrachhari",
  "Khulna", "Kishoreganj", "Kurigram", "Kushtia", "Lakshmipur", "Lalmonirhat", "Madaripur",
  "Magura", "Manikganj", "Meherpur", "Moulvibazar", "Munshiganj", "Mymensingh", "Naogaon",
  "Narail", "Narayanganj", "Narsingdi", "Natore", "Netrokona", "Nilphamari", "Noakhali",
  "Pabna", "Panchagarh", "Patuakhali", "Pirojpur", "Rajbari", "Rajshahi", "Rangamati",
  "Rangpur", "Satkhira", "Shariatpur", "Sherpur", "Sirajganj", "Sunamganj", "Sylhet",
  "Tangail", "Thakurgaon",
];

/** Districts that count as "inside Dhaka" for delivery pricing. */
export const DHAKA_ZONE = ["Dhaka", "Gazipur", "Narayanganj"];

/** The shop's real mobile number, written exactly as it should be shown. */
export const SHOP_PHONE_LOCAL = "01976733635";

/** +8801976733635 — used for tel: links */
export const SHOP_PHONE_TEL = `+88${SHOP_PHONE_LOCAL}`;

/** 8801976733635 — used for wa.me links (country code, no plus, no leading 0 issue) */
export const SHOP_PHONE_WA = `88${SHOP_PHONE_LOCAL}`;

export const SHOP_CONTACT = {
  email: "hello@easysilkroutebd.com",
  phoneDisplay: SHOP_PHONE_LOCAL,
  phoneHref: SHOP_PHONE_TEL,
  whatsapp: SHOP_PHONE_WA,
  address: "House 12, Road 5, Banani, Dhaka 1213",
  hours: "Sat–Thu · 10:00 AM – 8:00 PM",
};

export const IMAGES = {
  hero: "https://images.pexels.com/photos/17386661/pexels-photo-17386661.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1100&h=1300",
  heroDetail:
    "https://images.pexels.com/photos/9228574/pexels-photo-9228574.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=600&h=600",
  story:
    "https://images.pexels.com/photos/40242410/pexels-photo-40242410.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1000&h=1200",
  edit:
    "https://images.pexels.com/photos/16805301/pexels-photo-16805301.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1100&h=1250",
};

export const CATEGORIES: { name: Category | "All"; blurb: string; image: string }[] = [
  {
    name: "All",
    blurb: "Everything, beautifully made",
    image: "https://images.pexels.com/photos/35768274/pexels-photo-35768274.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=500&h=600",
  },
  {
    name: "Home & Living",
    blurb: "Quiet pieces with character",
    image: "https://images.pexels.com/photos/7134316/pexels-photo-7134316.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=500&h=600",
  },
  {
    name: "Textiles",
    blurb: "Woven by hand, made to last",
    image: "https://images.pexels.com/photos/7676340/pexels-photo-7676340.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=500&h=600",
  },
  {
    name: "Accessories",
    blurb: "Everyday pieces, honest materials",
    image: "https://images.pexels.com/photos/37866139/pexels-photo-37866139.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=500&h=600",
  },
  {
    name: "Pantry",
    blurb: "The flavours of Bangladesh",
    image: "https://images.pexels.com/photos/9228574/pexels-photo-9228574.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=500&h=600",
  },
];

export const PRODUCTS: Product[] = [
  {
    id: "kantha-throw",
    name: "Kantha Cotton Throw",
    category: "Textiles",
    price: 4250,
    compareAt: 5000,
    rating: 4.9,
    reviews: 84,
    badge: "Bestseller",
    image: "https://images.pexels.com/photos/16805285/pexels-photo-16805285.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=800&h=900",
    alt: "Turquoise kantha throw folded in a woven basket beside a houseplant",
    short: "Soft cotton, hand-stitched in a quiet corner of Rajshahi.",
    description:
      "A light, layer-anywhere throw made from soft cotton and finished with traditional kantha stitching. Small irregularities are part of the character — each piece is stitched by hand and takes several days to complete.",
    details: ["100% handloom cotton", "Hand-stitched kantha finish", "180 × 130 cm", "Gentle cold wash, dry in shade", "Handmade in Rajshahi"],
    maker: "Ayesha Begum · Rajshahi",
    options: [{ name: "Colour", values: ["Turquoise", "Clay", "Ochre"] }],
    stock: 12,
    featured: true,
  },
  {
    id: "silk-scarf",
    name: "Heritage Silk Scarf",
    category: "Textiles",
    price: 1850,
    rating: 4.8,
    reviews: 62,
    badge: "New",
    image: "https://images.pexels.com/photos/7676340/pexels-photo-7676340.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=800&h=900",
    alt: "Blue and gold silk fabric with a soft sheen",
    short: "A small square of colour, woven for everyday elegance.",
    description:
      "Inspired by the richness of Bengal's silk heritage, this lightweight scarf adds colour without effort. Finished with a hand-rolled edge, it works over a linen shirt in the city or an evening dress after dark.",
    details: ["70% silk, 30% cotton blend", "Hand-rolled edges", "65 × 65 cm", "Dry clean or cool hand wash", "Designed in Dhaka"],
    maker: "Noor Textiles · Dhaka",
    options: [{ name: "Colour", values: ["Indigo gold", "Rose gold", "Emerald"] }],
    stock: 18,
    featured: true,
  },
  {
    id: "cotton-towel-set",
    name: "Ava Cotton Towel Set",
    category: "Textiles",
    price: 1450,
    compareAt: 1800,
    rating: 4.7,
    reviews: 41,
    image: "https://images.pexels.com/photos/41294263/pexels-photo-41294263.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=800&h=900",
    alt: "Colourful folded cotton towels stacked neatly",
    short: "Three soft towels for the bathroom you actually use.",
    description:
      "Made from long-staple cotton with a low-twist weave, these towels are quick to dry and softer with every wash. The set of three covers hand, face and bath — a simple upgrade for everyday bathrooms.",
    details: ["100% long-staple cotton", "Set of 3: bath, hand, face", "450 GSM, quick-dry weave", "Machine wash at 30°C", "Made in Narayanganj"],
    maker: "Meghna Home · Narayanganj",
    options: [{ name: "Tone", values: ["Sunset", "Sage", "Natural"] }],
    stock: 24,
  },
  {
    id: "jute-tote",
    name: "Everyday Jute Tote",
    category: "Accessories",
    price: 1250,
    rating: 4.9,
    reviews: 127,
    badge: "Bestseller",
    image: "https://images.pexels.com/photos/37866139/pexels-photo-37866139.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=800&h=900",
    alt: "Handcrafted natural jute bags hanging on display",
    short: "A sturdy, honest carry-all with room for the whole day.",
    description:
      "Our most-loved everyday bag, hand-woven from natural jute by a small team near Jessore. Tough enough for the market, refined enough for the office — a better alternative to plastic and big enough for daily life.",
    details: ["100% natural jute fibre", "Cotton-twill inner lining", "Reinforced base and handles", "40 × 32 × 14 cm", "Wipe clean; keep dry"],
    maker: "Itty Weavers · Jessore",
    options: [{ name: "Size", values: ["Medium", "Large"] }],
    stock: 31,
    featured: true,
  },
  {
    id: "leather-tote",
    name: "Heritage Leather Tote",
    category: "Accessories",
    price: 6900,
    rating: 4.8,
    reviews: 36,
    badge: "Small batch",
    image: "https://images.pexels.com/photos/575435/pexels-photo-575435.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=800&h=900",
    alt: "Two handcrafted brown leather bags on a wooden display",
    short: "Vegetable-tanned leather that grows better with age.",
    description:
      "A quiet classic, cut and stitched by hand in a workshop in Hazaribagh. The vegetable-tanned leather starts firm and warm, then develops a patina unique to you. Roomy enough for a 14-inch laptop and a notebook.",
    details: ["Vegetable-tanned full-grain leather", "Unlined interior with slip pocket", "Fits a 14-inch laptop", "38 × 28 × 11 cm", "Handmade in Dhaka"],
    maker: "Tanur Atelier · Dhaka",
    options: [{ name: "Colour", values: ["Cognac", "Espresso"] }],
    stock: 6,
    featured: true,
  },
  {
    id: "leather-cardholder",
    name: "Slim Leather Cardholder",
    category: "Accessories",
    price: 1650,
    rating: 4.6,
    reviews: 58,
    image: "https://images.pexels.com/photos/5963137/pexels-photo-5963137.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=800&h=900",
    alt: "Handmade brown leather card holder with embossed logo",
    short: "The thoughtful little gift that actually gets used.",
    description:
      "Four card slots and a central pocket, cut from supple leather with hand-finished edges. Add a name or initials at checkout — our workshop will emboss it for free.",
    details: ["Full-grain leather", "Four slots + centre pocket", "Free initials embossing", "10 × 7.5 cm", "Handmade in Dhaka"],
    maker: "Tanur Atelier · Dhaka",
    options: [{ name: "Colour", values: ["Tan", "Dark brown", "Olive"] }],
    stock: 22,
  },
  {
    id: "terracotta-vases",
    name: "Terracotta Vase Duo",
    category: "Home & Living",
    price: 2200,
    rating: 4.7,
    reviews: 29,
    badge: "Limited",
    image: "https://images.pexels.com/photos/7134316/pexels-photo-7134316.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=800&h=900",
    alt: "A group of handmade terracotta vases in natural light",
    short: "Two hand-thrown vases, no two pairs quite alike.",
    description:
      "Turned by hand near Bishnupur, this pair of terracotta vases brings warmth to a shelf, a table or a bedside. Left unglazed on purpose, the surface keeps the soft, earthy texture of the clay.",
    details: ["Natural terracotta clay", "Pair of two: 18 cm + 24 cm", "Watertight inner seal", "Wipe with a dry cloth", "Made in Bishnupur"],
    maker: "Paul Pottery · Bishnupur",
    options: [{ name: "Finish", values: ["Natural", "White wash"] }],
    stock: 8,
  },
  {
    id: "stoneware-mug",
    name: "Slow Morning Stoneware Mug",
    category: "Home & Living",
    price: 780,
    rating: 4.9,
    reviews: 96,
    badge: "Bestseller",
    image: "https://images.pexels.com/photos/13546365/pexels-photo-13546365.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=800&h=900",
    alt: "White handmade ceramic mug on a matching plate",
    short: "A generous, hand-glazed mug for the first cup.",
    description:
      "A little heavier than a factory mug, in the best way. Each one is thrown and glazed by hand, so the surface has subtle variation that makes it feel like yours from the first morning.",
    details: ["Hand-thrown stoneware", "350 ml capacity", "Dishwasher and microwave safe", "Food-safe glaze", "Made in Dhaka"],
    maker: "Mrittika Studio · Dhaka",
    options: [{ name: "Glaze", values: ["Chalk", "Sand", "Sage"] }],
    stock: 45,
    featured: true,
  },
  {
    id: "seagrass-basket",
    name: "Woven Seagrass Basket",
    category: "Home & Living",
    price: 1950,
    rating: 4.8,
    reviews: 45,
    image: "https://images.pexels.com/photos/9173943/pexels-photo-9173943.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=800&h=900",
    alt: "A collection of woven wicker baskets and coasters",
    short: "Natural storage that looks good in any corner.",
    description:
      "Hand-woven seagrass gives this basket an easy, organic texture. Use it for throws, books, plants or the endless small things — it works hard and looks like it doesn't.",
    details: ["100% natural seagrass", "Sturdy reinforced rim", "Two sizes available", "Keep away from direct damp", "Hand-woven in Khulna"],
    maker: "Shobuj Craft · Khulna",
    options: [{ name: "Size", values: ["Small · 26 cm", "Large · 36 cm"] }],
    stock: 17,
  },
  {
    id: "wild-honey",
    name: "Sundarbans Wild Honey",
    category: "Pantry",
    price: 850,
    rating: 5.0,
    reviews: 73,
    badge: "Bestseller",
    image: "https://images.pexels.com/photos/9228574/pexels-photo-9228574.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=800&h=900",
    alt: "Jars of golden honey with a wooden dipper and green leaves",
    short: "Raw, unfiltered honey from the mangrove forests.",
    description:
      "Collected by honey-hunters at the edge of the Sundarbans and bottled raw, with nothing added. The flavour changes a little with each season and each flowering — this is the good kind of inconsistent.",
    details: ["100% raw wild honey", "Unfiltered and unpasteurised", "Harvested in the Sundarbans", "Store away from direct sunlight", "Natural crystallisation may occur"],
    maker: "Sundarban Honey Co. · Khulna",
    options: [{ name: "Size", values: ["250 g", "500 g"] }],
    stock: 38,
    featured: true,
  },
  {
    id: "green-tea",
    name: "Sylhet Garden Green Tea",
    category: "Pantry",
    price: 620,
    rating: 4.7,
    reviews: 38,
    badge: "New",
    image: "https://images.pexels.com/photos/10588829/pexels-photo-10588829.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=800&h=900",
    alt: "Fresh herbal tea in a glass with citrus and botanical leaves",
    short: "A light, clean cup from the tea gardens of Sylhet.",
    description:
      "Hand-picked leaves from a small garden estate, lightly processed to keep their bright, grassy character. Best brewed at 80°C for two minutes — no milk, a little patience.",
    details: ["Single-origin green tea", "Hand-picked in Sylhet", "Loose leaf, 100 g / 250 g", "Brew at 80°C for 2 minutes", "Store in an airtight tin"],
    maker: "Borsha Tea Estate · Sylhet",
    options: [{ name: "Size", values: ["100 g", "250 g"] }],
    stock: 26,
  },
  {
    id: "panch-phoron",
    name: "Panch Phoron Spice Blend",
    category: "Pantry",
    price: 380,
    rating: 4.8,
    reviews: 52,
    image: "https://images.pexels.com/photos/1393382/pexels-photo-1393382.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=800&h=900",
    alt: "Sacks filled with colourful whole spices and grains",
    short: "Five whole spices, freshly blended for everyday cooking.",
    description:
      "The Bengali five-spice blend every kitchen needs: cumin, mustard, fennel, fenugreek and nigella, toasted whole and ground fresh each week. A small spoon changes a pot of dal completely.",
    details: ["Five whole spices, no fillers", "Ground fresh every week", "150 g / 300 g glass jar", "Store in a cool, dark place", "Blended in Dhaka"],
    maker: "Bazar Bari · Dhaka",
    options: [{ name: "Size", values: ["150 g", "300 g"] }],
    stock: 40,
  },
  {
    id: "serving-bowl",
    name: "Earthen Serving Bowl",
    category: "Home & Living",
    price: 2850,
    rating: 4.6,
    reviews: 22,
    badge: "Small batch",
    image: "https://images.pexels.com/photos/7674538/pexels-photo-7674538.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=800&h=900",
    alt: "Handmade earthenware plates and bowls on a table",
    short: "A generous bowl for salads, fruit and shared tables.",
    description:
      "Shaped from local clay and finished with a soft, food-safe glaze, this serving bowl is made for the middle of the table. Its uneven rim is a signature, not a mistake — every one is slightly different.",
    details: ["Glazed local stoneware", "28 cm diameter · 9 cm deep", "Food-safe, lead-free glaze", "Hand wash recommended", "Made in Bishnupur"],
    maker: "Paul Pottery · Bishnupur",
    options: [{ name: "Glaze", values: ["Oat", "Terracotta"] }],
    stock: 9,
  },
  {
    id: "table-runner",
    name: "Handloom Table Runner",
    category: "Textiles",
    price: 1180,
    rating: 4.7,
    reviews: 31,
    image: "https://images.pexels.com/photos/37661410/pexels-photo-37661410.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=800&h=900",
    alt: "Textured handloom cotton in warm amber tones",
    short: "A little colour for the middle of the table.",
    description:
      "Woven on a traditional handloom in a warm, earthy palette and finished with a hand-knotted fringe. It sets a table without trying too hard — and only gets softer with the years.",
    details: ["100% handloom cotton", "Hand-knotted fringe", "180 × 40 cm", "Machine wash cold, gentle cycle", "Woven in Tangail"],
    maker: "Tangail Loom House · Tangail",
    options: [{ name: "Colour", values: ["Amber", "Clay", "Natural"] }],
    stock: 15,
  },
];

export const VALUE_PROPS = [
  { icon: "truck" as const, title: "Nationwide delivery", text: "Inside Dhaka in 1–2 days" },
  { icon: "shield" as const, title: "Quality checked", text: "Every piece checked by hand" },
  { icon: "refresh" as const, title: "7-day returns", text: "Easy, no-drama exchanges" },
  { icon: "heart" as const, title: "Made by hand", text: "Supporting 40+ maker families" },
];

export const EDIT_POINTS = [
  {
    title: "Made by people, not machines",
    text: "Every piece is made in small batches by independent workshops we know by name.",
  },
  {
    title: "Materials with a past",
    text: "Jute, clay, cotton and leather — honest, local materials chosen to last beyond a season.",
  },
  {
    title: "A fairer route",
    text: "We pay makers fairly and shorten the distance between the workshop and your home.",
  },
];

export const REVIEWS = [
  {
    quote:
      "The kantha throw is even more beautiful in person. It arrived quickly and was wrapped like a gift — you can feel the care in it.",
    name: "Nusrat H.",
    location: "Gulshan, Dhaka",
    product: "Indigo Kantha Throw",
    stars: 5,
  },
  {
    quote:
      "I bought the honey and the spice blend as gifts and ended up keeping both. Genuinely good quality and the packaging is lovely.",
    name: "Tania R.",
    location: "Chattogram",
    product: "Sundarbans Wild Honey",
    stars: 5,
  },
  {
    quote:
      "Beautiful ceramics and a very smooth checkout. Delivery outside Dhaka took three days, exactly as promised. I'll be back.",
    name: "Adnan K.",
    location: "Sylhet",
    product: "Stoneware Serving Bowl",
    stars: 5,
  },
];

export const STORE_FAQS = [
  {
    question: "How long does delivery take?",
    answer:
      "Inside Dhaka, orders usually arrive within 1–2 working days. Outside Dhaka, allow 3–5 working days. Delivery is free on orders over ৳5,000; otherwise it is ৳80 inside Dhaka and ৳130 elsewhere.",
  },
  {
    question: "Can I pay cash on delivery?",
    answer:
      "Yes. Cash on delivery is available anywhere in Bangladesh. You can also pay via bKash — we will send payment instructions on WhatsApp after your order is placed.",
  },
  {
    question: "What if I need to return something?",
    answer:
      "Unused items in their original packaging can be returned within 7 days of delivery. Pantry items and personalised pieces are final sale. Message us on WhatsApp with your order number and we will sort it out.",
  },
  {
    question: "Do you sell wholesale or custom pieces?",
    answer:
      "Yes. Our parent business, Easy Silk Route BD, supports wholesale, gifting and custom orders for hotels, offices and shops. Write to hello@easysilkroutebd.com with quantities and timelines.",
  },
];

export const STORE_NAV = [
  { label: "Shop all", category: "All" as const },
  { label: "Home & Living", category: "Home & Living" as const },
  { label: "Textiles", category: "Textiles" as const },
  { label: "Accessories", category: "Accessories" as const },
  { label: "Pantry", category: "Pantry" as const },
];

export type SortKey = "featured" | "price-asc" | "price-desc" | "rating";

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
];

export function formatBDT(value: number) {
  return `৳${new Intl.NumberFormat("en-BD", { maximumFractionDigits: 0 }).format(value)}`;
}

export function cartSubtotal(lines: { product: Product; qty: number }[]) {
  return lines.reduce((total, line) => total + line.product.price * line.qty, 0);
}
