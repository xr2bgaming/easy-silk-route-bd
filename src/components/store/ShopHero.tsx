import { formatBDT, IMAGES, PRODUCTS, VALUE_PROPS } from "../../data/shop";
import { getVisibleProducts } from "../../utils/productStore";
import { Icon } from "../Icons";

function heroProduct() {
  const visible = getVisibleProducts();
  return visible.find((product) => product.id === "kantha-throw") ?? visible[0] ?? PRODUCTS[0];
}

const MARQUEE_ITEMS = [
  "Handmade in Bangladesh",
  "Free delivery over ৳5,000",
  "7-day easy returns",
  "Cash on delivery",
  "Supporting 40+ maker families",
  "Small batch, always",
];

type ShopHeroProps = {
  onProductOpen: () => void;
  onAddHero: () => void;
};

export function ShopHero({ onProductOpen, onAddHero }: ShopHeroProps) {
  const HERO_PRODUCT = heroProduct();

  return (
    <section className="relative overflow-hidden bg-silk" aria-labelledby="hero-title">
      <div className="pointer-events-none absolute inset-0">
        <div className="hero-grain absolute inset-y-0 right-0 w-1/2 opacity-50" />
        <div className="absolute -right-40 -top-32 h-[480px] w-[480px] rounded-full border border-ink/8" />
        <div className="absolute -right-16 -top-10 h-[300px] w-[300px] rounded-full border border-ink/8" />
        <div className="absolute bottom-10 left-1/3 h-48 w-48 rounded-full bg-gold/10 blur-3xl" />
      </div>

      <div className="shell relative grid gap-10 pb-14 pt-10 sm:pt-14 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-14 lg:pb-16 lg:pt-16">
        <div className="max-w-[570px]">
          <div className="hero-rise inline-flex items-center gap-2 rounded-full border border-ink/12 bg-paper/60 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.11em] text-ink/70">
            <Icon name="leaf" className="h-3.5 w-3.5 text-clay" />
            New season · The artisan edit
          </div>

          <h1
            id="hero-title"
            className="hero-rise hero-rise-1 display-heading mt-5 text-[48px] leading-[0.94] text-ink sm:text-[62px] lg:text-[66px] xl:text-[76px]"
          >
            Objects with a story,
            <br />
            for a home with{" "}
            <span className="relative inline-block italic text-clay">
              soul.
              <svg viewBox="0 0 120 12" preserveAspectRatio="none" className="absolute -bottom-1 left-0 h-2.5 w-full text-gold/70" aria-hidden="true">
                <path d="M2 9c23-6 54-7 116-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </span>
          </h1>

          <p className="hero-rise hero-rise-2 mt-6 max-w-[470px] text-[14px] leading-[1.8] text-muted sm:text-[15.5px]">
            Small-batch homeware, textiles and pantry finds — handpicked from makers across
            Bangladesh, delivered to your door. Beautiful things, made the right way.
          </p>

          <div className="hero-rise hero-rise-3 mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href="#shop"
              className="group inline-flex items-center justify-center gap-3 rounded-full bg-ink px-6 py-3.5 text-[12px] font-semibold text-white shadow-[0_12px_28px_rgba(18,55,44,0.2)] transition-all hover:bg-forest"
            >
              Shop the collection
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 transition-transform group-hover:translate-x-0.5">
                <Icon name="arrow-right" className="h-3.5 w-3.5" />
              </span>
            </a>
            <a
              href="#story"
              className="group inline-flex items-center justify-center gap-2 rounded-full border border-ink/15 bg-paper/40 px-5 py-3.5 text-[12px] font-semibold text-ink transition-colors hover:border-ink/35 hover:bg-paper"
            >
              Meet the makers
              <Icon name="arrow-up-right" className="h-3.5 w-3.5 text-clay transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          </div>

          <div className="hero-rise hero-rise-4 mt-7 flex flex-wrap items-center gap-x-5 gap-y-2.5 border-t border-ink/10 pt-4">
            <div className="flex items-center gap-1 text-gold">
              {Array.from({ length: 5 }).map((_, index) => (
                <Icon key={index} name="star" className="h-3 w-3 fill-current" strokeWidth={0} />
              ))}
              <span className="ml-1 text-[10px] font-semibold text-ink">4.9 / 5</span>
            </div>
            <span className="h-3 w-px bg-ink/15" />
            <p className="text-[10px] font-medium text-muted">Loved by 1,200+ homes across Bangladesh</p>
          </div>

          <div className="hero-rise hero-rise-4 mt-6 flex flex-wrap gap-x-5 gap-y-3 lg:hidden">
            {VALUE_PROPS.slice(0, 3).map((item) => (
              <span key={item.title} className="flex items-center gap-1.5 text-[10px] font-medium text-ink/70">
                <Icon name={item.icon} className="h-3.5 w-3.5 text-forest" />
                {item.title}
              </span>
            ))}
          </div>
        </div>

        <div className="hero-rise hero-rise-2 relative mx-auto w-full max-w-[590px] lg:mr-0">
          <div className="absolute -inset-2 translate-x-2.5 translate-y-2.5 rounded-[2rem] rounded-tl-[6rem] border border-ink/12" />
          <div className="relative overflow-hidden rounded-[2rem] rounded-tl-[6rem] bg-cream shadow-[0_26px_60px_rgba(18,55,44,0.17)]">
            <img
              src={IMAGES.hero}
              alt="Colourful hand-dyed fabrics drying in a Bangladeshi workshop"
              className="h-[400px] w-full object-cover object-center sm:h-[480px] lg:h-[540px]"
              fetchPriority="high"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-deep/55 via-transparent to-transparent" />

            <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-white/40 bg-paper/90 px-3 py-1.5 text-[8.5px] font-bold uppercase tracking-[0.12em] text-ink backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" />
              Made in Bangladesh
            </div>

            <div className="absolute bottom-4 right-4 left-4 flex items-center gap-2 rounded-2xl border border-white/30 bg-paper/95 p-2.5 text-left shadow-[0_18px_40px_rgba(9,37,28,0.22)] backdrop-blur-md sm:left-auto sm:w-[300px]">
              <button
                type="button"
                onClick={onProductOpen}
                className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                aria-label={`View ${HERO_PRODUCT.name}`}
              >
                <img src={HERO_PRODUCT.image} alt="" className="h-14 w-14 shrink-0 rounded-lg object-cover" />
                <span className="min-w-0 flex-1">
                  <span className="block text-[8px] font-bold uppercase tracking-[0.14em] text-clay">Most loved</span>
                  <span className="mt-0.5 block truncate text-[11.5px] font-semibold text-ink">{HERO_PRODUCT.name}</span>
                  <span className="mt-0.5 flex items-center gap-1.5 text-[10.5px] font-medium text-muted">
                    {formatBDT(HERO_PRODUCT.price)}
                    {HERO_PRODUCT.compareAt && (
                      <span className="text-[9px] line-through opacity-50">{formatBDT(HERO_PRODUCT.compareAt)}</span>
                    )}
                  </span>
                </span>
              </button>
              <button
                type="button"
                onClick={onAddHero}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-white transition-colors hover:bg-clay"
                aria-label={`Add ${HERO_PRODUCT.name} to bag`}
              >
                <Icon name="plus" className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="absolute -left-3 top-24 hidden h-[86px] w-[86px] rotate-[-7deg] flex-col items-center justify-center rounded-full bg-gold text-center text-ink-deep shadow-md sm:flex lg:-left-6">
            <Icon name="spark" className="h-4 w-4" />
            <span className="mt-1 text-[7.5px] font-bold uppercase leading-tight tracking-[0.08em]">
              Handpicked
              <br />
              with care
            </span>
          </div>

          <div className="absolute -bottom-5 left-4 hidden items-center gap-2 rounded-full border border-ink/10 bg-paper px-3.5 py-2 text-[9px] font-semibold text-ink shadow-md sm:flex">
            <Icon name="truck" className="h-3.5 w-3.5 text-clay" />
            Free delivery over ৳5,000
          </div>
        </div>
      </div>

      <div className="relative overflow-hidden border-y border-ink/10 bg-paper">
        <div className="marquee-track flex w-max items-center py-3">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, index) => (
            <span key={`${item}-${index}`} className="flex items-center gap-5 whitespace-nowrap px-6 text-[9.5px] font-semibold uppercase tracking-[0.13em] text-ink/65">
              <span className="h-1 w-1 rotate-45 bg-gold" />
              {item}
            </span>
          ))}
        </div>
      </div>

      <div className="relative bg-paper">
        <div className="shell grid grid-cols-2 divide-x divide-line sm:grid-cols-4">
          {VALUE_PROPS.map((item) => (
            <div key={item.title} className="flex items-start gap-2.5 py-5 pr-3 first:pl-0 sm:items-center sm:justify-center sm:px-3">
              <Icon name={item.icon} className="mt-0.5 h-[18px] w-[18px] shrink-0 text-clay sm:mt-0" />
              <div>
                <p className="text-[10.5px] font-semibold text-ink">{item.title}</p>
                <p className="mt-0.5 text-[9px] leading-snug text-muted">{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
