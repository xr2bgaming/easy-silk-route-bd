import { useState } from "react";
import { EDIT_POINTS, IMAGES, REVIEWS, SHOP_CONTACT, STORE_FAQS } from "../../data/shop";
import { cn } from "../../utils/cn";
import { Icon } from "../Icons";
import { Reveal } from "../Reveal";

export function StorySection() {
  return (
    <section id="story" className="relative overflow-hidden bg-cream py-16 sm:py-20 lg:py-24">
      <div className="hero-grain pointer-events-none absolute inset-0 opacity-40" />
      <div className="shell relative grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
        <Reveal className="relative mx-auto w-full max-w-[500px] lg:mx-0">
          <div className="overflow-hidden rounded-[1.5rem] rounded-tl-[5rem] bg-sand shadow-[0_24px_55px_rgba(18,55,44,0.16)]">
            <img
              src={IMAGES.story}
              alt="An artisan weaving fabric on a traditional handloom in Bangladesh"
              loading="lazy"
              className="aspect-[4/4.5] w-full object-cover"
            />
          </div>
          <div className="absolute -bottom-5 right-2 max-w-[260px] rounded-xl bg-ink p-4 text-silk shadow-xl sm:-right-4 sm:p-5">
            <div className="flex items-center gap-2">
              <Icon name="heart" className="h-3.5 w-3.5 text-gold" />
              <p className="text-[8px] font-bold uppercase tracking-[0.15em] text-gold">Behind the piece</p>
            </div>
            <p className="mt-2 text-[14px] font-medium leading-snug">Made by Ayesha, in Rajshahi.</p>
            <p className="mt-1 text-[9.5px] leading-relaxed text-silk/60">
              One of 40+ maker families we work with directly, all year round.
            </p>
          </div>
          <div className="absolute -left-2 -top-3 hidden h-20 w-20 rotate-[-8deg] flex-col items-center justify-center rounded-full border border-gold/60 bg-silk text-center text-clay sm:flex lg:-left-4">
            <Icon name="leaf" className="h-4 w-4" />
            <span className="mt-1 text-[7px] font-bold uppercase leading-tight tracking-[0.09em]">Made by hand</span>
          </div>
        </Reveal>

        <Reveal delay={100}>
          <p className="eyebrow text-clay">
            <span className="eyebrow-dot" />
            Our story
          </p>
          <h2 className="display-heading mt-4 max-w-[540px] text-[37px] leading-[0.98] text-ink sm:text-[46px] lg:text-[52px]">
            The shortest route between a maker and your{" "}
            <span className="italic text-clay">home.</span>
          </h2>
          <p className="mt-4 max-w-[500px] text-[12.5px] leading-[1.8] text-muted sm:text-[13.5px]">
            Easy Silk Route BD began as a sourcing partner, connecting businesses with makers across
            Bangladesh. The pieces we kept falling in love with needed a home of their own — so we
            opened ours to you.
          </p>

          <div className="mt-6 divide-y divide-ink/10 border-y border-ink/10">
            {EDIT_POINTS.map((point, index) => (
              <div key={point.title} className="flex gap-3.5 py-3.5">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-forest/20 text-[8px] font-bold text-forest">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="text-[11.5px] font-semibold text-ink">{point.title}</h3>
                  <p className="mt-1 text-[10.5px] leading-relaxed text-muted">{point.text}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
            <a
              href="#shop"
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-[11px] font-semibold text-white transition-colors hover:bg-forest"
            >
              Shop small, thoughtfully
              <Icon name="arrow-right" className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </a>
            <a
              href={`mailto:${SHOP_CONTACT.email}?subject=Wholesale%20%26%20corporate%20gifting%20enquiry`}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-ink/20 px-5 py-3 text-[11px] font-semibold text-ink transition-colors hover:bg-paper"
            >
              Wholesale & gifting
              <Icon name="arrow-up-right" className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="mt-7 grid grid-cols-3 divide-x divide-ink/15">
            {[
              { value: "40+", label: "Maker families" },
              { value: "14", label: "Small-batch pieces" },
              { value: "1,200+", label: "Homes served" },
            ].map((stat) => (
              <div key={stat.label} className="px-3 first:pl-0">
                <p className="display-heading text-[26px] leading-none text-ink sm:text-[30px]">{stat.value}</p>
                <p className="mt-1 text-[7.5px] font-semibold uppercase tracking-[0.1em] text-muted">{stat.label}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function ReviewsSection() {
  return (
    <section className="relative bg-paper py-16 sm:py-20">
      <div className="shell">
        <Reveal className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow text-clay">
              <span className="eyebrow-dot" />
              Word of mouth
            </p>
            <h2 className="display-heading mt-3 max-w-[540px] text-[35px] leading-[0.98] text-ink sm:text-[43px]">
              Small things. <span className="italic text-clay">Big love.</span>
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 text-gold">
              {Array.from({ length: 5 }).map((_, index) => (
                <Icon key={index} name="star" className="h-3.5 w-3.5 fill-current" strokeWidth={0} />
              ))}
            </div>
            <div>
              <p className="text-[11px] font-semibold text-ink">4.9 out of 5</p>
              <p className="text-[9px] text-muted">from 300+ verified orders</p>
            </div>
          </div>
        </Reveal>

        <div className="mt-7 grid gap-4 md:grid-cols-3">
          {REVIEWS.map((review, index) => (
            <Reveal key={review.name} delay={index * 70}>
              <figure className="flex h-full flex-col rounded-xl border border-line bg-silk/50 p-5 transition-colors hover:bg-silk">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-0.5 text-gold">
                    {Array.from({ length: review.stars }).map((_, starIndex) => (
                      <Icon key={starIndex} name="star" className="h-3 w-3 fill-current" strokeWidth={0} />
                    ))}
                  </div>
                  <span className="flex items-center gap-1 text-[8px] font-medium uppercase tracking-[0.08em] text-forest">
                    <Icon name="check" className="h-3 w-3" strokeWidth={2.4} />
                    Verified
                  </span>
                </div>
                <blockquote className="mt-3 flex-1 font-display text-[19px] leading-[1.3] text-ink">
                  “{review.quote}”
                </blockquote>
                <figcaption className="mt-4 flex items-center justify-between gap-2 border-t border-ink/10 pt-3">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-forest/10 text-[8.5px] font-bold text-forest">
                      {review.name.slice(0, 2).toUpperCase()}
                    </span>
                    <div>
                      <p className="text-[10px] font-semibold text-ink">{review.name}</p>
                      <p className="text-[8.5px] text-muted">{review.location}</p>
                    </div>
                  </div>
                  <p className="max-w-[90px] text-right text-[8px] leading-tight text-muted/80">{review.product}</p>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function HelpCenter() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="help" className="bg-silk py-16 sm:py-20">
      <div className="shell grid gap-9 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16">
        <Reveal className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow text-clay">
            <span className="eyebrow-dot" />
            Good to know
          </p>
          <h2 className="display-heading mt-3 max-w-[360px] text-[35px] leading-[0.98] text-ink sm:text-[42px]">
            A little help, <span className="italic text-clay">when you need it.</span>
          </h2>
          <p className="mt-3 max-w-[320px] text-[11.5px] leading-[1.8] text-muted">
            Real people, quick answers. Delivery, returns, gifting or wholesale — we&apos;re on the
            other end of the message.
          </p>

          <div className="mt-5 rounded-xl border border-ink/10 bg-paper/80 p-4">
            <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-muted">Talk to us</p>
            <a
              href={`https://wa.me/${SHOP_CONTACT.whatsapp}?text=${encodeURIComponent("Hello Easy Silk Route BD, I have a question about my order.")}`}
              target="_blank"
              rel="noreferrer"
              className="group mt-2.5 flex items-center justify-between gap-2 rounded-lg border border-line bg-white/70 px-3 py-2.5 transition-colors hover:border-forest/30"
            >
              <span className="flex items-center gap-2 text-[10.5px] font-semibold text-ink">
                <Icon name="whatsapp" className="h-4 w-4 text-forest" />
                WhatsApp · {SHOP_CONTACT.phoneDisplay}
              </span>
              <Icon name="arrow-up-right" className="h-3.5 w-3.5 text-muted transition-transform group-hover:-translate-y-0.5" />
            </a>
            <a
              href={`mailto:${SHOP_CONTACT.email}`}
              className="group mt-2 flex items-center justify-between gap-2 rounded-lg border border-line bg-white/70 px-3 py-2.5 transition-colors hover:border-forest/30"
            >
              <span className="flex items-center gap-2 text-[10.5px] font-medium text-ink">
                <Icon name="mail" className="h-4 w-4 text-forest" />
                {SHOP_CONTACT.email}
              </span>
              <Icon name="arrow-up-right" className="h-3.5 w-3.5 text-muted transition-transform group-hover:-translate-y-0.5" />
            </a>
            <p className="mt-2.5 flex items-center gap-1.5 text-[8.5px] text-muted">
              <Icon name="clock" className="h-3 w-3" />
              {SHOP_CONTACT.hours}
            </p>
          </div>
        </Reveal>

        <Reveal delay={80}>
          <div className="border-t border-ink/15">
            {STORE_FAQS.map((faq, index) => {
              const isOpen = open === index;
              return (
                <div key={faq.question} className="border-b border-ink/15">
                  <h3>
                    <button
                      type="button"
                      onClick={() => setOpen(isOpen ? null : index)}
                      aria-expanded={isOpen}
                      aria-controls={`store-faq-${index}`}
                      className="group flex w-full items-center gap-3 py-4 text-left sm:py-5"
                    >
                      <span className="font-mono text-[8.5px] text-clay/70">{String(index + 1).padStart(2, "0")}</span>
                      <span className={cn("flex-1 text-[11.5px] font-semibold leading-snug sm:text-[12.5px]", isOpen ? "text-clay" : "text-ink group-hover:text-clay")}>
                        {faq.question}
                      </span>
                      <span className={cn("flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors", isOpen ? "border-ink bg-ink text-white" : "border-ink/20")}>
                        <Icon name={isOpen ? "minus" : "plus"} className="h-3 w-3" />
                      </span>
                    </button>
                  </h3>
                  <div
                    id={`store-faq-${index}`}
                    className={cn("grid transition-all duration-300", isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}
                  >
                    <div className="overflow-hidden">
                      <p className="pb-5 pl-7 pr-8 text-[11px] leading-[1.8] text-muted">{faq.answer}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
            {[
              { icon: "truck" as const, title: "Fast delivery", text: "1–2 days in Dhaka" },
              { icon: "refresh" as const, title: "Easy returns", text: "Within 7 days" },
              { icon: "gift" as const, title: "Free gift wrap", text: "With a handwritten note" },
            ].map((item) => (
              <div key={item.title} className="flex items-center gap-2.5 rounded-xl border border-line bg-paper/60 p-3">
                <Icon name={item.icon} className="h-4 w-4 shrink-0 text-clay" />
                <div>
                  <p className="text-[9.5px] font-semibold text-ink">{item.title}</p>
                  <p className="text-[8.5px] text-muted">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
