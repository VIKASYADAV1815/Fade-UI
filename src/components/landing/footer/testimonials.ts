export interface Testimonial {
  name: string;
  handle: string;
  avatar: string;
  verified: boolean;
  role?: string;
  text: string;
  /** Link to the post or profile */
  href: string;
}

/**
 * Posts shown in the footer phone. Add only real posts, quoted with the
 * author's permission, and link each one to its source.
 */
export const TESTIMONIALS: Testimonial[] = [
  {
    name: "VIKAS YADAV",
    handle: "@VikasYadav1518",
    avatar: "/testimonials/vikas.webp",
    verified: true,
    role: "Founder, Fade UI",
    text: "Building Fade UI: React components, workflows and blocks that fade with precision. Copy the source straight into your project and make it yours.",
    href: "https://x.com/VikasYadav1518",
  },
];
