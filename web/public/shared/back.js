// The way back. Someone who came from the clinics goes back to where they were;
// anyone else gets the home page, with its opening.
(() => {
  const back = document.querySelector("[data-back]");
  let from = null;
  try {
    const r = new URL(document.referrer);
    if (r.origin === location.origin && r.pathname === "/") from = sessionStorage.getItem("om:left") ?? "";
  } catch { /* no referrer, or private mode */ }
  if (from) back.querySelector("span").textContent = "חזרה לסדנאות";
  back.addEventListener("click", (e) => {
    if (from === null || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    history.back();
  });
  // Moving inside the page leaves no steps behind, so one "back" (this button
  // or the phone's own) always leaves the page.
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    const to = a && document.getElementById(a.hash.slice(1));
    if (!to) return;
    e.preventDefault();
    to.scrollIntoView();
    if (!to.hasAttribute("tabindex")) to.tabIndex = -1;
    to.focus({ preventScroll: true });
  });
})();
