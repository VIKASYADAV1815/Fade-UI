import type { CommandMailPerson, CommandMailThread } from "./types";

export const SILK_EASE = [0.22, 1, 0.36, 1] as const;
export const SPRING_PILL = { type: "spring" as const, stiffness: 460, damping: 35 };

export const VIKAS_USER: CommandMailPerson = {
  name: "Vikas Yadav",
  email: "vikas@fadeui.com",
  initials: "VY",
  color: "#18181b",
  avatarUrl: "/testimonials/vikas.webp",
  title: "Founder · Fade UI",
};

export const INITIAL_COMMAND_THREADS: CommandMailThread[] = [
  {
    id: "cm_kabir_org",
    bucket: "vip",
    group: "Today",
    subject: "18-Seat Enterprise License & Private CLI Registry",
    snippet:
      "Our design engineering team wants to standardize on Fade UI blocks across internal tools. Can we lock an annual org license today?",
    aiTag: "18-seat deal",
    aiTldr:
      "Kabir Mehta (Meridian Labs) is ready to buy an 18-seat annual Fade UI license and needs a GST/VAT invoice + private CLI token.",
    quickReplies: [
      {
        id: "qr_k1",
        label: "Send org quote",
        body: "Hey Kabir — thrilled the team loved the workspace blocks. Sending over the 18-seat annual org invoice and private CLI setup right now.",
      },
      {
        id: "qr_k2",
        label: "Book 15m call",
        body: "Hi Kabir, happy to walk your team through private registry setup and custom tokens. Does tomorrow at 11 AM IST work for a quick 15-min call?",
      },
    ],
    unread: true,
    starred: true,
    updatedAt: "10:54 AM",
    sender: {
      name: "Kabir Mehta",
      email: "kabir@meridianlabs.io",
      initials: "KM",
      color: "#475569",
      avatarUrl: "/images/avatar-kabir.jpg",
      title: "Product Architect · Meridian Labs",
    },
    messages: [
      {
        id: "cmm_k1",
        from: {
          name: "Kabir Mehta",
          email: "kabir@meridianlabs.io",
          initials: "KM",
          color: "#475569",
          avatarUrl: "/images/avatar-kabir.jpg",
        },
        to: ["vikas@fadeui.com"],
        time: "10:54 AM",
        body: [
          "Hi Vikas,",
          "Our design engineering team tested your AI Code Reviewer and Mailbox blocks this morning — the monochrome minimalism and zero-border dark mode fit our internal product stack immediately.",
          "We're looking to roll this out to 18 engineers across Bengaluru and SF. Could you send an annual org license quote with a formal PDF invoice and private CLI registry access?",
        ],
        attachments: [
          {
            id: "cma_k1",
            name: "Meridian_Procurement_Brief.pdf",
            size: "310 KB",
            ext: "PDF",
          },
          {
            id: "cma_k2",
            name: "Seat_Allocation_18.json",
            size: "48 KB",
            ext: "JSON",
          },
        ],
        meeting: {
          id: "mtg_k1",
          title: "Fade UI Enterprise License Sync",
          dateLabel: "Tomorrow",
          timeRange: "11:00 AM – 11:15 AM",
          platform: "Google Meet",
        },
      },
    ],
  },
  {
    id: "cm_stripe_rev",
    bucket: "vip",
    group: "Today",
    subject: "Payout #PO-88412 settled — $14,820.00",
    snippet:
      "62 Fade UI Pro & Team licenses processed cleanly. Monthly GST statement attached for your records.",
    aiTag: "$14.8k payout",
    aiTldr:
      "Stripe initiated a $14,820.00 payout from 62 new licenses to HDFC •••• 4821; settles Monday Dec 21.",
    quickReplies: [
      {
        id: "qr_s1",
        label: "Forward to finance",
        body: "Forwarding December payout #PO-88412 ($14,820.00) for monthly reconciliation.",
      },
    ],
    unread: true,
    starred: false,
    updatedAt: "9:12 AM",
    sender: {
      name: "Stripe",
      email: "billing@stripe.com",
      initials: "ST",
      color: "#635BFF",
      brand: "stripe",
    },
    messages: [
      {
        id: "cmm_s1",
        from: {
          name: "Stripe",
          email: "billing@stripe.com",
          initials: "ST",
          color: "#635BFF",
          brand: "stripe",
        },
        to: ["vikas@fadeui.com"],
        time: "9:12 AM",
        body: [
          "Hi Vikas,",
          "Your scheduled payout of $14,820.00 USD (62 Pro & Team licenses) has been initiated to HDFC Bank ending in •••• 4821.",
          "Expected arrival: Monday, Dec 21. Statement PDF attached.",
        ],
        attachments: [
          {
            id: "cma_s1",
            name: "Stripe_Statement_Dec26.pdf",
            size: "148 KB",
            ext: "PDF",
            brand: "stripe",
          },
        ],
      },
    ],
  },
  {
    id: "cm_ananya_design",
    bucket: "vip",
    group: "Today",
    subject: "Featuring Fade UI in Craft Weekly Issue #48",
    snippet:
      "We're spotlighting borderless dark mode design systems this Friday and would love a short quote from you.",
    aiTag: "Press feature",
    aiTldr:
      "Ananya Nair (Craft Weekly) wants to feature Fade UI's 3-tone dark depth & pixel dispersion in Friday's newsletter (42k readers).",
    quickReplies: [
      {
        id: "qr_an1",
        label: "Share quote",
        body: "Hey Ananya — honored to be featured! Here's a quick quote on why we dropped 1px dark-mode borders in favor of 3-tone matte luminance.",
      },
      {
        id: "qr_an2",
        label: "Send preview link",
        body: "Would love to be part of Issue #48! Sharing a direct preview link to our new AI Mailbox and Agent Pipeline blocks.",
      },
    ],
    unread: true,
    starred: false,
    updatedAt: "8:35 AM",
    sender: {
      name: "Ananya Nair",
      email: "ananya@craftweekly.co",
      initials: "AN",
      color: "#52525b",
      title: "Editor · Craft Weekly",
    },
    messages: [
      {
        id: "cmm_an1",
        from: {
          name: "Ananya Nair",
          email: "ananya@craftweekly.co",
          initials: "AN",
          color: "#52525b",
        },
        to: ["vikas@fadeui.com"],
        time: "8:35 AM",
        body: [
          "Hi Vikas,",
          "We're putting together Issue #48 of Craft Weekly (42k design engineers) focused on tactile React craft and borderless dark mode systems.",
          "Fade UI's pixel dispersion and monochrome discipline stood out immediately. Could you send a 2-sentence note on your design philosophy by Thursday?",
        ],
      },
    ],
  },
  {
    id: "cm_rohan_agency",
    bucket: "vip",
    group: "Earlier",
    subject: "Agency Bundle Inquiry — 6 Client SaaS Dashboards",
    snippet:
      "We build AI tooling for Seed–Series B startups and want an unlimited client-project license for Fade UI.",
    aiTag: "Agency deal",
    aiTldr:
      "Rohan Verma (Northstar Studio) wants an unlimited client license for 6 upcoming AI SaaS builds.",
    quickReplies: [
      {
        id: "qr_rv1",
        label: "Share Agency tier",
        body: "Hey Rohan — our Agency Org license covers unlimited client projects and includes full CLI registry access. Happy to send the checkout link.",
      },
    ],
    unread: false,
    starred: true,
    updatedAt: "Yesterday",
    sender: {
      name: "Rohan Verma",
      email: "rohan@northstar.studio",
      initials: "RV",
      color: "#3f4654",
      title: "Partner · Northstar Studio",
    },
    messages: [
      {
        id: "cmm_rv1",
        from: {
          name: "Rohan Verma",
          email: "rohan@northstar.studio",
          initials: "RV",
          color: "#3f4654",
        },
        to: ["vikas@fadeui.com"],
        time: "Yesterday · 6:05 PM",
        body: [
          "Hi Vikas,",
          "We're shipping 6 AI-native SaaS dashboards for clients in Q1 and want to use Fade UI blocks as our base kit. Do you offer an unlimited-projects agency license?",
        ],
      },
    ],
  },
  {
    id: "cm_figma_partner",
    bucket: "vip",
    group: "Earlier",
    subject: "Figma Community Spotlight — Fade UI Design Tokens",
    snippet:
      "Your variable collection crossed 8,400 duplicates this week. Ready to submit for the Winter Showcase?",
    aiTag: "8.4k saves",
    aiTldr:
      "Fade UI's Figma variables crossed 8,400 duplicates; Figma Community team invited a Winter Showcase submission.",
    quickReplies: [
      {
        id: "qr_fg1",
        label: "Submit v2.4 kit",
        body: "Thanks team! Submitting our updated v2.4 variable collection with the new borderless dark palette today.",
      },
    ],
    unread: false,
    starred: false,
    updatedAt: "Dec 17",
    sender: {
      name: "Figma",
      email: "community@figma.com",
      initials: "FG",
      color: "#0ACF83",
      brand: "figma",
    },
    messages: [
      {
        id: "cmm_fg1",
        from: {
          name: "Figma",
          email: "community@figma.com",
          initials: "FG",
          color: "#0ACF83",
          brand: "figma",
        },
        to: ["vikas@fadeui.com"],
        time: "Dec 17 · 3:20 PM",
        body: [
          "Hi Vikas,",
          "Fade UI Design Tokens crossed 8,400 community duplicates this week. Reply with your latest file link to be included in our Winter Showcase.",
        ],
      },
    ],
  },
  {
    id: "cm_meera_advisor",
    bucket: "vip",
    group: "Earlier",
    subject: "Quick note on Q1 pricing & Pro vs Team positioning",
    snippet:
      "Reviewed the pricing matrix — keeping Pro self-serve and Team focused on private CLI registry is super clean.",
    aiTag: "Pricing",
    aiTldr:
      "Meera reviewed Q1 pricing and recommends anchoring Team around private CLI registry + unlimited org seats.",
    quickReplies: [
      {
        id: "qr_mk1",
        label: "Agree & lock",
        body: "Super clear feedback, Meera. Locking that positioning into the landing page before Friday's launch.",
      },
    ],
    unread: false,
    starred: false,
    updatedAt: "Dec 16",
    sender: {
      name: "Meera Krishnan",
      email: "meera@vectorcap.vc",
      initials: "MK",
      color: "#475569",
      title: "Advisor · Vector",
    },
    messages: [
      {
        id: "cmm_mk1",
        from: {
          name: "Meera Krishnan",
          email: "meera@vectorcap.vc",
          initials: "MK",
          color: "#475569",
        },
        to: ["vikas@fadeui.com"],
        time: "Dec 16 · 7:15 PM",
        body: [
          "Hey Vikas,",
          "Looked through the updated pricing matrix. Keeping Pro frictionless for solo builders and making Team all about private CLI registry + org seats makes the upgrade path obvious.",
        ],
      },
    ],
  },
  {
    id: "cm_siddharth_podcast",
    bucket: "vip",
    group: "Earlier",
    subject: "Invite: Design Engineering India Podcast — Episode 32",
    snippet:
      "Would love to have you on to talk about Fade UI's micro-acoustics, dispersion physics, and building solo.",
    aiTag: "Podcast",
    aiTldr:
      "Siddharth invited you to record Episode 32 on tactile React UI craft and building Fade UI.",
    quickReplies: [
      {
        id: "qr_sp1",
        label: "Confirm slot",
        body: "Would love to join, Siddharth! Next Wednesday afternoon works cleanly for me.",
      },
    ],
    unread: false,
    starred: false,
    updatedAt: "Dec 15",
    sender: {
      name: "Siddharth Rao",
      email: "sid@craftcast.fm",
      initials: "SR",
      color: "#334155",
      title: "Host · CraftCast",
    },
    messages: [
      {
        id: "cmm_sr1",
        from: {
          name: "Siddharth Rao",
          email: "sid@craftcast.fm",
          initials: "SR",
          color: "#334155",
        },
        to: ["vikas@fadeui.com"],
        time: "Dec 15 · 4:40 PM",
        body: [
          "Hey Vikas,",
          "Loved the latest Fade UI workflow blocks — would love to host you on Episode 32 to dive into Web Audio micro-acoustics and clean-room UI craft.",
        ],
      },
    ],
  },
  {
    id: "cm_riya_tokens",
    bucket: "team",
    group: "Today",
    subject: "Command Mail & Dark Depth v2.4 — Final Optical Sign-off",
    snippet:
      "Tightened the reply composer to a single-line pill and unified light surfaces to #f6f6f8. Ready for release.",
    aiTag: "Sign-off",
    aiTldr:
      "Riya uploaded the final v2.4 Figma frames with unified light/dark surfaces and compact inline composer; awaiting your go-ahead.",
    quickReplies: [
      {
        id: "qr_r1",
        label: "Approved, ship it",
        body: "Looks razor sharp, Riya. Surface contrast and composer height feel spot-on — approved to ship v2.4.",
      },
      {
        id: "qr_r2",
        label: "Sync in 10 mins",
        body: "Super close! Let's do a quick 5-min optical check on the dark mode composer focus state, then merge.",
      },
    ],
    unread: true,
    starred: true,
    updatedAt: "10:18 AM",
    sender: {
      name: "Riya Kapoor",
      email: "riya@fadeui.com",
      initials: "RK",
      color: "#52525b",
      avatarUrl: "/images/avatar-riya.jpg",
      title: "Principal Design Engineer",
    },
    messages: [
      {
        id: "cmm_r1",
        from: VIKAS_USER,
        to: ["riya@fadeui.com"],
        cc: ["aarav@fadeui.com"],
        time: "Yesterday · 8:15 PM",
        isMe: true,
        body: [
          "Let's keep the second mailbox block even calmer — split inbox tabs on top, zero left sidebar clutter, and a slim 1-line floating reply bar.",
        ],
      },
      {
        id: "cmm_r2",
        from: {
          name: "Riya Kapoor",
          email: "riya@fadeui.com",
          initials: "RK",
          color: "#52525b",
          avatarUrl: "/images/avatar-riya.jpg",
        },
        to: ["vikas@fadeui.com"],
        cc: ["aarav@fadeui.com"],
        time: "10:18 AM",
        body: [
          "Tightened the reply composer to a single-line bar and unified light surfaces to #f6f6f8 with hairline dividers. Dark mode stays 100% borderless across all 3 elevation steps.",
          "Figma file attached — ready to freeze tokens whenever you give the nod.",
        ],
        attachments: [
          {
            id: "cma_r1",
            name: "Command_Mail_v2.4.fig",
            size: "3.6 MB",
            ext: "FIG",
            brand: "figma",
          },
        ],
      },
    ],
  },
  {
    id: "cm_aarav_perf",
    bucket: "team",
    group: "Earlier",
    subject: "HiDPI Dispersion 120fps Lock + Registry Bundle Ready",
    snippet:
      "Cut offscreen canvas RAM by 38% on Safari. All 116 registry bundles verified with zero TS warnings.",
    aiTag: "Perf win",
    aiTldr:
      "Aarav locked pixel dispersion at 120fps on Safari (-38% RAM) and verified all registry JSON bundles.",
    quickReplies: [
      {
        id: "qr_a1",
        label: "Publish bundle",
        body: "Awesome work, Aarav! Go ahead and publish the v2.4 registry bundle now.",
      },
    ],
    unread: false,
    starred: false,
    updatedAt: "Yesterday",
    sender: {
      name: "Aarav Sharma",
      email: "aarav@fadeui.com",
      initials: "AS",
      color: "#3f4654",
      avatarUrl: "/images/avatar-aarav.jpg",
      title: "Staff Systems Engineer",
    },
    messages: [
      {
        id: "cmm_a1",
        from: {
          name: "Aarav Sharma",
          email: "aarav@fadeui.com",
          initials: "AS",
          color: "#3f4654",
          avatarUrl: "/images/avatar-aarav.jpg",
        },
        to: ["vikas@fadeui.com"],
        time: "Yesterday · 5:40 PM",
        body: [
          "Cut offscreen canvas RAM by 38% on Safari with p99 frame time at 6.8ms. All 116 registry bundles build cleanly with zero TS warnings.",
          "Ready to push live as soon as Command Mail lands.",
        ],
      },
    ],
  },
  {
    id: "cm_linear_cycle",
    bucket: "updates",
    group: "Earlier",
    subject: "Cycle 14 — 92% complete (12 issues shipped)",
    snippet:
      "FAD-318 AI Mailbox Workspace and FAD-319 Command Mail moved to Done.",
    aiTag: "Cycle 14",
    aiTldr: "Sprint Cycle 14 reached 92% completion with both mailbox blocks ready for release.",
    quickReplies: [],
    unread: false,
    starred: false,
    updatedAt: "Yesterday",
    sender: {
      name: "Linear",
      email: "notifications@linear.app",
      initials: "LN",
      color: "#5E6AD2",
      brand: "linear",
    },
    messages: [
      {
        id: "cmm_l1",
        from: {
          name: "Linear",
          email: "notifications@linear.app",
          initials: "LN",
          color: "#5E6AD2",
          brand: "linear",
        },
        to: ["vikas@fadeui.com"],
        time: "Yesterday · 2:10 PM",
        body: [
          "Cycle 14 is now 92% complete with 12 shipped issues.",
          "• FAD-318: AI Mailbox Workspace — Done\n• FAD-319: Split-Inbox Command Mail — In Review",
        ],
      },
    ],
  },
  {
    id: "cm_vercel_edge",
    bucket: "updates",
    group: "Earlier",
    subject: "Production ready — fadeui.com (14ms cold start)",
    snippet:
      "Deployment built in 26s with Lighthouse 99 across all catalog routes.",
    aiTag: "Deployed",
    aiTldr: "Production deploy succeeded in 26s with 14ms edge latency and 99 Lighthouse score.",
    quickReplies: [],
    unread: false,
    starred: false,
    updatedAt: "Dec 17",
    sender: {
      name: "Vercel",
      email: "notifications@vercel.com",
      initials: "VC",
      color: "#18181b",
      brand: "vercel",
    },
    messages: [
      {
        id: "cmm_v1",
        from: {
          name: "Vercel",
          email: "notifications@vercel.com",
          initials: "VC",
          color: "#18181b",
          brand: "vercel",
        },
        to: ["vikas@fadeui.com"],
        time: "Dec 17 · 11:05 PM",
        body: [
          "fadeui.com production deployment is live.",
          "Build: 26.2s · Edge p95: 14ms · Zero runtime errors.",
        ],
      },
    ],
  },
  {
    id: "cm_github_merged",
    bucket: "done",
    group: "Earlier",
    subject: "[fade-ui] PR #428 merged: modularize billing console",
    snippet: "Merged into main by vikas-yadav with all CI checks passing.",
    aiTag: "Merged",
    aiTldr: "PR #428 merged cleanly into main.",
    quickReplies: [],
    unread: false,
    starred: false,
    updatedAt: "Dec 16",
    sender: {
      name: "GitHub",
      email: "notifications@github.com",
      initials: "GH",
      color: "#24292f",
      brand: "github",
    },
    messages: [
      {
        id: "cmm_g1",
        from: {
          name: "GitHub",
          email: "notifications@github.com",
          initials: "GH",
          color: "#24292f",
          brand: "github",
        },
        to: ["vikas@fadeui.com"],
        time: "Dec 16 · 6:30 PM",
        body: [
          "PR #428 was squashed and merged into main. All TypeScript and registry schema checks passed.",
        ],
      },
    ],
  },
];
