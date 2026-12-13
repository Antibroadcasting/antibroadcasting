import { config, collection, singleton, fields } from "@keystatic/core";
import { sectionBreak, statRow, framedPhoto } from "@/lib/keystatic-blocks";

// This file is imported by both a server-only route handler and a
// "use client" page (app/keystatic/[[...params]]/page.tsx). Next.js only
// inlines NEXT_PUBLIC_-prefixed env vars into client bundles, so gating on
// plain KEYSTATIC_GITHUB_CLIENT_ID here would make the server resolve
// "github" while the browser silently resolves "local" (undefined client-
// side) — the two disagreeing on storage.kind breaks content loading even
// though sign-in still works (sign-in is a server-only redirect flow).
// NEXT_PUBLIC_KEYSTATIC_GITHUB_ENABLED is just a boolean toggle, not a
// secret, so it's safe to expose. Same for the owner/repo pair below —
// this file is shared across the staging repo (travhall/antibroadcasting)
// and the production fork (Antibroadcasting/antibroadcasting), each with
// its own GitHub App, so the repo target has to come from env rather than
// being hardcoded per-checkout.
const githubStorage = process.env.NEXT_PUBLIC_KEYSTATIC_GITHUB_ENABLED
  ? ({
      kind: "github",
      repo: {
        owner: process.env.NEXT_PUBLIC_KEYSTATIC_GITHUB_OWNER ?? "travhall",
        name: process.env.NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO ?? "antibroadcasting",
      },
    } as const)
  : null;

// The slug is the last part of the page's web address. Keystatic always shows
// the field, so say plainly that it is safe to leave alone.
const slugOptions = {
  label: "Web address ending",
  description:
    "Filled in automatically from the title. Leave it as is unless you need a specific web address.",
};

// ── About page building blocks ───────────────────────────────────────────
// Photos live in public/images/about. Resize to ~2048px wide before
// uploading — Keystatic stores the file exactly as given.
const aboutPhoto = (label: string) =>
  fields.object(
    {
      image: fields.image({
        label: "Photo",
        description: "About 2048px wide, JPG. Keystatic does not resize uploads.",
        directory: "public/images/about",
        publicPath: "/images/about",
        validation: { isRequired: true },
      }),
      alt: fields.text({
        label: "Alt text",
        description:
          "Describe what is in the photo for screen readers. Say what is visible, not what it means.",
        multiline: true,
        validation: { isRequired: true },
      }),
    },
    { label },
  );

const aboutCopyFields = {
  eyebrow: fields.text({
    label: "Section label",
    description:
      'Small label above the heading, e.g. "What Sets Us Apart". The number is added automatically.',
    validation: { isRequired: true },
  }),
  heading: fields.text({
    label: "Heading",
    description:
      "Leave off the final period — the gold dot is added automatically.",
    validation: { isRequired: true },
  }),
  paragraphs: fields.array(
    fields.text({
      label: "Paragraph",
      multiline: true,
      validation: { isRequired: true },
    }),
    {
      label: "Paragraphs",
      description: "Keep each one to a few sentences. Drag to reorder.",
      itemLabel: (props) => props.value?.slice(0, 50) || "Paragraph",
      validation: { length: { min: 1 } },
    },
  ),
};

