import { useState, type FormEvent } from "react";
import { CATEGORIES, SHOP_CONTACT, type Category } from "../../data/shop";
import { Icon } from "../Icons";
import { Logo } from "../Logo";

type Policy = "privacy" | "terms" | null;

const POLICY_COPY = {
  privacy: {
    title: "Privacy notice",
    body: [
      "We only collect the information you choose to share at checkout or in a message — your name, contact details, delivery address and order notes. We use it to pack, deliver and support your order.",
      "Payments are handled by the payment provider you select. We do not store card numbers. This demo store keeps orders only in your own browser.",
      "You can ask us to update or delete your details at any time by emailing hello@easysilkroutebd.com.",
    ],
  },
  terms: {
    title: "Shop terms",
    body: [
      "Prices are listed in Bangladeshi Taka and include VAT. Delivery is free on orders of ৳5,000 or more; otherwise delivery is ৳80 inside Dhaka and ৳130 elsewhere.",
      "Unused items in their original packaging can be returned or exchanged within 7 days of delivery. Pantry items and personalised pieces are final sale.",
      "Because many pieces are handmade in small batches, colours, sizes and finishes may vary slightly. That is part of what makes them unique.",
    ],
  },
};

const FOOTER_LINKS = {
  help: [
    { label: "Shipping & delivery", href: "#help" },
    { label: "Returns & exchanges", href: "#help" },
    { label: "Care guide", href: "#help" },
    { label: "Gift wrapping", href: "#help" },
    { label: "Track your order", href: "#help" },
  ],
  about: [
    { label: "Our story", href: "#story" },
    { label: "Meet the makers", href: "#story" },
    { label: "Wholesale & gifting", href: "#story" },
    { label: "Journal", href: "#story" },
    { label: "Contact us", href: "#help" },
  ],
};

type StoreFooterProps = {
  onCategorySelect: (category: Category | "All") => void;
};

