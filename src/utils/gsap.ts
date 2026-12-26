import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Registered once. Import { gsap, ScrollTrigger } from here, never directly from "gsap".
gsap.registerPlugin(ScrollTrigger);
export { gsap, ScrollTrigger };
