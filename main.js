// El Márquez: menú, cabecera que se oscurece, portada que se abre con el scroll, apariciones y reserva por WhatsApp. Sin librerías.
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const top = document.querySelector("[data-top]");
  const burger = document.querySelector(".burger");
  const sheet = document.getElementById("menu");
  if (top) {
    const set = () => top.classList.toggle("solid", scrollY > 40 || (sheet && sheet.classList.contains("open")));
    addEventListener("scroll", set, { passive: true });
    set();
  }
  if (burger && sheet) {
    burger.addEventListener("click", () => {
      const open = burger.getAttribute("aria-expanded") !== "true";
      burger.setAttribute("aria-expanded", String(open));
      sheet.classList.toggle("open", open);
      top && top.classList.toggle("solid", open || scrollY > 40);
    });
    sheet.addEventListener("click", (e) => { if (e.target.closest("a")) { burger.setAttribute("aria-expanded", "false"); sheet.classList.remove("open"); } });
  }

  // Portada: --p (0 a 1) = avance del scroll sobre la primera pantalla; la marca gigante sube y se apaga mientras aparece la del menú
  const hero = document.querySelector("[data-hero]");
  if (hero && !reduce) {
    let tick = false;
    const upd = () => { tick = false; hero.style.setProperty("--p", Math.min(1, Math.max(0, scrollY / (innerHeight * 0.75))).toFixed(4)); };
    addEventListener("scroll", () => { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }

  // Riel de secciones: marca la sección que está en pantalla
  const rail = [...document.querySelectorAll("[data-rail]")];
  if (rail.length && "IntersectionObserver" in window) {
    const by = Object.fromEntries(rail.map((a) => [a.dataset.rail, a]));
    const so = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && by[e.target.id]) { rail.forEach((a) => a.classList.toggle("on", a === by[e.target.id])); } }), { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(by).forEach((id) => { const el = document.getElementById(id); el && so.observe(el); });
  }

  // Reserva: arma el mensaje de WhatsApp con lo escrito; nada se guarda en un servidor
  document.querySelectorAll("[data-wa-form]").forEach((form) => {
    const pre = new URLSearchParams(location.search).get("hab");
    const sel = form.querySelector("select[name=habitacion]");
    if (pre && sel) [...sel.options].forEach((o) => { if (o.value.toLowerCase() === pre) sel.value = o.value; });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const lines = [...form.querySelectorAll("input:not([type=checkbox]):not([type=hidden]), select, textarea")]
        .map((el) => {
          const v = (el.value || "").trim();
          const label = el.closest("label") && el.closest("label").querySelector("span");
          return v ? `${label ? label.textContent.trim() : el.name}: ${v}` : "";
        })
        .filter(Boolean);
      const txt = [form.dataset.waIntro || "Hola, les escribo desde la web.", ...lines].join("\n");
      window.open(`${form.action}?text=${encodeURIComponent(txt)}`, "_blank", "noopener");
    });
  });

  // Aparición suave, una sola vez, solo de lo que está bajo el pliegue
  if (reduce || !("IntersectionObserver" in window)) return;
  const items = [...document.querySelectorAll(".rv")].filter((el) => el.getBoundingClientRect().top > innerHeight * 0.92);
  items.forEach((el) => el.classList.add("pre"));
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.remove("pre"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
  items.forEach((el) => io.observe(el));
})();
