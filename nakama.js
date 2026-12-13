/* Nakama UI behaviours. No dependencies. Everything is opt-in through data attributes. */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Rubber: the element stretches from its far edge toward the pointer, then springs back.
  function rubber(el) {
    let sx, sy, x = 0, y = 0, vx = 0, vy = 0, raf, dragged, held = false;
    const draw = () => {
      const d = Math.hypot(x, y), a = Math.atan2(y, x), k = 1 + d / el.offsetWidth;
      el.style.transform = d < 0.5 ? "" :
        `translate(${x / 2}px,${y / 2}px) rotate(${a}rad) scale(${k},${1 / Math.sqrt(k)}) rotate(${-a}rad)`;
    };
    const spring = () => {
      vx = (vx - x * 0.22) * 0.8;
      vy = (vy - y * 0.22) * 0.8;
      x += vx;
      y += vy;
      if (Math.abs(x) + Math.abs(y) + Math.abs(vx) + Math.abs(vy) > 0.4) raf = requestAnimationFrame(spring);
      else x = y = vx = vy = 0;
      draw();
    };
    el.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || held) return;
      cancelAnimationFrame(raf);
      el.setPointerCapture(e.pointerId);
      held = true;
      sx = e.clientX - x;
      sy = e.clientY - y;
      dragged = false;
    });
    el.addEventListener("pointermove", (e) => {
      if (!held) return;
      x = (e.clientX - sx) * 0.85;
      y = (e.clientY - sy) * 0.85;
      if (Math.hypot(x, y) > 8) dragged = true;
      draw();
    });
    // lostpointercapture also fires when the drag ends without a pointerup
    // (context menu, window switch, a second finger), which used to leave it stretched.
    const release = () => {
      if (!held) return;
      held = false;
      if (dragged) el.dispatchEvent(new CustomEvent("nk-snap", { bubbles: true, detail: { distance: Math.hypot(x, y) } }));
      if (reduce) { x = y = 0; draw(); } else spring();
    };
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) el.addEventListener(type, release);
    addEventListener("blur", release);
    // A stretch is not a click.
    el.addEventListener("click", (e) => {
      if (dragged) { e.preventDefault(); e.stopImmediatePropagation(); dragged = false; }
    }, true);
  }

  // Bounty: counts up to the value in data-nk-bounty the first time it is seen.
  const fmt = (n) => Math.round(n).toLocaleString("en-US");
  function bounty(el, to = +el.dataset.nkBounty) {
    const from = el._nk || 0, t0 = performance.now();
    el._nk = to;
    el.dataset.nkBounty = to;
    if (reduce) return void (el.textContent = fmt(to));
    const tick = (t) => {
      if (el._nk !== to) return;
      const p = Math.min(1, (t - t0) / 1100);
      el.textContent = fmt(from + (to - from) * (1 - (1 - p) ** 4));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  const seen = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { seen.unobserve(e.target); bounty(e.target); }
  });

  // Den Den Mushi toast. Returns a function that hangs up early.
  const SNAIL = `<svg class="nk-toast__snail" viewBox="0 0 66 58" aria-hidden="true" fill="none" stroke="#000" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M13 39V23M22 38V20"/><circle cx="13" cy="19" r="5" fill="#fff"/><circle cx="22" cy="16" r="5" fill="#fff"/><circle cx="12" cy="19" r="1" fill="#000"/><circle cx="21" cy="16" r="1" fill="#000"/><path d="M5 50c0-9 6-13 13-13h32c7 0 11 4 11 9s-4 8-9 8H10c-3 0-5-2-5-4z" fill="#f7e6b5"/><circle cx="38" cy="29" r="18" fill="#ffcb2d"/><path d="M38 40a11 11 0 1 1 11-11 7 7 0 1 1-7-7 3 3 0 1 1-3 3"/><path d="M10 46q4 3 8 0"/></svg>`;
  const PARROT = `<svg class="nk-toast__snail" viewBox="0 0 66 58" aria-hidden="true" fill="none" stroke="#000" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 54h44"/><path d="M43 32c9 5 13 12 14 21l-16-8z" fill="#18a4e0"/><ellipse cx="34" cy="35" rx="13" ry="17" fill="#2fa35a"/><path d="M36 30c6 3 8 9 5 15"/><circle cx="28" cy="17" r="11" fill="#e4262c"/><path d="M19 12c-9-1-12 6-9 13 5-1 9-4 11-8z" fill="#ffcb2d"/><circle cx="27" cy="14" r="3" fill="#fff"/><circle cx="26.5" cy="14" r="1" fill="#000"/></svg>`;
  function toast(message, { timeout = 4500, parrot = false } = {}) {
    let box = document.querySelector(".nk-toasts");
    if (!box) {
      box = document.createElement("div");
      box.className = "nk-toasts";
      box.setAttribute("role", "status");
      document.body.append(box);
    }
    const t = document.createElement("button");
    t.type = "button";
    t.className = parrot ? "nk-toast nk-toast--parrot" : "nk-toast";
    t.innerHTML = `<span class="nk-toast__say"></span>${parrot ? PARROT : SNAIL}`;
    t.firstChild.textContent = message;
    const hangUp = () => { t.classList.add("is-leaving"); setTimeout(() => t.remove(), 450); };
    t.addEventListener("click", hangUp);
    box.append(t);
    if (timeout) setTimeout(hangUp, timeout);
    return hangUp;
  }

  // Poneglyph: the text stays carved in runes until the reader asks for it.
  function poneglyph(el) {
    const plain = el.textContent.trim().replace(/\s+/g, " ");
    const carved = [...plain].map((c) => /[a-z]/i.test(c) ? String.fromCharCode(0x16a0 + c.toLowerCase().charCodeAt(0) - 97) : c).join("");
    const text = document.createElement("span"), btn = document.createElement("button");
    let open = false, raf;
    text.textContent = carved;
    text.setAttribute("aria-hidden", "true");
    btn.type = "button";
    btn.className = "nk-btn nk-btn--paper nk-btn--small";
    btn.textContent = "Read";
    btn.addEventListener("click", () => {
      open = !open;
      btn.textContent = open ? "Carve" : "Read";
      text.setAttribute("aria-hidden", String(!open));
      const [a, b] = open ? [plain, carved] : [carved, plain], t0 = performance.now();
      cancelAnimationFrame(raf);
      const tick = (t) => {
        const n = reduce ? plain.length : Math.min(plain.length, Math.floor((t - t0) / 16));
        text.textContent = a.slice(0, n) + b.slice(n);
        if (n < plain.length) raf = requestAnimationFrame(tick);
      };
      tick(t0);
    });
    el.replaceChildren(text, btn);
  }

  // Helm: a wheel bound to the range input inside the label. The input stays the source of truth.
  const WHEEL = `<svg viewBox="-50 -50 100 100">${[0, 45, 90, 135].map((r) => `<rect x="-3.5" y="-48" width="7" height="96" rx="3.5" fill="#b9772f" stroke="#000" stroke-width="2.5" transform="rotate(${r})"/>`).join("")}<circle r="30" fill="none" stroke="#000" stroke-width="12"/><circle r="30" fill="none" stroke="#b9772f" stroke-width="6.5"/><circle r="9" fill="#ffcb2d" stroke="#000" stroke-width="2.5"/><circle cy="-44" r="5.5" fill="#e4262c" stroke="#000" stroke-width="2.5"/></svg>`;
  const SWEEP = 270;
  function helm(label) {
    const input = label.querySelector("input[type=range]"), wheel = document.createElement("span");
    const min = +input.min || 0, max = +(input.max || 100);
    let last, val;
    wheel.className = "nk-helm__wheel";
    wheel.setAttribute("aria-hidden", "true");
    wheel.innerHTML = WHEEL;
    label.append(wheel);
    const paint = () => wheel.style.setProperty("--nk-turn", ((input.value - min) / (max - min) - 0.5) * SWEEP + "deg");
    const angle = (e) => {
      const r = wheel.getBoundingClientRect();
      return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI;
    };
    wheel.addEventListener("pointerdown", (e) => {
      wheel.setPointerCapture(e.pointerId);
      last = angle(e);
      val = +input.value;
    });
    wheel.addEventListener("pointermove", (e) => {
      if (!wheel.hasPointerCapture(e.pointerId)) return;
      const a = angle(e);
      val = Math.min(max, Math.max(min, val + ((a - last + 540) % 360 - 180) / SWEEP * (max - min)));
      last = a;
      input.value = val;
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    input.addEventListener("input", paint);
    paint();
  }

  // Cannon: the button recoils and lobs a ball across the page. Decoration only.
  function cannon(btn) {
    if (reduce) return;
    const r = btn.getBoundingClientRect(), ball = document.createElement("span"), sfx = document.createElement("span");
    const reach = Math.min(innerWidth - r.right, 700);
    ball.className = "nk-cannonball";
    ball.style.cssText = `left:${r.right - 6}px;top:${r.top + r.height / 2 - 9}px`;
    sfx.className = "nk-sfx";
    sfx.textContent = "ドカン!";
    sfx.style.cssText = `left:${r.right + 4}px;top:${r.top - 30}px`;
    document.body.append(ball, sfx);
    btn.animate([{ transform: "translateX(-14px) rotate(-3deg)" }, { transform: "none" }], { duration: 380, easing: "cubic-bezier(.2,1.6,.4,1)" });
    ball.animate([
      { transform: "translate(0,0)" },
      { transform: `translate(${reach * 0.55}px,-110px)`, offset: 0.45 },
      { transform: `translate(${reach}px,${innerHeight - r.top}px)` },
    ], { duration: 1000, easing: "ease-in" }).onfinish = () => ball.remove();
    sfx.animate([
      { transform: "scale(.4) rotate(-8deg)" },
      { transform: "scale(1) rotate(-8deg)", offset: 0.3 },
      { transform: "scale(1.1) rotate(-8deg) translateY(-12px)", opacity: 0 },
    ], { duration: 900 }).onfinish = () => sfx.remove();
  }

  // Parrot: copies the text, then repeats it back.
  async function parrot(text) {
    try {
      await navigator.clipboard.writeText(text);
      toast(`${text}! ${text}! Squawk!`, { parrot: true });
    } catch {
      toast("The parrot dropped it. Nothing was copied.", { parrot: true });
    }
  }

  function init(root = document) {
    root.querySelectorAll("[data-nk-rubber]").forEach(rubber);
    root.querySelectorAll("[data-nk-bounty]").forEach((el) => seen.observe(el));
    root.querySelectorAll("[data-nk-poneglyph]").forEach(poneglyph);
    root.querySelectorAll(".nk-helm").forEach(helm);
  }

  document.addEventListener("click", (e) => {
    const el = e.target.closest?.("[data-nk-toast],[data-nk-open],[data-nk-close],[data-nk-cannon],[data-nk-parrot],.nk-patch");
    if (!el) return;
    if (el.dataset.nkToast) toast(el.dataset.nkToast);
    if ("nkCannon" in el.dataset) cannon(el);
    if (el.dataset.nkParrot) parrot(el.dataset.nkParrot);
    if (el.classList.contains("nk-patch")) {
      const input = el.closest(".nk-peek").querySelector("input"), show = input.type === "password";
      input.type = show ? "text" : "password";
      el.setAttribute("aria-pressed", String(show));
      el.setAttribute("aria-label", show ? "Hide password" : "Show password");
    }
    if (el.dataset.nkOpen) document.querySelector(el.dataset.nkOpen).showModal();
    if ("nkClose" in el.dataset) el.closest("dialog").close();
  });

  window.Nakama = { init, toast, bounty };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => init());
  else init();
})();
