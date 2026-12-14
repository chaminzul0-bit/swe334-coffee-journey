/* =========================================================
   SWE334 · My Internet Programming Journey — script.js
   - Journey cards are built from an array with map/forEach
   - User text is always shown with textContent (never innerHTML)
   - Supporters are stored with JSON.stringify / JSON.parse in localStorage
   ========================================================= */

(function () {
  "use strict";

  document.documentElement.classList.add("js");

  /* =========================================================
     SUPABASE CONFIG
     The publishable (anon) key is safe in the browser: the table
     is protected by Row Level Security (read + insert only).
     Leave SUPABASE_URL empty to run fully on localStorage.
     ========================================================= */
  const SUPABASE_URL = "https://mjkegwybfkqytosyickl.supabase.co";
  const SUPABASE_KEY = "sb_publishable_FOJvy9Hm7a9GF0ayEBLldw_4aJumaQ8";
  const SUPABASE_TABLE = "coffee_supporters";
  const useSupabase = Boolean(SUPABASE_URL && SUPABASE_KEY);

  const db = {
    headers() {
      return {
        apikey: SUPABASE_KEY,
        "Content-Type": "application/json"
      };
    },
    async list() {
      const url = SUPABASE_URL + "/rest/v1/" + SUPABASE_TABLE +
        "?select=id,name,message,cups,created_at&order=created_at.desc&limit=200";
      const res = await fetch(url, { headers: this.headers() });
      if (!res.ok) throw new Error("Supabase read failed: " + res.status);
      return res.json();
    },
    async insert(row) {
      const res = await fetch(SUPABASE_URL + "/rest/v1/" + SUPABASE_TABLE, {
        method: "POST",
        headers: Object.assign(this.headers(), { Prefer: "return=representation" }),
        body: JSON.stringify(row)
      });
      if (!res.ok) throw new Error("Supabase insert failed: " + res.status);
      const data = await res.json();
      return data[0];
    }
  };

  /* ---------- Helpers ---------- */
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const formatMNT = (amount) => amount.toLocaleString("en-US") + "₮";

  // Create an element with a class and plain text (safe: textContent)
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  // Safe localStorage wrappers (storage may be blocked or full)
  const storage = {
    read(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        if (raw === null) return fallback;
        return JSON.parse(raw);
      } catch (err) {
        return fallback;
      }
    },
    write(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch (err) {
        return false;
      }
    },
    remove(key) {
      try {
        localStorage.removeItem(key);
      } catch (err) {
        /* ignore */
      }
    }
  };

  /* =========================================================
     1. JOURNEY DATA — edit this array to change the timeline
     ========================================================= */
  const journeySteps = [
    {
      stage: "Шат 1",
      title: "HTML-ийн семантик бүтэц",
      text: "Div-ээр бүх зүйлийг ороодог байснаа больж, header, main, section, footer тагаар хуудсанд утга учир өгч сурсан. Хайлтын систем, дэлгэц уншигч хоёулаа үүнд талархдаг.",
      tech: ["HTML5", "Semantics"],
      file: "index.html",
      code: '<main>\n  <section id="journey">\n    <h2>Миний аялал</h2>\n  </section>\n</main>'
    },
    {
      stage: "Шат 1",
      title: "Mobile-first CSS ба Grid",
      text: "Эхлээд утсанд зориулж нэг баганаар бичээд, дараа нь media query-ээр том дэлгэцэд багана нэмэх нь илүү цэвэр код гаргадгийг ойлгосон.",
      tech: ["CSS3", "Grid", "Flexbox"],
      file: "style.css",
      code: ".cards { display: grid; gap: 16px; }\n\n@media (min-width: 768px) {\n  .cards { grid-template-columns: 1fr 1fr; }\n}"
    },
    {
      stage: "Шат 2",
      title: "JavaScript ба DOM",
      text: "Массив дахь өгөгдлөөс HTML элемент үүсгэж, хуудсыг гараар биш кодоор угсардаг болсон. Энэ timeline өөрөө ч яг ингэж үүссэн.",
      tech: ["JavaScript", "DOM", "map()"],
      file: "script.js",
      code: "steps.forEach((step) => {\n  const li = document.createElement(\"li\");\n  li.textContent = step.title;\n  list.append(li);\n});"
    },
    {
      stage: "Шат 2",
      title: "Event, форм ба textContent",
      text: "Формын submit-ийг preventDefault()-ээр барьж, хэрэглэгчийн бичсэнийг textContent-оор харуулах нь XSS халдлагаас хамгаалдгийг мэдсэн.",
      tech: ["Events", "Forms", "Security"],
      file: "script.js",
      code: "form.addEventListener(\"submit\", (e) => {\n  e.preventDefault();\n  nameEl.textContent = input.value.trim();\n});"
    },
    {
      stage: "Шат 3",
      title: "localStorage ба JSON",
      text: "Хөтөч дотор өгөгдөл хадгалж, хуудсыг дахин ачаалсан ч мэдээлэл үлддэг болгосон. Зөвхөн текст хадгалдаг тул JSON хэрэгтэй гэдгийг алдаанаасаа сурсан.",
      tech: ["Web Storage", "JSON"],
      file: "script.js",
      code: "localStorage.setItem(\"list\", JSON.stringify(list));\nconst saved = JSON.parse(\n  localStorage.getItem(\"list\")\n) || [];"
    },
    {
      stage: "Шат 9",
      title: "Git, GitHub ба Deploy",
      text: "Кодоо commit хийж GitHub руу push хийгээд, GitHub Pages дээр байршуулж, найзууддаа линкээр нь илгээж чаддаг боллоо.",
      tech: ["Git", "GitHub Pages"],
      file: "terminal",
      code: "git add .\ngit commit -m \"Add coffee section\"\ngit push origin main"
    },
    {
      stage: "Шат 11",
      title: "Хүртээмж (Accessibility)",
      text: "Зураг бүрт alt, input бүрт label, гараар удирдах боломж, reduced motion — вэб бүх хүнд зориулагдсан байх ёстойг ойлгосон.",
      tech: ["a11y", "ARIA", "WCAG"],
      file: "index.html",
      code: '<label for="name">Нэр</label>\n<input id="name" type="text" required>\n\n<img src="cup.png" alt="Кофены аяга">'
    }
  ];

  function renderJourney() {
    const list = $("#timeline");
    if (!list) return;

    const items = journeySteps.map((step, index) => {
      const li = el("li", "step reveal");
      li.style.setProperty("--delay", (index % 2) * 0.12 + "s");

      const card = el("article", "step-card");

      const top = el("div", "step-top");
      top.append(
        el("span", "step-num", String(index + 1).padStart(2, "0")),
        el("span", "step-stage", step.stage)
      );

      const title = el("h3", "step-title", step.title);
      const text = el("p", "step-text", step.text);

      const badges = el("ul", "badges");
      badges.setAttribute("aria-label", "Технологи");
      step.tech.forEach((name) => badges.append(el("li", "badge", name)));

      const codeBlock = el("figure", "code-block");
      const bar = el("div", "code-bar");
      bar.setAttribute("aria-hidden", "true");
      bar.append(el("i"), el("i"), el("i"), el("span", "", step.file));
      const pre = el("pre");
      const code = el("code", "", step.code);
      pre.append(code);
      const caption = el("figcaption", "sr-only", "Кодын жишээ: " + step.title);
      codeBlock.append(bar, pre, caption);

      card.append(top, title, text, badges, codeBlock);
      li.append(card);
      return li;
    });

    list.append(...items);
  }

  /* =========================================================
     2. NAVIGATION — mobile menu, scrolled state, active link
     ========================================================= */
  function initNavigation() {
    const header = $(".site-header");
    const toggle = $("#navToggle");
    const menu = $("#navMenu");
    const links = $$(".nav-menu a");

    function closeMenu() {
      menu.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      $(".sr-only", toggle).textContent = "Цэс нээх";
    }

    toggle.addEventListener("click", () => {
      const open = !menu.classList.contains("is-open");
      menu.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      $(".sr-only", toggle).textContent = open ? "Цэс хаах" : "Цэс нээх";
    });

    links.forEach((link) => link.addEventListener("click", closeMenu));

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menu.classList.contains("is-open")) {
        closeMenu();
        toggle.focus();
      }
    });

    document.addEventListener("click", (event) => {
      if (menu.classList.contains("is-open") && !event.target.closest(".nav")) closeMenu();
    });

    const desktopQuery = window.matchMedia("(min-width: 768px)");
    desktopQuery.addEventListener("change", (event) => {
      if (event.matches) closeMenu();
    });

    // Scrolled state
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    // Active section indicator
    const sectionIds = links.map((link) => link.getAttribute("href").slice(1));
    const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);

    if ("IntersectionObserver" in window) {
      const activeObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            links.forEach((link) => {
              const isActive = link.getAttribute("href") === "#" + entry.target.id;
              link.classList.toggle("is-active", isActive);
              if (isActive) link.setAttribute("aria-current", "true");
              else link.removeAttribute("aria-current");
            });
          });
        },
        { rootMargin: "-45% 0px -50% 0px" }
      );
      sections.forEach((section) => activeObserver.observe(section));

      // Clear the indicator while the hero is on screen
      const hero = $("#hero");
      const heroObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              links.forEach((link) => {
                link.classList.remove("is-active");
                link.removeAttribute("aria-current");
              });
            }
          });
        },
        { rootMargin: "-45% 0px -50% 0px" }
      );
      if (hero) heroObserver.observe(hero);
    }
  }

  /* =========================================================
     3. SCROLL REVEAL — IntersectionObserver + stagger
     ========================================================= */
  function initReveal() {
    const targets = $$(".reveal");

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      targets.forEach((target) => target.classList.add("is-visible"));
      return;
    }

    // Stagger siblings inside grids (process steps, future cards)
    [".process", ".future-grid", ".hero-copy"].forEach((selector) => {
      const parent = $(selector);
      if (!parent) return;
      $$(".reveal", parent).forEach((child, i) => {
        child.style.setProperty("--delay", i * 0.1 + "s");
      });
    });

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    targets.forEach((target) => revealObserver.observe(target));
  }

  /* =========================================================
     4. REFLECTION NOTE — the student's own words, saved locally
     ========================================================= */
  function initReflection() {
    const KEY = "swe334-reflection";
    const form = $("#reflectionForm");
    const textarea = $("#reflectionText");
    const status = $("#reflectionStatus");
    const saved = $("#reflectionSaved");
    if (!form) return;

    function show(text) {
      if (text) {
        saved.textContent = "“" + text + "”";
        saved.hidden = false;
      } else {
        saved.textContent = "";
        saved.hidden = true;
      }
    }

    const initial = storage.read(KEY, "");
    if (typeof initial === "string" && initial) {
      textarea.value = initial;
      show(initial);
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const value = textarea.value.trim();
      if (!value) {
        storage.remove(KEY);
        show("");
        status.textContent = "Тэмдэглэл хоосон байна.";
        return;
      }
      const ok = storage.write(KEY, value);
      show(value);
      status.textContent = ok ? "Хадгалагдлаа ✓" : "Хадгалах боломжгүй байна (хөтчийн тохиргоо).";
      window.setTimeout(() => { status.textContent = ""; }, 3000);
    });
  }

  /* =========================================================
     5. BUY ME A COFFEE — selection, form, board, localStorage
     ========================================================= */
  function initCoffee() {
    const KEY = "swe334-supporters";
    const PRICE_PER_CUP = 5000;

    const form = $("#coffeeForm");
    const options = $$(".coffee-option");
    const nameInput = $("#supporterName");
    const messageInput = $("#supporterMessage");
    const nameError = $("#nameError");
    const charCount = $("#charCount");
    const donateBtn = $("#donateBtn");
    const donateAmount = $("#donateAmount");
    const successMsg = $("#successMsg");
    const successText = $("#successText");

    const list = $("#supporterList");
    const empty = $("#boardEmpty");
    const summary = $("#boardSummary");
    const statCoffee = $("#statCoffee");
    const statMoney = $("#statMoney");
    const statSupporters = $("#statSupporters");
    const clearBtn = $("#clearBoard");

    const syncStatus = $("#syncStatus");

    let selectedCups = 1;
    let successTimer = null;
    let clearTimer = null;
    let online = false; // true once Supabase answers

    // Validate any supporter record (local or from Supabase)
    function cleanList(data) {
      if (!Array.isArray(data)) return [];
      return data
        .map((item) => ({
          id: String(item && item.id ? item.id : ""),
          name: item && typeof item.name === "string" ? item.name : "",
          message: item && typeof item.message === "string" ? item.message : "",
          cups: Number(item && item.cups),
          time: item && item.created_at ? Date.parse(item.created_at) : Number(item && item.time)
        }))
        .filter((item) => item.name && [1, 2, 4].includes(item.cups) && Number.isFinite(item.time));
    }

    let supporters = cleanList(storage.read(KEY, []));

    // Always keep a JSON copy in localStorage (offline cache / fallback)
    function saveSupporters() {
      return storage.write(KEY, supporters);
    }

    function setStatus(mode) {
      if (!syncStatus) return;
      syncStatus.dataset.mode = mode;
      syncStatus.textContent = {
        loading: "Ачаалж байна…",
        online: "Онлайн самбар · бүх зочин харна",
        local: "Зөвхөн энэ хөтөчид хадгалагдана"
      }[mode];
    }

    async function syncFromServer() {
      if (!useSupabase) {
        setStatus("local");
        return;
      }
      setStatus("loading");
      try {
        supporters = cleanList(await db.list());
        online = true;
        saveSupporters();
        setStatus("online");
      } catch (err) {
        online = false;
        setStatus("local");
      }
      renderBoard(false);
    }

    /* --- Coffee option selection --- */
    function selectOption(button) {
      selectedCups = Number(button.dataset.cups);
      options.forEach((option) => {
        const active = option === button;
        option.classList.toggle("is-selected", active);
        option.setAttribute("aria-pressed", String(active));
      });
      // restart the pop animation
      button.style.animation = "none";
      void button.offsetWidth;
      button.style.animation = "";
      donateAmount.textContent = formatMNT(selectedCups * PRICE_PER_CUP);
    }

    options.forEach((option) => {
      option.addEventListener("click", () => selectOption(option));
    });

    /* --- Character counter --- */
    messageInput.addEventListener("input", () => {
      charCount.textContent = messageInput.value.length + " / 200";
    });

    nameInput.addEventListener("input", () => {
      if (nameInput.value.trim()) {
        nameError.textContent = "";
        nameInput.removeAttribute("aria-invalid");
      }
    });

    /* --- Time formatting --- */
    function timeAgo(timestamp) {
      const diff = Math.max(0, Date.now() - timestamp);
      const minutes = Math.floor(diff / 60000);
      if (minutes < 1) return "Дөнгөж сая";
      if (minutes < 60) return minutes + " минутын өмнө";
      const hours = Math.floor(minutes / 60);
      if (hours < 24) return hours + " цагийн өмнө";
      const date = new Date(timestamp);
      return date.getFullYear() + "." + String(date.getMonth() + 1).padStart(2, "0") + "." + String(date.getDate()).padStart(2, "0");
    }

    /* --- Board rendering (textContent only) --- */
    function bump(node) {
      if (prefersReducedMotion) return;
      node.classList.remove("bump");
      void node.offsetWidth;
      node.classList.add("bump");
    }

    function renderBoard(animate) {
      const totalCups = supporters.reduce((sum, s) => sum + s.cups, 0);
      const totalMoney = totalCups * PRICE_PER_CUP;

      statCoffee.textContent = String(totalCups);
      statMoney.textContent = formatMNT(totalMoney);
      statSupporters.textContent = String(supporters.length);
      summary.textContent = "☕ " + totalCups + " кофе · " + formatMNT(totalMoney);

      if (animate) [statCoffee, statMoney, statSupporters].forEach(bump);

      list.replaceChildren();
      supporters.forEach((supporter) => {
        const item = el("li", "supporter");

        const avatar = el("span", "avatar", supporter.name.trim().charAt(0).toUpperCase() || "?");
        avatar.setAttribute("aria-hidden", "true");

        const body = el("div", "supporter-body");
        const top = el("div", "supporter-top");
        top.append(
          el("span", "supporter-name", supporter.name),
          el("span", "supporter-cups", "☕ × " + supporter.cups + " · " + formatMNT(supporter.cups * PRICE_PER_CUP))
        );
        body.append(top);

        if (supporter.message) body.append(el("p", "supporter-msg", supporter.message));

        const time = el("p", "supporter-time", timeAgo(supporter.time));
        body.append(time);

        item.append(avatar, body);
        list.append(item);
      });

      const hasSupporters = supporters.length > 0;
      empty.hidden = hasSupporters;
      // Shared online board can't be wiped from the browser
      clearBtn.hidden = !hasSupporters || online;
    }

    /* --- Success message --- */
    function showSuccess(name, cups, saved) {
      successText.textContent =
        "Баярлалаа, " + name + "! " + cups + " аяга кофе (" + formatMNT(cups * PRICE_PER_CUP) + ") самбарт нэмэгдлээ." +
        (saved ? "" : " (Хөтчийн хадгалалт идэвхгүй тул дахин ачаалахад алга болно.)");
      successMsg.hidden = false;
      // replay the animation
      successMsg.style.animation = "none";
      void successMsg.offsetWidth;
      successMsg.style.animation = "";

      window.clearTimeout(successTimer);
      successTimer = window.setTimeout(() => { successMsg.hidden = true; }, 6000);
    }

    /* --- Submit --- */
    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      const name = nameInput.value.trim();
      const message = messageInput.value.trim();

      if (!name) {
        nameError.textContent = "Нэрээ бичнэ үү — нэр хоосон бол хандив илгээгдэхгүй.";
        nameInput.setAttribute("aria-invalid", "true");
        nameInput.focus();
        return;
      }

      donateBtn.disabled = true;
      const label = donateBtn.firstChild;
      const originalLabel = label.textContent;
      label.textContent = "Илгээж байна… · ";

      let supporter = {
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
        name: name.slice(0, 40),
        message: message.slice(0, 200),
        cups: selectedCups,
        time: Date.now()
      };

      let shared = false;
      if (useSupabase) {
        try {
          const row = await db.insert({ name: supporter.name, message: supporter.message, cups: supporter.cups });
          const cleaned = cleanList([row])[0];
          if (cleaned) supporter = cleaned;
          shared = true;
          if (!online) { online = true; setStatus("online"); }
        } catch (err) {
          online = false;
          setStatus("local");
        }
      }

      supporters.unshift(supporter);
      const saved = saveSupporters();
      renderBoard(true);
      showSuccess(supporter.name, supporter.cups, saved || shared);

      form.reset();
      charCount.textContent = "0 / 200";
      selectOption(options[0]);

      label.textContent = originalLabel;
      window.setTimeout(() => { donateBtn.disabled = false; }, 600);
    });

    /* --- Clear board (two-step confirm, no blocking dialogs) --- */
    clearBtn.addEventListener("click", () => {
      if (!clearBtn.classList.contains("is-confirm")) {
        clearBtn.classList.add("is-confirm");
        clearBtn.textContent = "Итгэлтэй байна уу? Дахин дарж баталгаажуулна";
        window.clearTimeout(clearTimer);
        clearTimer = window.setTimeout(() => {
          clearBtn.classList.remove("is-confirm");
          clearBtn.textContent = "Самбарыг цэвэрлэх";
        }, 4000);
        return;
      }
      window.clearTimeout(clearTimer);
      supporters = [];
      storage.remove(KEY);
      clearBtn.classList.remove("is-confirm");
      clearBtn.textContent = "Самбарыг цэвэрлэх";
      successMsg.hidden = true;
      renderBoard(true);
    });

    renderBoard(false);
    syncFromServer();

    // Keep "x minutes ago" fresh
    window.setInterval(() => renderBoard(false), 60000);
  }

  /* =========================================================
     6. FOOTER YEAR
     ========================================================= */
  function initYear() {
    const year = $("#year");
    if (year) year.textContent = String(new Date().getFullYear());
  }

  /* ---------- Boot ---------- */
  renderJourney();
  initNavigation();
  initReveal();
  initReflection();
  initCoffee();
  initYear();
})();
