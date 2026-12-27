import { Logo } from "./logo";
import { StringLoader } from "./string-loader";

// Runs in the initial HTML, before the shop is painted. No hydration or
// bundle download is needed to start, skip or time out the cover.
const start = `(() => {
  const cover = document.querySelector(".opening");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  if (!cover || location.pathname !== "/" ||
      performance.getEntriesByType("navigation")[0]?.type === "back_forward") return;

  try {
    const replay = ${process.env.NODE_ENV === "development"} && new URLSearchParams(location.search).has("loader");
    if (!replay && sessionStorage.getItem("rakhlo:opened")) return;
    sessionStorage.setItem("rakhlo:opened", "1");
  } catch { return; }

  const events = new AbortController();
  const { signal } = events;
  let moving = false;
  let hold;
  const finish = () => {
    events.abort();
    cover.removeAttribute("data-active");
    clearTimeout(limit);
    clearTimeout(hold);
  };
  const limit = setTimeout(finish, 3500);
  const handover = (skip) => {
    if (moving || signal.aborted) return;
    const header = document.querySelector(".hero header .wordmark");
    if (motion.matches) return finish();
    if (!header || !header.getBoundingClientRect().width) {
      requestAnimationFrame(() => handover(skip));
      return;
    }
    moving = true;
    cover.setAttribute("data-active", "tied");
    const logo = cover.querySelector(".handover");
    const from = logo.getBoundingClientRect();
    const to = header.getBoundingClientRect();
    const transform = "translate(" + (to.left - from.left) + "px," +
      (to.top - from.top) + "px) scale(" + to.width / from.width + ")";
    const timing = {duration: skip ? 170 : 450, easing: "cubic-bezier(.45,0,.18,1)", fill: "forwards"};
    cover.querySelector(".stage").animate([
      {opacity: 1}, {opacity: 1, offset: innerWidth < 761 ? .89 : .58}, {opacity: 0}
    ], timing);
    logo.animate([{transform: "none"}, {transform}], timing).onfinish = finish;
  };
  for (const type of ["click", "keydown", "wheel", "touchstart"]) {
    window.addEventListener(type, () => handover(true), {capture: true, signal});
  }
  window.addEventListener("pagehide", finish, {signal});
  cover.setAttribute("data-active", motion.matches ? "tied" : "");
  if (motion.matches) {
    requestAnimationFrame(function waitForPaint() {
      if (signal.aborted) return;
      if (!cover.offsetWidth) return requestAnimationFrame(waitForPaint);
      hold = setTimeout(finish, 600);
    });
    return;
  }
  // Count from the animation's first frame, even on a late first paint.
  cover.querySelector(".knot").addEventListener("animationstart", (event) => {
    if (event.animationName !== "sign" || moving) return;
    hold = setTimeout(async () => {
      const photo = document.querySelector(".heroItem img");
      if (!photo || signal.aborted) return;
      await Promise.allSettled([photo.decode(), document.fonts.ready]);
      handover(false);
    }, 1950);
  }, {signal});
})();`;

export function Opening() {
  return (
    <>
      <div className="opening" suppressHydrationWarning>
        <div className="stage" />
        <div className="handover">
          <StringLoader opening />
          <div aria-hidden="true"><Logo /></div>
        </div>
      </div>
      <script dangerouslySetInnerHTML={{ __html: start }} />
    </>
  );
}
