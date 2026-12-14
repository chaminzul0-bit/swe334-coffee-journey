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

  /* =========================================================
     0. LANGUAGE — Mongolian / English dictionary
     Static text uses data-i18n / data-i18n-ph / data-i18n-aria
     attributes in index.html and is swapped with textContent.
     ========================================================= */
  const I18N = {
    mn: {
      docTitle: "Chaminzul — Миний интернэт програмчлалын аялал",
      skip: "Үндсэн агуулга руу шилжих",
      navLabel: "Үндсэн цэс",
      switchTo: "Switch to English",
      menuOpen: "Цэс нээх",
      menuClose: "Цэс хаах",
      "nav.about": "Тухай",
      "nav.journey": "Аялал",
      "nav.challenge": "Сорилт",
      "nav.future": "Ирээдүй",
      "nav.coffee": "Кофе",
      "hero.hello": "Сайн байна уу, би Chaminzul.",
      "hero.t1": "Миний",
      "hero.t2": "интернэт",
      "hero.t3": "програмчлалын",
      "hero.t4": "аялал",
      "hero.quote": "Кодын мөр бүр нэг түүх өгүүлдэг.",
      "hero.sub": "Код бичиж сурахаас эхэлсэн миний бүтээлч аялал. Энэ хичээл надад хоосон хуудсыг ажилладаг, хүмүүст хэрэгтэй вэб болгох итгэлийг өгсөн.",
      "hero.cta": "Аяллыг үзэх",
      "hero.cta2": "Кофе авч өгөх",
      "hero.art": "Ягаан ба лаванда өнгөтэй, уур нь код хэлбэрээр дэгдэж буй 3D кофены аяга",
      "hero.scrollLabel": "Доош гүйлгэх",
      "hero.scroll": "Доош",
      "about.eyebrow": "Миний тухай",
      "about.t1": "Миний",
      "about.t2": "тухай",
      "about.t3": "товчхон",
      "about.lead": "Би СЭЗИС-ийн Мэдээллийн системийн чиглэлээр суралцаж буй оюутан. Дизайн болон кодын уулзвар дээр ажиллах дуртай — гоё харагдахаас гадна жинхэнэ ажилладаг зүйл бүтээхийг зорьдог.",
      "about.p": "SWE334 хичээлийн эхэнд HTML таг хаахаа мартдаг байсан бол одоо семантик бүтэцтэй, хүртээмжтэй, утсан дээр ч эвдрэхгүй хуудсыг өөрөө угсарч, интернэтэд байршуулж чаддаг боллоо. Алдаа бүрээс нэг шинэ зүйл сурдаг гэдгийг ойлгосон.",
      "about.art": "Хөгжүүлэгчийн хийсвэр хөрөг: лаванда дэвсгэр дээрх нүүрний дүрс, дэлгэц ба кофены аяга",
      "about.roleK": "Үүрэг",
      "about.roleV": "Оюутан",
      "about.majorK": "Мэргэжил",
      "about.majorV": "Мэдээллийн систем",
      "about.focusK": "Чиглэл",
      "about.focusV": "Creative Developer",
      "journey.eyebrow": "Суралцах аялал",
      "journey.t1": "Миний",
      "journey.t2": "аялал",
      "journey.intro": "14 шатнаас надад хамгийн их өөрчлөлт авчирсан алхмууд. Шат бүрт сурсан гол зүйл ба жижиг кодын жишээ.",
      "journey.tech": "Технологи",
      "journey.codeOf": "Кодын жишээ: ",
      "ch.eyebrow": "Хамгийн том сорилт",
      "ch.t1": "Алдаа бүр",
      "ch.t2": "нэг",
      "ch.t3": "сургамж",
      "ch.intro": "Кофены самбар хуудсыг дахин ачаалахад алга болдог байсан. Энэ алдааг «Ажиллахгүй байвал» 4 алхмаар хэрхэн шийдсэнээ хуваалцъя.",
      "ch.s1h": "Шинж тэмдэг",
      "ch.s1p": "Хандив нэмэхэд самбарт гарч ирдэг ч F5 дарахад бүх дэмжигч алга болж, Console улаан алдаа өгч байлаа.",
      "ch.s2h": "Давхарга",
      "ch.s2p": "HTML, CSS зөв байсан. Асуудал JavaScript-ийн хадгалалтын давхарга буюу localStorage-тэй харилцах хэсэгт байв.",
      "ch.s3h": "Яаж олсон",
      "ch.s3p": "DevTools → Application таб дээр утгыг харахад массив биш, \"[object Object]\" гэсэн текст хадгалагдсан байлаа.",
      "ch.s4h": "Яаж зассан",
      "ch.s4p": "Хадгалахдаа JSON.stringify, уншихдаа JSON.parse ашиглаж, гэмтсэн өгөгдөлд try/catch нэмээд хоосон массив буцаадаг болгосон.",
      "ch.fix": "Засвар",
      "ch.refH": "Миний бодит туршлага",
      "ch.refP": "Энэ алдаанаас юу сурснаа өөрийн үгээр бичээд хадгалаарай. Таны хөтөчид хадгалагдана.",
      "ch.refLabel": "Миний тэмдэглэл",
      "ch.refPh": "Жишээ нь: Алдааг уншиж сурах нь кодыг бичихээс дутуугүй чухал гэдгийг ойлгосон…",
      "ch.refBtn": "Тэмдэглэл хадгалах",
      "ch.refEmpty": "Тэмдэглэл хоосон байна.",
      "ch.refSaved": "Хадгалагдлаа ✓",
      "ch.refFail": "Хадгалах боломжгүй байна (хөтчийн тохиргоо).",
      "fu.eyebrow": "Дараагийн алхам",
      "fu.t1": "Ирээдүйн",
      "fu.t2": "зорилго",
      "fu.intro": "Энэ хичээлийн дараа цааш юу сурч, юу бүтээхээр төлөвлөж байгаа гурван зорилго.",
      "fu.c1h": "React ба Frontend хөгжүүлэлтийг эзэмших",
      "fu.c1p": "Компонент, state, hooks-ыг гүнзгий эзэмшиж, энэ сайтаа React дээр дахин бүтээнэ.",
      "fu.c2h": "Backend ба өгөгдлийн санг судлах",
      "fu.c2p": "Node.js ба Supabase ашиглан дэмжигчдийн самбарыг бүх зочин хуваалцдаг бодит өгөгдлийн сан болгоно.",
      "fu.c3h": "Бодит дижитал бүтээгдэхүүн бүтээх",
      "fu.c3p": "Жижиг бизнес, оюутнуудад хэрэгтэй бүтээгдэхүүнийг дизайнаас deploy хүртэл өөрөө хийнэ.",
      "co.eyebrow": "Надад кофе аваад өгөөч",
      "co.t1": "Кофе",
      "co.t2": "бүх зүйлийг",
      "co.t3": "илүү сайхан болгоно.",
      "co.lead": "Нэг аяга кофе миний дараагийн бүтээлд урам өгнө.",
      "co.art": "Зүрхэн хээтэй латте кофены аяга, уур нь дээш дэгдэж байна",
      "co.noteK": "Анхааруулга:",
      "co.note": "Энэ нь хичээлийн демо хэсэг. Бодит төлбөр хийгдэхгүй, мөнгө шилжихгүй. Таны нэр, мессеж дэмжигчдийн нийтийн самбарт (Supabase) хадгалагдаж, бусад зочдод харагдана — нууц мэдээлэл бүү бичээрэй.",
      "co.legend": "Кофены хэмжээ сонгох",
      "co.o1": "1 кофе",
      "co.o2": "2 кофе",
      "co.o4": "4 кофе",
      "co.name": "Нэр",
      "co.namePh": "Таны нэр",
      "co.hint": "Самбар дээр бүх зочинд харагдана.",
      "co.msg": "Мессеж",
      "co.msgPh": "Урам өгөх үг үлдээгээрэй…",
      "co.donate": "Хандивлах",
      "co.sending": "Илгээж байна…",
      "co.board": "Дэмжигчдийн самбар",
      "co.stCups": "Нийт кофе",
      "co.stMoney": "Нийт дүн",
      "co.stPeople": "Дэмжигч",
      "co.empty": "Одоогоор дэмжигч алга. Анхны кофег та авч өгөөрэй!",
      "co.cupsWord": "кофе",
      "co.nameError": "Нэрээ бичнэ үү — нэр хоосон бол хандив илгээгдэхгүй.",
      "co.thanks": (name, cups, money) => "Баярлалаа, " + name + "! " + cups + " аяга кофе (" + money + ") самбарт нэмэгдлээ.",
      "co.noStorage": " (Хөтчийн хадгалалт идэвхгүй тул дахин ачаалахад алга болно.)",
      "co.clear": "Самбарыг цэвэрлэх",
      "co.clearConfirm": "Итгэлтэй байна уу? Дахин дарж баталгаажуулна",
      "sync.loading": "Ачаалж байна…",
      "sync.online": "Онлайн самбар · бүх зочин харна",
      "sync.local": "Зөвхөн энэ хөтөчид хадгалагдана",
      "time.now": "Дөнгөж сая",
      "time.min": (n) => n + " минутын өмнө",
      "time.hour": (n) => n + " цагийн өмнө",
      "ft.made": "Хайр ба кофегоор бүтээв",
      "ft.top": "Дээш буцах"
    },
    en: {
      docTitle: "Chaminzul — My Internet Programming Journey",
      skip: "Skip to main content",
      navLabel: "Main navigation",
      switchTo: "Монгол хэл рүү шилжих",
      menuOpen: "Open menu",
      menuClose: "Close menu",
      "nav.about": "About",
      "nav.journey": "Journey",
      "nav.challenge": "Challenges",
      "nav.future": "Future",
      "nav.coffee": "Coffee",
      "hero.hello": "Hello, I'm Chaminzul.",
      "hero.t1": "My",
      "hero.t2": "Internet",
      "hero.t3": "Programming",
      "hero.t4": "Journey",
      "hero.quote": "Every line of code tells a story.",
      "hero.sub": "A creative journey that started with learning to code. This course gave me the confidence to turn a blank page into a working website people can actually use.",
      "hero.cta": "Explore My Journey",
      "hero.cta2": "Buy me a coffee",
      "hero.art": "A 3D coffee cup in violet and lavender with steam rising as lines of code",
      "hero.scrollLabel": "Scroll down",
      "hero.scroll": "Scroll",
      "about.eyebrow": "About me",
      "about.t1": "A little",
      "about.t2": "about",
      "about.t3": "me",
      "about.lead": "I'm an Information Systems student at UFE. I love working where design meets code — building things that don't just look good, but genuinely work.",
      "about.p": "At the start of SWE334 I kept forgetting to close my HTML tags. Now I can build a semantic, accessible page that holds up on a phone, and put it online myself. I've learned that every error teaches me something new.",
      "about.art": "Abstract developer portrait: a figure on a lavender background with a laptop and a coffee cup",
      "about.roleK": "Role",
      "about.roleV": "Student",
      "about.majorK": "Major",
      "about.majorV": "Information Systems",
      "about.focusK": "Focus",
      "about.focusV": "Creative Developer",
      "journey.eyebrow": "Learning journey",
      "journey.t1": "My",
      "journey.t2": "journey",
      "journey.intro": "The steps out of fourteen that changed the most for me. For each one: the key lesson and a small code example.",
      "journey.tech": "Technologies",
      "journey.codeOf": "Code example: ",
      "ch.eyebrow": "Biggest challenge",
      "ch.t1": "Every error",
      "ch.t2": "is a",
      "ch.t3": "lesson",
      "ch.intro": "My coffee board kept disappearing every time the page reloaded. Here's how I solved it with the four \"when it doesn't work\" steps.",
      "ch.s1h": "Symptom",
      "ch.s1p": "New donations showed up on the board, but after pressing F5 every supporter vanished and the console showed a red error.",
      "ch.s2h": "Layer",
      "ch.s2p": "The HTML and CSS were fine. The problem was in the JavaScript storage layer — the part that talks to localStorage.",
      "ch.s3h": "How I found it",
      "ch.s3p": "In DevTools → Application, the stored value wasn't an array at all, just the text \"[object Object]\".",
      "ch.s4h": "How I fixed it",
      "ch.s4p": "I saved with JSON.stringify, read with JSON.parse, and wrapped it in try/catch so broken data falls back to an empty array.",
      "ch.fix": "The fix",
      "ch.refH": "My real experience",
      "ch.refP": "Write down in your own words what this error taught you. It's saved in your browser.",
      "ch.refLabel": "My note",
      "ch.refPh": "For example: I learned that reading errors matters as much as writing code…",
      "ch.refBtn": "Save note",
      "ch.refEmpty": "The note is empty.",
      "ch.refSaved": "Saved ✓",
      "ch.refFail": "Couldn't save (browser settings).",
      "fu.eyebrow": "Next steps",
      "fu.t1": "Future",
      "fu.t2": "vision",
      "fu.intro": "Three goals for what I'll learn and build after this course.",
      "fu.c1h": "Master React & Frontend Development",
      "fu.c1p": "Go deep on components, state and hooks, and rebuild this site in React.",
      "fu.c2h": "Explore Backend & Database",
      "fu.c2p": "Use Node.js and Supabase to turn the supporters board into a real database every visitor shares.",
      "fu.c3h": "Build Real-world Digital Products",
      "fu.c3p": "Design and ship products that small businesses and students actually need, from design to deploy.",
      "co.eyebrow": "Buy me a coffee",
      "co.t1": "Coffee makes",
      "co.t2": "everything",
      "co.t3": "better.",
      "co.lead": "One cup of coffee fuels my next creation.",
      "co.art": "A latte cup with heart-shaped foam art and rising steam",
      "co.noteK": "Note:",
      "co.note": "This is a class demo. No real payment is made and no money moves. Your name and message are saved to a public supporters board (Supabase) that other visitors can see — please don't share anything private.",
      "co.legend": "Choose your coffee",
      "co.o1": "1 Coffee",
      "co.o2": "2 Coffee",
      "co.o4": "4 Coffee",
      "co.name": "Name",
      "co.namePh": "Your name",
      "co.hint": "Shown to every visitor on the board.",
      "co.msg": "Message",
      "co.msgPh": "Leave a few words of encouragement…",
      "co.donate": "Support",
      "co.sending": "Sending…",
      "co.board": "Supporters board",
      "co.stCups": "Total coffee",
      "co.stMoney": "Total amount",
      "co.stPeople": "Supporters",
      "co.empty": "No supporters yet. Be the first to buy me a coffee!",
      "co.cupsWord": "coffee",
      "co.nameError": "Please enter your name — the donation can't be sent without one.",
      "co.thanks": (name, cups, money) => "Thank you, " + name + "! " + cups + (cups === 1 ? " coffee (" : " coffees (") + money + ") added to the board.",
      "co.noStorage": " (Browser storage is off, so this will disappear on reload.)",
      "co.clear": "Clear board",
      "co.clearConfirm": "Are you sure? Click again to confirm",
      "sync.loading": "Loading…",
      "sync.online": "Live board · everyone sees it",
      "sync.local": "Saved in this browser only",
      "time.now": "Just now",
      "time.min": (n) => n + (n === 1 ? " minute ago" : " minutes ago"),
      "time.hour": (n) => n + (n === 1 ? " hour ago" : " hours ago"),
      "ft.made": "Made with love & coffee",
      "ft.top": "Back to top"
    }
  };

  const LANG_KEY = "swe334-lang";
  let lang = "mn";
  try {
    const savedLang = localStorage.getItem(LANG_KEY);
    if (savedLang === "mn" || savedLang === "en") lang = savedLang;
  } catch (err) {
    /* storage blocked: keep default */
  }

  // Translate a key; functions take extra arguments
  function t(key, ...args) {
    const value = (I18N[lang] && I18N[lang][key]) ?? I18N.mn[key] ?? key;
    return typeof value === "function" ? value(...args) : value;
  }

  // Listeners that re-render dynamic parts after a language change
  const languageListeners = [];

  function applyLanguage() {
    document.documentElement.lang = lang;
    document.title = t("docTitle");
    document.querySelectorAll("[data-i18n]").forEach((node) => {
      node.textContent = t(node.dataset.i18n);
    });
    document.querySelectorAll("[data-i18n-ph]").forEach((node) => {
      node.setAttribute("placeholder", t(node.dataset.i18nPh));
    });
    document.querySelectorAll("[data-i18n-aria]").forEach((node) => {
      node.setAttribute("aria-label", t(node.dataset.i18nAria));
    });
    const toggle = document.getElementById("langToggle");
    if (toggle) {
      toggle.setAttribute("aria-label", t("switchTo"));
      toggle.querySelectorAll(".lang-opt").forEach((opt) => {
        opt.classList.toggle("is-current", opt.dataset.lang === lang);
      });
    }
    const menuBtn = document.getElementById("navToggle");
    if (menuBtn) {
      const open = menuBtn.getAttribute("aria-expanded") === "true";
      menuBtn.querySelector(".sr-only").textContent = open ? t("menuClose") : t("menuOpen");
    }
    languageListeners.forEach((fn) => fn());
  }

  function initLanguage() {
    const toggle = document.getElementById("langToggle");
    if (!toggle) return;
    toggle.addEventListener("click", () => {
      lang = lang === "mn" ? "en" : "mn";
      try { localStorage.setItem(LANG_KEY, lang); } catch (err) { /* ignore */ }
      applyLanguage();
    });
  }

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
      stage: 1,
      title: "HTML-ийн семантик бүтэц",
      titleEn: "Semantic HTML structure",
      textEn: "I stopped wrapping everything in divs and learned to give pages meaning with header, main, section and footer. Search engines and screen readers both thank me for it.",
      text: "Div-ээр бүх зүйлийг ороодог байснаа больж, header, main, section, footer тагаар хуудсанд утга учир өгч сурсан. Хайлтын систем, дэлгэц уншигч хоёулаа үүнд талархдаг.",
      tech: ["HTML5", "Semantics"],
      file: "index.html",
      code: '<main>\n  <section id="journey">\n    <h2>Миний аялал</h2>\n  </section>\n</main>'
    },
    {
      stage: 1,
      title: "Mobile-first CSS ба Grid",
      titleEn: "Mobile-first CSS and Grid",
      textEn: "Writing one column for phones first, then adding columns with media queries for bigger screens, gives much cleaner code.",
      text: "Эхлээд утсанд зориулж нэг баганаар бичээд, дараа нь media query-ээр том дэлгэцэд багана нэмэх нь илүү цэвэр код гаргадгийг ойлгосон.",
      tech: ["CSS3", "Grid", "Flexbox"],
      file: "style.css",
      code: ".cards { display: grid; gap: 16px; }\n\n@media (min-width: 768px) {\n  .cards { grid-template-columns: 1fr 1fr; }\n}"
    },
    {
      stage: 2,
      title: "JavaScript ба DOM",
      titleEn: "JavaScript and the DOM",
      textEn: "I now build HTML elements from data in an array instead of writing them by hand. This very timeline was made that way.",
      text: "Массив дахь өгөгдлөөс HTML элемент үүсгэж, хуудсыг гараар биш кодоор угсардаг болсон. Энэ timeline өөрөө ч яг ингэж үүссэн.",
      tech: ["JavaScript", "DOM", "map()"],
      file: "script.js",
      code: "steps.forEach((step) => {\n  const li = document.createElement(\"li\");\n  li.textContent = step.title;\n  list.append(li);\n});"
    },
    {
      stage: 2,
      title: "Event, форм ба textContent",
      titleEn: "Events, forms and textContent",
      textEn: "I catch form submits with preventDefault() and show what users type with textContent, which protects the page from XSS.",
      text: "Формын submit-ийг preventDefault()-ээр барьж, хэрэглэгчийн бичсэнийг textContent-оор харуулах нь XSS халдлагаас хамгаалдгийг мэдсэн.",
      tech: ["Events", "Forms", "Security"],
      file: "script.js",
      code: "form.addEventListener(\"submit\", (e) => {\n  e.preventDefault();\n  nameEl.textContent = input.value.trim();\n});"
    },
    {
      stage: 3,
      title: "localStorage ба JSON",
      titleEn: "localStorage and JSON",
      textEn: "I keep data in the browser so it survives a reload. My own bug taught me it only stores text, which is why JSON matters.",
      text: "Хөтөч дотор өгөгдөл хадгалж, хуудсыг дахин ачаалсан ч мэдээлэл үлддэг болгосон. Зөвхөн текст хадгалдаг тул JSON хэрэгтэй гэдгийг алдаанаасаа сурсан.",
      tech: ["Web Storage", "JSON"],
      file: "script.js",
      code: "localStorage.setItem(\"list\", JSON.stringify(list));\nconst saved = JSON.parse(\n  localStorage.getItem(\"list\")\n) || [];"
    },
    {
      stage: 9,
      title: "Git, GitHub ба Deploy",
      titleEn: "Git, GitHub and deploying",
      textEn: "I commit my code, push it to GitHub, put it online, and share the link with friends.",
      text: "Кодоо commit хийж GitHub руу push хийгээд, GitHub Pages дээр байршуулж, найзууддаа линкээр нь илгээж чаддаг боллоо.",
      tech: ["Git", "GitHub Pages"],
      file: "terminal",
      code: "git add .\ngit commit -m \"Add coffee section\"\ngit push origin main"
    },
    {
      stage: 11,
      title: "Хүртээмж (Accessibility)",
      titleEn: "Accessibility",
      textEn: "Alt text on every image, a label on every input, keyboard support and reduced motion — the web should work for everyone.",
      text: "Зураг бүрт alt, input бүрт label, гараар удирдах боломж, reduced motion — вэб бүх хүнд зориулагдсан байх ёстойг ойлгосон.",
      tech: ["a11y", "ARIA", "WCAG"],
      file: "index.html",
      code: '<label for="name">Нэр</label>\n<input id="name" type="text" required>\n\n<img src="cup.png" alt="Кофены аяга">'
    }
  ];

  function renderJourney() {
    const list = $("#timeline");
    if (!list) return;
    const isEn = lang === "en";
    const alreadyShown = list.childElementCount > 0;
    list.replaceChildren();

    const items = journeySteps.map((step, index) => {
      const li = el("li", "step reveal" + (alreadyShown ? " is-visible" : ""));
      li.style.setProperty("--delay", (index % 2) * 0.12 + "s");

      const card = el("article", "step-card");

      const top = el("div", "step-top");
      top.append(
        el("span", "step-num", String(index + 1).padStart(2, "0")),
        el("span", "step-stage", (isEn ? "Stage " : "Шат ") + step.stage)
      );

      const title = el("h3", "step-title", isEn ? step.titleEn : step.title);
      const text = el("p", "step-text", isEn ? step.textEn : step.text);

      const badges = el("ul", "badges");
      badges.setAttribute("aria-label", t("journey.tech"));
      step.tech.forEach((name) => badges.append(el("li", "badge", name)));

      const codeBlock = el("figure", "code-block");
      const bar = el("div", "code-bar");
      bar.setAttribute("aria-hidden", "true");
      bar.append(el("i"), el("i"), el("i"), el("span", "", step.file));
      const pre = el("pre");
      const code = el("code", "", step.code);
      pre.append(code);
      const caption = el("figcaption", "sr-only", t("journey.codeOf") + (isEn ? step.titleEn : step.title));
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
      $(".sr-only", toggle).textContent = t("menuOpen");
    }

    toggle.addEventListener("click", () => {
      const open = !menu.classList.contains("is-open");
      menu.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      $(".sr-only", toggle).textContent = open ? t("menuClose") : t("menuOpen");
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
        status.textContent = t("ch.refEmpty");
        return;
      }
      const ok = storage.write(KEY, value);
      show(value);
      status.textContent = ok ? t("ch.refSaved") : t("ch.refFail");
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
      syncStatus.textContent = t("sync." + mode);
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
      if (minutes < 1) return t("time.now");
      if (minutes < 60) return t("time.min", minutes);
      const hours = Math.floor(minutes / 60);
      if (hours < 24) return t("time.hour", hours);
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
      summary.textContent = "☕ " + totalCups + " " + t("co.cupsWord") + " · " + formatMNT(totalMoney);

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
        t("co.thanks", name, cups, formatMNT(cups * PRICE_PER_CUP)) + (saved ? "" : t("co.noStorage"));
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
        nameError.textContent = t("co.nameError");
        nameInput.setAttribute("aria-invalid", "true");
        nameInput.focus();
        return;
      }

      donateBtn.disabled = true;
      const label = $("#donateLabel");
      label.textContent = t("co.sending");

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

      label.textContent = t("co.donate");
      window.setTimeout(() => { donateBtn.disabled = false; }, 600);
    });

    /* --- Clear board (two-step confirm, no blocking dialogs) --- */
    clearBtn.addEventListener("click", () => {
      if (!clearBtn.classList.contains("is-confirm")) {
        clearBtn.classList.add("is-confirm");
        clearBtn.textContent = t("co.clearConfirm");
        window.clearTimeout(clearTimer);
        clearTimer = window.setTimeout(() => {
          clearBtn.classList.remove("is-confirm");
          clearBtn.textContent = t("co.clear");
        }, 4000);
        return;
      }
      window.clearTimeout(clearTimer);
      supporters = [];
      storage.remove(KEY);
      clearBtn.classList.remove("is-confirm");
      clearBtn.textContent = t("co.clear");
      successMsg.hidden = true;
      renderBoard(true);
    });

    renderBoard(false);
    syncFromServer();

    languageListeners.push(() => {
      renderBoard(false);
      setStatus(syncStatus.dataset.mode || "local");
      clearBtn.classList.remove("is-confirm");
      clearBtn.textContent = t("co.clear");
      if (nameError.textContent) nameError.textContent = t("co.nameError");
    });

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
  languageListeners.push(renderJourney);
  applyLanguage();
  initLanguage();
  initNavigation();
  initReveal();
  initReflection();
  initCoffee();
  initYear();
})();