export function StoreFooter({ onCategorySelect }: StoreFooterProps) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "error" | "success">("idle");
  const [policy, setPolicy] = useState<Policy>(null);
  const year = new Date().getFullYear();

  const subscribe = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setStatus("error");
      return;
    }
    try {
      localStorage.setItem("esr-shop-newsletter", email.trim());
    } catch {
      // Storage may be blocked; still confirm for the user.
    }
    setStatus("success");
    setEmail("");
  };

  const shopLinks = CATEGORIES.filter((category) => category.name !== "All");

  return (
    <>
      <footer className="relative overflow-hidden bg-ink-deep text-silk">
        <div className="hero-grain pointer-events-none absolute inset-0 opacity-[0.15]" />

        <div className="relative border-b border-white/10">
          <div className="shell grid gap-6 py-9 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:gap-16 lg:py-11">
            <div>
              <p className="eyebrow text-gold">
                <span className="eyebrow-dot" />
                The slow circle
              </p>
              <h2 className="display-heading mt-3 max-w-[520px] text-[30px] leading-[0.98] text-silk sm:text-[36px]">
                First look at new pieces.{" "}
                <span className="italic text-gold">10% off your first order.</span>
              </h2>
              <p className="mt-2.5 max-w-[440px] text-[10.5px] leading-relaxed text-silk/50">
                One thoughtful letter a month — maker stories, new arrivals and the occasional good
                recipe. No noise.
              </p>
            </div>
            <div>
              <form onSubmit={subscribe} noValidate>
                <label htmlFor="newsletter-email" className="sr-only">
                  Email address
                </label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <div className="relative flex-1">
                    <Icon name="mail" className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-silk/35" />
                    <input
                      id="newsletter-email"
                      type="email"
                      value={email}
                      onChange={(event) => {
                        setEmail(event.target.value);
                        setStatus("idle");
                      }}
                      placeholder="Your email address"
                      aria-invalid={status === "error"}
                      className="w-full rounded-full border border-white/15 bg-white/[0.05] py-3 pl-10 pr-4 text-[11px] text-white placeholder:text-silk/30 focus:border-gold/60 focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="group inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-gold px-5 py-3 text-[10.5px] font-semibold text-ink-deep transition-colors hover:bg-silk"
                  >
                    Join the circle
                    <Icon name="arrow-right" className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </button>
                </div>
                <div className="min-h-4" role="status" aria-live="polite">
                  {status === "error" && (
                    <p className="mt-1.5 pl-1 text-[9px] font-medium text-gold">Please enter a valid email address.</p>
                  )}
                  {status === "success" && (
                    <p className="mt-1.5 pl-1 text-[9px] font-medium text-silk/70">
                      You&apos;re in. Use code <strong className="text-gold">SILK10</strong> for 10% off your first order.
                    </p>
                  )}
                </div>
              </form>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[8px] text-silk/35">
                <span className="flex items-center gap-1"><Icon name="gift" className="h-3 w-3" /> Free gift wrap</span>
                <span className="flex items-center gap-1"><Icon name="truck" className="h-3 w-3" /> Free delivery over ৳5,000</span>
                <span className="flex items-center gap-1"><Icon name="shield" className="h-3 w-3" /> Secure checkout</span>
              </div>
            </div>
          </div>
        </div>

        <div className="shell relative grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_0.8fr_0.85fr_1fr] lg:gap-8 lg:py-12">
          <div className="sm:col-span-2 lg:col-span-1">
            <Logo light />
            <p className="mt-4 max-w-[260px] text-[10.5px] leading-[1.8] text-silk/50">
              Handpicked homeware, textiles and pantry finds from makers across Bangladesh — shipped
              with care from Dhaka to your door.
            </p>
            <div className="mt-4 flex gap-2">
              {[
                { name: "Facebook", icon: "facebook" as const, href: "https://www.facebook.com" },
                { name: "Instagram", icon: "instagram" as const, href: "https://www.instagram.com" },
                { name: "LinkedIn", icon: "linkedin" as const, href: "https://www.linkedin.com" },
              ].map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${social.name} (external link)`}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-silk/60 transition-colors hover:border-gold/50 hover:text-gold"
                >
                  <Icon name={social.icon} className="h-3.5 w-3.5" />
                </a>
              ))}
            </div>
            <p className="mt-4 flex items-center gap-1.5 text-[8px] font-semibold uppercase tracking-[0.13em] text-silk/35">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" />
              Dhaka · Bangladesh
            </p>
          </div>

          <div>
            <h3 className="text-[8.5px] font-bold uppercase tracking-[0.18em] text-gold">Shop</h3>
            <ul className="mt-3.5 space-y-2.5">
              {shopLinks.map((category) => (
                <li key={category.name}>
                  <button
                    type="button"
                    onClick={() => onCategorySelect(category.name)}
                    className="text-left text-[10.5px] text-silk/55 transition-colors hover:text-white"
                  >
                    {category.name}
                  </button>
                </li>
              ))}
              <li>
                <a href="#shop" className="text-[10.5px] text-silk/55 transition-colors hover:text-white">
                  All pieces
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[8.5px] font-bold uppercase tracking-[0.18em] text-gold">Help</h3>
            <ul className="mt-3.5 space-y-2.5">
              {FOOTER_LINKS.help.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="text-[10.5px] text-silk/55 transition-colors hover:text-white">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[8.5px] font-bold uppercase tracking-[0.18em] text-gold">About</h3>
            <ul className="mt-3.5 space-y-2.5">
              {FOOTER_LINKS.about.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="text-[10.5px] text-silk/55 transition-colors hover:text-white">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[8.5px] font-bold uppercase tracking-[0.18em] text-gold">Reach us</h3>
            <div className="mt-3.5 space-y-2.5 text-[10.5px]">
              <a
                href={`https://wa.me/${SHOP_CONTACT.whatsapp}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-start gap-2 text-silk/60 transition-colors hover:text-white"
              >
                <Icon name="whatsapp" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold/70" />
                {SHOP_CONTACT.phoneDisplay}
              </a>
              <a href={`mailto:${SHOP_CONTACT.email}`} className="flex items-start gap-2 text-silk/60 transition-colors hover:text-white">
                <Icon name="mail" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold/70" />
                {SHOP_CONTACT.email}
              </a>
              <p className="flex items-start gap-2 text-silk/60">
                <Icon name="pin" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold/70" />
                {SHOP_CONTACT.address}
              </p>
              <p className="flex items-start gap-2 text-[9.5px] text-silk/35">
                <Icon name="clock" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                {SHOP_CONTACT.hours}
              </p>
            </div>
          </div>
        </div>

        <div className="relative border-t border-white/10">
          <div className="shell flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[7.5px] font-semibold uppercase tracking-[0.12em] text-silk/30">Pay with</span>
              {["bKash", "Nagad", "Visa", "Mastercard", "Cash on delivery"].map((payment) => (
                <span key={payment} className="rounded border border-white/12 bg-white/[0.04] px-2 py-1 text-[7.5px] font-semibold text-silk/55">
                  {payment}
                </span>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[8.5px] text-silk/35">
              <a href="#admin" className="flex items-center gap-1 rounded-full border border-gold/25 px-2 py-1 font-semibold text-gold/80 transition-colors hover:border-gold/60 hover:text-gold">
                <Icon name="lock" className="h-2.5 w-2.5" />
                Order dashboard
              </a>
              <button type="button" onClick={() => setPolicy("privacy")} className="hover:text-silk/80">Privacy</button>
              <button type="button" onClick={() => setPolicy("terms")} className="hover:text-silk/80">Terms</button>
              <a href="#top" className="flex items-center gap-1.5 hover:text-silk/80">
                Back to top
                <span className="flex h-5 w-5 items-center justify-center rounded-full border border-white/15">
                  <Icon name="arrow-down" className="h-2.5 w-2.5 rotate-180" />
                </span>
              </a>
            </div>
          </div>
        </div>

        <div className="relative border-t border-white/10">
          <div className="shell flex flex-col gap-1.5 py-3.5 text-[8px] text-silk/25 sm:flex-row sm:items-center sm:justify-between">
            <p>© {year} Easy Silk Route BD. All rights reserved.</p>
            <p className="flex items-center gap-1.5">
              <Icon name="heart" className="h-2.5 w-2.5 text-clay/60" />
              Made with care in Dhaka, Bangladesh
            </p>
          </div>
        </div>
      </footer>

      {policy && (
        <div
          className="fixed inset-0 z-[90] flex items-end justify-center bg-ink-deep/70 p-0 backdrop-blur-sm sm:items-center sm:p-6"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setPolicy(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="shop-policy-title"
            className="hero-rise max-h-[85vh] w-full max-w-[580px] overflow-y-auto rounded-t-[1.25rem] bg-paper p-5 text-ink shadow-2xl sm:rounded-[1.25rem] sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="eyebrow text-clay">
                  <span className="eyebrow-dot" />
                  Easy Silk Route BD
                </p>
                <h2 id="shop-policy-title" className="display-heading mt-2 text-[30px] leading-none text-ink">
                  {POLICY_COPY[policy].title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPolicy(null)}
                aria-label="Close policy"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line hover:bg-silk"
              >
                <Icon name="close" className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-2.5 border-t border-line pt-4">
              {POLICY_COPY[policy].body.map((paragraph) => (
                <p key={paragraph.slice(0, 24)} className="text-[11px] leading-[1.8] text-muted">{paragraph}</p>
              ))}
            </div>
            <p className="mt-4 text-[9px] text-muted/60">
              Last updated January {year}. Questions? Email {SHOP_CONTACT.email}.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
