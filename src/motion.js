import { useEffect } from "react";

// Progressive enhancement: content stays visible when JS or observers are unavailable.
export function useStudioMotion(active = true) {
  useEffect(() => {
    if (!active) return;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    if (preference.matches || !window.IntersectionObserver) return;
    const elements = document.querySelectorAll(
      ".section-top, .form-card, .result-card, .trust-card, .market-intro, .market-calculator, .how-strip > div",
    );
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
      },
      { threshold: 0.08, rootMargin: "0px 0px 25px 0px" },
    );
    elements.forEach((element, index) => {
      element.classList.add("scroll-reveal");
      element.style.setProperty("--reveal-delay", `${(index % 2) * 90}ms`);
      observer.observe(element);
    });
    const art = document.querySelector(".hero-art");
    let frame;
    const move = (event) => {
      if (!matchMedia("(pointer: fine)").matches) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = art.getBoundingClientRect();
        art.style.setProperty(
          "--art-x",
          `${(event.clientX - rect.left - rect.width / 2) * 0.018}px`,
        );
        art.style.setProperty(
          "--art-y",
          `${(event.clientY - rect.top - rect.height / 2) * 0.018}px`,
        );
      });
    };
    const reset = () => {
      art.style.setProperty("--art-x", "0px");
      art.style.setProperty("--art-y", "0px");
    };
    art?.addEventListener("pointermove", move);
    art?.addEventListener("pointerleave", reset);
    const stopMotion = () => {
      if (preference.matches)
        elements.forEach((el) => el.classList.add("is-revealed"));
    };
    preference.addEventListener("change", stopMotion);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      art?.removeEventListener("pointermove", move);
      art?.removeEventListener("pointerleave", reset);
      preference.removeEventListener("change", stopMotion);
      elements.forEach((el) =>
        el.classList.remove("scroll-reveal", "is-revealed"),
      );
    };
  }, [active]);
}
