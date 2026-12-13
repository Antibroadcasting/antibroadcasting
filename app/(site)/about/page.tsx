import type { Metadata } from "next";
import Image from "next/image";
import { getSiteInfo } from "@/lib/get-site-info";
import { getAbout, type AboutPhoto } from "@/lib/get-about";
import { siteConfig } from "@/lib/site-config";
import { RegistrationMark } from "@/components/ui/RegistrationMark";
import { CornerBrackets } from "@/components/ui/CornerBrackets";
import { StripeOverlay } from "@/components/ui/StripeOverlay";
import { IndexLabel } from "@/components/ui/IndexLabel";
import { Stat } from "@/components/ui/Stat";
import { CtaBand } from "@/components/ui/CtaBand";
import { PageBreadcrumb } from "@/components/ui/PageBreadcrumb";

export async function generateMetadata(): Promise<Metadata> {
  const siteInfo = await getSiteInfo();
  const description = `Artist-run screen printing out of ${siteInfo.contact.address.location}. Learn who we are and how we work.`;
  return {
    title: "About",
    description,
    alternates: { canonical: `${siteConfig.site.url}/about` },
    openGraph: {
      title: "About | Antibroadcasting Inc.",
      description,
      url: `${siteConfig.site.url}/about`,
    },
  };
}

/** Photo frame — corner brackets, diagonal stripe overlay, catalog label from the real filename */
function PhotoFrame({
  photo,
  aspect = "aspect-4/3",
  sizes = "(min-width: 1024px) 50vw, 100vw",
}: {
  photo: AboutPhoto;
  aspect?: string;
  sizes?: string;
}) {
  return (
    <div
      className={`relative w-full overflow-hidden border border-paper/10 ${aspect}`}
    >
      <Image
        src={photo.src}
        alt={photo.alt}
        fill
        sizes={sizes}
        className="object-cover object-center"
      />
      <StripeOverlay opacity={0.08} />
      <div aria-hidden="true" className="absolute inset-0 bg-ink/15" />
      <CornerBrackets size="w-6 h-6" />
      <span
        aria-hidden="true"
        className="absolute bottom-5 left-1/2 -translate-x-1/2 w-[calc(100%-3.5rem)] text-center font-mono text-3xs uppercase tracking-widest text-paper/70"
      >
        {photo.label}
      </span>
    </div>
  );
}

function Paragraphs({ items }: { items: string[] }) {
  return (
    <>
      {items.map((text, i) => (
        <p key={i} className={BODY}>
          {text}
        </p>
      ))}
    </>
  );
}

const TILE =
  "flex flex-col justify-end gap-5 border border-foreground/10 p-6 md:p-8";
const H2 =
  "font-display font-black uppercase text-balance text-[clamp(2.25rem,4.5vw,3.5rem)] leading-[0.92] text-text-primary";
const BODY = "text-base leading-relaxed text-text-secondary max-w-[60ch]";

