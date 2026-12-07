"use client";

import { useEffect, type DependencyList, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Scroll animations in the same style as the home page sections (GSAP + ScrollTrigger):
 *  - `.gsap-head`  : its children fade up one after another (heading, text, buttons)
 *  - `.gsap-cards` : its children (cards) fade up one after another
 *  - `.gsap-batch` : long lists; each row of children fades up when it reaches the screen
 * The elements start hidden through globals.css, so nothing flashes before the animation.
 * `deps` re-runs the animation, e.g. when a list is replaced.
 */
export function useGsapReveal(ref: RefObject<HTMLElement>, deps: DependencyList = []) {
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    gsap.registerPlugin(ScrollTrigger);

    // the ref element itself may carry the class too
    const find = (sel: string) => [...(root.matches(sel) ? [root] : []), ...Array.from(root.querySelectorAll<HTMLElement>(sel))];
    const items = (sel: string) => find(sel).map((el) => Array.from(el.children));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set([...items(".gsap-head"), ...items(".gsap-cards"), ...items(".gsap-batch")].flat(), { autoAlpha: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      find(".gsap-head").forEach((head) => {
        gsap.fromTo(
          head.children,
          { autoAlpha: 0, y: 40 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 1,
            stagger: 0.15,
            ease: "power4.out",
            scrollTrigger: { trigger: head, start: "top 85%" },
          },
        );
      });
      find(".gsap-cards").forEach((list) => {
        gsap.fromTo(
          list.children,
          { autoAlpha: 0, y: 50 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.9,
            stagger: 0.1,
            ease: "power3.out",
            scrollTrigger: { trigger: list, start: "top 85%" },
          },
        );
      });
      // long lists (the product grid): each row fades up when it reaches the screen
      find(".gsap-batch").forEach((list) => {
        ScrollTrigger.batch(Array.from(list.children), {
          start: "top 92%",
          once: true,
          onEnter: (els) =>
            gsap.fromTo(els, { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.1, ease: "power3.out" }),
        });
      });
    }, root);

    return () => {
      try {
        ctx.revert();
      } catch {}
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
