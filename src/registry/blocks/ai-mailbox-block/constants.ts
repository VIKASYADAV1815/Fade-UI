import type { MailLabelId, MailParticipant, MailThread } from "./types";

export const SILK_EASE = [0.22, 1, 0.36, 1] as const;
export const SPRING_SNAPPY = { type: "spring" as const, stiffness: 460, damping: 34 };

export const VIKAS_PROFILE: MailParticipant = {
  name: "Vikas Yadav",
  email: "vikas@fadeui.com",
  initials: "VY",
  color: "#18181b",
  avatarUrl: "/testimonials/vikas.webp",
  role: "Founder · Fade UI",
};

export const MAIL_LABELS: {
  id: MailLabelId;
  label: string;
  dot: string;
}[] = [
  { id: "product", label: "Product", dot: "bg-blue-500" },
  { id: "engineering", label: "Engineering", dot: "bg-emerald-500" },
  { id: "design", label: "Design", dot: "bg-violet-500" },
  { id: "finance", label: "Finance", dot: "bg-amber-500" },
];

export const SNOOZE_PRESETS = [
  { id: "later", label: "Later today", meta: "6:00 PM" },
  { id: "tomorrow", label: "Tomorrow morning", meta: "9:00 AM" },
  { id: "next-week", label: "Next Monday", meta: "9:00 AM" },
] as const;