export default async function AboutPage() {
  const [siteInfo, about] = await Promise.all([getSiteInfo(), getAbout()]);
  const city = siteInfo.contact.address.city;
  const statClass = "text-[clamp(2rem,3vw,3rem)]";
  const { apart, story, floor, work, workWith } = about;

  return (
    <>
      <div className="w-full max-w-300 xl:max-w-360 2xl:max-w-400 mx-auto">
        {/* ── Hero ────────────────────────────────────────────────────── */}
        <section className="pt-10 pb-8 border-b border-foreground/10">
          <PageBreadcrumb page="About" />

          <h1 className="font-display font-black uppercase leading-[0.85] text-[clamp(5rem,18vw,12rem)]">
            Experience
            <br />
            That Matters<span className="text-gold">.</span>
          </h1>

          {/* Stats strip */}
          <div className="mt-10 pt-8 border-t border-foreground/10 flex flex-wrap items-end gap-x-16 gap-y-6">
            <Stat
              value={about.stats.foundedYear}
              label="Year Founded"
              valueClassName={statClass}
            />
            <Stat
              value={about.stats.yearsExperience}
              label="Years Experience"
              valueClassName={statClass}
            />
            <Stat value={city} label="Based In" valueClassName={statClass} />
            <div className="ml-auto hidden lg:flex items-center gap-2">
              <RegistrationMark className="w-5 h-5 text-foreground/20" />
            </div>
          </div>
        </section>

        {/* ── Contact sheet ─────────────────────────────────────────────── */}
        <div className="py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5">
          {/* 01 What sets us apart */}
          <div className="lg:col-span-7">
            <PhotoFrame
              photo={apart.photo}
              sizes="(min-width: 1024px) 58vw, 100vw"
            />
          </div>
          <section
            aria-labelledby="apart-heading"
            className={`lg:col-span-5 ${TILE}`}
          >
            <IndexLabel>01 / {apart.eyebrow}</IndexLabel>
            <h2 id="apart-heading" className={H2}>
              {apart.heading}
              <span className="text-gold">.</span>
            </h2>
            <Paragraphs items={apart.paragraphs} />
            {apart.pullLine && (
              <p className="font-display font-black uppercase text-xl text-text-primary">
                {apart.pullLine}
              </p>
            )}
          </section>

          {/* 02 The story */}
          <section
            aria-labelledby="story-heading"
            className={`lg:col-span-5 order-4 lg:order-3 ${TILE}`}
          >
            <IndexLabel>02 / {story.eyebrow}</IndexLabel>
            <h2 id="story-heading" className={H2}>
              {story.heading}
              <span className="text-gold">.</span>
            </h2>
            <Paragraphs items={story.paragraphs} />
          </section>
          <div className="lg:col-span-7 order-3 lg:order-4">
            <PhotoFrame
              photo={story.photo}
              sizes="(min-width: 1024px) 58vw, 100vw"
            />
          </div>

          {/* 03 On the floor */}
          <div className="lg:col-span-4 order-5">
            <PhotoFrame
              photo={floor.photoA}
              sizes="(min-width: 1024px) 33vw, 100vw"
            />
          </div>
          <div className="lg:col-span-4 order-6">
            <PhotoFrame
              photo={floor.photoB}
              sizes="(min-width: 1024px) 33vw, 100vw"
            />
          </div>
          <section
            aria-labelledby="floor-heading"
            className={`lg:col-span-4 order-7 ${TILE}`}
          >
            <IndexLabel>03 / {floor.eyebrow}</IndexLabel>
            <h2 id="floor-heading" className={H2}>
              {floor.heading}
              <span className="text-gold">.</span>
            </h2>
            <Paragraphs items={floor.paragraphs} />
          </section>
          <div className="lg:col-span-12 order-8">
            <PhotoFrame
              photo={about.featurePhoto}
              aspect="aspect-4/3 md:aspect-21/9"
              sizes="100vw"
            />
          </div>

          {/* 04 Off the press */}
          {work.photos.length > 0 && (
            <div className="lg:col-span-12 order-9 mt-4">
              <IndexLabel className="mb-4">04 / {work.eyebrow}</IndexLabel>
              <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 lg:gap-5">
                {work.photos.map((photo, i) => (
                  <li
                    key={`${photo.src}-${i}`}
                    className={
                      work.photos.length % 2 === 1 &&
                      i === work.photos.length - 1
                        ? "col-span-2 sm:col-span-1"
                        : ""
                    }
                  >
                    <PhotoFrame
                      photo={photo}
                      aspect="aspect-square"
                      sizes="(min-width: 1024px) 20vw, 50vw"
                    />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* ── 05 Who we work with ───────────────────────────────────────── */}
        <section className="py-20 lg:py-28 border-t border-foreground/10">
          <IndexLabel className="mb-12">05 / {workWith.eyebrow}</IndexLabel>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-10 lg:gap-20 items-start">
            <h2 className="font-display font-black text-[clamp(3rem,8vw,5rem)] leading-[0.9] text-text-primary uppercase">
              {workWith.headingLines.map((line, i) => (
                <span key={i}>
                  {line}
                  {i < workWith.headingLines.length - 1 && <br />}
                </span>
              ))}
              <span className="text-gold">.</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-foreground/10">
              {workWith.items.map((item) => (
                <div
                  key={item.title}
                  className="relative group bg-background overflow-hidden p-8 flex flex-col gap-3"
                >
                  {/* Gold fill on hover */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gold scale-y-0 origin-bottom group-hover:scale-y-100 group-hover:origin-top transition-[scale] duration-300 ease-in-out"
                  />
                  <h3 className="relative font-display font-black uppercase text-3xl leading-tight text-text-primary group-hover:text-ink transition-colors duration-300">
                    {item.title}
                    <span className="text-gold group-hover:text-ink/60 transition-colors duration-300">
                      .
                    </span>
                  </h3>
                  <p className="relative text-base text-text-secondary leading-relaxed group-hover:text-ink/70 transition-colors duration-300">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* ── CTA — full-bleed ──────────────────────────────────────── */}
      <CtaBand
        heading={
          <>
            Ready to
            <br />
            Print?
          </>
        }
        description="Send us your file, your idea, or a napkin sketch. We answer every quote request personally — usually within 24 hours."
        primaryCta={{ label: "Get a Quote", href: "/contact" }}
        secondaryCta={{ label: "How It Works", href: "/how-it-works" }}
      />
    </>
  );
}