export default config({
  // Falls back to local storage until NEXT_PUBLIC_KEYSTATIC_GITHUB_ENABLED
  // (and the KEYSTATIC_GITHUB_*/KEYSTATIC_SECRET env vars) are set — see
  // docs/keystatic-github-mode-migration.md before setting them.
  storage: githubStorage ?? { kind: "local" },
  // Sidebar and dashboard are grouped by where the content shows up on the
  // public site, not by how Keystatic stores it. Every collection and
  // singleton key below must appear here once: an unknown key throws.
  ui: {
    brand: { name: "Antibroadcasting" },
    navigation: {
      Portfolio: ["gallery", "portfolioOrder"],
      Announcements: ["alertBanner", "booking", "promoBanner", "pages"],
      "How It Works page": ["faq", "artRequirements"],
      "About & Contact": ["about", "siteInfo"],
    },
  },
  collections: {
    gallery: collection({
      label: "Portfolio Pieces",
      slugField: "title",
      path: "content/gallery/*",
      columns: ["client", "category", "featured"],
      format: { data: "json" },
      schema: {
        title: fields.slug({ name: { label: "Title" }, slug: slugOptions }),
        client: fields.text({ label: "Client / Band / Artist" }),
        category: fields.select({
          label: "Category",
          description:
            "Each category used on the portfolio page becomes a filter button there. A new category needs a developer to add it to this list.",
          options: [
            { label: "Band merch", value: "band-merch" },
            { label: "Community organization", value: "community-organization" },
            { label: "Event", value: "event" },
            { label: "Local artist", value: "local-artist" },
            { label: "Business", value: "business" },
          ],
          defaultValue: "band-merch",
        }),
        image: fields.image({
          label: "Image",
          description: "Main photo, shown on the portfolio page and in the lightbox.",
          directory: "public/gallery",
          publicPath: "/gallery",
          validation: { isRequired: true },
        }),
        imageAlt: fields.text({
          label: "Image alt text (optional)",
          description:
            'Overrides the default "<Client> screen print" alt text with something more specific, e.g. "Four-color print on navy crewneck, tour dates on back."',
        }),
        cropFocus: fields.select({
          label: "Card crop focus",
          description:
            "Cards crop the photo to a fixed shape. Pick the part of the photo that must stay in view. The lightbox always shows the whole photo.",
          options: [
            { label: "Center", value: "center" },
            { label: "Top", value: "top" },
            { label: "Bottom", value: "bottom" },
            { label: "Left", value: "left" },
            { label: "Right", value: "right" },
          ],
          defaultValue: "center",
        }),
        images: fields.array(
          fields.image({
            label: "Image",
            directory: "public/gallery",
            publicPath: "/gallery",
          }),
          {
            label: "Additional images (optional)",
            description:
              "Extra photos for this project — shown as thumbnails in the lightbox. Leave empty for a single-image project.",
            itemLabel: (props) => props.value?.filename ?? "Image",
          },
        ),
        featured: fields.checkbox({
          label: "Feature on homepage",
          description:
            "Only 3 featured pieces show on the homepage. If more are ticked, the rest are left out.",
          defaultValue: false,
        }),
        description: fields.text({
          label: "Description",
          description: "Optional — brief context about the project.",
          multiline: true,
        }),
        colors: fields.number({ label: "Number of colors" }),
        year: fields.number({ label: "Year" }),
      },
    }),

    pages: collection({
      label: "News Articles",
      slugField: "title",
      path: "content/pages/*",
      columns: ["published"],
      format: { data: "json" },
      schema: {
        title: fields.slug({ name: { label: "Title" }, slug: slugOptions }),
        coverImage: fields.image({
          label: "Cover image (optional)",
          directory: "public/pages",
          publicPath: "/pages",
        }),
        coverImageAlt: fields.text({
          label: "Cover image alt text (optional)",
          description:
            "Describes the cover image for screen readers. Leave blank if the image is purely decorative.",
        }),
        content: fields.document({
          label: "Content",
          formatting: {
            inlineMarks: { bold: true, italic: true },
            listTypes: true,
            headingLevels: [2, 3],
          },
          links: true,
          images: {
            directory: "public/pages",
            publicPath: "/pages",
            schema: {
              alt: fields.text({
                label: "Alt text",
                validation: { isRequired: true },
              }),
            },
          },
          componentBlocks: { sectionBreak, statRow, framedPhoto },
        }),
        metaDescription: fields.text({
          label: "Search-result description",
          description:
            "The short summary shown under the title in Google results and when the page is shared on social media.",
          multiline: true,
        }),
        published: fields.checkbox({
          label: "Published",
          description: "Unpublished pages return 404 on the live site.",
          defaultValue: false,
        }),
      },
    }),
  },

  singletons: {
    // Drag-to-reorder lists. Keystatic can't drag whole collection entries,
    // only items inside one entry, so order lives in an array here rather
    // than in a per-entry "position" number.
    portfolioOrder: singleton({
      label: "Portfolio Order",
      path: "content/portfolio-order",
      format: { data: "json" },
      schema: {
        pieces: fields.array(
          fields.relationship({
            label: "Piece",
            collection: "gallery",
            validation: { isRequired: true },
          }),
          {
            label: "Order",
            description:
              "Drag to reorder. The portfolio page shows pieces in this order, and the homepage shows the first 3 that are marked featured. A piece missing from this list appears at the end.",
            itemLabel: (props) => props.value ?? "Choose a piece",
          },
        ),
      },
    }),

    // The gold "Now Booking" badge at the top of the homepage. Lives on its
    // own (not inside Contact & Shop Details) because it changes every season.
    booking: singleton({
      label: "Now Booking Badge",
      path: "content/booking",
      format: { data: "json" },
      schema: {
        visible: fields.checkbox({
          label: 'Show the "Now Booking" badge on the homepage',
          defaultValue: true,
        }),
        label: fields.text({
          label: "Season / label",
          description:
            'Shown after "Now Booking —", e.g. "Summer \'26" or "Fall \'26 — Limited Spots".',
          validation: { isRequired: true },
        }),
      },
    }),

    faq: singleton({
      label: "Questions & Answers",
      path: "content/faq",
      format: { data: "json" },
      schema: {
        items: fields.array(
          fields.object({
            question: fields.text({
              label: "Question",
              validation: { isRequired: true },
            }),
            answer: fields.text({
              label: "Answer",
              multiline: true,
              validation: { isRequired: true },
            }),
            category: fields.select({
              label: "Category",
              options: [
                { label: "Pricing", value: "pricing" },
                { label: "Ordering", value: "ordering" },
                { label: "Art & Files", value: "art" },
                { label: "Turnaround", value: "turnaround" },
                { label: "Products & Inks", value: "products" },
                { label: "Payment", value: "payment" },
              ],
              defaultValue: "ordering",
            }),
          }),
          {
            label: "Questions",
            description:
              "Drag to reorder. The page shows questions in this order, and the filter buttons follow the order each category first appears.",
            itemLabel: (props) =>
              props.fields.question.value || "New question",
          },
        ),
      },
    }),

    artRequirements: singleton({
      label: "Art File Requirements",
      path: "content/art-requirements",
      format: { data: "json" },
      schema: {
        sections: fields.array(
          fields.object({
            heading: fields.text({
              label: "Section heading",
              validation: { isRequired: true },
            }),
            items: fields.array(fields.text({ label: "Item" }), {
              label: "Items",
              description: "Each item becomes a bullet point. Drag to reorder.",
              itemLabel: (props) => props.value || "Item",
            }),
          }),
          {
            label: "Sections",
            description:
              "Drag to reorder. Sections appear on the How It Works page in this order.",
            itemLabel: (props) =>
              props.fields.heading.value || "New section",
          },
        ),
      },
    }),

    about: singleton({
      label: "About Us page",
      path: "content/about",
      format: { data: "json" },
      schema: {
        stats: fields.object(
          {
            foundedYear: fields.number({
              label: "Year founded",
              validation: { isRequired: true },
            }),
            yearsExperience: fields.text({
              label: "Years of experience",
              description: 'Shown exactly as typed, e.g. "20+".',
              defaultValue: "20+",
              validation: { isRequired: true },
            }),
          },
          { label: "Stats" },
        ),

        apart: fields.object(
          {
            ...aboutCopyFields,
            pullLine: fields.text({
              label: "Bold closing line",
              description: "Short statement shown in display type under the paragraphs.",
            }),
            photo: aboutPhoto("Photo beside this text"),
          },
          { label: "Block 1 — What sets us apart" },
        ),

        story: fields.object(
          {
            ...aboutCopyFields,
            photo: aboutPhoto("Photo beside this text"),
          },
          { label: "Block 2 — The story" },
        ),

        floor: fields.object(
          {
            ...aboutCopyFields,
            photoA: aboutPhoto("Photo — left"),
            photoB: aboutPhoto("Photo — right"),
          },
          { label: "Block 3 — On the floor" },
        ),

        featurePhoto: aboutPhoto("Full-width photo (below block 3)"),

        work: fields.object(
          {
            eyebrow: fields.text({
              label: "Section label",
              description: 'e.g. "Off the Press".',
              validation: { isRequired: true },
            }),
            photos: fields.array(aboutPhoto("Finished piece"), {
              label: "Finished work photos",
              description: "Up to 10. Five fills one row on wide screens.",
              itemLabel: (props) => props.fields.alt.value?.slice(0, 40) || "Photo",
              validation: { length: { max: 10 } },
            }),
          },
          { label: "Finished work strip" },
        ),

        workWith: fields.object(
          {
            eyebrow: fields.text({
              label: "Section label",
              description: 'e.g. "Who We Work With".',
              validation: { isRequired: true },
            }),
            heading: fields.text({
              label: "Heading",
              description:
                "Each new line becomes a line break. Leave off the final period — the gold dot is added automatically.",
              multiline: true,
              validation: { isRequired: true },
            }),
            items: fields.array(
              fields.object({
                title: fields.text({ label: "Title", validation: { isRequired: true } }),
                body: fields.text({
                  label: "Description",
                  multiline: true,
                  validation: { isRequired: true },
                }),
              }),
              {
                label: "Cards",
                description: "Shown two across; four fills the grid evenly.",
                itemLabel: (props) => props.fields.title.value || "Card",
              },
            ),
          },
          { label: "Who we work with" },
        ),
      },
    }),

    siteInfo: singleton({
      label: "Contact & Shop Details",
      path: "content/site-info",
      format: { data: "json" },
      schema: {
        company: fields.object(
          {
            name: fields.text({ label: "Company name" }),
            legalName: fields.text({ label: "Legal name" }),
            nickname: fields.text({ label: "Short name / nickname" }),
            tagline: fields.text({ label: "Tagline" }),
          },
          { label: "Company" },
        ),

        contact: fields.object(
          {
            phone: fields.text({ label: "Phone (display)" }),
            phoneHref: fields.text({
              label: "Phone link (tap-to-call)",
              description:
                'What happens when someone taps the phone number on a phone. Type "tel:" then the digits only, no spaces or dots, e.g. tel:6125551234. Update it whenever the phone number changes.',
              validation: {
                isRequired: true,
                pattern: {
                  regex: /^tel:\+?[0-9]+$/,
                  message:
                    'Use "tel:" followed by digits only, e.g. tel:6125551234.',
                },
              },
            }),
            email: fields.text({
              label: "Email address",
              validation: {
                pattern: {
                  regex: /^$|^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: "Enter a full email address, e.g. info@example.com.",
                },
              },
            }),
            addressStreet: fields.text({ label: "Street address" }),
            addressCity: fields.text({ label: "City" }),
            addressState: fields.text({ label: "State" }),
            addressZip: fields.text({ label: "ZIP code" }),
          },
          { label: "Contact" },
        ),

        social: fields.object(
          {
            instagramUrl: fields.url({ label: "Instagram URL" }),
            instagramHandle: fields.text({ label: "Instagram handle" }),
            facebookUrl: fields.url({ label: "Facebook URL" }),
            facebookHandle: fields.text({ label: "Facebook handle" }),
            twitterUrl: fields.url({ label: "X / Twitter URL" }),
            twitterHandle: fields.text({ label: "X / Twitter handle" }),
          },
          { label: "Social" },
        ),

        business: fields.object(
          {
            minimumOrder: fields.number({ label: "Minimum order (pieces)" }),
            turnaroundDays: fields.text({
              label: "Standard turnaround",
              description: 'e.g. "7–10"',
            }),
            maxColors: fields.number({ label: "Maximum ink colors" }),
            responseTime: fields.text({
              label: "Quote response time",
              description: 'e.g. "1–2 business days"',
            }),
          },
          { label: "Business rules" },
        ),

        seo: fields.object(
          {
            metaTitle: fields.text({
              label: "Default page title",
              description: 'The title shown in browser tabs, Google results and social shares. e.g. "Antibroadcasting Inc. — Minneapolis Screen Printing"',
            }),
            metaDescription: fields.text({
              label: "Default search-result description",
              description:
                "The short summary shown under the title in Google results and when a page is shared on social media. Used when a page has no description of its own.",
              multiline: true,
            }),
            seoKeywords: fields.array(
              fields.text({ label: "Keyword or phrase" }),
              { label: "SEO keywords", itemLabel: (props) => props.value || "Keyword" },
            ),
          },
          { label: "Search & social sharing" },
        ),

        quoteForm: fields.object(
          {
            emailFrom: fields.text({
              label: "From address",
              description:
                'The address quote emails are sent from. It must be set up in Resend first, or quotes will not be delivered. Change only if you know it is verified. e.g. "Name <quotes@example.com>"',
              defaultValue: "Quote Request <quotes@antibroadcasting.com>",
              validation: {
                pattern: {
                  regex:
                    /^([^<>@]+<[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+>|[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+)$/,
                  message:
                    'Use an email address, or a name with the address in angle brackets, e.g. Name <quotes@example.com>.',
                },
              },
            }),
            emailTo: fields.text({
              label: "To address",
              description:
                "Where quote requests are delivered. A typo here means quotes go missing. Separate multiple addresses with commas.",
              defaultValue: "info@antibroadcasting.com",
              validation: {
                pattern: {
                  regex:
                    /^[^\s@,]+@[^\s@,]+\.[^\s@,]+(\s*,\s*[^\s@,]+@[^\s@,]+\.[^\s@,]+)*$/,
                  message:
                    "Enter one or more full email addresses, separated by commas.",
                },
              },
            }),
            garmentOptions: fields.array(
              fields.text({ label: "Option" }),
              { label: "Garment options", itemLabel: (props) => props.value || "Option" },
            ),
            timelineOptions: fields.array(
              fields.text({ label: "Option" }),
              { label: "Timeline options", itemLabel: (props) => props.value || "Option" },
            ),
          },
          { label: "Quote form" },
        ),
      },
    }),

    alertBanner: singleton({
      label: "Top Bar Alert",
      path: "content/alert-banner",
      format: { data: "json" },
      schema: {
        active: fields.checkbox({
          label: "Active / visible on site",
          description: "Shows a bar above the header. Pause without deleting — untick to hide.",
          defaultValue: false,
        }),
        expiresAt: fields.date({ label: "Expiry date (optional)" }),
        content: fields.conditional(
          fields.select({
            label: "Type",
            description:
              "Message: a dismissible announcement with an optional button. Ticker: a scrolling status line, no dismiss and no button.",
            options: [
              { label: "Message", value: "message" },
              { label: "Ticker", value: "ticker" },
            ],
            defaultValue: "message",
          }),
          {
            message: fields.object({
              title: fields.text({ label: "Title (optional)" }),
              message: fields.text({ label: "Message", multiline: true }),
              dismissible: fields.checkbox({
                label: "Dismissible",
                description: "Shows a close button. Re-appears for a visitor if the message is edited later.",
                defaultValue: true,
              }),
              ctaLabel: fields.text({
                label: "Button text (optional)",
                description: 'e.g. "Get a Quote" — leave blank to hide the button.',
              }),
              ctaHref: fields.text({
                label: "Button goes to (optional)",
                description:
                  'e.g. "/contact" — must start with "/", or leave blank to hide the button.',
                validation: {
                  pattern: {
                    regex: /^$|^\//,
                    message: 'Must start with "/" (e.g. "/contact"), or be left blank.',
                  },
                },
              }),
            }),
            ticker: fields.object({
              message: fields.text({
                label: "Message",
                description: "Scrolls continuously in a single line.",
              }),
            }),
          },
        ),
      },
    }),

    promoBanner: singleton({
      label: "Home Page Promos",
      path: "content/promo-banner",
      format: { data: "json" },
      schema: {
        queue: fields.array(
          fields.object({
            title: fields.text({ label: "Title" }),
            description: fields.document({
              label: "Description",
              formatting: { inlineMarks: { bold: true, italic: true } },
              links: true,
            }),
            active: fields.checkbox({
              label: "Active / visible on site",
              description: "Pause without deleting — untick to hide.",
              defaultValue: true,
            }),
            expiresAt: fields.date({ label: "Expiry date (optional)" }),
            label: fields.text({
              label: "Small label above the title (optional)",
              description:
                'Shown above the title, e.g. "Limited Time" (default) or "New" or "Ends Friday".',
            }),
            badgeImage: fields.image({
              label: "Badge image above the title (optional)",
              description:
                "Replaces the icon + label above the title. Leave blank to use the label instead.",
              directory: "public/promos",
              publicPath: "/promos",
            }),
            badgeImageAlt: fields.text({
              label: "Badge image alt text (optional)",
              description:
                "Describes the badge image for screen readers. Leave blank if the image is purely decorative.",
            }),
            ctaLabel: fields.text({
              label: "Button text (optional)",
              description: 'e.g. "Get a Quote" — leave blank to hide the button.',
            }),
            ctaHref: fields.text({
              label: "Button goes to (optional)",
              description:
                'e.g. "/contact" — must start with "/", or leave blank to hide the button.',
              validation: {
                pattern: {
                  regex: /^$|^\//,
                  message: 'Must start with "/" (e.g. "/contact"), or be left blank.',
                },
              },
            }),
          }),
          {
            label: "Queue",
            description:
              "Up to 3, in priority order — drag to reorder. The first one that's active and not expired is what shows on the site.",
            validation: { length: { max: 3 } },
            itemLabel: (props) => props.fields.title.value || "Promo",
          },
        ),
      },
    }),
  },
});