export const INITIAL_MAIL_THREADS: MailThread[] = [
  {
    id: "thr_riya_tokens",
    subject: "Fade UI v2.4 — Borderless Dark Depth & Mailbox Spec",
    snippet:
      "Uploaded the final Figma frames for the 3-tone matte elevation and compact AI Brief card. Ready for your sign-off before engineering freeze.",
    folder: "inbox",
    labels: ["design", "product"],
    priority: "high",
    needsReply: true,
    unread: true,
    starred: true,
    updatedAt: "10:42 AM",
    sender: {
      name: "Riya Kapoor",
      email: "riya@fadeui.com",
      initials: "RK",
      color: "#52525b",
      avatarUrl: "/images/avatar-riya.jpg",
      role: "Principal Design Engineer",
    },
    messages: [
      {
        id: "m_riya_1",
        from: {
          name: "Riya Kapoor",
          email: "riya@fadeui.com",
          initials: "RK",
          color: "#52525b",
          avatarUrl: "/images/avatar-riya.jpg",
        },
        to: ["vikas@fadeui.com"],
        cc: ["aarav@fadeui.com"],
        timestamp: "Yesterday · 6:18 PM",
        fullDate: "Dec 18, 2026 at 6:18 PM",
        body: [
          "Hey Vikas,",
          "Quick heads-up — I audited the dark mode contrast across our workspace blocks. Dropping all 1px white box borders and stepping luminance strictly from #0f0f12 to #141416 and #1c1c22 makes the whole canvas breathe.",
          "Sharing the updated Figma token table tomorrow morning after one last optical check.",
        ],
      },
      {
        id: "m_vikas_1",
        from: VIKAS_PROFILE,
        to: ["riya@fadeui.com"],
        cc: ["aarav@fadeui.com"],
        timestamp: "Yesterday · 7:04 PM",
        fullDate: "Dec 18, 2026 at 7:04 PM",
        isMe: true,
        body: [
          "Love that direction, Riya. Let's keep the AI Brief card whisper-quiet too — no loud glowing badges, just crisp Inter 500 hierarchy and checkable actions.",
        ],
      },
      {
        id: "m_riya_2",
        from: {
          name: "Riya Kapoor",
          email: "riya@fadeui.com",
          initials: "RK",
          color: "#52525b",
          avatarUrl: "/images/avatar-riya.jpg",
        },
        to: ["vikas@fadeui.com"],
        cc: ["aarav@fadeui.com"],
        timestamp: "10:42 AM",
        fullDate: "Dec 19, 2026 at 10:42 AM",
        body: [
          "Uploaded the final Figma frames for the 3-tone matte elevation and compact AI Brief card. Ready for your sign-off before engineering freeze.",
          "Two quick things to confirm before Aarav wires the registry manifest:",
          "1. Keep the snooze menu tucked into a single popover with 3 time presets.\n2. Trigger vapor pixel dispersion when archiving or deleting a thread.",
          "Let me know if we are good to ship v2.4 today.",
        ],
        attachments: [
          {
            id: "att_fig_1",
            name: "Fade_Mailbox_v2.4.fig",
            size: "4.2 MB",
            ext: "FIG",
            brand: "figma",
          },
          {
            id: "att_pdf_1",
            name: "Dark_Elevation_Tokens.pdf",
            size: "820 KB",
            ext: "PDF",
          },
        ],
      },
    ],
    aiBrief: {
      intent: "Design sign-off requested",
      summary: [
        "Riya finalized the v2.4 borderless 3-tone dark tokens and AI Brief layout in Figma.",
        "Needs confirmation on the 3-preset snooze popover and pixel-dispersion archive motion before today's freeze.",
      ],
      actionItems: [
        { id: "act_1", text: "Review Fade_Mailbox_v2.4.fig frames", done: false },
        { id: "act_2", text: "Confirm pixel dispersion on archive & delete", done: false },
        { id: "act_3", text: "Greenlight Aarav for registry manifest build", done: false },
      ],
      quickDrafts: [
        {
          id: "qd_1",
          label: "Approve & ship",
          body: "Looks super clean, Riya. Both decisions look right — greenlight from my side to freeze tokens and ship v2.4 today.",
        },
        {
          id: "qd_2",
          label: "Check mobile spacing",
          body: "Love the dark depth tokens. Let's do a quick 5-minute check on the narrow container pane switcher before merging, then ship.",
        },
        {
          id: "qd_3",
          label: "Loop in Aarav",
          body: "Approved! @Aarav feel free to run the registry build and push the preview once the tokens land.",
        },
      ],
    },
  },
  {
    id: "thr_aarav_edge",
    subject: "HiDPI Dispersion Canvas — 120fps Lock on Safari & Mobile",
    snippet:
      "Merged the offscreen DPR cap and RAF teardown patch. Memory footprint dropped 38% during rapid consecutive thread archives.",
    folder: "inbox",
    labels: ["engineering"],
    priority: "high",
    needsReply: true,
    unread: true,
    starred: false,
    updatedAt: "9:28 AM",
    sender: {
      name: "Aarav Sharma",
      email: "aarav@fadeui.com",
      initials: "AS",
      color: "#3f4654",
      avatarUrl: "/images/avatar-aarav.jpg",
      role: "Staff Systems Engineer",
    },
    messages: [
      {
        id: "m_aarav_1",
        from: {
          name: "Aarav Sharma",
          email: "aarav@fadeui.com",
          initials: "AS",
          color: "#3f4654",
          avatarUrl: "/images/avatar-aarav.jpg",
        },
        to: ["vikas@fadeui.com"],
        timestamp: "9:28 AM",
        fullDate: "Dec 19, 2026 at 9:28 AM",
        body: [
          "Hey Vikas,",
          "Merged the offscreen DPR cap and RAF teardown patch in fade-dispersion.ts. Memory footprint dropped 38% during rapid consecutive thread archives on iOS Safari.",
          "Benchmark trace attached — p99 frame time stays under 6.8ms even with 3 simultaneous dissolve bursts. Want me to cut the npm registry bundle now or wait for the Mailbox block?",
        ],
        attachments: [
          {
            id: "att_csv_1",
            name: "safari_120fps_trace.json",
            size: "194 KB",
            ext: "JSON",
          },
        ],
      },
    ],
    aiBrief: {
      intent: "Release timing decision",
      summary: [
        "Aarav cut dispersion canvas memory by 38% with p99 frame time at 6.8ms on iOS Safari.",
        "Asking whether to publish the registry bundle now or bundle it together with the new AI Mailbox block.",
      ],
      actionItems: [
        { id: "act_a1", text: "Decide registry bundle release timing", done: false },
      ],
      quickDrafts: [
        {
          id: "qd_a1",
          label: "Wait for Mailbox",
          body: "Unreal numbers, Aarav. Let's hold the bundle by 2 hours so the new AI Mailbox block ships in the same release.",
        },
        {
          id: "qd_a2",
          label: "Ship patch now",
          body: "Great win on Safari memory! Go ahead and publish the patch now — we'll follow with Mailbox right after.",
        },
      ],
    },
  },
  {
    id: "thr_stripe_payout",
    subject: "Payout #PO-88412 initiated — $14,820.00 to HDFC Bank",
    snippet:
      "Your scheduled Fade UI Pro payout of $14,820.00 from 62 new team licenses has been initiated and is expected to settle by Dec 21.",
    folder: "inbox",
    labels: ["finance"],
    priority: "normal",
    isReceipt: true,
    unread: true,
    starred: false,
    updatedAt: "8:15 AM",
    sender: {
      name: "Stripe Billing",
      email: "notifications@stripe.com",
      initials: "ST",
      color: "#635BFF",
      brand: "stripe",
    },
    messages: [
      {
        id: "m_stripe_1",
        from: {
          name: "Stripe Billing",
          email: "notifications@stripe.com",
          initials: "ST",
          color: "#635BFF",
          brand: "stripe",
        },
        to: ["vikas@fadeui.com"],
        timestamp: "8:15 AM",
        fullDate: "Dec 19, 2026 at 8:15 AM",
        body: [
          "Hi Vikas,",
          "A payout of $14,820.00 USD (62 Fade UI Pro & Team licenses, net of processing fees) has been initiated to your linked account ending in •••• 4821.",
          "Estimated arrival: Monday, Dec 21, 2026. Your GST-ready monthly statement PDF is attached below.",
        ],
        attachments: [
          {
            id: "att_str_1",
            name: "Stripe_Payout_PO-88412.pdf",
            size: "142 KB",
            ext: "PDF",
            brand: "stripe",
          },
        ],
      },
    ],
    aiBrief: {
      intent: "Automated payout receipt",
      summary: [
        "$14,820.00 payout initiated from 62 Pro & Team licenses to HDFC •••• 4821.",
        "Expected settlement on Dec 21; statement PDF attached for bookkeeping.",
      ],
      actionItems: [
        { id: "act_s1", text: "Archive receipt to Finance folder", done: false },
      ],
      quickDrafts: [
        {
          id: "qd_s1",
          label: "Forward to accountant",
          body: "Forwarding the Dec payout statement (#PO-88412 · $14,820.00) for this month's ledger.",
        },
      ],
    },
  },
  {
    id: "thr_kabir_enterprise",
    subject: "Enterprise Team Seat Inquiry — 18 Design Engineers",
    snippet:
      "We're standardizing our internal AI workspaces on Fade UI blocks. Can we arrange an annual team license with custom invoice?",
    folder: "inbox",
    labels: ["product", "finance"],
    priority: "high",
    needsReply: true,
    unread: false,
    starred: true,
    updatedAt: "Yesterday",
    sender: {
      name: "Kabir Mehta",
      email: "kabir@meridianlabs.io",
      initials: "KM",
      color: "#475569",
      avatarUrl: "/images/avatar-kabir.jpg",
      role: "Product Architect · Meridian Labs",
    },
    messages: [
      {
        id: "m_kabir_1",
        from: {
          name: "Kabir Mehta",
          email: "kabir@meridianlabs.io",
          initials: "KM",
          color: "#475569",
          avatarUrl: "/images/avatar-kabir.jpg",
        },
        to: ["vikas@fadeui.com"],
        timestamp: "Yesterday · 4:10 PM",
        fullDate: "Dec 18, 2026 at 4:10 PM",
        body: [
          "Hi Vikas,",
          "Huge fan of the minimalism in Fade UI — our team tried the AI Code Reviewer and Agent Run Pipeline blocks this week and immediately wanted to standardize our internal tools on it.",
          "We have 18 design engineers across Bengaluru and SF. Could you share an annual team license quote with a formal PDF invoice and private CLI registry access?",
        ],
      },
    ],
    aiBrief: {
      intent: "High-value team license lead",
      summary: [
        "Kabir Mehta (Meridian Labs) wants an annual Fade UI Team license for 18 design engineers.",
        "Needs a formal quote, PDF invoice, and private CLI registry token details.",
      ],
      actionItems: [
        { id: "act_k1", text: "Send 18-seat annual quote + invoice link", done: false },
        { id: "act_k2", text: "Offer 15-min onboarding walkthrough", done: false },
      ],
      quickDrafts: [
        {
          id: "qd_k1",
          label: "Send Team quote",
          body: "Hey Kabir — thrilled the team loved the AI blocks! For 18 seats we can set up an unlimited org license with private CLI registry access and a GST/VAT invoice. Free for a quick 15-min call tomorrow?",
        },
        {
          id: "qd_k2",
          label: "Share Stripe invoice",
          body: "Hi Kabir, thanks for reaching out! I'm generating the 18-seat annual invoice right now and will send the private registry token immediately after confirmation.",
        },
      ],
    },
  },
  {
    id: "thr_linear_cycle",
    subject: "Cycle 14 Digest — 11 issues completed, 2 in review",
    snippet:
      "FAD-312 Borderless dark audit moved to Done. FAD-318 AI Mailbox workspace is currently in review.",
    folder: "inbox",
    labels: ["engineering", "product"],
    priority: "normal",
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
        id: "m_lin_1",
        from: {
          name: "Linear",
          email: "notifications@linear.app",
          initials: "LN",
          color: "#5E6AD2",
          brand: "linear",
        },
        to: ["vikas@fadeui.com"],
        timestamp: "Yesterday · 1:05 PM",
        fullDate: "Dec 18, 2026 at 1:05 PM",
        body: [
          "Cycle 14 progress is at 84% with 2 days remaining.",
          "• FAD-312: Borderless 3-tone dark depth audit — Done (Riya)\n• FAD-315: HiDPI dispersion RAF cleanup — Done (Aarav)\n• FAD-318: AI Mailbox Workspace block — In Review (Vikas)",
        ],
      },
    ],
    aiBrief: {
      intent: "Sprint progress summary",
      summary: [
        "Cycle 14 is 84% complete (11 done, 2 in review).",
        "FAD-318 (AI Mailbox block) is the primary remaining item assigned to you.",
      ],
      actionItems: [
        { id: "act_l1", text: "Close FAD-318 after build verification", done: false },
      ],
      quickDrafts: [
        {
          id: "qd_l1",
          label: "Acknowledge digest",
          body: "Wrapping up FAD-318 today — Cycle 14 is on track to hit 100%.",
        },
      ],
    },
  },
  {
    id: "thr_vercel_deploy",
    subject: "Production deployment ready — fadeui.com (14ms edge)",
    snippet:
      "Commit 9f2c4a1 built cleanly in 28s. All 115 registry JSON manifests verified with zero warnings.",
    folder: "inbox",
    labels: ["engineering"],
    priority: "low",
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
        id: "m_vc_1",
        from: {
          name: "Vercel",
          email: "notifications@vercel.com",
          initials: "VC",
          color: "#18181b",
          brand: "vercel",
        },
        to: ["vikas@fadeui.com"],
        timestamp: "Dec 17 · 11:20 PM",
        fullDate: "Dec 17, 2026 at 11:20 PM",
        body: [
          "Deployment fade-ui-prod-9f2c4a1 is live on fadeui.com.",
          "Build duration: 28.4s · Edge cold start: 14ms · Lighthouse Performance: 99.",
        ],
      },
    ],
    aiBrief: {
      intent: "Deployment confirmation",
      summary: [
        "Production build 9f2c4a1 deployed cleanly to fadeui.com in 28.4s (Lighthouse 99).",
      ],
      actionItems: [],
      quickDrafts: [],
    },
  },
  {
    id: "thr_figma_comments",
    subject: "Riya mentioned you in Fade UI — Motion Spec v4",
    snippet:
      "\"@vikas let's slow the perimeter beam slightly around corners so it feels weighted and calm.\"",
    folder: "inbox",
    labels: ["design"],
    priority: "normal",
    unread: true,
    starred: false,
    updatedAt: "Dec 17",
    sender: {
      name: "Figma",
      email: "comments@figma.com",
      initials: "FG",
      color: "#0ACF83",
      brand: "figma",
    },
    messages: [
      {
        id: "m_fg_1",
        from: {
          name: "Figma",
          email: "comments@figma.com",
          initials: "FG",
          color: "#0ACF83",
          brand: "figma",
        },
        to: ["vikas@fadeui.com"],
        timestamp: "Dec 17 · 4:12 PM",
        fullDate: "Dec 17, 2026 at 4:12 PM",
        body: [
          "Riya Kapoor left a comment on frame `Composer / AI Beam Button`:",
          "\"@vikas let's slow the perimeter beam slightly around corners so it feels weighted and calm — zero neon glow.\"",
        ],
      },
    ],
    aiBrief: {
      intent: "Design comment mention",
      summary: [
        "Riya suggested easing the AI button border beam speed around corners for a calmer monochrome feel.",
      ],
      actionItems: [
        { id: "act_f1", text: "Apply corner-decelerated border beam to AI buttons", done: false },
      ],
      quickDrafts: [
        {
          id: "qd_f1",
          label: "Confirm tweak",
          body: "Done — updated the border beam timing so it slows smoothly at each corner.",
        },
      ],
    },
  },
  {
    id: "thr_resend_domain",
    subject: "DKIM & SPF verified for fadeui.com — 99.98% delivery",
    snippet:
      "Transactional mail domain fadeui.com passed all DNS checks. Ready for license receipt automation.",
    folder: "inbox",
    labels: ["engineering", "finance"],
    priority: "low",
    isReceipt: true,
    unread: false,
    starred: false,
    updatedAt: "Dec 16",
    sender: {
      name: "Resend",
      email: "status@resend.com",
      initials: "RS",
      color: "#18181b",
      brand: "resend",
    },
    messages: [
      {
        id: "m_rs_1",
        from: {
          name: "Resend",
          email: "status@resend.com",
          initials: "RS",
          color: "#18181b",
          brand: "resend",
        },
        to: ["vikas@fadeui.com"],
        timestamp: "Dec 16 · 6:40 PM",
        fullDate: "Dec 16, 2026 at 6:40 PM",
        body: [
          "Your sending domain fadeui.com is verified across ap-south-1 and us-east-1.",
          "30-day delivery rate: 99.98% · Average queue latency: 180ms.",
        ],
      },
    ],
    aiBrief: {
      intent: "Domain verification",
      summary: ["fadeui.com DKIM/SPF verified on Resend with 99.98% delivery rate."],
      actionItems: [],
      quickDrafts: [],
    },
  },
  {
    id: "thr_neha_motion",
    subject: "Spring curve audit for mobile drawer & toast",
    snippet:
      "Tested stiffness 460 / damping 34 on iPhone 16 Pro — zero overshoot on the collapsible rail.",
    folder: "inbox",
    labels: ["design", "engineering"],
    priority: "normal",
    unread: false,
    starred: false,
    updatedAt: "Dec 16",
    sender: {
      name: "Neha Joshi",
      email: "neha@fadeui.com",
      initials: "NJ",
      color: "#64748b",
      role: "Motion Engineer",
    },
    messages: [
      {
        id: "m_nj_1",
        from: {
          name: "Neha Joshi",
          email: "neha@fadeui.com",
          initials: "NJ",
          color: "#64748b",
        },
        to: ["vikas@fadeui.com"],
        timestamp: "Dec 16 · 1:50 PM",
        fullDate: "Dec 16, 2026 at 1:50 PM",
        body: [
          "Hey Vikas,",
          "Tested the new collapsible rail and toast springs on iOS Safari — stiffness 460 / damping 34 locks cleanly with zero layout jitter.",
        ],
      },
    ],
    aiBrief: {
      intent: "Motion QA sign-off",
      summary: ["Neha confirmed zero overshoot on the collapsible rail and toast springs on iOS."],
      actionItems: [],
      quickDrafts: [
        {
          id: "qd_n1",
          label: "Thank Neha",
          body: "Awesome, thanks for verifying on iOS Safari Neha!",
        },
      ],
    },
  },
  {
    id: "thr_github_pr",
    subject: "[fade-ui] PR #428 approved: modularize billing console",
    snippet:
      "aarav-sharma approved your pull request with 0 requested changes. All CI checks passed.",
    folder: "snoozed",
    snoozedUntil: "Tomorrow · 9:00 AM",
    labels: ["engineering"],
    priority: "normal",
    unread: false,
    starred: false,
    updatedAt: "Dec 17",
    sender: {
      name: "GitHub",
      email: "notifications@github.com",
      initials: "GH",
      color: "#24292f",
      brand: "github",
    },
    messages: [
      {
        id: "m_gh_1",
        from: {
          name: "GitHub",
          email: "notifications@github.com",
          initials: "GH",
          color: "#24292f",
          brand: "github",
        },
        to: ["vikas@fadeui.com"],
        timestamp: "Dec 17 · 5:45 PM",
        fullDate: "Dec 17, 2026 at 5:45 PM",
        body: [
          "aarav-sharma approved PR #428 (refactor: split billing-console-block into modular panels).",
          "Checks: TypeScript strict · ESLint · Registry manifest validator — all passed.",
        ],
      },
    ],
    aiBrief: {
      intent: "PR ready to merge",
      summary: ["PR #428 approved by Aarav with all CI checks green."],
      actionItems: [{ id: "act_g1", text: "Squash and merge PR #428", done: false }],
      quickDrafts: [],
    },
  },
  {
    id: "thr_resend_sent",
    subject: "Welcome to Fade UI Pro — CLI Registry Key",
    snippet:
      "Thanks for joining Fade UI Pro! Here is your private registry command and quickstart guide.",
    folder: "sent",
    labels: ["product"],
    priority: "normal",
    unread: false,
    starred: false,
    updatedAt: "Dec 16",
    sender: VIKAS_PROFILE,
    messages: [
      {
        id: "m_sent_1",
        from: VIKAS_PROFILE,
        to: ["founders@atelier.dev"],
        timestamp: "Dec 16 · 3:15 PM",
        fullDate: "Dec 16, 2026 at 3:15 PM",
        isMe: true,
        body: [
          "Hey team,",
          "Thanks for upgrading to Fade UI Pro! You can now install any block directly via `npx shadcn@latest add @fade/ai-code-reviewer`.",
          "Reply directly to this email anytime if you need custom token help.",
          "— Vikas",
        ],
      },
    ],
    aiBrief: {
      intent: "Sent onboarding email",
      summary: ["Sent Pro CLI setup instructions to founders@atelier.dev."],
      actionItems: [],
      quickDrafts: [],
    },
  },
  {
    id: "thr_draft_launch",
    subject: "Fade UI December Drop — AI Mailbox & Agent Workflows",
    snippet:
      "Draft: Introducing our cleanest workspace block yet — AI Mailbox with borderless dark depth, smart briefs, and vapor archive...",
    folder: "drafts",
    labels: ["product", "design"],
    priority: "normal",
    unread: false,
    starred: false,
    updatedAt: "Dec 16",
    sender: VIKAS_PROFILE,
    messages: [
      {
        id: "m_draft_1",
        from: VIKAS_PROFILE,
        to: ["subscribers@fadeui.com"],
        timestamp: "Draft · Saved 11:02 AM",
        fullDate: "Dec 16, 2026 at 11:02 AM",
        isMe: true,
        body: [
          "Hey everyone,",
          "Introducing our December drop: the AI Mailbox workspace block, engineered with borderless 3-tone dark depth, instant AI thread briefs, checkable action items, and HiDPI pixel dispersion on archive.",
        ],
      },
    ],
    aiBrief: {
      intent: "Newsletter draft in progress",
      summary: ["Release announcement draft for the December AI Mailbox drop."],
      actionItems: [{ id: "act_d1", text: "Attach live preview link before sending", done: false }],
      quickDrafts: [],
    },
  },
];
