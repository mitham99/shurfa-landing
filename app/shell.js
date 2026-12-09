/* =========================================================
   شُرفة — تطبيق المستخدم
   • التصفح متاح بدون تسجيل؛ الدخول (بالبريد/الهاتف + كلمة المرور) لشراء الجواز أو التسجيل كشريك
   • ما يظهر يعتمد على دور الحساب في قاعدة البيانات:
       زائر ← الرئيسية · جوازي · الفعاليات · حسابي
       شريك (موظف كشك) ← + «كشكي» لمسح جوازات الزوار
       منظم ← + «الإدارة» لمؤشرات الفعالية
   • كل الأرقام والبطاقات من قاعدة البيانات (لا بيانات وهمية)
   ========================================================= */
(() => {
  "use strict";
  const A = window.ShurfaApp;
  const D = window.SHURFA_DATA || { events: [] };
  const { esc } = A;
  const $ = (s, el = document) => el.querySelector(s);
  const scr = $("#screen"), bar = $("#tabbar");
  const EV = A.eventId;                                     // الفعالية الحالية (من الرابط، أو أول فعالية ظاهرة)
  const TYPE = { student: "طالب", intl: "طالب دولي", staff: "موظف", visitor: "زائر" };
  const KIND_ICON = { food: "food", cafe: "cafe", sweets: "sweets", games: "games", other: "star" };

  /* ---------- أيقونات ---------- */
  const P = {
    home: "M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z", award: "M12 3a6 6 0 1 0 0 12a6 6 0 0 0 0-12zM8.5 14 7 22l5-3 5 3-1.5-8",
    user: "M12 4a4 4 0 1 0 0 8a4 4 0 0 0 0-8zM4 21c0-4 4-6 8-6s8 2 8 6", cal: "M3 5h18v16H3zM3 10h18M8 3v4M16 3v4",
    clock: "M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18zM12 7v5l3 2", pin: "M12 21s7-6 7-12a7 7 0 0 0-14 0c0 6 7 12 7 12zM12 6.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 0 0 0-5z",
    back: "m9 6 6 6-6 6", fwd: "m15 6-6 6 6 6", check: "m5 12 5 5 9-10", x: "M6 6l12 12M18 6 6 18", alert: "M12 3 2 20h20zM12 10v4M12 17v.5",
    scan: "M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M4 12h16",
    food: "M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 1-3 3-3 6v4h3v8", cafe: "M5 8h12v6a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5zM17 10h1a2 2 0 0 1 0 4h-1M9 3v2M13 3v2",
    sweets: "M8 8a4 4 0 1 1 8 0a4 4 0 0 1-8 0M12 12v9", games: "M6 10h4M8 8v4M15 11h.01M18 9h.01M3 13a5 5 0 0 0 5 5c1.5 0 2.5-1 4-1s2.5 1 4 1a5 5 0 0 0 5-5l-1-5a3 3 0 0 0-3-2H7a3 3 0 0 0-3 2z",
    gift: "M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8C10 4 6 4 6 6.5S9 8 12 8c3 0 6-.5 6-1.5S14 4 12 8", users: "M16 20c0-3-3-5-6-5s-6 2-6 5M10 12a4 4 0 1 0 0-8a4 4 0 0 0 0 8M17 11a3 3 0 1 0 0-6M22 20c0-2.5-2-4-4-4.5",
    chart: "M4 20V10M10 20V4M16 20v-7M22 20H2", list: "M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01", lock: "M5 11h14v10H5zM8 11V8a4 4 0 0 1 8 0v3",
    star: "M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z", logout: "M9 21H5V3h4M16 17l5-5-5-5M21 12H9", mail: "M3 5h18v14H3zM3 6l9 7 9-7",
    grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z", qr: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM20 14v1M14 20h1M18 18h3v3h-3",
    phone: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2", shield: "M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6zM9 12l2 2 4-4",
    undo: "M9 14 4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3", edit: "M4 20h4L19 9l-4-4L4 16zM14 6l4 4", trash: "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3",
    compass: "M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18zM15.5 8.5l-2 5-5 2 2-5z", box: "M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10", eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6z", ext: "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"
  };
  // أيقونات هوية شُرفة (Shurfah Icon Pack) — اللون الأساسي currentColor ولون التمييز --ia
  const bi = (n, cls = "bico") => `<svg class="${cls}" aria-hidden="true" focusable="false"><use href="brand-icons.svg?v=4#b-${n}"></use></svg>`;
  // الأيقونات العامة تُعرض من حزمة أيقونات الهوية متى وُجد لها مقابل، والباقي يبقى خطيًّا
  const IC_BRAND = { home: "home", award: "tier-1", user: "user", cal: "calendar", clock: "clock", pin: "pin", back: "chevron-right", fwd: "chevron-left",
    check: "check", x: "close", alert: "warning", food: "food", cafe: "coffee-cup", sweets: "halwa", games: "activities", gift: "tier-1", users: "users",
    chart: "chart-bar", list: "log", lock: "lock", star: "star", logout: "logout", mail: "mail", grid: "dashboard", phone: "phone", shield: "shield-check",
    edit: "edit", trash: "trash", compass: "map", box: "layers", eye: "eye", ext: "external-link",
    ticket: "events", map: "map", band: "shield-check", car: "vehicles", route: "redirect" };
  const ic = (n, s = 20, w = 1.8) => IC_BRAND[n]
    ? `<svg class="bic" aria-hidden="true" focusable="false" width="${s}" height="${s}"><use href="brand-icons.svg?v=4#b-${IC_BRAND[n]}"></use></svg>`
    : `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"><path d="${P[n] || P.star}"></path></svg>`;

  /* ---------- أدوات ---------- */
  let toastT;
  function toast(msg, type = "") {
    const t = $("#toast");
    t.textContent = msg; t.className = "toast show " + type;
    clearTimeout(toastT); toastT = setTimeout(() => { t.className = "toast"; }, 3200);
  }
  const errMsg = (e) => A.errText(e && e.code);
  const EVDB = {};   // محتوى الفعاليات من قاعدة البيانات (تعدّله إدارة شُرفة)
  function evById(id) {
    const base = (D.events || []).find((e) => e.id === id), db = EVDB[id];
    if (!base && !db) return undefined;
    const b = base || { id, page: {} }, x = db || {};
    const m = Object.assign({}, b, {
      id, name: x.name || b.name || id, summary: x.summary || b.summary || "", location: x.location || b.location || "",
      date: x.date || b.date || "", status: x.status || b.status || "soon", image: x.image || b.image || "", logo: x.logo || b.logo || "",
      colors: Object.assign({}, b.colors || {}, x.color_from ? { from: x.color_from } : {}, x.color_to ? { to: x.color_to } : {}),
      hours: x.hours || "", sort: x.sort != null ? x.sort : 100, visible: x.visible !== false, db: x
    });
    if (!m.page) m.page = {};
    return m;
  }
  const allEvents = () => {
    const ids = [...new Set([...(D.events || []).map((e) => e.id), ...Object.keys(EVDB)])];
    return ids.map(evById).filter((e) => e && (e.visible || isAdmin())).sort((a, b) => (a.sort - b.sort));
  };
  // ما يراه الزائر (حتى لو كان الحساب إدارة): الفعاليات الظاهرة فقط. المخفية تبقى في لوحة الإدارة.
  const shownEvents = () => allEvents().filter((e) => e.visible);
  const img = (p) => (!p ? "" : /^https:\/\//.test(p) ? p : "../" + p.replace(/^\/+/, ""));
  const firstName = (n) => String(n || "").trim().split(/\s+/)[0] || "";
  const greet = () => { const h = new Date().getHours(); return h < 12 ? "صباح الخير" : "مساء الخير"; };
  const time = (d) => { try { return new Date(d).toLocaleTimeString("ar-OM-u-nu-latn", { hour: "numeric", minute: "2-digit" }); } catch (e) { return ""; } };
  const dayTime = (d) => { try { return new Date(d).toLocaleString("ar-OM-u-nu-latn", { weekday: "short", hour: "numeric", minute: "2-digit" }); } catch (e) { return ""; } };
  const plural = (n, one, two, few, many) => n === 1 ? one : n === 2 ? two : n >= 3 && n <= 10 ? `${n} ${few}` : `${n} ${many}`;
  const statusChip = (s) => s === "available" ? '<span class="st st-ok">متاحة</span>' : s === "ended" ? '<span class="st st-mute">انتهت</span>' : '<span class="st st-warn">قريبًا</span>';

  /* ---------- الحالة ---------- */
  const S = {
    me: null,               // نتيجة me() — null = زائر بدون تسجيل
    ev: null,               // event_info(EV): السعر وتعليمات الدفع
    pass: null,             // my_pass(EV)
    stalls: null,           // list_stalls(EV)
    tab: "home", sub: null, // شاشة فرعية فوق التبويب
    passTab: "cards",
    work: { stall: null, mode: "stall", res: null, last: null, busy: false },
    authOpen: false, after: null, role: "visitor",
    authStep: "login", loginBy: "email", email: "", resendAt: 0, signup: null
  };

  /* =========================================================
     الدخول
     ========================================================= */
  function renderAuth() {
    bar.hidden = true; scr.className = "screen no-tabs auth-screen"; $("#appbar").hidden = true; closeMenu();
    const ev = evById(EV), st = S.authStep;
    // في «أكمل بياناتك» الدور يُعرف من الحساب نفسه (إدارة/منظم/شريك) وليس من الجهاز
    const profRole = () => !S.me ? (S.role || "visitor") : S.me.shurfa_admin ? "admin" : (S.me.org_events || []).length ? "organizer"
      : (S.me.partner || (S.me.stalls || []).length) ? "partner" : (S.role || "visitor");
    const R = st === "profile" ? profRole() : (S.role || "visitor");
    const evName = ev ? esc(ev.name.split("—")[0].trim()) : "";
    const TL = {
      visitor: ["أهلًا بك في شُرفة", "حساب واحد لكل فعاليات شُرفة. جوازاتك وتذاكرك وحجوزاتك تنحفظ في حسابك لكل فعالية اشتريت منها."],
      partner: ["بوابة الشركاء", "شريك" + (evName ? " في " + evName : "") + (isOffers() ? ": أدر كشكك وعرضك وامسح جوازات الزوار." : ": أدر كشكك وبطاقة الولاء وامسح جوازات الزوار.")],
      organizer: ["دخول المنظمين", "منظم" + (evName ? " في " + evName : "") + (isTheater() ? ": امسح تذاكر العروض عند باب المسرح." : ": اعتمد جوازات الزوار بعد الدفع.")],
      admin: ["إدارة شُرفة", "دخول فريق إدارة المنصة: اعتماد المنظمين والشركاء ومتابعة المؤشرات."]
    };
    const T = {
      who: ["أهلًا بك في شُرفة", (evName ? "جديد أو عندك حساب؟ اختر صفتك في " + evName + " وكمّل." : "جديد أو عندك حساب؟ اختر صفتك والفعالية وكمّل.")],
      login: TL[R],
      signup: R === "partner" ? ["تسجيل شريك جديد", `الخطوة 1 من 2: حساب المسؤول عن المشروع. بعدها تُدخل بيانات المشروع ${isOffers() ? "وخصمك ومنتجاتك للباقات" : "وبطاقة الولاء"}.`]
        : R === "organizer" ? ["تسجيل منظم فعالية", "الخطوة 1 من 2: حساب المسؤول. بعدها تُدخل بيانات الجهة والفعالية، ويعتمدها فريق شُرفة."]
        : ["حساب جديد في شُرفة", "اسمك وبريدك فقط. رقم الهاتف نطلبه لاحقًا عند الحجز."],
      code: ["تأكيد البريد", R === "partner" ? (isOffers() ? "بعد التأكيد تنتقل لبيانات مشروعك وعرضك." : "بعد التأكيد تنتقل لبيانات مشروعك وبطاقة الولاء.") : R === "organizer" ? "بعد التأكيد تنتقل لبيانات الجهة والفعالية." : "خطوة أخيرة لحماية حسابك."],
      forgot: ["استعادة كلمة المرور", "نرسل لك رابطًا لتعيين كلمة مرور جديدة."],
      mfa: ["التحقق بخطوتين", "أدخل الرمز المكوّن من 6 أرقام من تطبيق المصادقة في جوالك."],
      reset: ["كلمة مرور جديدة", "اختر كلمة مرور جديدة لحسابك."],
      profile: [S.me && S.me.profile ? "تعديل بياناتي" : "أكمل بيانات حسابك",
        R === "admin" ? "بيانات حساب إدارة شُرفة." : R === "organizer" ? "اسم المسؤول عن حساب المنظم." : R === "partner" ? "اسم المسؤول عن حساب الشريك." : "خطوة وحدة: تأكد من اسمك ووافق على الشروط."]
    }[st] || ["شُرفة", ""];
    const topBg = st === "who" ? "" : R === "partner" ? "linear-gradient(150deg,#7A4F00,#B07400)" : R === "organizer" ? "linear-gradient(150deg,#1E7C7A,#14524F)" : R === "admin" ? "linear-gradient(150deg,#5F4486,#7B5BA7)" : "";
    const badge = st === "who" || R === "visitor" ? "" : R === "admin" ? "إدارة المنصة" : (R === "partner" ? "شريك" : R === "organizer" ? "منظم" : "زائر") + (evName ? " · " + evName : "");
    const top = `<div class="auth-top"${topBg ? ` style="background:${topBg}"` : ""}><div class="between"><img src="../assets/img/brand/monogram-white-160.png?v=2" alt="">${badge ? `<span class="st st-glass">${badge}</span>` : ""}</div><h1>${T[0]}</h1><p>${T[1]}</p>${["who", "login", "signup", "forgot", "code"].includes(st) && R !== "admin" ? `<button type="button" class="linkbtn" data-a="browse" style="color:var(--cream);align-self:flex-start;padding:0;opacity:.9">تصفّح شُرفة بدون تسجيل ←</button>` : ""}</div>`;
    const pw = (name, label, ac, hint) => `<div class="field"><label for="au-${name}">${label}</label>
      <div style="position:relative"><input class="input" id="au-${name}" name="${name}" type="password" autocomplete="${ac}" dir="ltr" minlength="6" required style="padding-left:52px">
      <button type="button" class="iconbtn" data-a="pw-toggle" aria-label="إظهار كلمة المرور" style="position:absolute;left:3px;top:3px">${ic("eye", 20)}</button></div>${hint ? `<span class="sub">${hint}</span>` : ""}</div>`;
    // تبويب واضح بين «تسجيل الدخول» و«حساب جديد» + الدخول بحساب Google (إذا كان مفعّلًا)
    const seg = R !== "admin" ? `<div class="seg auth-seg" role="group" aria-label="نوع الدخول">
        <button type="button" data-a="auth-go" data-k="login" aria-pressed="${st === "login"}">تسجيل الدخول</button>
        <button type="button" data-a="auth-go" data-k="signup" aria-pressed="${st === "signup"}">${R === "partner" ? "شريك جديد" : R === "organizer" ? "منظم جديد" : "حساب جديد"}</button></div>` : "";
    const gSlot = R !== "admin" ? `<div id="g-slot">${googleHTML(st)}</div>` : "";
    let body = "";
    if (st === "who") {
      const pick = !!A.session.get("pick");
      const evs = shownEvents();
      const roles = isTheater() ? [
        ["visitor", "زائر", "ticket", "#7E1F5C", "#5A2A78", evName ? `احجز مقعدك في عروض ${evName}، وتذكرتك في جوالك` : "احجز مقعدك في العروض"],
        ["organizer", "منظم", "scan", "#14524F", "#1E7C7A", evName ? `امسح تذاكر عروض ${evName} عند باب المسرح` : "امسح تذاكر العروض عند الباب"]
      ] : [
        ["visitor", "زائر", "award", "#2A1E40", "#4A3870", isOffers() ? (evName ? `اشترِ جواز ${evName} واستمتع بخصومات الأكشاك` : "اشترِ الجواز الرقمي واستمتع بالخصومات") : evName ? `اشترِ جواز ${evName} واجمع أختام الأكشاك` : "اشترِ الجواز الرقمي واجمع الأختام"],
        ["partner", "شريك", "users", "#7A4F00", "#B07400", isOffers() ? (evName ? `سجّل كشكك في ${evName} وحدد خصمك` : "سجّل مشروعك وحدد خصمك") : evName ? `سجّل كشكك في ${evName} وصمّم بطاقة الولاء` : "سجّل مشروعك وصمّم بطاقة الولاء"],
        ["organizer", "منظم", "scan", "#14524F", "#1E7C7A", evName ? `اعتمد جوازات الزوار في ${evName}` : "اعتمد جوازات زوار فعاليتك"]
      ];
      body = `<div class="auth-body">
        ${pick ? `<div class="field"><span>الفعالية</span><div class="hscroll" style="padding:2px 0 6px;margin:0 -2px">${evs.map((e) => `<button type="button" class="st ${e.id === EV ? "st-ok" : "st-mute"}" data-a="who-event" data-id="${esc(e.id)}" style="border:0;padding:8px 14px;font-size:13.5px">${esc(e.name.split("—")[0].trim())}</button>`).join("")}</div></div>` : ""}
        <div class="field"><span>أنت</span></div>
        ${roles.map(([k, l, i, c1, c2, d]) => `<button type="button" class="who-card" data-a="who" data-k="${k}" style="background:linear-gradient(150deg,${c1},${c2})">
          <span class="ico-tile" style="background:rgba(255,255,255,.16);color:#fff;width:50px;height:50px">${ic(i, 26)}</span>
          <span class="grow"><b>${l}${evName ? ` <small>· ${evName}</small>` : ""}</b><span>${d}</span></span>${ic("fwd", 20, 2)}</button>`).join("")}
        <button type="button" class="linkbtn" data-a="who" data-k="admin" style="align-self:center;color:var(--purple)">${ic("shield", 16)} دخول إدارة شُرفة</button>
      </div>`;
    } else if (st === "login") {
      body = `<form class="auth-body" data-f="login" novalidate>
        ${seg}${gSlot}
        ${R !== "visitor" ? `<div class="card flat between" style="padding:10px 14px"><span style="font-size:14px">${R === "admin" ? "تدخل بصفتك <b>إدارة شُرفة</b>" : `تدخل بصفتك <b>${R === "partner" ? "شريك" : "منظم"}</b>`}</span></div>` : ""}
        <div class="field"><label for="au-id">البريد الإلكتروني</label><input class="input" id="au-id" name="ident" type="email" inputmode="email" autocomplete="username" dir="ltr" placeholder="name@example.com" value="${esc(S.email)}" required></div>
        ${pw("password", "كلمة المرور", "current-password")}
        <button type="button" class="linkbtn" data-a="auth-go" data-k="forgot" style="align-self:flex-start;padding:0;min-height:30px">نسيت كلمة المرور؟</button>
        <div id="au-msg"></div>
        <button class="btn btn-dark" type="submit">${R === "partner" ? "دخول الشريك" : R === "organizer" ? "دخول المنظم" : R === "admin" ? "دخول الإدارة" : "تسجيل الدخول"}</button>
        ${R === "admin" ? `<p class="sub" style="text-align:center">حسابات الإدارة تُضاف من فريق شُرفة فقط.</p>` : `<div class="row" style="justify-content:center;gap:6px"><span class="sub">${R === "partner" ? "شريك جديد؟" : R === "organizer" ? "منظم جديد؟" : "ليس لديك حساب؟"}</span><button type="button" class="linkbtn" data-a="auth-go" data-k="signup">${R === "partner" ? "سجّل مشروعك" : R === "organizer" ? "سجّل جهتك وفعاليتك" : "أنشئ حسابًا"}</button></div>`}
        ${R === "organizer" ? `<p class="sub" style="text-align:center">يراجع فريق شُرفة طلبات المنظمين قبل تفعيل لوحة الإدارة.</p>` : ""}
      </form>`;
    } else if (st === "signup") {
      const v = S.signup || {};
      body = `<form class="auth-body" data-f="signup" novalidate>
        ${seg}${gSlot}
        ${R === "partner" ? `<div class="row" style="gap:8px"><span class="st st-warn">1 الحساب</span><span class="sub">←</span><span class="st st-mute">2 ${isOffers() ? "المشروع والعرض" : "المشروع وبطاقة الولاء"}</span></div>` : ""}
        ${R === "organizer" ? `<div class="row" style="gap:8px"><span class="st st-teal">1 الحساب</span><span class="sub">←</span><span class="st st-mute">2 الجهة والفعالية</span></div>` : ""}
        <div class="field"><label for="su-name">${R === "partner" ? "اسم المسؤول عن المشروع" : R === "organizer" ? "اسم المسؤول" : "الاسم"}</label><input class="input" id="su-name" name="name" autocomplete="name" maxlength="60" placeholder="مثال: أحمد سالم" value="${esc(v.name || "")}" required></div>
        <div class="field"><label for="su-email">البريد الإلكتروني</label><input class="input" id="su-email" name="email" type="email" inputmode="email" autocomplete="email" dir="ltr" placeholder="name@example.com" value="${esc(v.email || "")}" required></div>
        ${pw("password", "كلمة المرور", "new-password", "6 أحرف أو أرقام على الأقل.")}
        <label class="check"><input type="checkbox" name="consent"> <span>${R !== "visitor" ? "أوافق على استخدام بياناتي لإدارة حسابي والتواصل بخصوص الفعاليات." : "أوافق على استخدام بياناتي لتشغيل حسابي وجوازي الرقمي في الفعاليات فقط."} <a href="privacy.html">سياسة الخصوصية</a></span></label>
        <div id="au-msg"></div>
        <button class="btn btn-cta" type="submit">${R === "partner" ? "التالي: بيانات المشروع" : R === "organizer" ? "التالي: بيانات الجهة" : "إنشاء الحساب"}</button>
        <div class="row" style="justify-content:center;gap:6px"><span class="sub">عندك حساب؟</span><button type="button" class="linkbtn" data-a="auth-go" data-k="login">سجّل الدخول</button></div>
      </form>`;
    } else if (st === "code") {
      const wait = Math.max(0, Math.ceil((S.resendAt - Date.now()) / 1000));
      body = `<form class="auth-body" data-f="code" novalidate>
        <div class="card flat row" style="gap:10px">${ic("mail", 20)}<span class="grow" style="font-size:14px">أرسلنا رمز التأكيد إلى <b dir="ltr">${esc(S.email)}</b></span></div>
        <div class="field"><label for="au-code">رمز التأكيد</label>
          <input class="input code" id="au-code" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="10" placeholder="••••••" required></div>
        <p class="sub">تحقق من صندوق الوارد أو الرسائل غير المرغوبة (Spam). إذا وصلك رابط بدل الرمز، اضغط عليه من هذا الجهاز.</p>
        <div id="au-msg"></div>
        <button class="btn btn-dark" type="submit">تأكيد</button>
        <button type="button" class="linkbtn" data-a="au-resend" id="au-resend" ${wait ? "disabled" : ""} style="align-self:center">${wait ? `إعادة الإرسال بعد ${wait} ث` : "أعد إرسال الرمز"}</button>
        <button type="button" class="linkbtn" data-a="auth-go" data-k="login" style="align-self:center">العودة لتسجيل الدخول</button>
      </form>`;
    } else if (st === "mfa") {
      body = `<form class="auth-body" data-f="mfa" novalidate>
        <div class="card flat row" style="gap:10px">${ic("lock", 20)}<span class="grow" style="font-size:14px">حسابك محمي بالتحقق بخطوتين. افتح تطبيق المصادقة (Google Authenticator أو Microsoft Authenticator) وأدخل الرمز الحالي.</span></div>
        <div class="field"><label for="au-mfa">رمز التحقق</label>
          <input class="input code" id="au-mfa" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="••••••" required></div>
        <div id="au-msg"></div>
        <button class="btn btn-dark" type="submit">تحقق ودخول</button>
        <button type="button" class="linkbtn" data-a="logout" style="align-self:center">خروج</button>
      </form>`;
    } else if (st === "forgot") {
      body = `<form class="auth-body" data-f="forgot" novalidate>
        <div class="field"><label for="au-femail">البريد الإلكتروني للحساب</label><input class="input" id="au-femail" name="email" type="email" inputmode="email" autocomplete="email" dir="ltr" placeholder="name@example.com" value="${esc(S.email)}" required></div>
        <div id="au-msg"></div>
        <button class="btn btn-dark" type="submit">${ic("mail", 20)} أرسل رابط الاستعادة</button>
        <button type="button" class="linkbtn" data-a="auth-go" data-k="login" style="align-self:center">العودة لتسجيل الدخول</button>
      </form>`;
    } else if (st === "reset") {
      body = `<form class="auth-body" data-f="reset" novalidate>
        ${pw("password", "كلمة المرور الجديدة", "new-password", "6 أحرف أو أرقام على الأقل.")}
        ${pw("password2", "تأكيدها", "new-password")}
        <div id="au-msg"></div>
        <button class="btn btn-dark" type="submit">حفظ كلمة المرور</button>
      </form>`;
    } else {
      const p = (S.me && S.me.profile) || {};
      body = `<form class="auth-body" data-f="profile" novalidate>
        <div class="field"><label for="pf-name">الاسم</label><input class="input" id="pf-name" name="name" autocomplete="name" maxlength="60" placeholder="مثال: أحمد" value="${esc(p.name || (S.me && S.me.suggest_name) || "")}" required></div>
        <div class="field"><label for="pf-phone">رقم الواتساب <small class="sub">(اختياري)</small></label><input class="input" id="pf-phone" name="phone" inputmode="tel" autocomplete="tel" dir="ltr" style="text-align:right" placeholder="9xxxxxxx" value="${esc(p.phone || "")}"><span class="sub">نطلبه عند حجز الجواز أو التذاكر أو السوار، لتأكيد حجزك والتواصل معك.</span></div>
        <label class="check"><input type="checkbox" name="consent" ${p.name ? "checked" : ""}> <span>${R === "visitor" ? "أوافق على استخدام بياناتي لتشغيل حسابي وحجوزاتي في الفعاليات فقط." : "أوافق على استخدام بياناتي لإدارة حسابي والتواصل بخصوص الفعاليات."} <a href="privacy.html">سياسة الخصوصية</a></span></label>
        <div id="au-msg"></div>
        <button class="btn btn-cta" type="submit">${S.me && S.me.profile ? "حفظ" : "متابعة"}</button>
        ${S.me && S.me.profile ? `<button type="button" class="btn btn-line" data-a="go-tab" data-tab="account">إلغاء</button>`
          : `<div class="row" style="justify-content:center;gap:6px"><span class="sub dir-ltr" dir="ltr">${esc((S.me && S.me.email) || "")}</span><button type="button" class="linkbtn" data-a="logout">ليس حسابك؟ خروج</button></div>`}
      </form>`;
    }
    scr.innerHTML = top + body;
    window.scrollTo(0, 0);
    const f = scr.querySelector(".auth-body input:not([type=radio]):not([type=checkbox])");
    if (f && !f.value && !["login", "signup"].includes(st)) setTimeout(() => f.focus(), 50);
    if (R !== "admin" && ["login", "signup"].includes(st)) loadProviders();
    if (st === "code") tickResend();
  }
  let resendTimer;
  function tickResend() {
    clearTimeout(resendTimer);
    const b = $("#au-resend"); if (!b) return;
    const wait = Math.max(0, Math.ceil((S.resendAt - Date.now()) / 1000));
    b.disabled = wait > 0; b.textContent = wait ? `إعادة الإرسال بعد ${wait} ث` : "أعد إرسال الرمز";
    if (wait) resendTimer = setTimeout(tickResend, 1000);
  }
  const authMsg = (t, k = "err") => { const m = $("#au-msg"); if (m) m.innerHTML = t ? `<div class="msg ${k}">${esc(t)}</div>` : ""; };
  const goAuth = (step) => { S.authStep = step; renderAuth(); };
  // أول مرة على هذا الجهاز ⇐ نفتح «حساب جديد»، وبعد أول دخول ⇐ «تسجيل الدخول»
  const entryStep = () => (A.local.get("known") ? "login" : "signup");
  /* الدخول بحساب Google: يظهر فقط إذا كان مفعّلًا في Supabase */
  const G_LOGO = `<svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>`;
  const googleHTML = (st) => S.google ? `<button type="button" class="btn btn-google" data-a="google">${G_LOGO}<span>${st === "signup" ? "التسجيل بحساب Google" : "الدخول بحساب Google"}</span></button>
      <div class="or-sep"><span>أو بالبريد الإلكتروني</span></div>` : "";
  function loadProviders() {
    if (S.google !== undefined) return;
    S.google = false;
    A.call("/auth/v1/settings", { method: "GET" }).then((d) => {
      S.google = !!(d && d.external && d.external.google);
      const slot = $("#g-slot"); if (slot && S.google) slot.innerHTML = googleHTML(S.authStep);
    }).catch(() => { /* بدون Google */ });
  }
  /* رقم الواتساب: يُطلب مرة وحدة قبل أول حجز (جواز، تذاكر، سوار) */
  const hasPhone = () => !!(S.me && S.me.profile && S.me.profile.phone);
  let phoneNext = null;
  function needPhone(next) {
    if (!S.me || hasPhone()) return next();
    phoneNext = next;
    overlay({ k: "gold", icon: "phone", title: "رقم الواتساب",
      body: "مرة وحدة بس: نستخدم رقمك لتأكيد حجوزاتك والتواصل معك بخصوصها.",
      extra: `<form class="stack" data-f="phonegate" novalidate style="width:100%;gap:10px">
        <input class="input" name="phone" inputmode="tel" autocomplete="tel" dir="ltr" style="text-align:right" placeholder="9xxxxxxx" aria-label="رقم الواتساب" required>
        <div id="pg-msg"></div><button class="btn btn-cta" type="submit">حفظ ومتابعة</button></form>`,
      onClose: () => { phoneNext = null; } });
    setTimeout(() => { const i = $("#ovl input[name=phone]"); if (i) i.focus(); }, 60);
  }

  /* التحقق بخطوتين: هل للحساب عامل مفعّل؟ إن نعم نطلب الرمز */
  async function needMfa() {
    try {
      const f = (await A.auth.factors()).find((x) => x.status === "verified");
      if (!f) return false;
      S.mfaFactor = f.id; S.authOpen = true; goAuth("mfa"); return true;
    } catch (e) { return false; }
  }

  /* =========================================================
     التشغيل
     ========================================================= */
  async function boot() {
    if (A.session.get("role")) S.role = A.session.get("role");
    { const q0 = new URLSearchParams(location.search);
      // من شُرفة العامة (بدون فعالية في الرابط) ← يختار الفعالية؛ من صفحة فعالية ← الفعالية ثابتة
      if (q0.get("pick") === "1" || !q0.has("e")) A.session.set("pick", 1);
      else A.session.del("pick"); }
    if (!A.ready) {
      scr.innerHTML = `<div class="empty" style="padding-top:80px">${ic("lock", 36)}<b>النظام قيد التجهيز</b><span>سيُفعَّل قريبًا.</span></div>`;
      return;
    }
    // بدون فعالية في الرابط: إذا الفعالية الافتراضية مخفية أو منتهية، ننتقل بصمت لأول فعالية ظاهرة (مع بقية الرابط)
    await loadEvInfo();
    { const q1 = new URLSearchParams(location.search), cur = EVDB[EV];
      if (!q1.has("e") && (!cur || cur.visible === false)) {
        const alt = Object.values(EVDB).filter((e) => e.visible !== false).sort((a, b) => (a.sort ?? 100) - (b.sort ?? 100))[0];
        if (alt && alt.id !== EV) { q1.set("e", alt.id); location.replace(location.pathname + "?" + q1.toString() + location.hash); return; }
      }
    }
    // روابط البريد (تأكيد الحساب أو استعادة كلمة المرور)
    const hp = new URLSearchParams(location.hash.replace(/^#/, ""));
    let recovery = false;
    if (hp.get("access_token") && hp.get("refresh_token")) {
      A.auth._save({ access_token: hp.get("access_token"), refresh_token: hp.get("refresh_token"), expires_in: +hp.get("expires_in") || 3600 }, A.session.get("pending-email") || "");
      recovery = hp.get("type") === "recovery";
      A.session.del("pending-email"); A.session.del("oauth");
      history.replaceState(null, "", location.pathname + location.search);
    } else if (hp.get("error") || new URLSearchParams(location.search).get("error")) {
      const oauth = A.session.get("oauth"); A.session.del("oauth");
      const q2 = new URLSearchParams(location.search); q2.delete("error"); q2.delete("error_code"); q2.delete("error_description");
      history.replaceState(null, "", location.pathname + (q2.toString() ? "?" + q2 : ""));
      toast(oauth ? "تعذّر الدخول بحساب Google. حاول مرة ثانية أو ادخل بالبريد." : "انتهت صلاحية الرابط. اطلب رابطًا جديدًا.", "err");
    }
    if (recovery) { S.authOpen = true; goAuth("reset"); return; }

    S.me = null;
    if (A.auth.signedIn()) {
      try { S.me = await A.urpc("me"); }
      catch (e) {
        if (e.code === "mfa_required" && await needMfa()) return;
        if (e.code === "not_signed_in" || e.status === 401) await A.auth.signOut(); S.me = null;
      }
    } else if (A.session.get("pending-email")) {
      S.email = A.session.get("pending-email"); S.authOpen = true; goAuth("code"); return;
    }
    if (S.me) A.local.set("known", 1);
    if (S.me && !S.me.profile) { S.authOpen = true; goAuth("profile"); return; }
    S.myGames = [];
    if (S.me) { try { S.myGames = await A.urpc("my_games"); } catch (e) { S.myGames = []; } }
    S.myProviders = [];
    if (S.me) { try { S.myProviders = await A.urpc("my_providers"); } catch (e) { S.myProviders = []; } }
    S.authOpen = false;

    await loadEvInfo();
    const q =new URLSearchParams(location.search);
    if (q.get("tab") && tabs().some((t) => t[0] === q.get("tab"))) S.tab = q.get("tab");
    if (!S.after && A.session.get("after")) S.after = A.session.get("after");
    const qr = q.get("role");
    if (q.get("join") === "partner" || qr === "partner") {
      history.replaceState(null, "", location.pathname + "?e=" + EV); setRole("partner");
      if (!S.me) { S.after = "partner"; A.session.set("after", "partner"); S.authOpen = true; goAuth(q.get("join") ? "signup" : "login"); return; }
      return startIntent("partner");
    }
    if (qr === "admin") { history.replaceState(null, "", location.pathname); setRole("admin"); return S.me ? startIntent("admin") : requireLogin("admin", "admin"); }
    if (qr === "organizer") { history.replaceState(null, "", location.pathname + "?e=" + EV); setRole("organizer"); return S.me ? startIntent("organizer") : requireLogin("organizer", "organizer"); }
    if (q.get("login") === "1" && !S.me) { history.replaceState(null, "", location.pathname + "?e=" + EV); return requireLogin(null, null); }
    // فعالية مخفية: الزوار ينتقلون لأول فعالية ظاهرة
    { const cur = evById(EV); if (cur && !cur.visible && !isAdmin()) { const alt = allEvents()[0]; if (alt) { toast("هذه الفعالية غير متاحة حاليًا"); location.replace(location.pathname + "?e=" + encodeURIComponent(alt.id)); return; } } }
    if (isAdmin() && !q.get("tab")) S.tab = "admin";
    if (!q.get("tab") && S.tab === "home" && isWorker()) S.tab = "work";
    if (S.me) loadBands();
    await loadGames(); if (S.me) await loadTickets();
    const bandQ = (q.get("band") || "").toUpperCase(), goQ = q.get("go");
    if (bandQ || goQ) history.replaceState(null, "", location.pathname + "?e=" + EV);
    setGuard(); startPulse();
    if (/^[A-Z0-9]{10}$/.test(bandQ)) {
      if (S.me && isOrg()) { S.tab = "work"; S.work.mode = "org"; S.sub = null; render(); overlay({ k: "wait", icon: "scan", title: "جارٍ إبلاغ ولي الأمر…" }); return orgBand(bandQ); }
      A.session.set("band", bandQ); S.tab = "home"; S.sub = { name: "bands", code: bandQ }; return render();
    }
    S.focusEv = q.has("e") && q.get("pick") !== "1";   // من رابط فعالية ← داخل الفعالية
    if (goQ === "evhome" || (!goQ && !q.get("tab") && q.has("e") && q.get("pick") !== "1" && S.tab === "home")) { S.tab = "home"; S.sub = null; }
    else if (goQ === "show" && q.get("id")) { await loadEvShows(); S.tab = "home"; S.sub = { name: "show", id: q.get("id") }; }
    else if (goQ === "stall" && q.get("id")) { await loadStalls(); S.tab = "home"; S.sub = { name: "stall", id: q.get("id") }; }
    else if (goQ === "pass") S.tab = "pass";
    else if (goQ === "map" || goQ === "mine") S.tab = goQ;
    else if (goQ === "bands") S.sub = { name: "bands" };
    else if (goQ === "packages") S.sub = { name: "packages" };
    else if (goQ === "games") S.sub = { name: "games" };
    else if (goQ === "soon" && q.get("k")) S.sub = { name: "soon", id: q.get("k") };
    // دخول من صفحة فعالية (عرض، تذاكري…) ← شريط الفعالية نفسها وليس الشريط العام
    if (q.has("e") && (goQ || q.get("tab")) && !isAdmin()) S.focusEv = true;
    if (S.after) { const a = S.after; S.after = null; return startIntent(a); }
    render();
  }

  /* نية بعد تسجيل الدخول: شراء الجواز أو التسجيل كشريك */
  function startIntent(kind) {
    if (!S.me) return requireLogin(kind);
    A.session.del("after");
    if (kind === "buy") { S.tab = "pass"; S.sub = myPassRef() ? null : { name: "checkout" }; }
    else if (kind === "games") { S.tab = "home"; S.sub = { name: "games" }; }
    else if (kind === "bundle") { S.tab = "home"; S.sub = { name: "bundle", id: A.session.get("bundle") || "" }; A.session.del("bundle"); }
    else if (kind === "wheel") { S.tab = "home"; S.sub = { name: "wheel" }; }
    else if (kind === "showbook") { S.tab = "home"; S.sub = { name: "show", id: A.session.get("showbook") || "" }; A.session.del("showbook"); S.evShows = null; }
    else if (kind === "band") { S.tab = "home"; S.sub = { name: "bands", code: A.session.get("band") || "" }; A.session.del("band"); }
    else if (kind === "partner") {
      // شريك: إن كان لديه كشك يفتح «كشكي»، وإلا نموذج المشروع
      if (isStaff() && approvedStalls().length) { S.tab = "work"; S.work.mode = "stall"; S.sub = null; }
      else { S.tab = isStaff() ? "work" : "account"; S.sub = isStaff() ? null : { name: "partner" }; }
    }
    else if (kind === "admin") {
      if (isAdmin()) { S.tab = "admin"; S.sub = null; }
      else { toast("هذا الحساب ليس من إدارة شُرفة.", "err"); S.tab = "home"; S.sub = null; setRole("visitor"); }
    }
    else if (kind === "organizer") {
      if (isOrg()) { S.tab = "work"; S.work.mode = "org"; S.sub = null; }
      else { S.tab = "account"; S.sub = { name: "orgapply" }; }
    }
    render();
  }
  function requireLogin(intent, role) {
    if (role) setRole(role); else if (intent === "partner") setRole("partner"); else if (intent === "buy") setRole("visitor");
    S.after = intent; A.session.set("after", intent || null); S.authOpen = true;
    if (!role && !intent) setRole("visitor");
    S.authStep = role === "admin" ? "login" : entryStep(); renderAuth();
  }
  function setRole(r) { S.role = r; A.session.set("role", r); }

  async function loadEvInfo() {
    try {
      const list = await A.rpc("list_events");
      (list || []).forEach((e) => { EVDB[e.id] = e; });
      S.ev = EVDB[EV] || null;
    } catch (e) { S.ev = S.ev || null; }
    return S.ev;
  }
  const myPassRef = () => S.me && (S.me.passes || []).find((p) => p.event === EV);
  const price = () => (S.ev && S.ev.price_baisa) || 0;
  const fmtPrice = (b) => !b ? "مجانًا" : b % 1000 === 0 ? (b === 1000 ? "1 ريال" : b === 2000 ? "ريالان" : b <= 10000 ? `${b / 1000} ريالات` : `${b / 1000} ريال`) : b < 1000 ? `${b} بيسة` : `${(b / 1000).toFixed(3)} ر.ع`;
  const canSell = () => !!(S.ev && S.ev.active);
  const fmtMoney = (b) => (b ? fmtPrice(b) : "0");   // مبالغ الصندوق: الصفر يظهر 0 لا «مجانًا»
  /* جواز الفعالية: عرض واحد من كل كشك + صندوق الشركاء (events.pass_mode = offers) */
  const isOffers = (id = EV) => ((EVDB[id] || {}).pass_mode) === "offers";
  const stallEv = (id) => ((((S.me && S.me.stalls) || []).find((x) => x.id === id)) || {}).event || EV;

  /* =========================================================
     التبويبات
     ========================================================= */
  const staffStalls = () => ((S.me && S.me.stalls) || []).filter((s) => !(s.kind === "games" && s.status === "approved" && (S.myGames || []).length));
  const approvedStalls = () => staffStalls().filter((s) => s.status === "approved" && s.active !== false);
  const isStaff = () => staffStalls().length > 0;
  const orgEvents = () => (S.me && S.me.org_events) || [];
  const isOrg = () => orgEvents().length > 0;
  const isAdmin = () => !!(S.me && S.me.shurfa_admin);
  const isOperator = () => !!(S.myGames && S.myGames.length);     // مشغّل اللعبة (صاحب اللعبة أو الماسك لها)
  const isWorker = () => isStaff() || isOrg() || isOperator() || isProvider();
  const myName = () => (S.me && S.me.profile && S.me.profile.name) || "";

  function tabs() {
    if (isAdmin()) return [["admin", "الإدارة", "shield"], ["home", "الرئيسية", "home"], ["events", "الفعاليات", "compass"], ["pass", "الجواز", "award"], ["account", "حسابي", "user"]];
    // شريط الزائر السفلي: الرئيسية · تذاكري · الجواز · الخريطة · حسابي (الموظف: «عملي» مكان «تذاكري»)
    // الصفحة الرئيسية العامة: شريط عام. داخل فعالية: شريط الفعالية نفسها
    if (!S.focusEv) {
      const g = [["home", "الرئيسية", "home"], ["events", "الفعاليات", "compass"]];
      if (isWorker()) g.push(["work", isOrg() ? "المنظم" : isStaff() ? "كشكي" : isOperator() ? "لعبتي" : "القسائم", "scan"]);
      g.push(["mine", "تذاكري", "ticket"], ["account", S.me ? "حسابي" : "دخول", "user"]);
      return g;
    }
    const t = [["home", "الرئيسية", "home"]];
    if (isTheater() && !isWorker()) { t.push(["shows", "العروض", "ticket"], ["mine", "تذاكري", "list"], ["account", S.me ? "حسابي" : "دخول", "user"]); return t; }
    if (isWorker()) { const n = [isStaff(), isOrg(), isOperator(), isProvider()].filter(Boolean).length; t.push(["work", n > 1 ? "عملي" : isStaff() ? "كشكي" : isOrg() ? "الاعتماد" : isOperator() ? "لعبتي" : "القسائم", "scan"]); }
    else t.push(["mine", "تذاكري", "ticket"]);
    if (isTheater()) t.push(["shows", "العروض", "ticket"]);
    else t.push(["pass", "الجواز", "award"], ["map", "الخريطة", "map"]);
    t.push(["account", S.me ? "حسابي" : "دخول", "user"]);
    return t;
  }
  // في القائمة العلوية فقط (لا تزدحم بها الشاشة السفلية)
  const navExtra = () => isAdmin() ? [] : [["events", "الفعاليات", "compass"]].concat(isWorker() ? [["mine", "تذاكري", "ticket"]] : []).filter((x) => !tabs().some((t) => t[0] === x[0]));
  const allTabs = () => tabs().concat(navExtra());
  function renderBar() {
    const btn = ([k, l, i]) => `<button data-a="go-tab" data-tab="${k}" ${S.tab === k ? 'aria-current="page"' : ""}>${ic(i, 22, S.tab === k ? 2.1 : 1.8)}<span>${l}</span></button>`;
    const items = allTabs().map(btn).join("");
    const ab = $("#appbar"); ab.hidden = false;
    $("#appnav").innerHTML = items;
    $("#drawer").innerHTML = items;
    closeMenu();
    const low = true;
    bar.innerHTML = low ? tabs().map(btn).join("") : "";
    bar.hidden = !low; document.body.classList.toggle("has-tabbar", low);
  }
  function closeMenu() { const d = $("#drawer"), m = $("#menuBtn"); if (d) d.hidden = true; if (m) m.setAttribute("aria-expanded", "false"); }

  let refreshT, railRAF;
  /* سجل التنقل: زر الرجوع في المتصفح/الجوال يبقى داخل التطبيق.
     أول سطر في السجل «حارس» يعيد المستخدم لصفحته الأساسية بدل صفحة الهبوط. */
  let restoring = false;
  const homeTab = () => isAdmin() ? "admin" : isWorker() ? "work" : "home";
  const sameNav = (st) => st && st.s && !st.guard && st.tab === S.tab && JSON.stringify(st.sub || null) === JSON.stringify(S.sub || null);
  function pushNav() {
    if (restoring) return;
    const st = history.state;
    if (sameNav(st)) return;
    try { history.pushState({ s: 1, depth: ((st && st.s && st.depth) || 0) + 1, tab: S.tab, sub: S.sub || null }, ""); } catch (e) { /* ignore */ }
  }
  function setGuard() { try { history.replaceState({ s: 1, guard: 1, depth: 0 }, ""); } catch (e) { /* ignore */ } }
  window.addEventListener("popstate", (e) => {
    const st = e.state;
    if (!st || !st.s) return;
    closeOverlay(false); closeMenu();
    if (S.authOpen) { if (S.me && !S.me.profile) { pushNav(); return; } S.authOpen = false; S.after = null; A.session.del("after"); }
    if (st.guard) { S.tab = homeTab(); S.sub = null; render(); return; }   // render يضيف سطرًا جديدًا فوق الحارس
    S.tab = st.tab; S.sub = st.sub || null;
    if (!allTabs().some((t) => t[0] === S.tab)) S.tab = homeTab();
    restoring = true; try { render(); } finally { restoring = false; }
  });

  function render() {
    clearInterval(refreshT); clearInterval(promoT); cancelAnimationFrame(railRAF);
    stopScanner(); S.passFill = null; onScan = null; onBand = null; onTicket = null; onBandOrder = null; onVoucher = null; onShowTicket = null;
    pushNav();
    scr.className = "screen";
    renderBar();
    window.scrollTo(0, 0);
    if (S.sub && SUB[S.sub.name]) { const h = SUB[S.sub.name](S.sub); if (typeof h === "string") scr.innerHTML = h; afterSub(S.sub); return; }
    if (isAdmin() && !allTabs().some((t) => t[0] === S.tab) && !["mine", "map"].includes(S.tab)) S.tab = "admin";
    ({ home: renderHome, pass: renderPass, work: renderWork, admin: renderAdmin, events: renderEvents, account: renderAccount, mine: renderMine, map: renderMap, shows: renderShowsTab }[S.tab] || renderHome)();
  }
  const head = (title, back = true, extra = "") => `<div class="phead">${back ? `<button class="iconbtn" data-a="back" aria-label="رجوع">${ic("back", 24, 2)}</button>` : ""}<h2>${esc(title)}</h2>${extra}</div>`;
  const loginBtn = () => `<button class="btn btn-dark btn-sm" data-a="login" style="width:auto;padding:0 16px">${ic("user", 18)} دخول</button>`;

  /* ---------------- الرئيسية ---------------- */
  /* ---------------- الرئيسية: شُرفة كلها (إعلانات + الفعاليات) ---------------- */
  let promoT = null;
  const evShort = (e) => esc(((e && e.name) || "").split("—")[0].trim());
  function fallbackPromos() {
    return shownEvents().slice(0, 6).map((e) => ({ kind: "event", event_id: e.id, title: (e.name || "").split("—")[0].trim(), subtitle: e.date || e.location || e.summary || "", image: e.image, logo: e.logo, auto: true }));
  }
  function promoHTML(list) {
    S.promoList = list;
    if (!list.length) return "";
    return `<div class="promo${list.length === 1 ? " one" : ""}" id="promo"><div class="promo-track" id="promoTrack">${list.map((p, i) => {
      const e = evById(p.event_id) || {}, c = e.colors || { from: "#2A1E40", to: "#7B5BA7" };
      const im = p.image || (p.kind === "event" ? e.image : "") || "";
      const kick = p.kind === "event" ? (p.auto ? "فعالية" : "فعالية مميزة") : p.kind === "partner" ? "إعلان · " + evShort(e) : "إعلان";
      const cta = p.cta || (p.kind === "event" ? "افتح الفعالية" : p.kind === "partner" ? "شوف العرض" : "التفاصيل");
      return `<button class="promo-card${p.kind === "partner" ? " is-partner" : ""}" data-a="promo" data-i="${i}" style="--c1:${esc(c.from)};--c2:${esc(c.to)}" aria-label="${esc(p.title || "")}">
        ${im && p.kind !== "partner" ? `<span class="promo-bg" style="background-image:url('${esc(img(im))}')"></span>` : ""}<span class="promo-shade"></span>
        ${p.kind === "partner" && (p.logo || p.image) ? `<img class="promo-logo" src="${esc(img(p.logo || p.image))}" alt="" loading="lazy">` : ""}
        <span class="promo-kick">${esc(kick)}</span><b class="promo-t">${esc(p.title || "")}</b>${p.subtitle ? `<span class="promo-s">${esc(p.subtitle)}</span>` : ""}
        <span class="promo-cta">${esc(cta)} ${ic("fwd", 16, 2.2)}</span></button>`; }).join("")}</div>
      ${list.length > 1 ? `<div class="promo-dots">${list.map((_, i) => `<span class="${i ? "" : "on"}"></span>`).join("")}</div>` : ""}</div>`;
  }
  function startPromo() {
    clearInterval(promoT);
    const tr = $("#promoTrack"); if (!tr) return;
    const cards = [...tr.children], dots = [...document.querySelectorAll(".promo-dots span")];
    if (cards.length < 2) return;
    let idx = 0, pausedUntil = 0;
    const cur = () => { const r = tr.getBoundingClientRect(), mid = r.left + r.width / 2; let best = 0, d = 1e9; cards.forEach((c, i) => { const cr = c.getBoundingClientRect(), x = Math.abs(cr.left + cr.width / 2 - mid); if (x < d) { d = x; best = i; } }); return best; };
    tr.addEventListener("scroll", () => { idx = cur(); dots.forEach((d, i) => d.classList.toggle("on", i === idx)); }, { passive: true });
    ["pointerdown", "touchstart"].forEach((t) => tr.addEventListener(t, () => { pausedUntil = Date.now() + 8000; }, { passive: true }));
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    promoT = setInterval(() => {
      if (!document.body.contains(tr)) return clearInterval(promoT);
      const r = tr.getBoundingClientRect();
      if (document.visibilityState !== "visible" || Date.now() < pausedUntil || r.bottom < 0 || r.top > innerHeight) return;
      idx = (cur() + 1) % cards.length;
      const c = cards[idx], cr = c.getBoundingClientRect();
      tr.scrollBy({ left: cr.left + cr.width / 2 - (r.left + r.width / 2), behavior: "smooth" });
    }, 5000);
  }
  async function loadPromos() {
    try { const l = await A.rpc("list_promos"); S.promos = Array.isArray(l) ? l : []; } catch (e) { S.promos = S.promos || []; }
    return S.promos;
  }
  // بطاقة فعالية كبيرة: تفتح صفحة الفعالية الخاصة بها (صفحة الهبوط)، أو صفحتها في التطبيق إذا ما لها صفحة
  const hubEvCard = (e) => { const c = e.colors || {}, h = "";   // داخل التطبيق: الكرت يفتح صفحة الفعالية وخدماتها، مو صفحة الهبوط
    return `${h ? `<a class="hub-ev" href="${h}"` : `<button class="hub-ev" data-a="ev-open" data-id="${esc(e.id)}"`} style="--c1:${esc(c.from || "#2A1E40")};--c2:${esc(c.to || "#4A3870")}">
            <span class="hub-ev-img"${e.image ? ` style="background-image:url('${esc(img(e.image))}')"` : ""}></span><span class="hub-ev-shade"></span>
            ${statusChip(e.status)}
            <span class="hub-ev-b"><b>${esc((e.name || "").split("—")[0].trim())}</b>
              <span class="hub-ev-m">${e.location ? `<span>${ic("pin", 14)}${esc(e.location)}</span>` : ""}${e.date ? `<span>${ic("cal", 14)}${esc(e.date)}</span>` : ""}</span>
              <span class="hub-ev-go">${isTheater(e.id) ? "العروض والحجز" : "ادخل المهرجان"} ${ic("fwd", 16, 2.2)}</span></span>
          ${h ? "</a>" : "</button>"}`; };
  function renderHome() {
    // بدون فعالية في الرابط ← صفحة شُرفة العامة (الفعاليات المعلنة). داخل فعالية ← صفحة الفعالية مباشرة
    if (S.focusEv) return renderEventHome();
    return renderShurfaHome();
  }
  function renderShurfaHome() {
    const evs = shownEvents();
    const slides = [...new Set(evs.map((e) => e.image).filter(Boolean).map((u) => img(u)).concat(["../assets/img/events/sohar-festival.jpg", "../assets/img/events/oman-national-day-banner.jpg", "../assets/img/events/dhahirah-festival.jpg"]))].slice(0, 5);
    scr.innerHTML = `
      <div class="hx-greet">
        <div><span class="sub">${S.me ? greet() : "أهلًا بك في شُرفة"}</span><b>${S.me ? esc(firstName(myName())) : "وين وجهتك اليوم؟"}</b></div>
        ${S.me ? `<button class="avatar" data-a="go-tab" data-tab="account" aria-label="حسابي">${esc(firstName(myName()).charAt(0))}</button>` : `<button class="hx-login" data-a="login">${ic("user", 16)} دخول</button>`}
      </div>

      <section class="hx-hero" aria-label="اكتشف عُمان">
        <div class="hub-slides" aria-hidden="true">${slides.map((u, i) => `<span style="background-image:url('${esc(u)}');animation-delay:${i * 6}s;--n:${slides.length}"></span>`).join("")}</div>
        <video class="hub-video" autoplay muted loop playsinline preload="metadata" aria-hidden="true" poster="${esc(slides[0] || "")}"><source src="../assets/video/shurfa-hero.mp4" type="video/mp4"></video>
        <div class="hx-shade"></div>
        <div class="hx-in">
          <h1>اكتشف عُمان<br>من شُرفة</h1>
          <p>مهرجانات ومسرح وتجارب، كلها في مكان واحد.</p>
          <button class="hx-cta" data-a="hub-events">استكشف الفعاليات ${ic("fwd", 16, 2.2)}</button>
        </div>
      </section>

      ${isStaff() || isOrg() ? `<div class="pad" style="padding-top:14px"><button class="card row" data-a="go-tab" data-tab="work" style="gap:14px;background:var(--teal-soft);box-shadow:none"><span class="ico-tile" style="background:#fff;color:var(--teal-ink)">${ic(isStaff() ? "scan" : "chart", 22)}</span><span class="grow"><b>${isStaff() ? "واجهة الكشك" : "واجهة المنظم"}</b><span class="sub" style="display:block;color:var(--ink)">${isStaff() ? "امسح جوازات الزوار وأضف الأختام" : "امسح التذاكر والجوازات في فعاليتك"}</span></span>${ic("fwd", 18, 2)}</button></div>` : ""}
      ${S.me && S.me.shurfa_admin ? `<div class="pad" style="padding-top:14px"><button class="card row" data-a="go-tab" data-tab="admin" style="gap:14px;background:var(--purple-soft);box-shadow:none"><span class="ico-tile" style="background:#fff;color:var(--purple)">${ic("shield", 22)}</span><span class="grow"><b>إدارة شُرفة</b><span class="sub" style="display:block;color:var(--ink)">الفعاليات والمنظمون والمؤشرات</span></span>${ic("fwd", 18, 2)}</button></div>` : ""}

      <section class="hx-sec" id="hubEvents">
        <div class="hx-head"><h2>الفعاليات الحين</h2>${evs.length > 1 ? `<button class="linkbtn" data-a="go-tab" data-tab="events">عرض الكل</button>` : ""}</div>
        <div class="hx-rail">${evs.length ? evs.map(hubEvCard).join("") : `<div class="card flat sub" style="margin:0 16px">نجهّز فعاليات جديدة، ترقّبها قريبًا.</div>`}</div>
      </section>

      <section class="hx-sec">
        <button class="hx-about" data-a="hub-story">
          <img src="../assets/img/brand/monogram-160.png?v=2" alt="" width="44" height="44">
          <span class="grow"><b>عن شُرفة</b><span>نافذتك على فعاليات عُمان. اقرأ قصتنا</span></span>${ic("fwd", 18, 2)}
        </button>
      </section>

      <div class="sp"></div>`;
    const v = $(".hub-video");
    if (v) {
      const fail = () => { v.remove(); };
      v.addEventListener("error", fail, true);
      const src = v.querySelector("source"); if (src) src.addEventListener("error", fail);
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) v.removeAttribute("autoplay");
    }
  }

  /* ---------------- باقات شُرفة + عجلة الحظ + القسائم ---------------- */
  const BCAT = { family: "عائلي", food: "أكل وقهوة", fun: "ترفيه", experience: "تجارب", other: "أخرى" };
  const PKIND = { cinema: "سينما", cafe: "مقهى", restaurant: "مطعم", experience: "تجربة", service: "خدمة", other: "مزوّد" };
  const PKIC = { cinema: "ticket", cafe: "coffee", restaurant: "food", experience: "star", service: "gift", other: "gift" };
  const BCOL = { family: ["#E4573D", "#8E2A17"], food: ["#F5A623", "#9A5B00"], fun: ["#7B5BA7", "#3E2A63"], experience: ["#2CA6A4", "#14524F"], other: ["#4A3870", "#2A1E40"] };
  const WCOL = ["#7B5BA7", "#F5A623", "#2CA6A4", "#E4573D", "#4A3870", "#E7B04A", "#1E7C7A", "#B5462F"];
  const offPct = (b) => b.before > 0 ? Math.round((1 - (b.pay_mode === "full" ? b.price : b.after) / b.before) * 100) : 0;
  const bPrice = (b) => b.pay_mode === "full" ? b.price : b.after;
  const arDate = (iso) => { try { return new Date(iso).toLocaleDateString("ar-OM", { day: "numeric", month: "long" }); } catch (e) { return ""; } };
  async function loadMarket() {
    const [bl, wi] = await Promise.all([A.rpc("list_bundles").catch(() => []), (S.me ? A.urpc("wheel_info") : A.rpc("wheel_info")).catch(() => null)]);
    S.bundles = Array.isArray(bl) ? bl : []; S.wheel = wi;
  }
  function bundleCard(b) {
    const [c1, c2] = BCOL[b.category] || BCOL.other, off = offPct(b), pv = [...new Set(b.items.map((i) => i.provider))];
    return `<button class="bcard" data-a="sub" data-name="bundle" data-id="${esc(b.id)}" style="--c1:${c1};--c2:${c2}">
      <span class="bcard-art">${b.image ? `<span class="bcard-img" style="background-image:url('${esc(img(b.image))}')"></span>` : `<span class="bcard-ico">${bi(PKIC[(b.items[0] || {}).kind] || "gift")}</span>`}
        ${off > 0 ? `<span class="bcard-off">وفّر ${off}%</span>` : ""}
        <span class="bcard-logos">${b.items.slice(0, 4).map((i) => i.logo ? `<img src="${esc(img(i.logo))}" alt="">` : `<span>${esc(String(i.provider || "").trim().charAt(0))}</span>`).join("")}</span></span>
      <span class="b"><b>${esc(b.title)}</b><span class="sub">${esc(pv.join(" · "))}</span>
        <span class="bcard-price"><b>${fmtPrice(bPrice(b))}</b>${b.before > bPrice(b) ? `<s>${fmtPrice(b.before)}</s>` : ""}${b.left != null && b.left <= 20 ? `<span class="st st-warn">باقي ${b.left}</span>` : ""}</span></span></button>`;
  }
  function paintBundles() {
    const w = $("#bundlesWrap"); if (!w) return;
    const L = S.bundles || []; if (!L.length) { w.innerHTML = ""; return; }
    const cats = [...new Set(L.map((b) => b.category))], cur = cats.includes(S.bcat) ? S.bcat : "all";
    const list = cur === "all" ? L : L.filter((b) => b.category === cur);
    w.innerHTML = `<div class="pad between"><h3 class="sec-t">باقات شُرفة</h3><span class="sub">سينما · قهوة · مطاعم · تجارب</span></div>
      ${cats.length > 1 ? `<div class="chips-row hscroll" style="padding-top:10px">${["all", ...cats].map((k) => `<button class="chip${k === cur ? " on" : ""}" data-a="bcat" data-k="${k}">${k === "all" ? "الكل" : BCAT[k] || k}</button>`).join("")}</div>` : ""}
      <div class="hscroll" style="padding-top:10px">${list.map(bundleCard).join("")}</div><div class="sp"></div>`;
  }
  function paintWheelCard() {
    const w = $("#wheelWrap"); if (!w) return;
    const W = S.wheel; if (!W || (W.prizes || []).length < 2) { w.innerHTML = ""; return; }
    const n = W.prizes.length, seg = 360 / n;
    const cg = W.prizes.map((p, i) => `${p.color || WCOL[i % WCOL.length]} ${i * seg}deg ${(i + 1) * seg}deg`).join(",");
    w.innerHTML = `<div class="pad"><button class="wheel-card" data-a="sub" data-name="wheel">
        <span class="mini-wheel" style="background:conic-gradient(${cg})"><span></span></span>
        <span class="grow"><span class="wheel-kick">كل يوم لفّة</span><b>عجلة الحظ اليومية</b>
          <span class="sub">${W.spun ? (W.voucher ? `فزت اليوم بـ <b>${esc(W.label)}</b> · رجع بكرة` : "حظ أوفر اليوم · رجع بكرة ولف مرة ثانية") : "لف العجلة واربح قسائم من مزوّدينا"}</span></span>
        <span class="wheel-go">${W.spun ? ic("check", 18, 2.4) : "لف"}</span></button></div><div class="sp"></div>`;
  }
  function wheelSVG(P) {
    const n = P.length, seg = 360 / n, R = 140, C = 150, rad = (d) => (d - 90) * Math.PI / 180;
    const pt = (d, r) => `${(C + r * Math.cos(rad(d))).toFixed(2)},${(C + r * Math.sin(rad(d))).toFixed(2)}`;
    return `<svg viewBox="0 0 300 300" class="wheel-svg" aria-hidden="true"><g id="whRot">${P.map((p, i) => {
      const a0 = i * seg, a1 = a0 + seg, mid = a0 + seg / 2, col = p.color || WCOL[i % WCOL.length];
      const lab = (p.label || "").length > 16 ? p.label.slice(0, 15) + "…" : p.label;
      return `<path d="M${C},${C} L${pt(a0, R)} A${R},${R} 0 ${seg > 180 ? 1 : 0} 1 ${pt(a1, R)} Z" fill="${esc(col)}" stroke="#fff" stroke-width="2"/>
        ${mid > 90 && mid < 270 ? `<text transform="rotate(${mid + 180} ${C} ${C})" x="${C}" y="${C + R - 16}" text-anchor="middle" class="wh-t">${esc(lab)}</text>`
          : `<text transform="rotate(${mid} ${C} ${C})" x="${C}" y="${C - R + 24}" text-anchor="middle" class="wh-t">${esc(lab)}</text>`}`; }).join("")}
      <circle cx="${C}" cy="${C}" r="${R}" fill="none" stroke="#fff" stroke-width="6"/></g>
      <circle cx="${C}" cy="${C}" r="26" fill="#fff"/><circle cx="${C}" cy="${C}" r="18" fill="#2A1E40"/>
      <path d="M${C - 13},4 L${C + 13},4 L${C},34 Z" fill="#2A1E40" stroke="#fff" stroke-width="2.5"/></svg>`;
  }
  let whRot = 0;
  async function loadWheel() {
    const box = $("#whBody"); if (!box) return;
    await loadMarket();
    const W = S.wheel; if (!$("#whBody")) return;
    if (!W || (W.prizes || []).length < 2) { box.innerHTML = `<div class="empty card">${bi("gift")}<b>العجلة متوقفة حاليًا</b><span>نجهّز جوائز جديدة، رجع قريب.</span></div>`; return; }
    const n = W.prizes.length, seg = 360 / n, k = Math.max(0, W.prizes.findIndex((p) => p.id === W.prize_id));
    whRot = W.spun ? 360 - (k + 0.5) * seg : 0;
    box.innerHTML = `<div class="wheel-stage"><div class="wheel-wrap">${wheelSVG(W.prizes)}</div></div>
      <div id="whMsg" class="stack" style="gap:10px;text-align:center">${wheelMsg(W)}</div>
      <div class="card flat stack" style="gap:6px"><b style="font-size:14px">كيف تشتغل؟</b><span class="sub">لفّة وحدة لكل حساب في اليوم. إذا فزت تنزل لك قسيمة في «تذاكري»، تعرضها للمزوّد وتستفيد منها قبل انتهاء صلاحيتها.</span></div>`;
    const g = $("#whRot"); if (g) { g.style.transformOrigin = "150px 150px"; g.style.transform = `rotate(${whRot}deg)`; }
  }
  function wheelMsg(W) {
    if (!S.me) return `<button class="btn btn-cta" data-a="wheel-login">${ic("user", 18)} سجّل دخولك ولف العجلة</button>`;
    if (!W.spun) return `<button class="btn btn-cta" data-a="wheel-spin" id="whBtn">لف العجلة</button>`;
    return W.voucher ? `<div class="msg ok">فزت اليوم بـ <b>${esc(W.label)}</b> 🎉 قسيمتك في «تذاكري».</div><button class="btn btn-line" data-a="go-tab" data-tab="mine">افتح قسائمي</button><span class="sub">رجع بكرة ولف مرة ثانية.</span>`
      : `<div class="msg info">حظ أوفر اليوم. رجع بكرة ولف مرة ثانية 🤞</div>`;
  }
  async function spinWheel(b) {
    const W = S.wheel; if (!W) return;
    b.disabled = true; b.textContent = "…";
    let d;
    try { d = await A.urpc("spin_wheel"); }
    catch (e) { b.disabled = false; b.textContent = "لف العجلة"; if (e.code === "already_spun") { S.wheel = null; return loadWheel(); } return toast(errMsg(e), "err"); }
    const n = W.prizes.length, seg = 360 / n, k = Math.max(0, W.prizes.findIndex((p) => p.id === d.prize_id));
    const jitter = (Math.random() - 0.5) * seg * 0.6, target = 360 - (k + 0.5) * seg + jitter;
    whRot = whRot - (whRot % 360) + 360 * 6 + ((target % 360) + 360) % 360;
    const g = $("#whRot"); const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (g) { g.style.transition = reduce ? "none" : "transform 4.8s cubic-bezier(.12,.72,.1,1)"; g.style.transform = `rotate(${whRot}deg)`; }
    setTimeout(() => {
      Object.assign(W, { spun: true, prize_id: d.prize_id, label: d.label, voucher: d.voucher });
      const m = $("#whMsg"); if (m) m.innerHTML = wheelMsg(W);
      if (d.win) overlay({ k: "ok", icon: "b:gift", title: "مبروك! 🎉", body: `فزت بـ <b>${esc(d.label)}</b>${d.voucher && d.voucher.provider ? ` من <b>${esc(d.voucher.provider)}</b>` : ""}.<br>قسيمتك في «تذاكري»، صالحة لين ${arDate(d.voucher && d.voucher.expires_at)}.`,
        extra: `<button class="btn btn-cta" data-a="go-tab" data-tab="mine">افتح قسائمي</button>` });
      else overlay({ k: "gold", icon: "b:star", title: "حظ أوفر", body: "ما حالفك الحظ اليوم. رجع بكرة ولف مرة ثانية 🤞", auto: 5000 });
    }, reduce ? 300 : 5000);
  }
  async function loadBundle(id) {
    const box = $("#bnBody"); if (!box) return;
    if (!(S.bundles || []).some((b) => b.id === id)) await loadMarket();
    const b = (S.bundles || []).find((x) => x.id === id); if (!$("#bnBody")) return;
    if (!b) { box.innerHTML = `<div class="empty card">${bi("box")}<b>الباقة غير متاحة</b><span>ممكن خلصت أو انتهى وقتها.</span></div>`; return; }
    const [c1, c2] = BCOL[b.category] || BCOL.other, off = offPct(b), full = b.pay_mode === "full";
    box.innerHTML = `<div class="bn-hero" style="--c1:${c1};--c2:${c2}">${b.image ? `<span class="bcard-img" style="background-image:url('${esc(img(b.image))}')"></span><span class="promo-shade"></span>` : ""}
        <span class="promo-kick">${esc(BCAT[b.category] || "باقة")}${off > 0 ? ` · وفّر ${off}%` : ""}</span><b class="promo-t">${esc(b.title)}</b>${b.subtitle ? `<span class="promo-s">${esc(b.subtitle)}</span>` : ""}</div>
      <h3 class="sec-t">وش في الباقة؟</h3>
      <div class="card stack" style="gap:0;padding:6px 14px">${b.items.map((i) => `<div class="li" style="gap:12px">${logoTile({ name: i.provider, logo: i.logo }, 44)}
          <div class="grow"><b style="font-size:14.5px">${i.qty > 1 ? i.qty + " × " : ""}${esc(i.label)}</b><div class="sub">${esc(i.provider)} · ${PKIND[i.kind] || ""}${i.city ? " · " + esc(i.city) : ""}</div></div>
          ${full ? "" : `<span class="deal-price"><s>${omr(i.before * i.qty)}</s><b>${omr(i.after * i.qty)}</b></span>`}</div>`).join("")}</div>
      <div class="card stack" style="gap:8px">
        <div class="between"><span class="muted">قيمتها الأصلية</span><s>${fmtPrice(b.before)}</s></div>
        <div class="between"><b>${full ? "سعر الباقة" : "تدفع للمزوّدين"}</b><b style="font-size:20px;color:var(--purple)">${fmtPrice(bPrice(b))}</b></div>
        ${b.before > bPrice(b) ? `<div class="between"><span class="muted">توفيرك</span><b style="color:var(--teal-ink)">${fmtPrice(b.before - bPrice(b))}</b></div>` : ""}
        <div class="tags"><span class="st st-mute">صالحة ${b.valid_days} يوم من أخذها</span>${b.left != null ? `<span class="st st-warn">باقي ${b.left}</span>` : ""}${b.ends_at ? `<span class="st st-mute">العرض لين ${arDate(b.ends_at)}</span>` : ""}</div></div>
      ${full ? `<button class="btn btn-cta" disabled>${ic("lock", 18)} الدفع الإلكتروني قريبًا · ${fmtPrice(b.price)}</button><p class="sub" style="text-align:center">نفعّل الدفع داخل التطبيق قريب.</p>`
        : `<button class="btn btn-cta" data-a="bundle-take" data-id="${esc(b.id)}">خذ الباقة${b.before > b.after ? ` · وفّر ${fmtPrice(b.before - b.after)}` : ""}</button>
        <div class="card flat stack" style="gap:8px">${[["box", "خذ الباقة مجانًا من هنا"], ["ticket", "تنزل لك قسيمة لكل مزوّد في «تذاكري»"], ["gift", "اعرض القسيمة للمزوّد وادفع له مباشرة بالسعر بعد الخصم"]]
          .map(([i, t], n) => `<div class="row" style="gap:10px"><span class="ico-tile" style="width:34px;height:34px;background:var(--purple-soft);color:var(--purple)">${bi(i)}</span><span class="grow" style="font-size:13.5px"><b>${n + 1}.</b> ${t}</span></div>`).join("")}</div>`}`;
  }
  function voucherCard(v) {
    return `<div class="card stack ticket" style="gap:10px">
      <div class="between"><span class="row" style="gap:10px">${logoTile({ name: v.provider, logo: v.logo }, 40)}<span><b>${esc(v.provider || "")}</b><span class="sub" style="display:block">${v.source === "wheel" ? "من عجلة الحظ 🎡" : esc(v.bundle || "باقة شُرفة")}</span></span></span><span class="st st-ok">صالحة</span></div>
      <div class="row" style="gap:14px;align-items:center"><div class="tqr vqr" data-code="${esc(v.code)}"></div>
        <div class="stack grow" style="gap:6px"><b>${v.qty > 1 ? v.qty + " × " : ""}${esc(v.label)}</b>
          ${v.after != null && v.before != null && v.before > v.after ? `<span class="deal-price"><s>${omr(v.before * v.qty)}</s><b>${omr(v.after * v.qty)}</b></span>` : ""}
          <span class="pp-code" style="font-size:13px;letter-spacing:2px;color:var(--muted)">${esc(v.code)}</span>
          <span class="sub">اعرضها للمزوّد${v.after ? " وادفع له مباشرة" : ""} · صالحة لين ${arDate(v.expires_at)}</span></div></div></div>`;
  }

  /* ---------- موظف المزوّد: مسح القسائم ---------- */
  const isProvider = () => !!(S.myProviders && S.myProviders.length);
  function renderProvider(sw) {
    const L = S.myProviders || [];
    if (!S.work.prov || !L.find((p) => p.id === S.work.prov)) S.work.prov = L[0].id;
    const p = L.find((x) => x.id === S.work.prov);
    onVoucher = provVoucher;
    onScan = () => showRes("warn", "award", "هذا جواز رقمي", "هنا تمسح <b>قسائم شُرفة</b> بس. اطلب من الزائر يفتح «تذاكري» ويعرض القسيمة.", scanNextBtn(), 6000);
    scr.innerHTML = `<div class="ohead" style="background:linear-gradient(150deg,#1E7C7A,#14524F)">${sw}
        <div class="between"><div><div style="font-size:12.5px;opacity:.85">مزوّد في شُرفة · ${esc(firstName(myName()))}</div><h2>${esc(p.name)}</h2></div></div>
        ${L.length > 1 ? `<select data-c="prov-pick" aria-label="المزوّد">${L.map((x) => `<option value="${esc(x.id)}" ${x.id === p.id ? "selected" : ""}>${esc(x.name)}</option>`).join("")}</select>` : ""}</div>
      <div class="pad stack" style="padding-top:16px">
        ${scanUI("امسح قسيمة الزائر", "تحقق من القسيمة · استخدمها")}
        <div class="kpis3"><div><b class="num">${p.today_used || 0}</b><span>قسائم اليوم</span></div></div>
        <p class="sub" style="text-align:center">الزائر يعرض القسيمة من «تذاكري». تأكد من العنصر، واستلم منه السعر بعد الخصم، وبعدها اضغط «استخدم القسيمة».</p></div>`;
  }
  async function provVoucher(code) {
    try {
      const d = await A.urpc("provider_voucher", { p_provider: S.work.prov, p_code: code, p_use: false });
      showRes("ok", "b:gift", d.label, `${d.qty > 1 ? `الكمية: <b>${d.qty}</b><br>` : ""}${d.after != null && d.before != null ? `يدفع لك: <b>${fmtPrice(d.after * d.qty)}</b>${d.before > d.after ? ` بدل ${fmtPrice(d.before * d.qty)}` : ""}<br>` : ""}${d.name ? `الزائر: <b>${esc(d.name)}</b><br>` : ""}<span class="sub">${d.source === "wheel" ? "جائزة من عجلة الحظ" : "من باقات شُرفة"}</span>`,
        `<button class="btn btn-cta" data-a="v-use" data-code="${esc(d.code)}">استخدم القسيمة</button>`);
    } catch (e) { showRes("err", "x", errMsg(e), e.code === "voucher_other_provider" ? "اطلب من الزائر يستخدمها عند المزوّد المكتوب اسمه فيها." : "", scanNextBtn(), 7000); }
  }

  /* ---------- تبويب «العروض» للفعاليات المسرحية ---------- */
  async function renderShowsTab() {
    const ev = evById(EV) || {}, nm = esc((ev.name || "").split("—")[0].trim());
    scr.innerHTML = `${head("العروض", false)}<div class="pad stack" id="shTab"><div class="skel"></div><div class="skel"></div></div><div class="sp"></div>`;
    S.evShows = null; const L = await loadEvShows(); const box = $("#shTab"); if (!box) return;
    if (!L.length) { box.innerHTML = `<div class="empty card">${bi("ticket")}<b>العروض تُعلن قريبًا</b><span>جدول عروض ${nm} ينزل هنا أول ما تعلنه إدارة المهرجان.</span></div>`; return; }
    const days = [...new Set(L.map((x) => x.date || ""))];
    box.innerHTML = `<p class="sub">${nm} · احجز مقعدك، وتذكرتك تنحفظ في «تذاكري».</p>` + days.map((d) => `<h3 class="sec-t" style="margin-top:6px">${d ? esc(arDay(d)) : "مواعيد تُعلن"}</h3>` +
      L.filter((x) => (x.date || "") === d).map((x) => `<button class="card row show-row" data-a="sub" data-name="show" data-id="${esc(x.id)}">
        <span class="sr-poster">${x.poster ? `<img src="${esc(img(x.poster))}" alt="" loading="lazy">` : bi("ticket")}</span>
        <span class="grow stack" style="gap:3px;text-align:right"><b style="font-size:15.5px">${esc(x.title)}</b>${x.troupe ? `<span class="sub">${esc(x.troupe)}</span>` : ""}
          <span class="sub" style="color:var(--ink)">${x.time ? esc(arTime(x.time)) : "الوقت يُعلن"}${x.venue ? " · " + esc(x.venue) : ""}</span>
          <span class="row" style="gap:6px;flex-wrap:wrap">${x.status !== "scheduled" ? `<span class="st ${SH_ST[x.status][1]}">${SH_ST[x.status][0]}</span>` : x.booking ? (x.left === 0 ? '<span class="st st-mute">اكتملت المقاعد</span>' : `<span class="st st-ok">الحجز متاح${x.left != null && x.left <= 20 ? " · باقي " + x.left : ""}</span>`) : '<span class="st st-mute">الحجز قريبًا</span>'}</span></span>
        ${ic("fwd", 16, 2)}</button>`).join("")).join("");
  }

  /* ---------- عروض الفعالية في التطبيق ---------- */
  async function loadEvShows() {
    if (S.evShows && S.evShows.ev === EV) return S.evShows.list;
    let l = []; try { l = await A.rpc("list_event_shows", { p_event: EV }); } catch (e) { l = []; }
    S.evShows = { ev: EV, list: Array.isArray(l) ? l : [] }; return S.evShows.list;
  }
  function paintEvShows() {
    const w = $("#showsWrap"); if (!w) return;
    const L = (S.evShows && S.evShows.list) || []; if (!L.length) { w.innerHTML = ""; return; }
    w.innerHTML = `<div class="pad between"><h3 class="sec-t">العروض</h3><span class="sub">${L.length} ${L.length === 1 ? "عرض" : L.length === 2 ? "عرضان" : L.length <= 10 ? "عروض" : "عرضًا"}</span></div>
      <div class="hscroll" style="padding-top:10px">${L.map((x) => `<button class="show-card" data-a="sub" data-name="show" data-id="${esc(x.id)}">
          <span class="show-poster">${x.poster ? `<img src="${esc(img(x.poster))}" alt="" loading="lazy">` : `<span class="show-ph">${bi("ticket")}</span>`}
            ${x.status !== "scheduled" ? `<span class="st ${SH_ST[x.status][1]} show-st">${SH_ST[x.status][0]}</span>` : x.kind !== "show" ? `<span class="st st-glass show-st">${esc(SH_KIND[x.kind])}</span>` : ""}</span>
          <b>${esc(x.title)}</b><span class="sub">${x.date ? esc(arDay(x.date)) : "الموعد يُعلن"}${x.time ? " · " + esc(arTime(x.time)) : ""}</span></button>`).join("")}</div><div class="sp"></div>`;
  }

  /* ---------------- صفحة الفعالية ---------------- */
  /* بطاقات متحركة في صفحة الفعالية: الفعالية أولًا، بعدها إعلانات الشركاء (من الإدارة) وشركاء الفعالية */
  function paintEvAds(ev) {
    const tr = $("#promoTrack"), dots = $("#evcDots"); if (!tr || !dots || tr.dataset.ads) return;
    const c = ev.colors || { from: "#2A1E40", to: "#7B5BA7" };
    const ads = (S.promos || []).filter((p) => p.event_id === EV && p.kind !== "event");
    S.promoList = ads;
    const seen = new Set(ads.map((p) => String(p.title || "").trim()));
    const parts = (S.stalls || []).filter((x) => !seen.has(String(x.name || "").trim())).slice(0, 8);
    const slide = (inner, attrs, bg) => `<button class="hero evx-slide evx-ad" ${attrs} style="background:${bg}">${inner}</button>`;
    const html = ads.map((p, i) => slide(`${p.image ? `<span class="bg" style="background-image:url('${esc(img(p.image))}');opacity:.35"></span>` : ""}
        <span class="between">${p.logo || (p.kind === "partner" && p.image) ? `<img class="logo" src="${esc(img(p.logo || p.image))}" alt="">` : "<span></span>"}<span class="st st-glass">إعلان</span></span>
        <h3>${esc(p.title || "")}</h3>${p.subtitle ? `<span class="evx-s">${esc(p.subtitle)}</span>` : ""}
        <span class="evx-cta">${esc(p.cta || "شوف العرض")} ${ic("fwd", 16, 2.2)}</span>`, `data-a="promo" data-i="${i}"`, `linear-gradient(150deg,${esc(c.from)},${esc(c.to)})`)).join("")
      + parts.map((x, i) => { const k = ["#7B5BA7,#3E2A63", "#E4573D,#8E2A17", "#2CA6A4,#14524F", "#F5A623,#9A5B00"][i % 4].split(",");
        const deal = x.offer || x.deal_text || x.reward1 || "";
        return slide(`<span class="between">${logoTile(x, 52)}<span class="st st-glass">شريك الفعالية</span></span>
          <h3>${esc(x.name || "")}</h3>${x.description ? `<span class="evx-s">${esc(String(x.description).slice(0, 90))}</span>` : ""}
          ${deal ? `<span class="evx-deal">${ic("gift", 16)} ${esc(deal)}</span>` : ""}
          <span class="evx-cta">اعرف أكثر ${ic("fwd", 16, 2.2)}</span>`, `data-a="sub" data-name="stall" data-id="${esc(x.id)}"`, `linear-gradient(150deg,${k[0]},${k[1]})`); }).join("");
    if (!html) return;
    tr.dataset.ads = "1";
    tr.insertAdjacentHTML("beforeend", html);
    const n = tr.children.length;
    dots.innerHTML = Array.from({ length: n }, (_, i) => `<span class="${i ? "" : "on"}"></span>`).join(""); dots.hidden = false;
    $("#evc").classList.add("many");
    startPromo();
  }
  function renderEventHome() {
    const ev = evById(EV) || {};
    const c = ev.colors || { from: "#2A1E40", to: "#4A3870" };
    const others = shownEvents().filter((e) => e.id !== EV);
    const prog = (ev.page && ev.page.program && ev.page.program.items) || [];
    const ref = myPassRef();
    const services = [];
    const photo = ev.image ? img(ev.image) : "";
    const pIcon = (p) => /users/.test(p.icon || "") ? "users" : /sweet/.test(p.icon || "") ? "sweet" : /coffee/.test(p.icon || "") ? "coffee" : "food";
    featList(ev).forEach((k) => services.push(feat(k, ev, true)));
    prog.filter((p) => p.link && !/(^|\/)app\/(index\.html)?(\?|$)/.test(p.link.href)).forEach((p) => services.push({ t: p.title, d: p.desc, main: pIcon(p), deco: ["game", "star", "gift"],
      c1: p.color || "#3D8BE0", c2: "#16306E", badge: (p.rows && p.rows[0] && p.rows[0][1]) || "", href: img(p.link.href), cta: p.link.label }));
    prog.filter((p) => !p.link).forEach((p) => services.push({ t: p.title, d: p.desc, main: pIcon(p), deco: ["spark", "gift", "star"],
      c1: p.color || "#A63FB0", c2: "#4B1A55", badge: p.note && /جوائز/.test(p.note) ? "جوائز" : "", a: `data-a="sub" data-name="program" data-title="${esc(p.title)}"`, cta: "التفاصيل" }));

    let passCard;
    if (!ref) passCard = `<button class="card row" data-a="buy" style="gap:14px;border:1.5px solid var(--purple)"><span class="ico-tile" style="background:var(--purple-soft);color:var(--purple)">${ic("award", 22)}</span>
        <span class="grow"><b>احصل على جوازك الرقمي</b><span class="sub" style="display:block">${isOffers() ? "خصم وباقات من كل كشك مشارك" : "اجمع أختام الأكشاك واحصل على مكافآتها"}${price() ? " · " + fmtPrice(price()) : ""}</span></span>${ic("fwd", 18, 2)}</button>`;
    else if (ref.status === "pending_payment") passCard = `<button class="card row" data-a="go-tab" data-tab="pass" style="gap:14px;background:var(--warn-soft);box-shadow:none"><span class="ico-tile" style="background:#fff;color:var(--warn)">${ic("clock", 22)}</span>
        <span class="grow"><b>جوازك بانتظار الدفع</b><span class="sub" style="display:block;color:var(--ink)">ادفع ${fmtPrice(price())} لدى منصة المنظمين واعرض رمزك</span></span>${ic("fwd", 18, 2)}</button>`;
    else passCard = `<button class="card row" data-a="go-tab" data-tab="pass" id="homePass" style="gap:14px"><span class="ico-tile" style="background:var(--purple-soft);color:var(--purple)">${ic("award", 22)}</span><span class="grow"><span class="skel" style="display:block;min-height:40px"></span></span></button>`;

    const hasSafety = featList(ev).includes("safety"), nB = (S.bands || []).length;
    const lostCard = hasSafety ? `<div class="pad"><button class="card row lost-card" data-a="lost-child" style="gap:14px">
        <span class="ico-tile" style="background:#fff;color:#C2412A">${bi("band")}</span>
        <span class="grow"><b>أبلغ عن فقدان طفل</b><span class="sub" style="display:block;color:var(--ink)">${!S.me ? "سجّل دخولك وأضف سوار طفلك عشان تقدر تبلّغ" : nB ? "سجّل البلاغ على سوار طفلك، ويظهر لفريق التنظيم أول ما يمسحه" : "ما عندك أساور مسجّلة: أضف سوار طفلك بالمسح أو برقمه"}</span></span>${ic("fwd", 18, 2)}</button></div><div class="sp"></div>` : "";
    scr.innerHTML = `
      ${head(evShort(ev) ? (ev.name || "").split("—")[0].trim() : "الفعالية", true, S.me ? `<button class="avatar" data-a="go-tab" data-tab="account" aria-label="حسابي" style="margin-inline-start:auto">${esc(firstName(myName()).charAt(0))}</button>` : `<span style="margin-inline-start:auto">${loginBtn()}</span>`)}
      <div class="evx" id="evc"><div class="evx-track" id="promoTrack"><section class="hero evx-slide" style="background:linear-gradient(150deg,${esc(c.from)},${esc(c.to)})">
        ${ev.image ? `<div class="bg" style="background-image:url('${esc(img(ev.image))}')"></div>` : ""}
        <div class="between">${ev.logo ? `<img class="logo" src="${esc(img(ev.logo))}" alt="">` : "<span></span>"}${canSell() ? '<span class="st st-glass">الجواز الرقمي متاح</span>' : statusChip(ev.status)}</div>
        <h3>${esc((ev.name || "").split("—")[0].trim())}</h3>
        <div class="meta">${ev.date ? `<span class="row" style="gap:6px">${ic("cal", 16)}${esc(ev.date)}</span>` : ""}
          ${ev.hours || (ev.db && ev.db.location) ? `${ev.hours ? `<span class="row" style="gap:6px">${ic("clock", 16)}${esc(ev.hours)}</span>` : ""}${ev.location ? `<span class="row" style="gap:6px">${ic("pin", 16)}${esc(ev.location)}</span>` : ""}`
            : ev.page && ev.page.facts ? ev.page.facts.slice(1, 3).map((f) => `<span class="row" style="gap:6px">${ic(f.icon === "i-pin" ? "pin" : "clock", 16)}${esc(f.text)}</span>`).join("") : ""}</div>
        ${ref && ref.status === "active" ? `<button class="btn btn-soft" data-a="go-tab" data-tab="pass" style="margin-top:4px">${ic("qr", 20)} اعرض جوازي للكشك</button>`
          : isTheater() ? `<button class="btn btn-soft" data-a="go-tab" data-tab="shows" style="margin-top:4px">${bi("ticket")} جدول العروض واحجز مقعدك</button>` : `<button class="btn btn-soft" data-a="sub" data-name="event" data-id="${esc(EV)}" style="margin-top:4px">تفاصيل الفعالية وخدماتها</button>`}
      </section></div><div class="promo-dots" id="evcDots" hidden></div></div>
      <div class="sp"></div>
      ${canSell() || ref ? `<div class="pad">${passCard}</div><div class="sp"></div>` : ""}
      ${lostCard}
      <div id="showsWrap"></div>
      <div id="railWrap"></div>
      ${services.length ? `<div class="pad"><h3 class="sec-t">خدمات الفعالية</h3></div>
      <div class="hscroll" style="padding-top:10px">${services.map((s) => `${s.href ? `<a class="svc" href="${esc(s.href)}">` : `<button class="svc" ${s.a}>`}
        <span class="art svc-art" style="--c1:${esc(s.c1)};--c2:${esc(s.c2)};${photo ? `--photo:url('${esc(photo)}')` : ""}">
          <span class="svc-pattern"></span>
          ${s.deco.map((d, i) => `<span class="svc-deco d${i + 1}">${bi(d)}</span>`).join("")}
          <span class="svc-main">${bi(s.main)}</span>
          ${s.badge ? `<span class="svc-badge">${esc(s.badge)}</span>` : ""}
        </span>
        <span class="b"><b style="font-size:16px">${esc(s.t)}</b><span class="sub" style="line-height:1.6">${esc(s.d || "")}</span><span class="svc-cta" style="--c1:${esc(s.c1)}">${esc(s.cta)} ${ic("fwd", 16, 2.2)}</span></span>
        ${s.href ? "</a>" : "</button>"}`).join("")}</div><div class="sp"></div>` : ""}
      ${others.length ? `<div class="pad between"><h3 class="sec-t">فعاليات أخرى في شُرفة</h3><button class="linkbtn" data-a="go-tab" data-tab="events">الكل</button></div>
      <div class="hscroll" style="padding-top:8px">${others.map((e) => eventCard(e, false, true)).join("")}</div><div class="sp"></div>` : ""}`;

    loadEvShows().then(paintEvShows);
    Promise.all([loadPromos(), loadStalls()]).then(() => paintEvAds(ev));
    loadStalls().then(() => {
      const w = $("#railWrap"); if (!w) return;
      const list = S.stalls || [];
      w.innerHTML = list.length ? `<div class="pad between"><h3 class="sec-t">شركاء الفعالية</h3><button class="linkbtn" data-a="pass-tab" data-k="offers">العروض</button></div>${railHTML(list)}<div class="sp"></div>` : "";
      if (list.length) startRail();
    });
    if (ref && ref.status === "active") {
      loadPass().then(() => {
        const p = S.pass, el = $("#homePass .grow"); if (!el || !p || !p.ok) return;
        if (isOffers()) {
          const L = S.passOffers || [], used = L.filter((o) => o.state === "used").length;
          el.innerHTML = `<span class="between"><b>جوازي الرقمي</b><b class="num" style="color:var(--purple)">${L.length - used} ${L.length - used === 1 ? "عرض متاح" : "عروض متاحة"}</b></span>
            <span class="sub" style="display:block;margin-top:4px">${used ? `استخدمت ${used} من ${L.length} · ` : ""}اعرض رمزك عند الطلب لخصم الكشك</span>`;
          return;
        }
        const ready = (p.cards || []).filter((c) => A.cardState(c).done >= c.required).length;
        el.innerHTML = `<span class="between"><b>جوازي الرقمي</b><b class="num" style="color:var(--purple)">${p.visits} ${p.visits === 1 ? "زيارة" : "زيارات"}</b></span>
          <span class="sub" style="display:block;margin-top:4px">${p.cards.length ? `${plural(p.cards.length, "بطاقة واحدة", "بطاقتان", "بطاقات", "بطاقة")}${ready ? ` · ${ready} مكافأة بانتظارك` : ""}` : "اعرض رمزك عند أول كشك لتبدأ"}</span>`;
      });
    }
  }

  /* ---------- شريط شعارات الشركاء (يتحرك تلقائيًا ويمكن سحبه) ---------- */
  const initials = (n) => String(n || "").trim().charAt(0);   // حرف واحد: الحروف العربية تتصل لو جمعناها
  const logoTile = (s, size = 64) => s.logo
    ? `<img src="${esc(s.logo)}" alt="" loading="lazy" style="width:${size}px;height:${size}px;border-radius:${size / 4}px;object-fit:cover;background:#fff">`
    : `<span style="width:${size}px;height:${size}px;border-radius:${size / 4}px;display:flex;align-items:center;justify-content:center;background:var(--gold-soft);color:var(--gold-ink);font-weight:700;font-size:${size / 3}px">${esc(initials(s.name))}</span>`;
  function railHTML(list) {
    let items = list.slice();
    while (items.length < 8) items = items.concat(list);
    const one = items.map((s) => `<button class="rail-item" data-a="sub" data-name="stall" data-id="${esc(s.id)}" aria-label="${esc(s.name)}">${logoTile(s)}<span>${esc(s.name)}</span></button>`).join("");
    return `<div class="rail" id="rail" dir="ltr"><div class="rail-track">${one}${one}</div></div>`;
  }
  function startRail() {
    const rail = $("#rail"); if (!rail) return;
    let pausedUntil = 0, dragging = false, startX = 0, startLeft = 0, moved = 0, acc = 0;
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const half = () => rail.firstElementChild.scrollWidth / 2;
    const step = () => {
      if (!document.body.contains(rail)) return;
      if (!reduce && !dragging && Date.now() > pausedUntil) {
        acc += 0.5; const px = Math.floor(acc); acc -= px;      // حركة هادئة
        rail.scrollLeft += px;
      }
      if (rail.scrollLeft >= half()) rail.scrollLeft -= half();
      if (rail.scrollLeft <= 0 && half() > 0) rail.scrollLeft += half();
      railRAF = requestAnimationFrame(step);
    };
    const pause = () => { pausedUntil = Date.now() + 2500; };
    rail.addEventListener("touchstart", pause, { passive: true });
    rail.addEventListener("wheel", pause, { passive: true });
    rail.addEventListener("scroll", () => { if (dragging) pause(); }, { passive: true });
    rail.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") { pause(); return; } dragging = true; moved = 0; startX = e.clientX; startLeft = rail.scrollLeft; rail.classList.add("drag"); });
    window.addEventListener("pointermove", (e) => { if (!dragging) return; const dx = e.clientX - startX; moved = Math.max(moved, Math.abs(dx)); rail.scrollLeft = startLeft - dx; });
    window.addEventListener("pointerup", () => { if (!dragging) return; dragging = false; pause(); rail.classList.remove("drag"); });
    rail.addEventListener("click", (e) => { if (moved > 6) { e.stopPropagation(); e.preventDefault(); moved = 0; } }, true);
    rail.scrollLeft = 1;
    railRAF = requestAnimationFrame(step);
  }

  const eventCard = (e, full, open) => `<button class="evc${full ? " full" : ""}" ${open ? `data-a="ev-open"` : `data-a="sub" data-name="event"`} data-id="${esc(e.id)}">
    <span class="img" style="background-image:url('${esc(img(e.image))}');background-color:${esc((e.colors || {}).from || "#2A1E40")};background-position:${esc(e.imagePosition || "center")}">${statusChip(e.status)}</span>
    <span class="b"><b style="font-size:15px">${esc(e.name)}</b>
      <span class="sub row" style="gap:6px">${ic("pin", 14)}${esc(e.location || "")}</span>
      <span class="sub row" style="gap:6px">${ic("cal", 14)}${esc(e.date || e.dateNote || "يُعلن قريبًا")}</span></span></button>`;

  function offersHTML(list) {
    return list.map((s) => `<button class="card row" data-a="sub" data-name="stall" data-id="${esc(s.id)}" style="gap:12px">${logoTile(s, 44)}
      <span class="grow"><b>${esc(s.name)}</b><span class="sub" style="display:block">${esc(isOffers() ? s.reward1 : A.offerText(s))}</span></span>${ic("fwd", 16, 2)}</button>`).join("");
  }
  /* عروض جواز الفعالية مع حالة كل عرض للزائر */
  const OFFER_ST = { used: ["استخدمته", "st-mute"], pending: ["بانتظار تأكيدك", "st-warn"] };
  const OFFER_HOW = `<div class="card flat row" style="gap:10px;align-items:flex-start">${ic("qr", 20)}<span class="grow sub" style="color:var(--ink);line-height:1.7">عند الطلب: اعرض رمزك للكشك ← يطبّق لك الخصم أو الباقة اللي تختارها ← تدفع للكشك مباشرة بالسعر بعد الخصم. <b>لكل كشك مرة وحدة.</b></span></div>`;
  function passOffersHTML(list, own = true) {
    return OFFER_HOW + `<div class="offer-list">` + list.map((o) => { const st = OFFER_ST[o.state]; return `<div class="card offer-item${o.state === "used" ? " is-used" : ""}">
      <div class="row" style="gap:12px">${logoTile(o, 44)}<span class="grow"><b>${esc(o.name)}</b>${o.description ? `<span class="sub" style="display:block">${esc(o.description).slice(0, 90)}</span>` : ""}</span>
      ${!own ? "" : st ? `<span class="st ${st[1]}">${st[0]}</span>` : '<span class="st st-ok">متاح</span>'}</div>
      ${o.state === "used" ? `<span class="sub">استخدمت: <b>${esc(o.used_label || o.offer)}</b>${o.used_at ? " · " + esc(dayTime(o.used_at)) : ""}</span>` : dealHTML(o.deal, { fallback: o.offer })}</div>`; }).join("") + `</div>`;
  }

  async function loadPass() {
    try { S.pass = await A.urpc("my_pass", { p_event: EV }); }
    catch (e) { if (e.code === "not_signed_in") return signedOut(); S.pass = null; }
    if (isOffers() && S.pass && S.pass.ok) { try { S.passOffers = await A.urpc("pass_offers", { p_event: EV }); } catch (e) { S.passOffers = S.passOffers || []; } }
    // تحديث حالة الجواز في الذاكرة (بعد تفعيله من المنظم)
    const ref = myPassRef(); if (ref && S.pass && S.pass.status) ref.status = S.pass.status;
  }
  async function loadGames() {
    try { S.games = await A.rpc("list_games", { p_event: EV }); } catch (e) { S.games = S.games || []; }
    return S.games;
  }
  async function loadTickets() {
    if (!S.me) { S.tickets = []; return S.tickets; }
    try { S.tickets = await A.urpc("my_tickets", { p_event: EV }); } catch (e) { S.tickets = S.tickets || []; }
    return S.tickets;
  }
  async function loadStalls() {
    try { S.stalls = await A.rpc("list_stalls", { p_event: EV }); } catch (e) { S.stalls = S.stalls || []; }
  }

  /* ---------- خدمات الفعالية: التذاكر · الباقات · الجواز · سوار الأمان ---------- */
  /* نوع الفعالية: «مسرحية» (عروض وحجز مقاعد) أو مهرجان خدمات (جواز، ألعاب، باقات، سوار)
     يُحدَّد من data.js: page.kind = "theater" أو وجود "shows" في page.services */
  const evSvc = (id = EV) => { const e = evById(id) || {}; return (e.page && e.page.services) || []; };
  const isTheater = (id = EV) => { const e = evById(id) || {}; return !!(e.page && (e.page.kind === "theater" || (e.page.services || []).includes("shows"))); };
  const hasSvc = (k, id = EV) => { if (isTheater(id)) return k === "shows"; const l = evSvc(id); return l.length ? l.includes(k) : k === "passport"; };
  const featList = (e) => { const l = (e && e.page && e.page.services) || []; return l.length ? l.filter((k) => ["tickets", "packages", "passport", "safety"].includes(k)) : ["passport"]; };
  function feat(k, e, cur) {
    const F = {
      tickets: { t: "تذاكر الألعاب", d: "احجز تذاكر دخول الألعاب والأنشطة واحتفظ بها في جوالك، وتُمسح عند الدخول.", main: "ticket", deco: ["star", "calendar", "spark"], c1: "#F5A623", c2: "#9A5B00",
        soon: cur ? !(S.games || []).length : false, go: "games", cta: cur && (S.tickets || []).length ? "تذاكري" : "احجز تذكرتك",
        badge: cur && (S.games || []).length ? (Math.max(0, ...S.games.map((g) => g.door_baisa > g.price_baisa ? Math.round((1 - g.price_baisa / g.door_baisa) * 100) : 0)) ? "خصم حتى " + Math.max(...S.games.map((g) => g.door_baisa > g.price_baisa ? Math.round((1 - g.price_baisa / g.door_baisa) * 100) : 0)) + "%" : Math.min(...S.games.map((g) => g.price_baisa)) ? "من " + fmtPrice(Math.min(...S.games.map((g) => g.price_baisa))) : "مجانًا") : "" },
      packages: { t: "الباقات", d: isOffers(e.id) ? "باقة الفرد والعائلة والربع من أكثر من كشك، أو كوّن باقتك بنفسك." : e.page && e.page.packages ? "باقات من الأكشاك المشاركة تناسب ميزانيتك." : "باقات تجمع الدخول والوجبات والأنشطة بسعر أوفر.", main: "box", deco: ["food", "coffee", "sweet"], c1: "#E4573D", c2: "#8E2A17",
        soon: !(e.page && e.page.packages) && !isOffers(e.id), badge: "وفّر أكثر", go: "packages", cta: "تصفّح الباقات" },
      passport: { t: "الجواز الرقمي", d: isOffers(e.id) ? "خصومات وباقات من كل كشك مشارك، وتدفع للكشك مباشرة بالسعر بعد الخصم." : "بطاقة ولاء لكل كشك: اجمع الأختام واحصل على المكافآت.", main: "passport", deco: ["stamp", "gift", "star"], c1: "#7B5BA7", c2: "#3E2A63",
        badge: cur && canSell() ? (price() ? fmtPrice(price()) : "مجانًا") : "", go: "pass", cta: cur && myPassRef() ? "افتح جوازي" : "احصل على الجواز" },
      safety: { t: "سوار الأمان", d: "سوار برمز QR مرتبط بحسابك، يصلك إشعار فوري إذا مسحه فريق التنظيم.", main: "band", deco: ["shield", "bell", "lock"], c1: "#2CA6A4", c2: "#14524F",
        badge: e.band_price != null ? (e.band_price ? fmtPrice(e.band_price) : "مجانًا") : "للأطفال", go: "bands", cta: (S.bands || []).length ? "أساوري" : e.band_price != null ? "اطلب سوار طفلك" : "فعّل سوار طفلك" }
    }[k];
    if (F.soon) { F.badge = "قريبًا"; F.cta = "التفاصيل"; F.go = "soon"; }
    if (!cur && k === "tickets") F.badge = "";
    F.key = k;
    F.a = !cur ? `data-a="ev-go" data-id="${esc(e.id)}" data-go="${F.go}" data-k="${k}"` : F.go === "pass" ? 'data-a="go-tab" data-tab="pass"' : `data-a="sub" data-name="${F.go}" data-id="${k}"`;
    return F;
  }
  const SOON = {
    tickets: ["تذاكر الألعاب", "ticket", "#F5A623", ["اختر اللعبة وعدد التذاكر من التطبيق", "ادفع لمشغّل اللعبة وتتفعّل تذكرتك برمز QR", "اعرضها عند دخول اللعبة ليمسحها مشغّلها"]],
    packages: ["الباقات", "box", "#E4573D", ["اختر باقة جاهزة (عائلة، أصدقاء) أو كوّن باقتك", "ادفع مرة واحدة وتصلك قسيمة لكل مكوّن", "اعرض القسيمة عند الكشك أو البوابة"]]
  };

  /* ---------------- جوازي ---------------- */
  /* ---------- الجواز: بادج تفاعلي ثلاثي الأبعاد (يتحرك مع الجوال واللمس) ----------
     الوجه: الرمز والاسم. الظهر: خصومات الشركاء بجوازك */
  const BD_IC = {
    boat: '<path d="M4 17h16l-2.5 3.5h-11z"/><path d="M12 3v12M12 4l6 10h-6M12 6l-5 8h5"/>',
    dagger: '<path d="M12 2v3M9.5 5h5M12 5c0 6 4 8 1.5 13.5-.8 1.7-2.7 2.3-3.9 1.1"/><path d="M10 8.5c1.2 2.8 1.7 5.2.9 7.6"/>',
    fort: '<path d="M5 21V8h2V6h2v2h2V6h2v2h2V6h2v2h2v13z"/><path d="M10 21v-4a2 2 0 0 1 4 0v4"/>',
    palm: '<path d="M12 21v-9"/><path d="M12 12c-2-3-5-3.5-7.5-2.5M12 12c2-3 5-3.5 7.5-2.5M12 12c-1.2-3.5-.5-6.5 1.5-8.5M12 12c-3.5-1-6 .5-7 3M12 12c3.5-1 6 .5 7 3"/>'
  };
  const bdIcon = (k) => `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${BD_IC[k]}</svg>`;
  function passBadge(o) {
    return `<div class="bd3" id="bd3">
      <span class="bd-strap" aria-hidden="true"></span><span class="bd-clip" aria-hidden="true"></span>
      <div class="bd-card" id="bdCard">
        <div class="bd-face bd-front">
          <span class="bd-slot" aria-hidden="true"></span>
          <span class="bd-logo"><img src="../assets/img/brand/shurfah-word-deep.svg?v=1" alt="شُرفة"></span>
          <span class="bd-ev">${o.ev}</span>
          <div class="bd-qr${o.locked ? " is-locked" : ""}" ${o.locked ? "" : 'id="ppQr"'}>${o.locked ? `<span class="bd-lock">${ic("lock", 34)}<b>جوازك هنا</b></span>` : ""}</div>
          <span class="bd-perf" aria-hidden="true"></span>
          <b class="bd-name">${o.name}</b>
          <span class="bd-code">${o.code}</span>
          <span class="bd-icons" aria-hidden="true"><i style="--b:#2CA6A4">${bdIcon("palm")}</i><i style="--b:#F6F4F0;--f:#E4573D">${bdIcon("fort")}</i><i style="--b:#2A1E40;--f:#F5A623">${bdIcon("dagger")}</i><i style="--b:#7B5BA7">${bdIcon("boat")}</i></span>
          ${o.chip ? `<span class="bd-chip">${o.chip}</span>` : ""}
          <span class="bd-shine" aria-hidden="true"></span>
        </div>
        <div class="bd-face bd-back"><b class="bd-back-t">${ic("gift", 18)} خصومات الشركاء بجوازك</b><div class="bd-back-l" id="bdBack"><div class="skel" style="height:40px"></div></div><span class="bd-shine" aria-hidden="true"></span></div>
      </div>
    </div>
    <button type="button" class="bd-flip" data-a="bd-flip">${ic("undo", 16)} <span>اقلب الجواز: خصومات الشركاء</span></button>`;
  }
  function paintBadgeBack(list) {
    const el = $("#bdBack"); if (!el) return;
    el.innerHTML = list.length ? list.slice(0, 6).map((o) => `<div class="bd-off${o.used ? " used" : ""}">${logoTile(o, 34)}<span class="grow"><b>${esc(o.name || "")}</b><span>${esc(o.deal || "")}</span></span>${o.used ? '<span class="st st-mute">استُخدم</span>' : ""}</div>`).join("")
      + (list.length > 6 ? `<span class="bd-more">+${list.length - 6} شركاء آخرين تحت</span>` : "")
      : `<span class="bd-more">تظهر هنا خصومات الشركاء أول ما يعتمدها فريق شُرفة.</span>`;
  }
  let bdOff = null;
  function initBadge() {
    if (bdOff) bdOff();
    const wrap = $("#bd3"), card = $("#bdCard"); if (!wrap || !card) return;
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0, lastIn = 0, t0 = performance.now();
    const set = (x, y) => { tx = Math.max(-1, Math.min(1, x)); ty = Math.max(-1, Math.min(1, y)); lastIn = performance.now(); };
    const loop = (now) => {
      if (!document.body.contains(card)) return stop();
      if (!reduce && now - lastIn > 2500) { const k = (now - t0) / 1000; tx = Math.sin(k * 0.9) * 0.35; ty = Math.cos(k * 0.7) * 0.18; }
      cx += (tx - cx) * 0.12; cy += (ty - cy) * 0.12;
      wrap.style.setProperty("--rx", (-cy * 14).toFixed(2) + "deg"); wrap.style.setProperty("--ry", (cx * 18).toFixed(2) + "deg");
      wrap.style.setProperty("--sx", (50 + cx * 40).toFixed(1) + "%"); wrap.style.setProperty("--sy", (50 + cy * 40).toFixed(1) + "%");
      raf = requestAnimationFrame(loop);
    };
    const onMove = (e) => { const r = wrap.getBoundingClientRect(); set(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1); };
    const onLeave = () => { lastIn = 0; };
    const onOri = (e) => { if (e.gamma == null) return; set(e.gamma / 30, (e.beta - 45) / 30); };
    const askOri = () => { const D = window.DeviceOrientationEvent; if (D && typeof D.requestPermission === "function") D.requestPermission().then((s) => { if (s === "granted") addEventListener("deviceorientation", onOri); }).catch(() => {}); };
    wrap.addEventListener("pointermove", onMove); wrap.addEventListener("pointerleave", onLeave); wrap.addEventListener("pointerdown", askOri, { once: true });
    const D = window.DeviceOrientationEvent; if (D && typeof D.requestPermission !== "function") addEventListener("deviceorientation", onOri);
    function stop() { cancelAnimationFrame(raf); removeEventListener("deviceorientation", onOri); bdOff = null; }
    bdOff = stop;
    raf = requestAnimationFrame(loop);
  }
  function renderPass() {
    const ev = evById(EV) || {};
    const evName = esc((ev.name || "").split("—")[0].trim());
    const ref = myPassRef(), OF = isOffers();
    if (OF && S.passTab === "cards") S.passTab = "offers";
    const benefits = `<div class="card stack" style="gap:10px">
        ${(OF ? [["gift", "خصم عند كل كشك مشارك", "كل مطعم ومقهى يحدد خصمه لحاملي الجواز"], ["food", "باقات بسعر أقل", "تشوف وش في الباقة وسعرها قبل وبعد الخصم"], ["qr", "رمز واحد لكل الأكشاك", "اعرضه عند الطلب، وادفع للكشك مباشرة"], ["award", "لكل كشك مرة وحدة", "تابع العروض المتبقية من جوازك"]]
          : [["award", "بطاقة ولاء لكل شريك", "كل زيارة لكشك = ختم في بطاقته"], ["gift", "مكافآت حقيقية", "خصومات ووجبات مجانية يحددها كل شريك"], ["qr", "رمز واحد لكل الأكشاك", "اعرضه عند كل زيارة"]])
          .map(([i, t, d]) => `<div class="row" style="gap:12px"><span class="ico-tile" style="background:var(--purple-soft);color:var(--purple);width:38px;height:38px">${ic(i, 18)}</span><div><b style="font-size:14px">${t}</b><div class="sub">${d}</div></div></div>`).join("")}</div>`;

    if (!S.me || !ref) {
      scr.innerHTML = `${head("جوازي الرقمي", false)}
        <section class="pp-badge">
          ${passBadge({ ev: "جواز شُرفة · " + evName, name: S.me ? esc(myName()) : "اسمك هنا", code: "••••••••", locked: true })}
          <p class="pp-hint">${OF ? "جواز واحد يعطيك خصومات وباقات من كل الشركاء المشاركين في الفعالية." : "اجمع أختام الأكشاك المشاركة، وكل بطاقة تكتمل تفتح لك مكافأة."}</p>
          <div class="between" style="background:var(--purple-soft);color:var(--ink);border-radius:14px;padding:12px 14px"><span>سعر الجواز</span><b style="font-size:22px">${fmtPrice(price())}</b></div>
        </section>
        <div class="sp"></div><div class="pad stack">${benefits}
          ${OF ? `<b style="font-size:17px">وش تحصل في الجواز؟</b><div id="ppPreview" class="stack"><div class="skel"></div></div>
            <div class="card flat row" style="gap:10px">${bi("ticket")}<span class="grow sub">تذاكر الألعاب منفصلة عن الجواز، وتحجزها بسعر أقل من «تذاكر الألعاب».</span></div>` : ""}
          ${canSell() ? `<button class="btn btn-cta" data-a="buy">${S.me ? (price() ? `اشترِ الجواز · ${fmtPrice(price())}` : "احصل على جوازك مجانًا") : (price() ? "سجّل دخولك لشراء الجواز" : "سجّل دخولك واحصل على جوازك مجانًا")}</button>`
            : `<div class="card flat sub" style="text-align:center">بيع الجواز لهذه الفعالية غير متاح حاليًا.</div>`}
          ${S.me ? "" : `<p class="sub" style="text-align:center">ليس لديك حساب؟ <button class="linkbtn" data-a="signup" style="padding:0;min-height:auto">أنشئ حسابًا</button></p>`}
        </div><div class="sp"></div>`;
      initBadge();
      if (!OF) (S.stalls ? Promise.resolve() : loadStalls()).then(() => paintBadgeBack((S.stalls || []).map((x) => ({ name: x.name, logo: x.logo, deal: x.reward1 ? "مكافأة: " + x.reward1 : "" }))));
      if (OF) A.rpc("event_offers", { p_event: EV }).then((L) => { S.evOffers = L || []; paintBadgeBack((L || []).map((o) => ({ name: o.name, logo: o.logo, deal: o.offer || "" }))); const box = $("#ppPreview"); if (!box) return;
        box.innerHTML = (L || []).length ? passOffersHTML(L, false) : `<div class="empty card">${ic("gift", 36)}<b>العروض تُعلن قريبًا</b><span>تظهر هنا خصومات الأكشاك وباقاتها أول ما يعتمدها فريق شُرفة.</span></div>`; })
        .catch(() => { const box = $("#ppPreview"); if (box) box.innerHTML = ""; });
      return;
    }

    const pending = ref.status === "pending_payment";
    const tab = S.passTab;
    scr.classList.add("pass-layout");
    scr.innerHTML = `${head("جوازي الرقمي", false)}
      <section class="pp-badge">
        ${passBadge({ ev: "جواز شُرفة · " + evName, name: esc(myName()), code: esc(ref.code), chip: pending ? "بانتظار الدفع" : "" })}
        <p class="pp-hint">${pending ? "اعرض هذا الرمز في منصة المنظمين عند الدفع" : OF ? "اعرض الرمز عند الطلب ليطبّق لك الشريك خصمه أو باقتك" : "اعرض الرمز لموظف الكشك عند كل زيارة"}</p>
        ${pending ? "" : `<div class="pp-stats"><div><b class="num" id="ppVisits">–</b><span>${OF ? "عروض استخدمتها" : "زيارات"}</span></div><div><b class="num" id="ppCards">–</b><span>${OF ? "عروض متاحة" : "بطاقات"}</span></div><div><b class="num" id="ppRewards">–</b><span>${OF ? "أكشاك مشاركة" : "مكافآت"}</span></div></div>`}
      </section>
      ${pending ? `<div class="sp"></div><div class="pad stack">
          <div class="card stack" style="gap:10px;border:1.5px solid var(--gold)">
            <div class="between"><b>إتمام الدفع</b><b class="num" style="font-size:20px">${fmtPrice(price())}</b></div>
            <div class="row" style="gap:10px;align-items:flex-start"><span class="ico-tile" style="width:36px;height:36px;background:var(--gold-soft);color:var(--gold-ink)">1</span><span class="grow" style="font-size:14px">توجّه إلى منصة المنظمين في الفعالية.</span></div>
            <div class="row" style="gap:10px;align-items:flex-start"><span class="ico-tile" style="width:36px;height:36px;background:var(--gold-soft);color:var(--gold-ink)">2</span><span class="grow" style="font-size:14px">ادفع ${fmtPrice(price())} نقدًا أو بالتحويل البنكي.</span></div>
            <div class="row" style="gap:10px;align-items:flex-start"><span class="ico-tile" style="width:36px;height:36px;background:var(--gold-soft);color:var(--gold-ink)">3</span><span class="grow" style="font-size:14px">يمسح المنظم رمزك، فيتفعّل جوازك هنا تلقائيًا.</span></div>
            ${S.ev && S.ev.pay_note ? `<p class="sub">${esc(S.ev.pay_note)}</p>` : ""}
          </div>
          <div class="card flat row" style="gap:10px">${ic("lock", 20)}<span class="grow sub">الدفع الإلكتروني (Apple Pay والبطاقة البنكية) يُتاح قريبًا عبر بوابة دفع آمنة.</span></div>
        </div><div class="sp"></div>`
      : `<div class="pad" style="padding-top:14px;padding-bottom:14px"><div class="seg" role="group" aria-label="أقسام الجواز">
        ${(OF ? [["offers", "خصومات الشركاء"], ["log", "السجل"]] : [["cards", "بطاقاتي"], ["offers", "العروض"], ["log", "السجل"]]).map(([k, l]) => `<button data-a="pass-tab" data-k="${k}" aria-pressed="${tab === k}">${l}</button>`).join("")}</div></div>
      <div class="pad stack" id="ppBody"><div class="skel"></div></div><div class="sp"></div>`}`;
    A.qr($("#ppQr"), "SHURFA:" + ref.code, 190); initBadge();

    if (pending) { (OF ? A.rpc("event_offers", { p_event: EV }).then((L) => paintBadgeBack((L || []).map((o) => ({ name: o.name, logo: o.logo, deal: o.offer || "" })))) : (S.stalls ? Promise.resolve() : loadStalls()).then(() => paintBadgeBack((S.stalls || []).map((x) => ({ name: x.name, logo: x.logo, deal: x.reward1 ? "مكافأة: " + x.reward1 : "" }))))).catch(() => paintBadgeBack([])); }
    if (pending) return;   // التفعيل يصل عبر النبضة (startPulse) ويظهر إشعار فوري
    const fill = () => {
      const p = S.pass; if (!p || !p.ok || !$("#ppBody")) return;
      let h = "";
      if (OF) {
        const L = S.passOffers || [], used = L.filter((o) => o.state === "used").length;
        $("#ppVisits").textContent = used; $("#ppCards").textContent = L.length - used; $("#ppRewards").textContent = L.length;
      } else { $("#ppVisits").textContent = p.visits; $("#ppCards").textContent = p.cards.length; $("#ppRewards").textContent = p.rewards; }
      if (OF && S.passTab === "offers") {
        h = `<button class="card row" data-a="sub" data-name="packages" style="gap:12px;border:1.5px solid var(--gold)"><span class="ico-tile" style="background:var(--gold-soft);color:var(--gold-ink)">${ic("grid", 20)}</span><span class="grow"><b>باقات شُرفة</b><span class="sub" style="display:block">باقة الفرد والعائلة والربع من أكثر من كشك، أو كوّن باقتك</span></span>${ic("fwd", 16, 2)}</button>`
          + ((S.passOffers || []).length ? passOffersHTML(S.passOffers) : `<div class="empty card">${ic("gift", 36)}<b>لم تُعلن العروض بعد</b><span>تظهر هنا عروض الأكشاك المشاركة أول ما يعتمدها فريق شُرفة.</span></div>`);
      } else if (S.passTab === "cards") {
        h = p.cards.length ? p.cards.map((c) => { const st = A.cardState(c); return `<div class="loyalty">
            <div class="loyalty-head"><span class="row" style="gap:10px">${logoTile({ name: c.stall, logo: c.logo }, 36)}<b>${esc(c.stall)}</b>${c.rounds ? `<span class="sub">البطاقة ${c.rounds + 1}</span>` : ""}</span>${st.done >= c.required ? '<span class="st st-warn">مكافأة بانتظارك</span>' : `<span class="st st-purple">${st.done}/${c.required}</span>`}</div>
            <div class="slots">${A.slotsHTML(c)}</div><p class="loyalty-next">${esc(st.next)}</p></div>`; }).join("")
          : p.completed ? `<div class="empty card">${ic("gift", 36)}<b>أكملت ${p.completed === 1 ? "بطاقة ولاء واحدة" : p.completed === 2 ? "بطاقتي ولاء" : p.completed + " بطاقات ولاء"} 🎉</b><span>بطاقاتك المكتملة في «السجل». اعرض رمزك عند أي كشك لتبدأ بطاقة جديدة.</span></div>`
          : `<div class="empty card">${ic("award", 36)}<b>لا توجد أختام بعد</b><span>اعرض رمزك عند أي كشك مشارك، وستظهر بطاقته هنا مباشرة.</span></div>`;
      } else if (S.passTab === "offers") {
        h = offersHTML(S.stalls || []) || `<div class="empty card">${ic("gift", 36)}<b>لم تُعلن العروض بعد</b></div>`;
      } else {
        h = p.history && p.history.length ? `<div class="card" style="padding:4px 16px">${p.history.map((x) => `<div class="li"><span class="ico-tile" style="width:38px;height:38px;${x.kind === "reward" ? "background:var(--gold-soft);color:var(--gold-ink)" : "background:var(--purple-soft);color:var(--purple)"}">${ic(x.kind === "reward" ? "gift" : "check", 18, 2)}</span>
            <div class="grow"><b style="font-size:14px">${esc(x.stall)}</b><div class="sub">${x.kind === "reward" ? (OF ? "عرض: " : "مكافأة: ") + esc(x.reward) + (x.status === "pending" ? " · بانتظار تأكيدك" : x.status === "declined" ? " · لم تُستلم بعد" : "") : "ختم زيارة"} · ${esc(dayTime(x.at))}</div></div></div>`).join("")}</div>`
          : `<div class="empty card">${ic("list", 36)}<b>لا يوجد نشاط بعد</b></div>`;
      }
      $("#ppBody").innerHTML = h;
      paintBadgeBack(OF ? (S.passOffers || []).map((o) => ({ name: o.name, logo: o.logo, deal: o.state === "used" ? (o.used_label || o.offer || "") : (o.offer || ""), used: o.state === "used" }))
        : (S.stalls || []).map((x) => ({ name: x.name, logo: x.logo, deal: x.reward1 ? "مكافأة: " + x.reward1 : "" })));
    };
    S.passFill = fill;
    Promise.all([loadPass(), S.stalls ? null : loadStalls()]).then(() => { fill(); if (S.pass && (S.pass.pending_rewards || []).length) askReward(S.pass.pending_rewards[0]); });
  }

  /* نبضة الزائر: كل 3 ثوانٍ في «جوازي» (6 في غيرها) — تفعيل الجواز أو ختم/مكافأة جديدة ⇐ إشعار فوري */
  let pulseT = null, pulseKey = null, pulseN = 0, pulseEv = null;
  function startPulse() {
    clearInterval(pulseT); pulseKey = null; pulseEv = EV;
    pulseT = setInterval(pulse, 3000); pulse();
  }
  async function pulse() {
    if (document.visibilityState !== "visible" || !S.me || S.authOpen) return;
    if (!$("#ovl .r-alert")) bandTick();
    if ((S.tickets || []).length) ticketsTick();
    if (!myPassRef()) return;
    if (S.tab !== "pass" && (pulseN++ % 2)) return;
    let d; try { d = await A.urpc("pass_pulse", { p_event: EV }); } catch (e) { return; }
    if (!d || !d.ok) return;
    const key = `${d.status}:${d.last_id || 0}:${d.n}:${d.pend || ""}`;
    if (pulseKey === null || pulseEv !== EV) { pulseKey = key; pulseEv = EV; return; }
    if (key === pulseKey) return;
    const prevN = +pulseKey.split(":")[2] || 0; pulseKey = key;
    const ref = myPassRef(), wasPending = ref && ref.status === "pending_payment";
    await loadPass();
    if (wasPending && d.status === "active") {
      try { if (navigator.vibrate) navigator.vibrate([80, 50, 80]); } catch (e) { /* ignore */ }
      overlay({ k: "ok", icon: "check", title: "تم تفعيل جوازك 🎉", body: isOffers() ? "استلم المنظم الدفع وتفعّل جوازك الرقمي.<br>اعرض رمزك عند الأكشاك المشاركة لتحصل على عروضها." : "استلم المنظم الدفع وتفعّل جوازك الرقمي.<br>اعرض رمزك عند الأكشاك المشاركة لجمع الأختام.", auto: 7000, onClose: () => { if (S.tab === "pass" || S.tab === "home") render(); } });
      if (S.tab === "pass" || S.tab === "home") render();
      return;
    }
    if (S.pass && (S.pass.pending_rewards || []).length) askReward(S.pass.pending_rewards[0]);
    else if (d.n > prevN && S.pass && S.pass.last && S.pass.last.kind !== "reward") notifyStamp(S.pass.last);
    if (S.passFill) S.passFill();
  }
  let tickSig = null;
  async function ticketsTick() {
    let d; try { d = await A.urpc("tickets_pulse", { p_event: EV }); } catch (e) { return; }
    if (!d || !d.ok) return;
    if (tickSig === null) { tickSig = d.sig; return; }
    if (d.sig === tickSig) return;
    tickSig = d.sig;
    const before = Object.fromEntries((S.tickets || []).map((t) => [t.code, t]));
    await loadTickets();
    for (const t of S.tickets) {
      const o = before[t.code]; if (!o) continue;
      if (o.status === "pending_payment" && t.status === "active") {
        try { if (navigator.vibrate) navigator.vibrate([80, 50, 80]); } catch (e) { /* ignore */ }
        if (!S.authOpen) { S.sub = { name: "tickets" }; render(); }
        overlay({ k: "ok", icon: "b:ticket", title: "تم الدفع، تذكرتك جاهزة 🎟️", body: `<b>${esc(t.game)}</b> · ${tktCount(t.qty)}<br>اعرض QR التذكرة لمشغّل اللعبة عند الدخول.`, auto: 7000 }); break;
      }
      if (t.used > o.used) {
        try { if (navigator.vibrate) navigator.vibrate(70); } catch (e) { /* ignore */ }
        overlay({ k: "ok", icon: "check", title: "استمتع باللعبة! 🎉", body: `<b>${esc(t.game)}</b> · دخل ${t.used - o.used}${t.qty - t.used ? `<br>المتبقي: ${t.qty - t.used}` : "<br>استُخدمت التذكرة بالكامل"}`, auto: 6000 }); break;
      }
    }
    if (S.sub && S.sub.name === "tickets") render();
  }
  /* الزائر يؤكد استلام المكافأة: نعم ← تُحسب (وتبدأ بطاقة جديدة إن كانت الأخيرة)، لا ← يخبر مزود الخدمة */
  let askingReward = 0;
  function askReward(r) {
    if (!r || askingReward === r.id || ($("#ovl") && $("#ovl .r-alert"))) return;
    askingReward = r.id;
    try { if (navigator.vibrate) navigator.vibrate([80, 50, 80, 50, 120]); } catch (e) { /* ignore */ }
    overlay({ k: "gold", icon: "gift", title: `هل حصلت على ${r.reward}؟`, body: `من <b>${esc(r.stall)}</b><br><span class="sub">أكّد بعد ما يطبّق مزود الخدمة ${isOffers() ? "العرض" : "المكافأة"} على طلبك.</span>`,
      extra: `<div class="row" style="gap:8px;width:100%"><button class="btn btn-cta btn-sm" style="flex:1" data-a="reward-yes" data-id="${r.id}">نعم، حصلت عليها</button><button class="btn btn-line btn-sm" style="flex:1" data-a="reward-no" data-id="${r.id}">لا</button></div>`,
      onClose: () => { askingReward = 0; } });
  }
  function notifyStamp(L) {
    const st = esc(L.stall), pos = L.position || 0, req = L.required || 0, logo = logoTile({ name: L.stall, logo: L.logo }, 64);
    let k = "ok", t, b;
    if (L.kind === "reward") {
      k = "gold"; t = `مبروك! حصلت على ${L.reward} 🎁`;
      b = pos >= (L.cycle || 0) ? `من ${st}. اكتملت بطاقة ولائك، وتبدأ بطاقة جديدة في زيارتك القادمة.` : `من ${st}. وفي زيارتك القادمة: <b>${esc(L.reward2 || "")}</b>`;
    } else if (pos === req) {
      k = "gold"; t = "مبروك! أكملت الأختام 🎉";
      b = `في ${st}: زيارتك القادمة تمنحك <b>${esc(L.reward1 || "")}</b>`;
    } else {
      const left = req - pos;
      t = "تمت إضافة ختم ✓";
      b = `${st}: ختم ${pos} من ${req}<br>${left === 1 ? "بقي ختم واحد" : left === 2 ? "بقي ختمان" : `بقيت ${left} أختام`} ثم <b>${esc(L.reward1 || "")}</b>`;
    }
    try { if (navigator.vibrate) navigator.vibrate(k === "gold" ? [80, 50, 80, 50, 120] : 70); } catch (e) { /* ignore */ }
    overlay({ k, title: t, body: b, auto: k === "gold" ? 9000 : 6000, logo: `<span class="ovl-logo">${logo}</span>` });
  }

  /* ---------------- الماسح (مشترك: الكشك والمنظم) ---------------- */
  /* قراءة واحدة لكل فتح للكاميرا: أول قراءة صحيحة توقف الكاميرا فورًا وتظهر النتيجة في نافذة واضحة */
  let scanner = null, scanBusy = false, scanLock = false, lastScan = { code: "", at: 0 }, onScan = null, onBand = null, onTicket = null, onBandOrder = null, onVoucher = null, onShowTicket = null;
  async function stopScanner() {
    const sc = scanner; scanner = null;
    if (sc) {
      try { if (sc.isScanning) await sc.stop(); } catch (e) { /* ignore */ }
      try { sc.clear(); } catch (e) { /* ignore */ }
    }
    const r = $("#reader"), b = $("#scanBtn");
    if (r) { r.hidden = true; r.innerHTML = ""; }
    if (b) { b.querySelector("b").textContent = b.dataset.label; b.classList.remove("on"); }
  }
  async function toggleScan() {
    if (scanBusy) return;
    if (scanner) return stopScanner();
    const r = $("#reader"), b = $("#scanBtn"); if (!r || !b) return;
    if (!window.Html5Qrcode) return toast("تعذّر تحميل قارئ الكاميرا — أدخل الرمز يدويًا.", "err");
    scanBusy = true; scanLock = false; r.hidden = false;
    try {
      const L = window.__Html5QrcodeLibrary__ || {}, F = window.Html5QrcodeSupportedFormats || L.Html5QrcodeSupportedFormats;
      const cfg = { verbose: false, experimentalFeatures: { useBarCodeDetectorIfSupported: true } };
      if (F) cfg.formatsToSupport = [F.QR_CODE];
      scanner = new window.Html5Qrcode("reader", cfg);
      await scanner.start({ facingMode: "environment" },
        { fps: 15, aspectRatio: 1, disableFlip: true, qrbox: (w, h) => { const m = Math.max(180, Math.floor(Math.min(w, h) * 0.78)); return { width: m, height: m }; } },
        onDecode, () => {});
      b.querySelector("b").textContent = "إيقاف الكاميرا"; b.classList.add("on");
      r.scrollIntoView({ block: "center", behavior: "smooth" });
    } catch (e) {
      await stopScanner();
      toast("لم نتمكن من فتح الكاميرا. اسمح للمتصفح باستخدامها أو أدخل الرمز يدويًا.", "err");
    } finally { scanBusy = false; }
  }
  function onDecode(text) {
    if (scanLock) return;            // تجاهل القراءات المتكررة لنفس الإطار
    scanLock = true;
    try { if (navigator.vibrate) navigator.vibrate(40); } catch (e) { /* ignore */ }
    stopScanner();
    scanned(text, true);
  }
  function scanned(raw, fromCam) {
    const txt = String(raw || "").trim();
    const sm = txt.match(/^SHURFA-S:([A-Za-z0-9]{12})$/i) || (/^[A-Za-z0-9]{12}$/.test(txt) ? [0, txt] : null);
    if (sm) {
      const sc = sm[1].toUpperCase();
      if (!onShowTicket) return showRes("warn", "b:ticket", "هذه تذكرة عرض", "تذاكر العروض يمسحها <b>منظم الفعالية</b> عند باب المسرح.", fromCam ? scanNextBtn() : "", 7000);
      overlay({ k: "wait", icon: "scan", title: "جارٍ قراءة التذكرة…", body: `<b dir="ltr">${esc(sc)}</b>` });
      return onShowTicket(sc);
    }
    const vm = txt.match(/^SHURFA-V:([A-Za-z0-9]{11})$/i) || (/^[A-Za-z0-9]{11}$/.test(txt) ? [0, txt] : null);
    if (vm) {
      const vc = vm[1].toUpperCase();
      if (!onVoucher) return showRes("warn", "b:gift", "هذه قسيمة شُرفة", "يستخدمها الزائر عند <b>المزوّد</b> المكتوب فيها.", fromCam ? scanNextBtn() : "", 7000);
      overlay({ k: "wait", icon: "scan", title: "جارٍ قراءة القسيمة…", body: `<b dir="ltr">${esc(vc)}</b>` });
      return onVoucher(vc);
    }
    const bm = txt.match(/[?&]band=([A-Za-z0-9]{10})/) || (/^[A-Za-z0-9]{10}$/.test(txt) ? [0, txt] : null);
    if (bm) {
      const bc = bm[1].toUpperCase();
      if (!onBand) return showRes("warn", "b:band", "هذا سوار أمان طفل", "اصطحب الطفل إلى منصة المنظمين أو أبلغ فريق التنظيم ليمسحه ويُبلغ ولي أمره.", fromCam ? scanNextBtn() : "", 9000);
      if (onScan) overlay({ k: "wait", icon: "scan", title: "جارٍ إبلاغ ولي الأمر…", body: "" });
      return onBand(bc);
    }
    const om = txt.match(/^SHURFA-B:([A-Za-z0-9]{9})$/i) || (/^[A-Za-z0-9]{9}$/.test(txt) ? [0, txt] : null);
    if (om) {
      const oc = om[1].toUpperCase();
      if (!onBandOrder) return showRes("warn", "b:band", "هذا طلب سوار أمان", "يستلم الزائر السوار من <b>منصة المنظمين</b> بعد الدفع.", fromCam ? scanNextBtn() : "", 7000);
      overlay({ k: "wait", icon: "scan", title: "جارٍ قراءة الطلب…", body: `الطلب <b dir="ltr">${esc(oc)}</b>` });
      return onBandOrder(oc);
    }
    const tm = txt.match(/^SHURFA-T:([A-Za-z0-9]{8})$/i) || (/^[A-Za-z0-9]{8}$/.test(txt) ? [0, txt] : null);
    if (tm) {
      const tc = tm[1].toUpperCase();
      if (!onTicket) return showRes("warn", "b:ticket", "هذه تذكرة لعبة", "تذاكر الألعاب يمسحها <b>مشغّل اللعبة</b> عند الدخول.", fromCam ? scanNextBtn() : "", 7000);
      overlay({ k: "wait", icon: "scan", title: "جارٍ التحقق…", body: `التذكرة <b dir="ltr">${esc(tc)}</b>` });
      return onTicket(tc);
    }
    const code = txt.replace(/^SHURFA:/i, "").toUpperCase();
    if (!/^[A-Z0-9]{7}$/.test(code)) return showRes("err", "x", "رمز غير صالح", "هذا ليس رمز جواز شُرفة. اطلب من الزائر فتح «جوازي» وعرض الرمز.", fromCam ? scanNextBtn() : "", 6000);
    if (code === lastScan.code && Date.now() - lastScan.at < 2500) return;
    lastScan = { code, at: Date.now() };
    if (onScan && !S.work.busy) { overlay({ k: "wait", icon: "scan", title: "جارٍ التحقق…", body: `الرمز <b dir="ltr">${esc(code)}</b>` }); onScan(code); }
  }
  const scanNextBtn = () => `<button class="btn btn-line" data-a="scan-next">${ic("scan", 18)} امسح التالي</button>`;

  /* نافذة النتيجة (تظهر فوق كل شيء ثم تُغلق تلقائيًا وتعيد المستخدم لصفحته) */
  let ovT = null, ovOnClose = null;
  function overlay({ k = "ok", icon = "check", title = "", body = "", extra = "", auto = 0, onClose = null, logo = "" }) {
    clearTimeout(ovT); const old = $("#ovl"); if (old) old.remove();
    const el = document.createElement("div");
    el.className = "ovl"; el.id = "ovl"; el.setAttribute("role", "alertdialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-labelledby", "ovlT");
    el.innerHTML = `<div class="ovl-card r-${k}">${logo || `<span class="big">${k === "wait" ? '<span class="spin"></span>' : /^b:/.test(icon) ? bi(icon.slice(2)) : ic(icon, 40, 2.4)}</span>`}
      <h3 id="ovlT">${esc(title)}</h3>${body ? `<div class="ovl-body">${body}</div>` : ""}
      ${extra ? `<div class="ovl-acts">${extra}</div>` : ""}
      ${k === "wait" ? "" : `<button class="btn btn-dark" data-a="ovl-close">${auto ? "تم" : "إغلاق"}</button>`}
      ${auto ? `<span class="ovl-bar" style="animation-duration:${auto}ms"></span>` : ""}</div>`;
    document.body.appendChild(el);
    ovOnClose = onClose;
    if (auto) ovT = setTimeout(() => closeOverlay(), auto);
    const f = el.querySelector("[data-a=ovl-close]"); if (f) setTimeout(() => { try { f.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }, 30);
  }
  function closeOverlay(fire = true) {
    clearTimeout(ovT); const el = $("#ovl"); if (el) el.remove();
    const f = ovOnClose; ovOnClose = null; if (fire && f) f();
  }
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && $("#ovl") && !$("#ovl .r-wait")) closeOverlay(); });
  const scanUI = (label, sub) => `<div id="reader" hidden></div>
    <button class="otile" data-a="scan-toggle" id="scanBtn" data-label="${esc(label)}"><span class="ico-tile" style="background:rgba(250,246,240,.14);color:var(--cream)">${ic("scan", 26)}</span><span class="grow"><b style="font-size:18px">${esc(label)}</b><span style="display:block;font-size:12.5px;opacity:.85">${esc(sub)}</span></span></button>
    <form class="manual" data-f="manual"><input class="input" id="manualCode" maxlength="20" placeholder="أو أدخل الرمز" aria-label="رمز الجواز" autocomplete="off"><button class="btn btn-dark btn-sm" type="submit">تحقق</button></form>
    <div id="scanRes"></div>`;
  function showRes(k, icon, title, body, extra = "", auto = 0, onClose = null) {
    overlay({ k, icon, title, body, extra, auto, onClose });
    return "";
  }

  /* ---------------- عملي: الكشك + المنظم ---------------- */
  function renderWork() {
    const W = S.work;
    const modes = [isStaff() && ["stall", "كشكي"], isOrg() && ["org", "اعتماد الجوازات"], isOperator() && ["game", "لعبتي"], isProvider() && ["prov", "القسائم"]].filter(Boolean);
    if (!modes.some((m) => m[0] === W.mode)) W.mode = modes[0][0];
    const sw = modes.length > 1 ? `<div class="seg" role="group" aria-label="الواجهة" style="background:rgba(250,246,240,.12)">
      ${modes.map(([k, l]) => `<button data-a="work-mode" data-k="${k}" aria-pressed="${W.mode === k}">${l}</button>`).join("")}</div>` : "";
    if (W.mode === "org") return renderOrg(sw);
    if (W.mode === "game") return renderOperator(sw);
    if (W.mode === "prov") return renderProvider(sw);

    const ok = approvedStalls();
    if (!ok.length) {
      const st = staffStalls()[0] || {};
      const rejected = st.status === "rejected";
      scr.innerHTML = `<div class="ohead">${sw}<div><div style="font-size:12.5px;opacity:.85">واجهة الشريك</div><h2>${esc(st.name || "كشكي")}</h2></div></div>
        <div class="pad stack" style="padding-top:16px">
          <div class="result ${rejected ? "r-err" : "r-warn"}"><span class="big">${ic(rejected ? "x" : "clock", 30, 2.4)}</span><h3>${rejected ? "لم يُعتمد الطلب" : "طلبك قيد المراجعة"}</h3>
            <span class="sub" style="color:var(--ink)">${rejected ? "راجع ملاحظة المنظم وعدّل بياناتك ثم أعد الإرسال." : `سيراجع فريق شُرفة بياناتك ${isOffers(st.event) ? "وعرضك" : "وبطاقة الولاء"}. بعد الاعتماد تظهر هنا أداة مسح جوازات الزوار.`}</span></div>
          <button class="btn btn-line" data-a="sub" data-name="partner">${ic("edit", 18)} ${isOffers(st.event) ? "بياناتي وعرضي" : "بياناتي وبطاقة الولاء"}</button>
        </div>`;
      return;
    }
    if (!W.stall || !ok.find((s) => s.id === W.stall)) W.stall = ((A.local.get("work-stall") && ok.find((s) => s.id === A.local.get("work-stall"))) || ok[0]).id;
    const s = ok.find((x) => x.id === W.stall), OF = isOffers(s.event);
    onScan = addVisit;
    scr.innerHTML = `<div class="ohead">${sw}
        <div class="between"><div><div style="font-size:12.5px;opacity:.85">${s.role === "manager" ? "مدير الكشك" : "موظف الكشك"} · ${esc(firstName(myName()))}</div><h2>${esc(s.name)}</h2></div><span class="row" style="gap:6px;font-size:12px"><span style="width:9px;height:9px;border-radius:5px;background:#8FE3E1;display:inline-block"></span>متصل</span></div>
        ${ok.length > 1 ? `<select data-c="work-stall" aria-label="الكشك">${ok.map((x) => `<option value="${esc(x.id)}" ${x.id === s.id ? "selected" : ""}>${esc(x.name)}</option>`).join("")}</select>` : ""}
        <span style="font-size:13px;opacity:.9">${OF ? "عرضك لحاملي الجواز: " + esc(s.reward1) : "بطاقة الولاء: " + esc(A.offerText(s))}</span>
      </div>
      <div class="pad stack" style="padding-top:16px">
        ${OF && s.kind === "games" ? `<div class="msg info">الألعاب خارج خصومات الجواز. زوار شُرفة يحجزون تذكرتك من «تذاكر الألعاب»، وتنمسح التذكرة من واجهة «لعبتي».</div>` : ""}
        ${OF && s.kind !== "games" ? `<div class="card flat row" style="gap:10px">${ic("scan", 20)}<span class="grow sub" style="color:var(--ink)">امسح جواز الزائر، وبعدها اختر: <b>خصم الكشك</b> أو <b>منتج من باقته</b>.</span></div>` : ""}
        ${scanUI("امسح جواز الزائر", "بالكاميرا الخلفية")}
        <h3 class="sec-t">اليوم في ${esc(s.name)}</h3>
        <div class="kpis3" id="stKpis"><div><b>–</b><span>${OF ? "عروض اليوم" : "زيارات اليوم"}</span></div><div><b>–</b><span>${OF ? "مؤكدة من الزوار" : "مكافآت اليوم"}</span></div><div><b>–</b><span>زوار الكشك</span></div></div>
        ${OF ? `<div class="card stack" id="stPool" style="gap:10px;border:1.5px solid var(--gold)"><div class="skel" style="height:80px"></div></div>` : ""}
        <div class="between"><h3 class="sec-t">آخر العمليات</h3><button class="linkbtn" data-a="work-refresh">تحديث</button></div>
        <div class="card" style="padding:4px 16px" id="stRecent"><div class="li sub">…</div></div>
        ${s.role === "manager" ? `<button class="btn btn-line" data-a="sub" data-name="partner">${ic("edit", 18)} ${OF ? "بيانات الشريك والعرض" : "بيانات الشريك وبطاقة الولاء"}</button>` : ""}
      </div>`;
    loadStaffStats();
    refreshT = setInterval(() => { if (document.visibilityState === "visible") loadStaffStats(); }, 20000);
  }


  async function loadStaffStats() {
    try {
      const OF = isOffers(stallEv(S.work.stall));
      const [d, pl] = await Promise.all([A.urpc("staff_stats", { p_stall: S.work.stall }), OF ? A.urpc("staff_pool", { p_stall: S.work.stall }).catch(() => null) : null]);
      const k = $("#stKpis"); if (!k) return;
      k.innerHTML = `<div><b class="num">${d.today_visits}</b><span>${OF ? "عروض اليوم" : "زيارات اليوم"}</span></div><div><b class="num">${OF ? (pl && pl.ok ? pl.confirmed : "–") : d.today_rewards}</b><span>${OF ? "مؤكدة من الزوار" : "مكافآت اليوم"}</span></div><div><b class="num">${d.visitors}</b><span>زوار الكشك</span></div>`;
      const pb = $("#stPool");
      if (pb && pl && pl.ok) pb.innerHTML = `<div class="between"><b>${ic("gift", 18)} نصيبك من صندوق الجواز</b><span class="st st-warn">تقديري</span></div>
        <div class="kpis3" style="margin:0"><div><b class="num">${pl.visits}</b><span>زياراتك المؤكدة</span></div><div><b class="num">${pl.rank ? "#" + pl.rank : "–"}</b><span>ترتيبك من ${pl.stalls}</span></div><div><b class="num" style="font-size:17px">${fmtMoney(pl.amount_baisa)}</b><span>نصيبك حتى الآن</span></div></div>
        ${pl.pending ? `<div class="msg info" style="margin:0">${pl.pending} ${pl.pending > 2 ? "زوار" : "زائر"} بانتظار التأكيد. الزيارة تنحسب لك لما يضغط الزائر «نعم» في جواله، فاطلب منه يأكد قدامك.</div>` : ""}
        <span class="sub">الصندوق ${pl.pool_pct}% من مبيعات الجواز (${pl.passes} جواز = ${fmtMoney(pl.pool_baisa)}). نصيبك = زياراتك المؤكدة ${pl.visits} ÷ مجموع الزيارات ${pl.total_visits}${pl.total_visits ? ` (${pl.share_pct}%)` : ""}. يتغير الرقم حتى نهاية الفعالية.</span>`;
      $("#stRecent").innerHTML = d.recent.length ? d.recent.map((r) => `<div class="li"><span class="ico-tile" style="width:36px;height:36px;${r.kind === "reward" ? "background:var(--gold-soft);color:var(--gold-ink)" : "background:var(--ok-soft);color:var(--ok)"}">${ic(r.kind === "reward" ? "gift" : "check", 18, 2)}</span><div class="grow"><b style="font-size:14px">${esc(r.visitor)}</b><div class="sub">${r.kind === "reward" ? (OF ? "عرض: " : "مكافأة: ") + esc(r.reward) : "ختم زيارة"}</div></div><span class="sub">${esc(time(r.at))}</span></div>`).join("")
        : `<div class="li sub">لا توجد عمليات بعد.</div>`;
    } catch (e) { if (e.code === "not_signed_in") signedOut(); }
  }

  const waitConfirm = `<span id="rwState" class="row" style="gap:8px;justify-content:center;margin-top:6px"><span class="spin" style="border-color:rgba(122,79,0,.25);border-top-color:var(--gold-ink);width:18px;height:18px;border-width:2.5px"></span> بانتظار تأكيد الزائر من جواله…</span><span class="sub" style="display:block;margin-top:4px">اطلب منه يضغط «نعم»: الزيارة تنحسب لك بعد تأكيده.</span>`;
  function scanErr(e) {
    const d = e.data || {};
    if (e.code === "offer_used") showRes("warn", "gift", "الزائر استخدم خصمك مسبقًا", `${esc(d.visitor || "الزائر")} حصل على <b>${esc(d.reward || "الخصم")}</b>${d.used_at ? " " + esc(dayTime(d.used_at)) : ""}.<br>خصم الكشك يُستخدم مرة واحدة لكل زائر.`, scanNextBtn(), 8000);
    else if (e.code === "item_redeemed") showRes("warn", "check", "المنتج مُسلَّم مسبقًا", "هذا المنتج من الباقة استلمه الزائر من قبل.", scanNextBtn(), 7000);
    else if (e.code === "cooldown") showRes("warn", "clock", "أُضيف ختم قبل قليل", `${esc(d.visitor || "")} — يمكن إضافة ختم جديد ${d.retry_at ? "بعد " + esc(time(d.retry_at)) : "لاحقًا"}`, scanNextBtn(), 7000);
    else if (e.code === "pass_not_paid") showRes("warn", "lock", "الجواز غير مفعّل", `${esc(d.visitor || "الزائر")} لم يُكمل الدفع بعد. وجّهه إلى منصة المنظمين.`, scanNextBtn(), 8000);
    else showRes("err", "x", "لم تتم العملية", esc(errMsg(e)), scanNextBtn(), 7000);
  }
  // جواز الفعالية: قراءة الجواز أولًا (بدون تسجيل)، ثم يختار الكشك: خصمه أو منتج من باقة الزائر
  async function stallLookup(code) {
    S.work.busy = true;
    try {
      const d = await A.urpc("staff_lookup", { p_stall: S.work.stall, p_code: code });
      S.work.last = code;
      const dc = d.discount || {}, lines = d.lines || [];
      const discRow = dc.state === "used"
        ? `<div class="lk-row is-done">${ic("check", 18)}<span class="grow">استخدم خصمك${dc.used_at ? " · " + esc(dayTime(dc.used_at)) : ""}</span></div>`
        : `<button class="lk-row" data-a="lk-disc">${ic("gift", 18)}<span class="grow"><b>طبّق خصم الكشك</b><span class="sub" style="display:block">${esc(dc.label || "")}${dc.state === "pending" ? " · بانتظار تأكيده" : ""}</span></span>${ic("fwd", 16, 2)}</button>`;
      const lineRows = lines.map((l) => l.state === "done"
        ? `<div class="lk-row is-done">${ic("check", 18)}<span class="grow">${esc(l.item)}${l.qty > 1 ? " ×" + l.qty : ""}<span class="sub" style="display:block">${esc(l.package)} · تم التسليم</span></span></div>`
        : `<button class="lk-row" data-a="lk-line" data-id="${esc(l.id)}">${ic("grid", 18)}<span class="grow"><b>سلّم: ${esc(l.item)}${l.qty > 1 ? " ×" + l.qty : ""}</b><span class="sub" style="display:block">${esc(l.package)} · يدفع لك ${omr(l.after * l.qty)}${l.state === "pending" ? " · بانتظار تأكيده" : ""}</span></span>${ic("fwd", 16, 2)}</button>`).join("");
      showRes("gold", "user", `جواز ${d.visitor}`, `<div class="lk-list">${lineRows ? `<span class="lk-h">من باقاته عندك</span>${lineRows}` : ""}<span class="lk-h">خصم الكشك</span>${discRow}</div>`, scanNextBtn());
    } catch (e) { scanErr(e); }
    finally { S.work.busy = false; }
  }
  function offerResult(d) {
    try { if (navigator.vibrate) navigator.vibrate([80, 60, 80]); } catch (e) { /* ignore */ }
    const acts = scanNextBtn() + `<button class="linkbtn" data-a="undo" style="color:var(--err)">${ic("undo", 16)} تراجع عن هذه العملية</button>`;
    if (d.package) showRes("gold", "gift", "سلّم من الباقة", `سلّم <b>${esc(d.reward)}</b> لـ <b>${esc(d.visitor)}</b>.<br>الزائر يدفع لك <b>${omr(d.pay)}</b>.<br>${waitConfirm}`, acts);
    else showRes("gold", "gift", "طبّق خصم الكشك", `طبّق <b>${esc(d.reward)}</b> على طلب <b>${esc(d.visitor)}</b>.<br>${waitConfirm}`, acts);
    watchReward(d.id, d.reward, false, true);
    loadStaffStats();
  }
  async function addVisit(code) {
    if (S.work.busy) return;
    const cur = approvedStalls().find((x) => x.id === S.work.stall) || {};
    if (isOffers(stallEv(S.work.stall)) && cur.kind !== "games") return stallLookup(code);
    S.work.busy = true;
    try {
      const d = await A.urpc("staff_scan", { p_stall: S.work.stall, p_code: code });
      S.work.last = code;
      try { if (navigator.vibrate) navigator.vibrate(d.kind === "reward" ? [80, 60, 80] : 60); } catch (e) { /* ignore */ }
      const acts = scanNextBtn() + `<button class="linkbtn" data-a="undo" style="color:var(--err)">${ic("undo", 16)} تراجع عن هذه العملية</button>`;
      const back = () => { const r = $("#scanRes"); if (r) r.innerHTML = ""; };
      if (d.offer) {
        showRes("gold", "gift", "طبّق عرض الجواز: " + d.reward,
          `طبّق <b>${esc(d.reward)}</b> على طلب <b>${esc(d.visitor)}</b>.<br><span id="rwState" class="row" style="gap:8px;justify-content:center;margin-top:6px"><span class="spin" style="border-color:rgba(122,79,0,.25);border-top-color:var(--gold-ink);width:18px;height:18px;border-width:2.5px"></span> بانتظار تأكيد الزائر من جواله…</span>`, acts);
        watchReward(d.id, d.reward, false, true);
      } else if (d.kind === "reward") {
        showRes("gold", "gift", "مكافأة الزائر: " + d.reward,
          `طبّق <b>${esc(d.reward)}</b> على طلب <b>${esc(d.visitor)}</b>.<br><span id="rwState" class="row" style="gap:8px;justify-content:center;margin-top:6px"><span class="spin" style="border-color:rgba(122,79,0,.25);border-top-color:var(--gold-ink);width:18px;height:18px;border-width:2.5px"></span> بانتظار تأكيد الزائر من جواله…</span>`, acts);
        watchReward(d.id, d.reward, d.final);
      } else {
        showRes("ok", "check", "تمت إضافة الختم",
          `الزائر <b>${esc(d.visitor)}</b> · ختم ${d.position} من ${d.required}${d.next_reward ? `<br>اكتملت أختامه! زيارته القادمة: <b>${esc(d.next_reward)}</b>` : ""}<br><span class="sub">وصل للزائر إشعار بالختم.</span>`, acts, 6000, back);
      }
      loadStaffStats();
    } catch (e) {
      const d = e.data || {};
      if (e.code === "offer_used") showRes("warn", "gift", "الزائر استخدم عرضك مسبقًا", `${esc(d.visitor || "الزائر")} حصل على <b>${esc(d.reward || "العرض")}</b>${d.used_at ? " " + esc(dayTime(d.used_at)) : ""}.<br>عرض الجواز يُستخدم مرة واحدة لكل زائر، فما تنحسب زيارة جديدة.`, scanNextBtn(), 8000);
      else if (e.code === "cooldown") showRes("warn", "clock", "أُضيف ختم قبل قليل", `${esc(d.visitor || "")} — يمكن إضافة ختم جديد ${d.retry_at ? "بعد " + esc(time(d.retry_at)) : "لاحقًا"}`, scanNextBtn(), 7000);
      else if (e.code === "pass_not_paid") showRes("warn", "lock", "الجواز غير مفعّل", `${esc(d.visitor || "الزائر")} لم يُكمل الدفع بعد. وجّهه إلى منصة المنظمين.`, scanNextBtn(), 8000);
      else showRes("err", "x", "لم تتم الإضافة", esc(errMsg(e)), scanNextBtn(), 7000);
    } finally { S.work.busy = false; }
  }

  /* ---------- المنظم: اعتماد الجوازات لفعاليته فقط ---------- */
  const orgEv = () => {
    const list = orgEvents();
    if (!S.work.orgEvent || !list.find((e) => e.id === S.work.orgEvent)) S.work.orgEvent = (list.find((e) => e.id === EV) || list[0] || {}).id;
    return S.work.orgEvent;
  };
  async function renderOrg(sw) {
    const list = orgEvents(), id = orgEv(), ev = list.find((e) => e.id === id) || {};
    onScan = orgLookup; onBand = orgBand; onBandOrder = orgBandOrder; onShowTicket = orgShowTicket;
    if (isTheater(id)) {
      scr.innerHTML = `<div class="ohead" style="background:linear-gradient(150deg,#7E1F5C,#5A2A78)">${sw}
          <div><div style="font-size:12.5px;opacity:.85">منظم · ${esc(firstName(myName()))}</div><h2>${esc((ev.name || "").split("—")[0].trim())}</h2></div>
          ${list.length > 1 ? `<select data-c="org-event" aria-label="الفعالية">${list.map((e) => `<option value="${esc(e.id)}" ${e.id === id ? "selected" : ""}>${esc(e.name)}</option>`).join("")}</select>` : ""}
          <span style="font-size:13px;opacity:.9">امسح تذكرة الزائر عند باب المسرح، وتأكد من العرض وعدد المقاعد، وبعدها سجّل دخوله.</span></div>
        <div class="pad stack" style="padding-top:16px">
          ${scanUI("امسح تذكرة العرض", "عند باب المسرح · تسجيل الدخول")}
          <p class="sub" style="text-align:center">الزائر يعرض التذكرة من «تذاكري» في جواله. التذكرة تدخل مرة وحدة بس.</p>
        </div>`;
      onScan = () => showRes("warn", "award", "هذا مو تذكرة عرض", "امسح <b>تذكرة العرض</b> من «تذاكري» في جوال الزائر.", scanNextBtn(), 6000);
      onBand = null; onBandOrder = null;
      return;
    }
    scr.innerHTML = `<div class="ohead">${sw}
        <div><div style="font-size:12.5px;opacity:.85">منظم · ${esc(firstName(myName()))}</div><h2>${esc((ev.name || "").split("—")[0].trim())}</h2></div>
        ${list.length > 1 ? `<select data-c="org-event" aria-label="الفعالية">${list.map((e) => `<option value="${esc(e.id)}" ${e.id === id ? "selected" : ""}>${esc(e.name)}</option>`).join("")}</select>` : ""}
        <span style="font-size:13px;opacity:.9">امسح جواز الزائر بعد استلام المبلغ لتفعيله، أو طلب سوار الأمان لتسليمه، أو سوار الطفل لإبلاغ ولي أمره.</span></div>
      <div class="pad stack" style="padding-top:16px">
        ${scanUI("امسح التذكرة أو الجواز أو السوار", "تذاكر العروض · تفعيل الجواز · سوار أمان الطفل")}
        <label class="card flat row" style="gap:10px;padding:10px 14px">${bi("pin")}<span class="grow"><span class="sub" style="display:block">نقطة التنظيم (تظهر لولي الأمر)</span><input class="input" data-c="org-point" value="${esc(orgPoint())}" maxlength="60" style="min-height:40px;margin-top:4px"></span></label>
        <button class="card row" data-a="sub" data-name="mapedit" data-id="${esc(id)}" style="gap:12px">${bi("map")}<span class="grow"><b>خريطة الفعالية والتوصيل وسعر السوار</b><span class="sub" style="display:block">البوابات ودورات المياه ومواقع الشركاء</span></span>${ic("fwd", 16, 2)}</button>
        <div class="kpis3" id="orgAct" style="grid-template-columns:1fr 1fr"><div><b>–</b><span>فعّلتها اليوم</span></div><div><b>–</b><span>المجموع</span></div></div>
      </div>`;
    loadOrgActivity();
  }
  async function loadOrgActivity() {
    try {
      const d = await A.urpc("org_my_activity", { p_event: orgEv() });
      const el = $("#orgAct"); if (el) el.innerHTML = `<div><b class="num">${d.today}</b><span>فعّلتها اليوم</span></div><div><b class="num">${d.total}</b><span>المجموع</span></div>`;
    } catch (e) { /* ignore */ }
  }

  /* ---------- إدارة شُرفة: لكل فعالية على حدة ---------- */
  const adminEv = () => S.adminEv || EV;
  function renderAdmin() {
    const t = S.adminTab || "content", evs = allEvents(), cur = adminEv();
    scr.innerHTML = `<div class="ohead" style="background:linear-gradient(150deg,#5F4486,#7B5BA7)"><div class="between"><div><div style="font-size:12.5px;opacity:.85">إدارة شُرفة</div><h2>${esc(((evById(cur) || {}).name || cur).split("—")[0].trim())}</h2></div></div>
        <div class="chips">${evs.map((e) => `<button data-a="admin-ev" data-id="${esc(e.id)}" aria-pressed="${e.id === cur}"${e.visible ? "" : ' style="opacity:.65"'}>${e.visible ? "" : ic("lock", 14) + " "}${esc(e.name.split("—")[0].trim())}${e.visible ? "" : " · مخفية"}</button>`).join("")}<button data-a="admin-new-ev">+ فعالية</button></div>
        <div class="seg seg-scroll" role="group" aria-label="الأقسام" style="background:rgba(250,246,240,.14)">${[["content", "المحتوى"], ["shows", "العروض"], ["games", "الألعاب"], ["packages", "الباقات"], ["orgs", "المنظمون"], ["partners", "الشركاء"], ["promos", "الإعلانات"], ["market", "الباقات والعجلة"], ["stats", "المؤشرات"], ["security", "الأمان"]].map(([k, l]) => `<button data-a="admin-tab" data-k="${k}" aria-pressed="${t === k}">${l}</button>`).join("")}</div></div>
      <div class="pad stack wrap-md" style="padding-top:16px" id="pfBody"><div class="skel"></div><div class="skel"></div></div><div class="sp"></div>`;
    if (t === "content") renderEventForm(S.newEvent ? null : cur);
    else if (t === "orgs") loadPlatform().then(() => loadEventOrgs(cur));
    else if (t === "partners") loadAdminPartners();
    else if (t === "games") loadGamesAdmin(cur);
    else if (t === "packages") loadPackagesAdmin(cur);
    else if (t === "security") loadSecurity();
    else if (t === "promos") loadPromosAdmin();
    else if (t === "market") loadMarketAdmin();
    else if (t === "shows") loadShowsAdmin(cur);
    else loadAdminStats();
  }
  const media = {};
  function renderEventForm(id) {
    const el = $("#pfBody"); if (!el) return;
    const e = id ? (evById(id) || {}) : { status: "soon", db: {} }, x = e.db || {};
    media.image = x.image || null; media.logo = x.logo || null;
    const prev = (k, u) => u ? `<img src="${esc(img(u))}" alt="" style="width:100%;height:100%;object-fit:cover">` : `<span class="sub">${k === "image" ? "صورة الغلاف" : "الشعار"}</span>`;
    el.innerHTML = `<form class="stack" data-f="event" novalidate>
      ${id ? "" : `<div class="msg info">فعالية جديدة: اختر معرّفًا قصيرًا بالإنجليزية (مثل: winter-fest-2026). لا يمكن تغييره لاحقًا.</div>
        <div class="field"><label for="ev-id">المعرّف</label><input class="input" id="ev-id" name="id" dir="ltr" maxlength="40" placeholder="my-event-2026" required></div>`}
      ${id ? `<button type="button" class="card row" data-a="sub" data-name="mapedit" data-id="${esc(id)}" style="gap:12px">${bi("map")}<span class="grow"><b>خريطة الفعالية والتوصيل وسعر سوار الأمان</b><span class="sub" style="display:block">البوابات ودورات المياه والمسرح ومواقع الشركاء</span></span>${ic("fwd", 16, 2)}</button>` : ""}
      <div class="card stack" style="gap:10px;${e.visible === false ? "border:1.5px solid var(--err)" : ""}"><b>ظهور الفعالية</b>
        <label class="check"><input type="checkbox" name="visible" ${e.visible === false ? "" : "checked"}> <span>إظهار الفعالية في شُرفة للزوار والشركاء</span></label>
        <span class="sub">عند الإخفاء تختفي الفعالية من التطبيق، ويتوقف بيع الجواز وتسجيل الشركاء. لا يُحذف شيء: الجوازات والأختام والشركاء والإحصاءات تبقى محفوظة، وتقدر ترجّعها في أي وقت.</span></div>
      <div class="card stack" style="gap:12px"><b>المحتوى الظاهر للزوار</b>
        <div class="field"><label for="ev-name">اسم الفعالية</label><input class="input" id="ev-name" name="name" maxlength="80" value="${esc(x.name || e.name || "")}" required></div>
        <div class="field"><label for="ev-sum">نبذة</label><textarea class="input" id="ev-sum" name="summary" maxlength="400" rows="3" style="height:auto;padding:10px 14px">${esc(x.summary || e.summary || "")}</textarea></div>
        <div class="grid2">
          <div class="field"><label for="ev-date">التاريخ</label><input class="input" id="ev-date" name="date" maxlength="80" placeholder="15 – 17 نوفمبر 2026" value="${esc(x.date || e.date || "")}"></div>
          <div class="field"><label for="ev-hours">الأوقات</label><input class="input" id="ev-hours" name="hours" maxlength="80" placeholder="من 4 إلى 9 مساءً" value="${esc(x.hours || "")}"></div>
        </div>
        <div class="field"><label for="ev-loc">المكان</label><input class="input" id="ev-loc" name="location" maxlength="120" value="${esc(x.location || e.location || "")}"></div>
        <div class="field"><label for="ev-st">حالة الفعالية</label><select class="input" id="ev-st" name="status">${[["soon", "قريبًا"], ["available", "متاحة"], ["ended", "انتهت"]].map(([k, l]) => `<option value="${k}" ${(x.status || e.status) === k ? "selected" : ""}>${l}</option>`).join("")}</select></div>
        <div class="grid2">
          <div class="field"><span>صورة الغلاف</span><label class="media-box" style="aspect-ratio:16/9">${prev("image", media.image || e.image)}<input type="file" accept="image/png,image/jpeg,image/webp" data-c="ev-media" data-k="image" hidden></label></div>
          <div class="field"><span>الشعار</span><label class="media-box" style="aspect-ratio:1/1;max-width:9rem">${prev("logo", media.logo || e.logo)}<input type="file" accept="image/png,image/jpeg,image/webp" data-c="ev-media" data-k="logo" hidden></label></div>
        </div>
        <div class="grid2">
          <div class="field"><label for="ev-c1">لون الهوية 1</label><input class="input" id="ev-c1" name="color_from" type="color" value="${esc(x.color_from || (e.colors || {}).from || "#2A1E40")}" style="padding:4px"></div>
          <div class="field"><label for="ev-c2">لون الهوية 2</label><input class="input" id="ev-c2" name="color_to" type="color" value="${esc(x.color_to || (e.colors || {}).to || "#4A3870")}" style="padding:4px"></div>
        </div>
        <div class="field"><label for="ev-sort">ترتيب الظهور</label><input class="input" id="ev-sort" name="sort" type="number" min="0" max="999" value="${esc(x.sort != null ? x.sort : 100)}"></div>
      </div>
      <div class="card stack" style="gap:12px"><b>الجواز الرقمي والشركاء</b>
        <label class="check"><input type="checkbox" name="active" ${x.active ? "checked" : ""}> <span>بيع الجواز الرقمي مفتوح لهذه الفعالية</span></label>
        <div class="grid2">
          <div class="field"><label for="ev-price">سعر الجواز (بيسة)</label><input class="input" id="ev-price" name="price" type="number" min="0" max="100000" step="50" value="${esc(x.price_baisa != null ? x.price_baisa : 1000)}"><span class="sub">1000 بيسة = 1 ريال</span></div>
          <div class="field"><label for="ev-pay">تعليمات الدفع للزائر</label><input class="input" id="ev-pay" name="pay_note" maxlength="300" value="${esc(x.pay_note || "")}"></div>
        </div>
        <label class="check"><input type="checkbox" name="partner_signup" ${x.partner_signup !== false ? "checked" : ""}> <span>تسجيل الشركاء مفتوح لهذه الفعالية</span></label>
      </div>
      <div class="card stack" style="gap:12px"><b>نوع الجواز</b>
        <label class="opt"><input type="radio" name="pass_mode" value="loyalty" ${x.pass_mode !== "offers" ? "checked" : ""}><span class="grow">بطاقات الولاء<span class="sub" style="display:block;font-weight:500">كل كشك له بطاقة أختام ومكافأة بعد عدد زيارات</span></span></label>
        <label class="opt"><input type="radio" name="pass_mode" value="offers" ${x.pass_mode === "offers" ? "checked" : ""}><span class="grow">جواز الفعالية (عروض + صندوق الشركاء)<span class="sub" style="display:block;font-weight:500">كل كشك عرض واحد يُستخدم مرة لكل زائر، وجزء من مبيعات الجواز يتوزع على الشركاء حسب زياراتهم</span></span></label>
        <div class="field"><label for="ev-pool">نسبة صندوق الشركاء من مبيعات الجواز (%)</label><input class="input" id="ev-pool" name="pool_pct" type="number" min="0" max="90" value="${esc(x.pool_pct != null ? x.pool_pct : 50)}"><span class="sub">تُستخدم في «جواز الفعالية» فقط. الباقي لشُرفة.</span></div>
      </div>
      <div id="evMsg"></div>
      <button class="btn btn-cta" type="submit">${id ? "حفظ المحتوى" : "إضافة الفعالية"}</button>
      ${id ? `<button type="button" class="btn btn-line" data-a="admin-preview">${ic("eye", 18)} معاينة كما يراها الزائر</button>` : ""}
    </form>`;
  }
  /* ---------- الإدارة: سجل الأمان ---------- */
  const AUDIT_AR = { admin_session: "دخول حساب إدارة", login_failed: "محاولة دخول خاطئة", rate_limited: "تجاوز حد الطلبات", insert: "إضافة", update: "تعديل", delete: "حذف",
    login: "تسجيل دخول", user_signedup: "حساب جديد", user_recovery_requested: "طلب استعادة كلمة المرور", user_updated_password: "تغيير كلمة المرور",
    user_modified: "تعديل الحساب", factor_in_progress: "بدء تفعيل التحقق بخطوتين", factor_verified: "تفعيل التحقق بخطوتين", factor_unenrolled: "إيقاف التحقق بخطوتين", user_deleted: "حذف حساب" };
  const TBL_AR = { events: "الفعاليات", stalls: "الأكشاك", partners: "الشركاء", organizers: "المنظمون", organizer_requests: "طلبات المنظمين", shurfa_admins: "مدراء شُرفة",
    stall_staff: "موظفو الأكشاك", games: "الألعاب", game_staff: "مشغّلو الألعاب", visitors: "الجوازات", game_tickets: "تذاكر الألعاب", auth: "الحساب", bands: "الأساور" };
  async function loadSecurity() {
    const box = $("#pfBody"); if (!box) return;
    let d;
    try { d = await A.urpc("admin_security_log", { p_limit: 120 }); } catch (e) { box.innerHTML = `<div class="msg err">${esc(errMsg(e))}</div>`; return; }
    const row = (at, title, sub, warn) => `<div class="li"><span class="ico-tile" style="width:34px;height:34px;${warn ? "background:var(--err-soft);color:var(--err)" : "background:var(--sand-2);color:var(--ink)"}">${ic(warn ? "lock" : "list", 16)}</span><div class="grow"><b style="font-size:14px">${title}</b><div class="sub" dir="auto">${sub}</div></div><span class="sub">${esc(dayTime(at))}</span></div>`;
    box.innerHTML = `${d.alerts.length ? `<div class="result r-err"><span class="big">${ic("lock", 26, 2.2)}</span><h3>تنبيه: محاولات دخول خاطئة متكررة</h3>
        <span class="sub" style="color:var(--ink)">${d.alerts.map((a) => `رقم ينتهي بـ <b dir="ltr">${esc(a.target)}</b>: ${a.fails} محاولات خلال الساعة`).join("<br>")}<br>بعد 5 محاولات يُوقف الدخول لهذا الرقم 15 دقيقة تلقائيًا.</span></div>`
        : `<div class="result r-ok"><span class="big">${ic("shield", 26, 2.2)}</span><h3>لا توجد تنبيهات</h3><span class="sub" style="color:var(--ink)">لا محاولات دخول خاطئة متكررة خلال الساعة الماضية.</span></div>`}
      <div class="kpis3" style="grid-template-columns:1fr 1fr"><div><b class="num">${d.blocked_now || 0}</b><span>موقوف الآن</span></div><div><b class="num">${d.alerts.length}</b><span>تنبيهات الساعة</span></div></div>
      <h3 class="sec-t">أحداث الحسابات (Supabase Auth)</h3>
      <div class="card" style="padding:4px 14px">${(d.auth || []).length ? d.auth.map((e) => row(e.at, esc(AUDIT_AR[e.action] || e.action), `<span dir="ltr">${esc(e.who || "")}</span>${e.ip ? ` · <span dir="ltr">${esc(e.ip)}</span>` : ""}`, /password|factor_unenrolled|deleted/.test(e.action))).join("") : '<div class="li sub">لا توجد أحداث.</div>'}</div>
      <h3 class="sec-t">سجل العمليات</h3>
      <div class="card" style="padding:4px 14px">${d.events.length ? d.events.map((e) => row(e.at, `${esc(AUDIT_AR[e.action] || e.action)} · ${esc(TBL_AR[e.tbl] || e.tbl || "")}`,
          `<span dir="ltr">${esc(e.actor || "زائر")}</span>${e.details ? ` · <span dir="ltr" style="font-size:11.5px">${esc(JSON.stringify(e.details).slice(0, 140))}</span>` : ""}`, /login_failed|rate_limited|delete/.test(e.action))).join("") : '<div class="li sub">لا توجد أحداث بعد.</div>'}</div>
      <p class="sub">كلمات المرور لا تُحفظ ولا تظهر في أي سجل. أرقام الهواتف تظهر مختصرة.</p>`;
  }
  const gameMedia = { image: null };
  /* ---------- إدارة شُرفة: تكوين باقات الفرد / العائلة / الربع من منتجات الأكشاك ---------- */
  const PK_KINDS = [["single", "باقة الفرد", "لشخص واحد"], ["family", "باقة العائلة", "لأربعة أشخاص"], ["friends", "باقة الربع", "للشلة"]];
  async function loadPackagesAdmin(ev) {
    const box = $("#pfBody"); if (!box) return;
    let d;
    try { d = await A.urpc("admin_list_packages", { p_event: ev }); } catch (e) { box.innerHTML = `<div class="msg err">${esc(errMsg(e))}</div>`; return; }
    const cat = d.catalog || [];
    if (!cat.length) { box.innerHTML = `<div class="empty card">${ic("grid", 36)}<b>ما فيه منتجات للباقات بعد</b><span>المنتجات تظهر هنا بعد ما يضيفها الشركاء في نموذج التسجيل وتعتمد أكشاكهم.</span></div>`; return; }
    box.innerHTML = `<p class="sub">كوّن كل باقة من منتجات الأكشاك المعتمدة. حط الكمية لكل منتج (0 = مو داخل الباقة). السعر يُحسب من أسعار الأكشاك داخل الباقات.</p>`
      + PK_KINDS.map(([k, n, hint]) => {
        const pk = (d.packages || []).find((x) => x.kind === k) || {}, q = Object.fromEntries((pk.items || []).map((x) => [x.item, x.qty]));
        return `<form class="card stack" data-f="pkg-admin" data-kind="${k}" style="gap:10px">
          <div class="between"><b style="font-size:17px">${n}</b><label class="check" style="margin:0"><input type="checkbox" name="active" ${pk.active === false ? "" : "checked"}> <span>ظاهرة للزوار</span></label></div>
          <div class="field"><label>اسم الباقة</label><input class="input" name="name" maxlength="40" value="${esc(pk.name || n)}"></div>
          <div class="field"><label>وصف قصير</label><input class="input" name="description" maxlength="160" placeholder="${hint}" value="${esc(pk.description || "")}"></div>
          <div class="card flat" style="padding:2px 12px">${cat.map((i) => `<div class="li"><div class="grow"><b style="font-size:14px">${esc(i.name)}</b><div class="sub">${esc(i.stall_name)} · ${esc(CAT[i.category] || "")} · <s>${omr(i.before)}</s> ${omr(i.after)}</div></div>
              <input class="input" name="q" data-item="${esc(i.id)}" data-b="${i.before}" data-a="${i.after}" type="number" min="0" max="10" value="${q[i.id] || 0}" style="width:64px;text-align:center" data-c="pk-adm" aria-label="كمية ${esc(i.name)}"></div>`).join("")}</div>
          <div class="between"><span class="sub pk-adm-t"></span><button class="btn btn-cta btn-sm" type="submit" style="width:auto;padding:0 18px;flex:none">حفظ</button></div>
        </form>`; }).join("");
    box.querySelectorAll("form[data-f=pkg-admin]").forEach(pkAdmTotal);
  }
  function pkAdmTotal(f) {
    let b = 0, a = 0, n = 0, st = new Set();
    f.querySelectorAll("input[name=q]").forEach((x) => { const q = Math.max(0, Math.min(10, parseInt(x.value || "0", 10) || 0)); if (q) { b += q * +x.dataset.b; a += q * +x.dataset.a; n++; } });
    const t = f.querySelector(".pk-adm-t"); if (t) t.innerHTML = n ? `${plural(n, "منتج واحد", "منتجين", "منتجات", "منتج")} · <s>${omr(b)}</s> <b style="color:var(--ink)">${omr(a)}</b> · وفّر ${savePct(b, a)}%` : "ما فيه منتجات";
  }
  async function loadGamesAdmin(ev) {
    const box = $("#pfBody"); if (!box) return;
    S.gameEv = ev;
    if (S.gameEdit) return renderGameForm(box);
    let list = [];
    try { list = await A.urpc("admin_list_games", { p_event: ev }); } catch (e) { box.innerHTML = `<div class="msg err">${esc(errMsg(e))}</div>`; return; }
    S.gamesAdmin = list;
    setTimeout(() => list.forEach((g) => loadGameStaff(g.id)), 0);
    box.innerHTML = `<div class="between"><b>ألعاب ${esc(((evById(ev) || {}).name || ev).split("—")[0].trim())}</b><button class="btn btn-cta btn-sm" data-a="game-new" style="width:auto;padding:0 16px">+ إضافة لعبة</button></div>
      <p class="sub">اللعبة المفعّلة تظهر مباشرة للزوار في صفحة «تذاكر الألعاب». تذاكر كل لعبة يمسحها <b>مشغّل اللعبة</b> (صاحبها أو الماسك لها)، وليس منظم المهرجان.</p>
      ${list.length ? list.map((g) => `<div class="card stack" style="gap:10px">
        <div class="row" style="gap:12px"><span class="ico-tile" style="width:56px;height:56px;border-radius:14px;overflow:hidden;background:var(--gold-soft);color:var(--gold-ink)">${g.image ? `<img src="${esc(img(g.image))}" alt="" style="width:100%;height:100%;object-fit:cover">` : bi("game")}</span>
          <div class="grow"><b>${esc(g.name)}</b><div class="sub">${fmtPrice(g.price_baisa)}${g.min_age ? ` · +${g.min_age} سنوات` : ""}${g.capacity ? ` · السعة ${g.capacity}` : " · بدون حد"}</div></div>
          ${g.active ? '<span class="st st-ok">مفعّلة</span>' : '<span class="st st-mute">متوقفة</span>'}</div>
        <div class="kpis3" style="grid-template-columns:repeat(4,1fr)"><div><b class="num">${g.sold}</b><span>محجوزة</span></div><div><b class="num">${g.paid}</b><span>مدفوعة</span></div><div><b class="num">${g.entered}</b><span>دخلوا</span></div><div><b class="num" style="font-size:15px">${g.revenue ? fmtPrice(g.revenue) : "0"}</b><span>الإيراد</span></div></div>
        <div class="card flat stack" style="gap:8px;padding:12px"><b style="font-size:14px">${bi("users")} مشغّلو اللعبة</b><div class="stack" style="gap:6px" id="gs-${esc(g.id)}"><span class="sub">…</span></div>
          <form class="row" data-f="game-staff" data-id="${esc(g.id)}" style="gap:8px"><input class="input" name="email" type="email" dir="ltr" placeholder="بريد مشغّل اللعبة" style="min-height:42px" required><button class="btn btn-dark btn-sm" type="submit" style="width:auto;padding:0 14px">إضافة</button></form>
          <span class="sub">مشغّل اللعبة يسجّل بحسابه العادي بنفس البريد، فتظهر له «لعبتي» ليمسح تذاكرها ويستلم الدفع.</span></div>
        <button class="btn btn-line btn-sm" data-a="game-edit" data-id="${esc(g.id)}">${ic("edit", 16)} تعديل</button></div>`).join("")
        : `<div class="empty card">${bi("game")}<b>ما فيه ألعاب بعد</b><span>أضف أول لعبة، وتظهر مباشرة في صفحة تذاكر الألعاب.</span></div>`}`;
  }
  async function loadGameStaff(id) {
    const el = $("#gs-" + id); if (!el) return;
    try {
      const l = await A.urpc("admin_list_game_staff", { p_game: id });
      el.innerHTML = l.length ? l.map((x) => `<div class="between"><span dir="ltr" style="font-size:14px">${esc(x.email)}</span><span class="row" style="gap:6px">${x.linked ? '<span class="st st-ok">مسجّل</span>' : '<span class="st st-warn">لم يسجّل بعد</span>'}<button class="linkbtn" data-a="game-staff-rm" data-id="${esc(id)}" data-email="${esc(x.email)}" style="color:var(--err);padding:0;min-height:auto">حذف</button></span></div>`).join("")
        : '<span class="sub">ما فيه مشغّل بعد.</span>';
    } catch (e) { el.innerHTML = `<span class="sub">${esc(errMsg(e))}</span>`; }
  }
  function renderGameForm(box) {
    const g = S.gameEdit === "new" ? { active: true, price_baisa: 500, sort: 100 } : ((S.gamesAdmin || []).find((x) => x.id === S.gameEdit) || {});
    gameMedia.image = g.image || null;
    box.innerHTML = `<form class="stack" data-f="game" novalidate>
      <div class="between"><b>${g.id ? "تعديل اللعبة" : "لعبة جديدة"}</b><button type="button" class="linkbtn" data-a="game-back">رجوع للقائمة</button></div>
      <label class="media-box" style="aspect-ratio:16/9">${g.image ? `<img src="${esc(img(g.image))}" alt="" style="width:100%;height:100%;object-fit:cover">` : `<span class="sub">صورة اللعبة (اختياري)</span>`}
        <input type="file" accept="image/png,image/jpeg,image/webp" data-c="game-img" hidden></label>
      <div class="field"><label for="gm-name">اسم اللعبة</label><input class="input" id="gm-name" name="name" maxlength="60" value="${esc(g.name || "")}" required></div>
      <div class="field"><label for="gm-desc">وصف قصير</label><textarea class="input" id="gm-desc" name="description" maxlength="300" rows="2" style="height:auto;padding:10px 14px">${esc(g.description || "")}</textarea></div>
      <div class="grid2">
        <div class="field"><label for="gm-price">سعر التذكرة (بيسة)</label><input class="input" id="gm-price" name="price" type="number" min="0" max="100000" step="50" value="${esc(g.price_baisa != null ? g.price_baisa : 500)}"><span class="sub">1000 بيسة = 1 ريال · 0 = مجانية</span></div>
        <div class="field"><label for="gm-age">أقل عمر (اختياري)</label><input class="input" id="gm-age" name="min_age" type="number" min="0" max="99" value="${esc(g.min_age != null ? g.min_age : "")}"></div>
      </div>
      <div class="grid2">
        <div class="field"><label for="gm-cap">عدد التذاكر المتاحة</label><input class="input" id="gm-cap" name="capacity" type="number" min="0" max="100000" value="${esc(g.capacity || "")}" placeholder="فارغ = بدون حد"></div>
        <div class="field"><label for="gm-sort">ترتيب الظهور</label><input class="input" id="gm-sort" name="sort" type="number" min="0" max="999" value="${esc(g.sort != null ? g.sort : 100)}"></div>
      </div>
      <label class="check"><input type="checkbox" name="active" ${g.active !== false ? "checked" : ""}> <span>مفعّلة: تظهر للزوار ويمكن حجزها</span></label>
      <div id="gmMsg"></div>
      <button class="btn btn-cta" type="submit">${g.id ? "حفظ اللعبة" : "إضافة اللعبة"}</button>
    </form>`;
  }
  /* ---------- إدارة: الإعلانات في الرئيسية ---------- */
  const PR_KIND = { event: "فعالية", partner: "شريك", custom: "إعلان خاص" };
  const omanDate = (iso) => iso ? new Date(new Date(iso).getTime() + 4 * 3600e3).toISOString().slice(0, 10) : "";
  async function loadPromosAdmin() {
    const el = $("#pfBody"); if (!el) return;
    el.innerHTML = `<div class="skel"></div><div class="skel"></div>`;
    try {
      const evs = shownEvents();
      const [list, ...stalls] = await Promise.all([A.urpc("admin_list_promos"), ...evs.map((e) => A.rpc("list_stalls", { p_event: e.id }).catch(() => []))]);
      S.prList = list || [];
      S.prStalls = evs.flatMap((e, i) => (stalls[i] || []).map((x) => ({ id: x.id, name: x.name, ev: e.id, evName: (e.name || "").split("—")[0].trim() })));
    } catch (e) { el.innerHTML = `<div class="msg err">${esc(errMsg(e))}</div>`; return; }
    paintPromosAdmin();
  }
  function paintPromosAdmin() {
    const el = $("#pfBody"); if (!el) return;
    const L = S.prList || [], E = S.prEdit;
    const stallName = (p) => p.stall_name || ((S.prStalls || []).find((x) => x.id === p.stall_id) || {}).name || "شريك";
    const evName = (id) => ((evById(id) || {}).name || id || "").split("—")[0].trim();
    const state = (p) => !p.active ? '<span class="st st-mute">متوقف</span>' : p.live ? '<span class="st st-ok">ظاهر الحين</span>' : '<span class="st st-warn">مجدول / منتهي</span>';
    const row = (p) => `<div class="card stack" style="gap:8px"><div class="between"><span class="row" style="gap:8px"><span class="st st-purple">${PR_KIND[p.kind]}</span>${state(p)}</span><span class="sub">ترتيب ${p.sort}</span></div>
        <b>${esc(p.title || (p.kind === "partner" ? stallName(p) : evName(p.event_id)))}</b>
        <span class="sub">${p.kind === "event" ? "تفتح صفحة " + esc(evName(p.event_id)) : p.kind === "partner" ? "تفتح صفحة الشريك " + esc(stallName(p)) : `<span dir="ltr">${esc(p.link || "")}</span>`}${p.starts_at || p.ends_at ? ` · ${p.starts_at ? "من " + omanDate(p.starts_at) : ""} ${p.ends_at ? "إلى " + omanDate(p.ends_at) : ""}` : ""}</span>
        <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn btn-line btn-sm" style="width:auto" data-a="pr-edit" data-id="${esc(p.id)}">${ic("edit", 16)} تعديل</button>
          <button class="btn btn-line btn-sm" style="width:auto" data-a="pr-toggle" data-id="${esc(p.id)}">${p.active ? "إيقاف" : "تشغيل"}</button>
          <button class="btn btn-line btn-sm" style="width:auto;color:var(--err)" data-a="pr-del" data-id="${esc(p.id)}">حذف</button></div></div>`;
    const k = (E && E.kind) || "event", v = E || {};
    const form = E ? `<form class="card stack" data-f="promo" data-kind="${k}" novalidate style="gap:12px;border:1.5px solid var(--purple)">
        <b>${v.id ? "تعديل الإعلان" : "إعلان جديد"}</b>
        <div class="seg" role="radiogroup" aria-label="نوع الإعلان">${Object.entries(PR_KIND).map(([kk, l]) => `<button type="button" data-a="pr-kind" data-k="${kk}" aria-pressed="${k === kk}">${l}</button>`).join("")}</div>
        <div class="field g-event"><label for="pr-ev">الفعالية</label><select class="input" id="pr-ev" name="event_id">${allEvents().map((e) => `<option value="${esc(e.id)}" ${v.event_id === e.id ? "selected" : ""}>${esc((e.name || "").split("—")[0].trim())}${e.visible ? "" : " (مخفية)"}</option>`).join("")}</select></div>
        <div class="field g-partner"><label for="pr-st">الشريك</label>${(S.prStalls || []).length ? `<select class="input" id="pr-st" name="stall_id">${S.prStalls.map((x) => `<option value="${esc(x.id)}" ${v.stall_id === x.id ? "selected" : ""}>${esc(x.name)} · ${esc(x.evName)}</option>`).join("")}</select>` : `<div class="msg info">ما فيه شركاء معتمدون للحين.</div>`}</div>
        <div class="field"><label for="pr-t">العنوان <small class="sub g-opt">(اختياري: يُستخدم اسم الفعالية أو الشريك)</small></label><input class="input" id="pr-t" name="title" maxlength="60" value="${esc(v.title || "")}"></div>
        <div class="field"><label for="pr-s">سطر وصف <small class="sub">(اختياري)</small></label><input class="input" id="pr-s" name="subtitle" maxlength="120" value="${esc(v.subtitle || "")}" placeholder="مثال: خصم 20% لحاملي الجواز"></div>
        <div class="field"><label>الصورة <small class="sub g-opt">(اختياري)</small></label>
          <div class="row" style="gap:12px"><span id="pr-prev" style="width:120px;height:68px;border-radius:12px;overflow:hidden;background:var(--sand-2);display:flex;align-items:center;justify-content:center">${v.image ? `<img src="${esc(img(v.image))}" alt="" style="width:100%;height:100%;object-fit:cover">` : '<span class="sub">بدون</span>'}</span>
            <label class="btn btn-line btn-sm" style="width:auto">${ic("edit", 16)} ارفع صورة<input type="file" accept="image/png,image/jpeg,image/webp" id="pr-file" hidden></label></div>
          <input type="hidden" name="image" value="${esc(v.image || "")}"><span class="sub">عرض الصورة أكبر من طولها (مثل 1200×675).</span></div>
        <div class="field g-custom"><label for="pr-l">الرابط (https)</label><input class="input" id="pr-l" name="link" dir="ltr" maxlength="500" value="${esc(v.link || "")}" placeholder="https://"></div>
        <div class="field"><label for="pr-c">نص الزر <small class="sub">(اختياري)</small></label><input class="input" id="pr-c" name="cta" maxlength="24" value="${esc(v.cta || "")}" placeholder="مثال: احجز الحين"></div>
        <div class="row" style="gap:10px"><div class="field grow"><label for="pr-a">يبدأ</label><input class="input" type="date" id="pr-a" name="starts_at" value="${omanDate(v.starts_at)}"></div>
          <div class="field grow"><label for="pr-b">ينتهي</label><input class="input" type="date" id="pr-b" name="ends_at" value="${omanDate(v.ends_at)}"></div>
          <div class="field" style="width:90px"><label for="pr-o">الترتيب</label><input class="input" type="number" id="pr-o" name="sort" min="0" max="999" value="${v.sort ?? 100}"></div></div>
        <label class="check"><input type="checkbox" name="active" ${v.active === false ? "" : "checked"}> <span>ظاهر في الرئيسية</span></label>
        <div id="pr-msg"></div>
        <div class="row" style="gap:10px"><button class="btn btn-cta" type="submit">حفظ الإعلان</button><button type="button" class="btn btn-line" data-a="pr-cancel" style="width:auto">إلغاء</button></div></form>` : "";
    el.innerHTML = `<div class="card flat sub">البطاقات اللي تتحرك أعلى الرئيسية. إذا ما فيه إعلانات ظاهرة، تظهر الفعاليات مكانها تلقائيًا. الأقل في «الترتيب» يظهر أول.</div>
      ${E ? form : `<button class="btn btn-dark" data-a="pr-new">${ic("star", 18)} إعلان جديد</button>`}
      ${L.length ? L.map(row).join("") : `<div class="empty card">ما فيه إعلانات للحين.</div>`}`;
    const fi = $("#pr-file");
    if (fi) fi.addEventListener("change", async () => {
      const file = fi.files && fi.files[0]; if (!file) return;
      const m = $("#pr-msg"); m.innerHTML = `<div class="msg info">جارٍ رفع الصورة…</div>`;
      try { const u = await uploadLogo(file, 1200); const f = $("form[data-f=promo]"); f.image.value = u; $("#pr-prev").innerHTML = `<img src="${esc(u)}" alt="" style="width:100%;height:100%;object-fit:cover">`; m.innerHTML = ""; }
      catch (e) { m.innerHTML = `<div class="msg err">${esc(errMsg(e))}</div>`; }
    });
  }
  const promoPayload = (f) => {
    const k = f.dataset.kind, d = (x, end) => x ? `${x}T${end ? "23:59:59" : "00:00:00"}+04:00` : null;
    return { kind: k, event_id: k === "event" ? f.event_id.value : null, stall_id: k === "partner" && f.stall_id ? f.stall_id.value : null,
      title: f.title.value.trim(), subtitle: f.subtitle.value.trim(), image: f.image.value, link: k === "custom" ? f.link.value.trim() : null, cta: f.cta.value.trim(),
      starts_at: d(f.starts_at.value), ends_at: d(f.ends_at.value, true), sort: +f.sort.value || 100, active: f.active.checked };
  };
  /* ---------- إدارة: المزوّدون + باقات شُرفة + عجلة الحظ ---------- */
  const mkOMR = (b) => b == null || b === "" ? "" : (b / 1000).toString();
  const mkBaisa = (v) => { const x = String(v || "").trim(); if (x === "") return null; const n = toBaisa(x); return isFinite(n) ? n : null; };
  async function loadMarketAdmin() {
    const el = $("#pfBody"); if (!el) return;
    el.innerHTML = `<div class="skel"></div><div class="skel"></div>`;
    try {
      const [pv, bu, wh] = await Promise.all([A.urpc("admin_list_providers"), A.urpc("admin_list_bundles"), A.urpc("admin_list_wheel")]);
      S.mk = { pv: pv || [], bu: bu || [], wh: wh || { prizes: [], spins_today: 0 } };
    } catch (e) { el.innerHTML = `<div class="msg err">${esc(errMsg(e))}</div>`; return; }
    paintMarketAdmin();
  }
  function paintMarketAdmin() {
    const el = $("#pfBody"); if (!el || !S.mk) return;
    const t = S.mkTab || "prov", E = S.mkEdit, M = S.mk;
    const provOpts = (sel, none) => (none ? `<option value="">${none}</option>` : "") + M.pv.map((p) => `<option value="${esc(p.id)}" ${sel === p.id ? "selected" : ""}>${esc(p.name)}${p.active ? "" : " (متوقف)"}</option>`).join("");
    const upl = (id, val, label) => `<div class="field"><label>${label}</label><div class="row" style="gap:12px"><span id="${id}-prev" class="mk-prev">${val ? `<img src="${esc(img(val))}" alt="">` : '<span class="sub">بدون</span>'}</span>
        <label class="btn btn-line btn-sm" style="width:auto">${ic("edit", 16)} ارفع صورة<input type="file" accept="image/png,image/jpeg,image/webp" data-up="${id}" hidden></label></div><input type="hidden" name="${id === "mk-logo" ? "logo" : "image"}" value="${esc(val || "")}"></div>`;
    let body = "";
    if (t === "prov") {
      const v = E && E.type === "prov" ? E.o : null;
      body = (v ? `<form class="card stack" data-f="mk-prov" novalidate style="gap:12px;border:1.5px solid var(--purple)"><b>${v.id ? "تعديل مزوّد" : "مزوّد جديد"}</b>
          <div class="field"><label for="mk-n">الاسم</label><input class="input" id="mk-n" name="name" maxlength="60" value="${esc(v.name || "")}" required></div>
          <div class="row" style="gap:10px"><div class="field grow"><label for="mk-k">النوع</label><select class="input" id="mk-k" name="kind">${Object.entries(PKIND).map(([k, l]) => `<option value="${k}" ${v.kind === k ? "selected" : ""}>${l}</option>`).join("")}</select></div>
            <div class="field grow"><label for="mk-c">المدينة</label><input class="input" id="mk-c" name="city" maxlength="60" value="${esc(v.city || "")}"></div></div>
          <div class="field"><label for="mk-d">وصف قصير</label><input class="input" id="mk-d" name="description" maxlength="300" value="${esc(v.description || "")}"></div>
          ${upl("mk-logo", v.logo, "الشعار")}
          <div class="field"><label for="mk-s">بريد موظفي المزوّد <small class="sub">(كل بريد في سطر · يمسحون القسائم من حسابهم)</small></label><textarea class="input" id="mk-s" name="staff" rows="3" dir="ltr">${esc((v.staff || []).join("\n"))}</textarea></div>
          <label class="check"><input type="checkbox" name="active" ${v.active === false ? "" : "checked"}> <span>نشط</span></label>
          <div id="mk-msg"></div><div class="row" style="gap:10px"><button class="btn btn-cta" type="submit">حفظ</button><button type="button" class="btn btn-line" data-a="mk-cancel" style="width:auto">إلغاء</button></div></form>`
        : `<button class="btn btn-dark" data-a="mk-new" data-k="prov">${ic("users", 18)} مزوّد جديد</button>`)
        + (M.pv.length ? M.pv.map((p) => `<div class="card row" style="gap:12px">${logoTile({ name: p.name, logo: p.logo }, 44)}<div class="grow"><b>${esc(p.name)}</b> ${p.active ? "" : '<span class="st st-mute">متوقف</span>'}
            <div class="sub">${PKIND[p.kind] || ""}${p.city ? " · " + esc(p.city) : ""} · ${(p.staff || []).length} موظف · ${p.used || 0} قسيمة مستخدمة</div></div>
            <button class="btn btn-line btn-sm" style="width:auto" data-a="mk-edit" data-k="prov" data-id="${esc(p.id)}">${ic("edit", 16)}</button></div>`).join("") : `<div class="empty card">أضف أول مزوّد (سينما، مقهى، مطعم...) قبل الباقات.</div>`);
    } else if (t === "bundles") {
      const v = E && E.type === "bundle" ? E.o : null;
      const items = v ? (v.items && v.items.length ? v.items : [{}]) : [];
      body = (v ? `<form class="card stack" data-f="mk-bundle" novalidate style="gap:12px;border:1.5px solid var(--purple)"><b>${v.id ? "تعديل باقة" : "باقة جديدة"}</b>
          <div class="field"><label for="mk-t">اسم الباقة</label><input class="input" id="mk-t" name="title" maxlength="60" value="${esc(v.title || "")}" placeholder="مثال: سهرة سينما وقهوة" required></div>
          <div class="field"><label for="mk-st">سطر وصف</label><input class="input" id="mk-st" name="subtitle" maxlength="140" value="${esc(v.subtitle || "")}"></div>
          <div class="row" style="gap:10px"><div class="field grow"><label for="mk-cat">التصنيف</label><select class="input" id="mk-cat" name="category">${Object.entries(BCAT).map(([k, l]) => `<option value="${k}" ${v.category === k ? "selected" : ""}>${l}</option>`).join("")}</select></div>
            <div class="field grow"><label for="mk-pm">الدفع</label><select class="input" id="mk-pm" name="pay_mode"><option value="voucher" ${v.pay_mode !== "full" ? "selected" : ""}>قسائم: يدفع لكل مزوّد</option><option value="full" ${v.pay_mode === "full" ? "selected" : ""}>سعر كامل لشُرفة (قريبًا)</option></select></div></div>
          ${upl("mk-img", v.image, "صورة الباقة (اختياري)")}
          <b style="font-size:14px">عناصر الباقة</b>
          <div id="mk-items" class="stack" style="gap:10px">${items.map((i) => `<div class="mk-item card flat stack" style="gap:8px">
              <div class="row" style="gap:8px"><select class="input grow" name="i_prov">${provOpts(i.provider_id)}</select><button type="button" class="iconbtn" data-a="mk-item-del" aria-label="حذف">${ic("x", 18)}</button></div>
              <input class="input" name="i_label" maxlength="80" placeholder="العنصر: تذكرة سينما 2D" value="${esc(i.label || "")}">
              <div class="row" style="gap:8px"><label class="field grow"><span class="sub">الأصلي (ر.ع)</span><input class="input" name="i_before" inputmode="decimal" placeholder="3.5" value="${mkOMR(i.before)}"></label>
                <label class="field grow"><span class="sub">بعد الخصم (ر.ع)</span><input class="input" name="i_after" inputmode="decimal" placeholder="2.5" value="${mkOMR(i.after)}"></label>
                <label class="field" style="width:72px"><span class="sub">الكمية</span><input class="input" name="i_qty" type="number" min="1" max="10" value="${i.qty || 1}"></label></div></div>`).join("")}</div>
          <button type="button" class="btn btn-line btn-sm" data-a="mk-item-add" style="width:auto">+ عنصر</button>
          <div class="row" style="gap:10px"><div class="field grow"><label for="mk-pr">سعر الباقة (ر.ع، للدفع الكامل)</label><input class="input" id="mk-pr" name="price" inputmode="decimal" value="${mkOMR(v.price)}"></div>
            <div class="field" style="width:110px"><label for="mk-vd">صلاحية (يوم)</label><input class="input" id="mk-vd" name="valid_days" type="number" min="1" max="365" value="${v.valid_days || 14}"></div>
            <div class="field" style="width:110px"><label for="mk-sk">الكمية المتاحة</label><input class="input" id="mk-sk" name="stock" type="number" min="1" value="${v.stock ?? ""}" placeholder="بدون حد"></div></div>
          <div class="row" style="gap:10px"><div class="field grow"><label for="mk-a">يبدأ</label><input class="input" type="date" id="mk-a" name="starts_at" value="${omanDate(v.starts_at)}"></div>
            <div class="field grow"><label for="mk-b">ينتهي</label><input class="input" type="date" id="mk-b" name="ends_at" value="${omanDate(v.ends_at)}"></div>
            <div class="field" style="width:90px"><label for="mk-o">الترتيب</label><input class="input" type="number" id="mk-o" name="sort" min="0" max="999" value="${v.sort ?? 100}"></div></div>
          <label class="check"><input type="checkbox" name="active" ${v.active === false ? "" : "checked"}> <span>ظاهرة للزوار</span></label>
          <div id="mk-msg"></div><div class="row" style="gap:10px"><button class="btn btn-cta" type="submit">حفظ الباقة</button><button type="button" class="btn btn-line" data-a="mk-cancel" style="width:auto">إلغاء</button></div></form>`
        : M.pv.length ? `<button class="btn btn-dark" data-a="mk-new" data-k="bundle">${bi("box")} باقة جديدة</button>` : `<div class="msg info">أضف مزوّدين أول من تبويب «المزوّدون».</div>`)
        + M.bu.map((b) => `<div class="card stack" style="gap:6px"><div class="between"><b>${esc(b.title)}</b>${!b.active ? '<span class="st st-mute">متوقفة</span>' : b.live ? '<span class="st st-ok">ظاهرة</span>' : '<span class="st st-warn">مجدولة / خلصت</span>'}</div>
            <span class="sub">${b.items.length} عناصر · ${b.pay_mode === "full" ? "سعر كامل " + fmtPrice(b.price) : "تدفع " + fmtPrice(b.after) + " بدل " + fmtPrice(b.before)} · أخذها ${b.taken} · استُخدم ${b.used} قسيمة${b.stock ? ` · من ${b.stock}` : ""}</span>
            <button class="btn btn-line btn-sm" style="width:auto;align-self:flex-start" data-a="mk-edit" data-k="bundle" data-id="${esc(b.id)}">${ic("edit", 16)} تعديل</button></div>`).join("");
    } else {
      const v = E && E.type === "prize" ? E.o : null, P = M.wh.prizes || [];
      const tot = P.filter((x) => x.active).reduce((a, x) => a + x.weight, 0) || 1;
      body = `<div class="card flat sub">لفّات اليوم: <b>${M.wh.spins_today || 0}</b>. العجلة تظهر في الرئيسية لما يكون فيها جائزتين نشطة أو أكثر. «الوزن» يحدد نسبة الفوز، و«الحد اليومي» أقصى عدد للجائزة في اليوم.</div>`
        + (v ? `<form class="card stack" data-f="mk-prize" novalidate style="gap:12px;border:1.5px solid var(--purple)"><b>${v.id ? "تعديل جائزة" : "جائزة جديدة"}</b>
          <div class="field"><label for="mk-pp">المزوّد</label><select class="input" id="mk-pp" name="provider_id">${provOpts(v.provider_id, "بدون جائزة (حظ أوفر)")}</select></div>
          <div class="field"><label for="mk-pl">النص على العجلة</label><input class="input" id="mk-pl" name="label" maxlength="60" value="${esc(v.label || "")}" placeholder="مثال: قهوة مجانية" required></div>
          <div class="row" style="gap:8px"><div class="field grow"><label for="mk-pb">السعر الأصلي (ر.ع)</label><input class="input" id="mk-pb" name="before" inputmode="decimal" value="${mkOMR(v.before)}"></div>
            <div class="field grow"><label for="mk-pa">بعد الجائزة (ر.ع)</label><input class="input" id="mk-pa" name="after" inputmode="decimal" value="${mkOMR(v.after)}" placeholder="0 = مجاني"></div></div>
          <div class="row" style="gap:8px"><div class="field grow"><label for="mk-pw">الوزن</label><input class="input" id="mk-pw" name="weight" type="number" min="1" max="1000" value="${v.weight || 10}"></div>
            <div class="field grow"><label for="mk-pc">الحد اليومي</label><input class="input" id="mk-pc" name="daily_cap" type="number" min="1" value="${v.daily_cap ?? ""}" placeholder="بدون حد"></div>
            <div class="field grow"><label for="mk-pv">صلاحية (يوم)</label><input class="input" id="mk-pv" name="valid_days" type="number" min="1" max="90" value="${v.valid_days || 7}"></div></div>
          <div class="row" style="gap:8px"><div class="field"><label for="mk-pcol">اللون</label><input class="input" id="mk-pcol" name="color" type="color" value="${esc(v.color || WCOL[P.length % WCOL.length])}" style="width:72px;padding:4px"></div>
            <div class="field" style="width:90px"><label for="mk-ps">الترتيب</label><input class="input" id="mk-ps" name="sort" type="number" value="${v.sort ?? 100}"></div></div>
          <label class="check"><input type="checkbox" name="active" ${v.active === false ? "" : "checked"}> <span>نشطة</span></label>
          <div id="mk-msg"></div><div class="row" style="gap:10px"><button class="btn btn-cta" type="submit">حفظ الجائزة</button><button type="button" class="btn btn-line" data-a="mk-cancel" style="width:auto">إلغاء</button></div></form>`
        : `<button class="btn btn-dark" data-a="mk-new" data-k="prize">${bi("gift")} جائزة جديدة</button>`)
        + P.map((w) => `<div class="card row" style="gap:12px"><span style="width:22px;height:22px;border-radius:7px;flex:none;background:${esc(w.color || "#7B5BA7")}"></span>
            <div class="grow"><b>${esc(w.label)}</b> ${w.active ? "" : '<span class="st st-mute">متوقفة</span>'}<div class="sub">${w.provider ? esc(w.provider) : "حظ أوفر"} · فرصة ${w.active ? Math.round(w.weight / tot * 100) : 0}% · اليوم ${w.today || 0}${w.daily_cap ? " من " + w.daily_cap : ""}</div></div>
            <button class="btn btn-line btn-sm" style="width:auto" data-a="mk-edit" data-k="prize" data-id="${esc(w.id)}">${ic("edit", 16)}</button>
            <button class="btn btn-line btn-sm" style="width:auto;color:var(--err)" data-a="mk-del" data-id="${esc(w.id)}">${ic("trash", 16)}</button></div>`).join("");
    }
    el.innerHTML = `<div class="seg" role="group" aria-label="القسم">${[["prov", "المزوّدون"], ["bundles", "الباقات"]].map(([k, l]) => `<button data-a="mk-tab" data-k="${k}" aria-pressed="${t === k}">${l}</button>`).join("")}</div>${body}`;
    el.querySelectorAll("input[data-up]").forEach((fi) => fi.addEventListener("change", async () => {
      const file = fi.files && fi.files[0]; if (!file) return;
      const id = fi.dataset.up, f = fi.closest("form"), m = $("#mk-msg"); m.innerHTML = `<div class="msg info">جارٍ رفع الصورة…</div>`;
      try { const u = await uploadLogo(file, id === "mk-logo" ? 400 : 1200); f.querySelector(`input[name=${id === "mk-logo" ? "logo" : "image"}]`).value = u; $("#" + id + "-prev").innerHTML = `<img src="${esc(u)}" alt="">`; m.innerHTML = ""; }
      catch (e) { m.innerHTML = `<div class="msg err">${esc(errMsg(e))}</div>`; }
    }));
  }
  /* ---------- إدارة: عروض الفعالية (مسرحيات، حفلات، أمسيات) ---------- */
  const SH_KIND = { show: "عرض", opening: "عرض الافتتاح", closing: "عرض الختام", workshop: "ورشة", other: "فعالية مصاحبة" };
  const SH_ST = { scheduled: ["مجدول", "st-ok"], soldout: ["اكتملت المقاعد", "st-warn"], cancelled: ["ملغي", "st-mute"] };
  const arDay = (d) => { try { return new Date(d + "T12:00:00").toLocaleDateString("ar-OM", { weekday: "long", day: "numeric", month: "long" }); } catch (e) { return d || ""; } };
  const arTime = (t) => { if (!t) return ""; const [h, m] = t.split(":").map(Number); return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "صباحًا" : "مساءً"}`; };
  async function loadShowsAdmin(ev) {
    const el = $("#pfBody"); if (!el) return;
    el.innerHTML = `<div class="skel"></div><div class="skel"></div>`;
    try { S.shList = await A.urpc("admin_list_shows", { p_event: ev }); S.shEv = ev; }
    catch (e) { el.innerHTML = `<div class="msg err">${esc(errMsg(e))}</div>`; return; }
    paintShowsAdmin();
  }
  function paintShowsAdmin() {
    const el = $("#pfBody"); if (!el) return;
    const L = S.shList || [], v = S.shEdit;
    const form = v ? `<form class="card stack" data-f="show" novalidate style="gap:12px;border:1.5px solid var(--purple)"><b>${v.id ? "تعديل العرض" : "عرض جديد"}</b>
        <div class="row" style="gap:14px;align-items:flex-start">
          <label class="media-box" style="width:110px;aspect-ratio:3/4;flex:none;cursor:pointer" title="البوستر">${v.poster ? `<img src="${esc(img(v.poster))}" alt="" style="width:100%;height:100%;object-fit:cover">` : '<span class="sub" style="text-align:center">بوستر العرض<br>(طولي)</span>'}
            <input type="file" accept="image/png,image/jpeg,image/webp" id="sh-file" hidden></label>
          <div class="stack grow" style="gap:10px"><div class="field"><label for="sh-t">اسم العرض</label><input class="input" id="sh-t" name="title" maxlength="80" value="${esc(v.title || "")}" required></div>
            <div class="field"><label for="sh-k">النوع</label><select class="input" id="sh-k" name="kind">${Object.entries(SH_KIND).map(([k, l]) => `<option value="${k}" ${(v.kind || "show") === k ? "selected" : ""}>${l}</option>`).join("")}</select></div></div></div>
        <input type="hidden" name="poster" value="${esc(v.poster || "")}">
        <div class="row" style="gap:10px"><div class="field grow"><label for="sh-tr">الفرقة</label><input class="input" id="sh-tr" name="troupe" maxlength="80" value="${esc(v.troupe || "")}"></div>
          <div class="field grow"><label for="sh-d">الإخراج</label><input class="input" id="sh-d" name="director" maxlength="80" value="${esc(v.director || "")}"></div></div>
        <div class="row" style="gap:10px"><div class="field grow"><label for="sh-dt">اليوم</label><input class="input" type="date" id="sh-dt" name="date" value="${esc(v.date || "")}"></div>
          <div class="field grow"><label for="sh-tm">الوقت</label><input class="input" type="time" id="sh-tm" name="time" value="${esc(v.time || "")}"></div></div>
        <div class="row" style="gap:10px"><div class="field grow"><label for="sh-v">المكان / القاعة</label><input class="input" id="sh-v" name="venue" maxlength="120" value="${esc(v.venue || "")}"></div>
          <div class="field" style="width:96px"><label for="sh-du">المدة (دقيقة)</label><input class="input" type="number" id="sh-du" name="duration" min="5" max="600" value="${v.duration ?? ""}"></div>
          <div class="field" style="width:96px"><label for="sh-a">العمر</label><input class="input" id="sh-a" name="age" maxlength="30" value="${esc(v.age || "")}" placeholder="+12"></div></div>
        <div class="field"><label for="sh-ds">نبذة العرض</label><textarea class="input" id="sh-ds" name="description" rows="4" maxlength="1500">${esc(v.description || "")}</textarea></div>
        <div class="field"><label for="sh-c">فريق العمل <small class="sub">(اختياري)</small></label><textarea class="input" id="sh-c" name="cast" rows="2" maxlength="800" placeholder="تأليف: … · تمثيل: … · سينوغرافيا: …">${esc(v.cast || "")}</textarea></div>
        <div class="card flat stack" style="gap:10px"><label class="check"><input type="checkbox" name="booking" ${v.booking ? "checked" : ""}> <span><b>الحجز من تطبيق شُرفة</b> · الزائر يحجز وتنحفظ تذكرته برمز QR، والمنظم يمسحها عند الباب</span></label>
          <div class="row" style="gap:10px"><div class="field grow"><label for="sh-se">عدد المقاعد</label><input class="input" type="number" id="sh-se" name="seats" min="1" value="${v.seats ?? ""}" placeholder="بدون حد"></div>
            <div class="field grow"><label for="sh-mp">أقصى مقاعد للحجز الواحد</label><input class="input" type="number" id="sh-mp" name="max_per" min="1" max="10" value="${v.max_per || 4}"></div></div></div>
        <div class="field"><label for="sh-u">أو رابط حجز خارجي <small class="sub">(اختياري · https)</small></label><input class="input" id="sh-u" name="ticket_url" dir="ltr" maxlength="500" value="${esc(v.ticket_url || "")}" placeholder="https://"></div>
        <div class="row" style="gap:10px"><div class="field grow"><label for="sh-s">الحالة</label><select class="input" id="sh-s" name="status">${Object.entries(SH_ST).map(([k, [l]]) => `<option value="${k}" ${(v.status || "scheduled") === k ? "selected" : ""}>${l}</option>`).join("")}</select></div>
          <div class="field" style="width:96px"><label for="sh-o">الترتيب</label><input class="input" type="number" id="sh-o" name="sort" min="0" max="999" value="${v.sort ?? 100}"></div></div>
        <label class="check"><input type="checkbox" name="published" ${v.published === false ? "" : "checked"}> <span>منشور للزوار</span></label>
        <div id="sh-msg"></div><div class="row" style="gap:10px"><button class="btn btn-cta" type="submit">حفظ العرض</button><button type="button" class="btn btn-line" data-a="sh-cancel" style="width:auto">إلغاء</button></div></form>` : "";
    el.innerHTML = `<div class="card flat sub">عروض «${esc(((evById(S.shEv) || {}).name || S.shEv).split("—")[0].trim())}»: تظهر في صفحة الفعالية في الموقع وفي التطبيق، مرتبة حسب اليوم والوقت.</div>
      ${v ? form : `<button class="btn btn-dark" data-a="sh-new">${bi("ticket")} عرض جديد</button>`}
      ${L.length ? L.map((x) => `<div class="card row" style="gap:12px;align-items:flex-start">
          <span style="width:58px;aspect-ratio:3/4;border-radius:10px;overflow:hidden;flex:none;background:var(--purple-soft);display:flex;align-items:center;justify-content:center">${x.poster ? `<img src="${esc(img(x.poster))}" alt="" style="width:100%;height:100%;object-fit:cover">` : bi("ticket")}</span>
          <div class="grow stack" style="gap:3px"><b>${esc(x.title)}</b><span class="sub">${esc(SH_KIND[x.kind] || "")}${x.troupe ? " · " + esc(x.troupe) : ""}</span>
            <span class="sub">${x.date ? esc(arDay(x.date)) : "اليوم غير محدد"}${x.time ? " · " + esc(arTime(x.time)) : ""}${x.venue ? " · " + esc(x.venue) : ""}</span>
            <span class="row" style="gap:6px;flex-wrap:wrap"><span class="st ${SH_ST[x.status][1]}">${SH_ST[x.status][0]}</span>${x.published ? "" : '<span class="st st-mute">غير منشور</span>'}${x.booking ? `<span class="st st-purple">محجوز ${x.booked || 0}${x.seats ? " من " + x.seats : ""}</span>` : ""}</span></div>
          <div class="stack" style="gap:6px"><button class="btn btn-line btn-sm" style="width:auto" data-a="sh-edit" data-id="${esc(x.id)}">${ic("edit", 16)}</button>
            <button class="btn btn-line btn-sm" style="width:auto;color:var(--err)" data-a="sh-del" data-id="${esc(x.id)}">${ic("trash", 16)}</button></div></div>`).join("")
        : `<div class="empty card">${bi("ticket")}<b>ما فيه عروض للحين</b><span>أضف أول عرض ببوستره وموعده وتفاصيله.</span></div>`}`;
    const fi = $("#sh-file");
    if (fi) fi.addEventListener("change", async () => {
      const file = fi.files && fi.files[0]; if (!file) return;
      const m = $("#sh-msg"); m.innerHTML = `<div class="msg info">جارٍ رفع البوستر…</div>`;
      try { const u = await uploadLogo(file, 1000); const f = $("form[data-f=show]"); f.poster.value = u; S.shEdit.poster = u;
        fi.closest(".media-box").querySelector("img, span").outerHTML = `<img src="${esc(u)}" alt="" style="width:100%;height:100%;object-fit:cover">`; m.innerHTML = ""; }
      catch (e) { m.innerHTML = `<div class="msg err">${esc(errMsg(e))}</div>`; }
    });
  }
  async function loadAdminPartners() {
    const el = $("#pfBody"); if (!el) return;
    try {
      const apps = await A.urpc("admin_list_applications", { p_event: adminEv() });
      el.innerHTML = apps.length ? apps.map(appCard).join("") : `<div class="empty card">${ic("users", 36)}<b>لا توجد طلبات شركاء بعد</b><span>رابط تسجيل الشركاء: <b dir="ltr">${esc(location.origin + location.pathname)}?role=partner&amp;join=partner</b></span></div>`;
    } catch (e) { el.innerHTML = `<div class="msg err">${esc(errMsg(e))}</div>`; }
  }
  async function loadAdminStats() {
    const el = $("#pfBody"); if (!el) return;
    try {
      const OF = isOffers(adminEv());
      const [s, pl] = await Promise.all([A.urpc("admin_stats", { p_event: adminEv() }), OF && isAdmin() ? A.urpc("admin_pool", { p_event: adminEv() }).catch(() => null) : null]);
      S.poolData = pl;
      el.innerHTML = `${pl ? poolHTML(pl) : ""}<div class="kpis3"><div><b class="num">${s.paid}</b><span>جوازات مفعّلة</span></div><div><b class="num">${s.pending_payment}</b><span>بانتظار الدفع</span></div><div><b class="num" style="font-size:18px">${s.revenue_baisa ? fmtPrice(s.revenue_baisa) : "0"}</b><span>المبيعات</span></div></div>
        <div class="kpis3"><div><b class="num">${s.visitors_today}</b><span>طلبات اليوم</span></div><div><b class="num">${s.stamps}</b><span>أختام</span></div><div><b class="num">${s.rewards}</b><span>مكافآت</span></div></div>
        <h3 class="sec-t">أداء الأكشاك المعتمدة</h3>
        <div class="card" style="padding:4px 16px">${(s.stalls || []).length ? s.stalls.map((x) => `<div class="li"><span class="ico-tile" style="width:38px;height:38px;background:var(--gold-soft);color:var(--gold-ink)">${ic(KIND_ICON[x.kind] || "star", 18)}</span><div class="grow"><b style="font-size:14px">${esc(x.name)}</b><div class="sub">${x.visitors} زائر · ${x.visits} زيارة · ${x.rewards} مكافأة</div></div>${x.active ? "" : '<span class="st st-mute">متوقف</span>'}</div>`).join("") : '<div class="li sub">لا توجد أكشاك معتمدة بعد.</div>'}</div>
        <a class="btn btn-dark" href="admin.html?e=${encodeURIComponent(adminEv())}">${ic("grid", 20)} لوحة التحكم الكاملة</a>`;
    } catch (e) { el.innerHTML = `<div class="msg err">${esc(errMsg(e))}</div>`; }
  }
  /* صندوق الشركاء: نصيب كل شريك = زياراته ÷ مجموع الزيارات × الصندوق */
  // مؤشر الشك لكل كشك (للإدارة فقط): رفض الزوار، عدم التأكيد، المسح السريع، تكرار الجواز بين كشكين بثوانٍ
  const RISK = [["سليم", "st-ok"], ["راجِعه", "st-warn"], ["مشبوه", "st-err"]];
  function riskOf(x) {
    const n = Math.max(1, (x.visits || 0) + (x.pending || 0) + (x.declined || 0)), f = []; let sc = 0;
    if (x.declined >= 2 && x.declined / n >= 0.15) { sc += 2; f.push(`${x.declined} زائر ضغطوا «لا»`); } else if (x.declined) f.push(`${x.declined} رفض`);
    if (x.pending >= 3 && x.pending / n >= 0.3) { sc += 1; f.push(`${x.pending} ما أكدوا`); }
    if (x.bursts) { sc += Math.min(2, x.bursts); f.push(`مسح سريع جدًا في ${plural(x.bursts, "دقيقة وحدة", "دقيقتين", "دقائق", "دقيقة")}`); }
    if (x.fast_dup) { sc += x.fast_dup >= 2 ? 2 : 1; f.push(`${x.fast_dup} جواز انمسح عند كشك ثاني بفرق ثوانٍ`); }
    if (x.free) f.push(`${x.free} من جوازات مجانية (ما تنحسب)`);
    return { level: sc >= 3 ? 2 : sc >= 1 ? 1 : 0, flags: f };
  }
  function poolHTML(p) {
    return `<div class="card stack" style="gap:12px;border:1.5px solid var(--gold)">
        <div class="between"><b>${ic("gift", 18)} صندوق الشركاء</b><span class="st st-warn">${p.pool_pct}% من مبيعات الجواز</span></div>
        <div class="kpis3" style="margin:0"><div><b class="num" style="font-size:17px">${fmtMoney(p.revenue_baisa)}</b><span>مبيعات الجواز (${p.passes})</span></div><div><b class="num" style="font-size:17px">${fmtMoney(p.pool_baisa)}</b><span>الصندوق</span></div><div><b class="num" style="font-size:17px">${fmtMoney(p.revenue_baisa - p.pool_baisa)}</b><span>نصيب شُرفة</span></div></div>
        <span class="sub">مجموع الزيارات ${p.total_visits} · قيمة الزيارة تقريبًا ${fmtMoney(p.per_visit_baisa)}. تنحسب الزيارة <b>إذا أكّدها الزائر من جواله وكان جوازه مدفوع</b>. اللي بانتظار التأكيد والمرفوضة والمجانية ما تنحسب.</span>
        <div class="card flat" style="padding:4px 14px">${(p.stalls || []).length ? p.stalls.map((x) => { const r = riskOf(x); return `<div class="li" style="align-items:flex-start"><span class="ico-tile" style="width:34px;height:34px;background:var(--gold-soft);color:var(--gold-ink);font-weight:800">${x.rank}</span>
            <div class="grow"><div class="row" style="gap:6px;flex-wrap:wrap"><b style="font-size:14px">${esc(x.name)}</b><span class="st ${RISK[r.level][1]}">${RISK[r.level][0]}</span></div>
              <div class="sub">${x.visits ? plural(x.visits, "زيارة مؤكدة", "زيارتين مؤكدتين", "زيارات مؤكدة", "زيارة مؤكدة") : "لا زيارات مؤكدة"}${x.pending ? ` · ${x.pending} بانتظار التأكيد` : ""} · ${x.share_pct}%</div>
              ${r.flags.length ? `<div class="sub" style="color:${r.level === 2 ? "var(--err)" : "var(--ink)"}">${r.flags.map(esc).join(" · ")}</div>` : ""}</div>
            <b class="num">${fmtMoney(x.amount_baisa)}</b></div>`; }).join("") : '<div class="li sub">لا توجد أكشاك معتمدة بعد.</div>'}</div>
        <span class="sub">«مشبوه» أو «راجِعه» مؤشر للمراجعة، مو حكم. قبل التحويل: تواصل مع الكشك واسأل الزوار اللي ضغطوا «لا» إذا لزم.</span>
        <button class="btn btn-line btn-sm" data-a="pool-csv">${ic("list", 16)} تصدير التوزيع (Excel)</button>
      </div>`;
  }
  const STATUS_AR = { pending: ["قيد المراجعة", "st-warn"], approved: ["معتمد", "st-ok"], rejected: ["مرفوض", "st-err"] };
  const appCard = (a) => `<div class="card stack" style="gap:10px">
      <div class="row" style="gap:12px">${logoTile(a, 52)}<div class="grow"><b>${esc(a.name)}</b><div class="sub">${esc(A.KIND[a.kind] || a.kind)} · <span dir="ltr">${esc(a.owner_email || "")}</span></div></div><span class="st ${STATUS_AR[a.status][1]}">${STATUS_AR[a.status][0]}</span></div>
      ${a.description ? `<p style="font-size:14px">${esc(a.description)}</p>` : ""}
      <div class="card flat" style="padding:10px 12px" id="cardv-${esc(a.stall)}"><div class="between"><span class="sub">${isOffers(adminEv()) ? "عرض الجواز" : "بطاقة الولاء"}</span>${isAdmin() ? `<button class="linkbtn" style="padding:0;min-height:auto" data-a="card-edit" data-id="${esc(a.stall)}" data-req="${a.required}" data-r1="${esc(a.reward1 || "")}" data-r2="${esc(a.reward2 || "")}" data-cd="${a.cooldown}">${ic("edit", 14)} تعديل البطاقة</button>` : ""}</div><div><b>${esc(isOffers(adminEv()) ? a.reward1 : A.offerText(a))}</b></div>${isOffers(adminEv()) ? `<button class="linkbtn" style="padding:0;min-height:auto" data-a="adm-deal" data-id="${esc(a.stall)}">${ic("eye", 14)} تفاصيل العرض والباقات</button><div id="admDeal-${esc(a.stall)}"></div>` : `<span class="sub">فاصل بين ختمين: ${a.cooldown} دقيقة</span>`}</div>
      ${a.phone || a.instagram ? `<span class="sub">${a.phone ? `<span dir="ltr">${esc(a.phone)}</span>` : ""}${a.instagram ? ` · <span dir="ltr">@${esc(a.instagram)}</span>` : ""}</span>` : ""}
      ${a.note ? `<span class="sub">ملاحظة: ${esc(a.note)}</span>` : ""}
      ${a.status === "pending" ? `<div class="row" style="gap:8px"><button class="btn btn-dark btn-sm" style="flex:1" data-a="review" data-id="${esc(a.stall)}" data-ok="1">${ic("check", 18, 2)} اعتماد</button><button class="btn btn-danger btn-sm" style="flex:1" data-a="review" data-id="${esc(a.stall)}" data-ok="0">رفض</button></div>`
        : a.status === "approved" ? `<button class="linkbtn" data-a="review" data-id="${esc(a.stall)}" data-ok="0" style="color:var(--err);align-self:flex-start">إيقاف الشريك</button>` : `<button class="linkbtn" data-a="review" data-id="${esc(a.stall)}" data-ok="1" style="align-self:flex-start">اعتماد</button>`}
    </div>`;

  async function orgLookup(code) {
    try {
      const d = await A.urpc("admin_pass_lookup", { p_event: orgEv(), p_code: code });
      if (d.status === "active") return showRes("ok", "check", "الجواز مفعّل مسبقًا", `<b>${esc(d.name)}</b> · ${d.pay_method === "free" ? "مجاني" : "مدفوع"} ${d.paid_at ? esc(dayTime(d.paid_at)) : ""}`, scanNextBtn(), 6000);
      showRes("warn", "lock", "بانتظار الدفع", `<b>${esc(d.name)}</b><br>المبلغ المطلوب: <b>${fmtPrice(d.amount_baisa || price())}</b><br><span class="sub">بعد استلام المبلغ اختر طريقة الدفع لتفعيل الجواز.</span>`,
        `<div class="row" style="gap:8px;width:100%"><button class="btn btn-cta btn-sm" style="flex:1" data-a="activate" data-code="${esc(d.code)}" data-m="cash">استلمت نقدًا</button><button class="btn btn-line btn-sm" style="flex:1" data-a="activate" data-code="${esc(d.code)}" data-m="transfer">تحويل بنكي</button></div>`);
    } catch (e) { showRes("err", "x", "لم يُعثر على الجواز", esc(errMsg(e)), scanNextBtn(), 7000); }
  }

  /* ---------------- الفعاليات ---------------- */
  function renderEvents() {
    const list = shownEvents();
    scr.innerHTML = `${head("فعاليات شُرفة", false, S.me ? "" : loginBtn())}
      <div class="pad stack"><p class="sub">الفعاليات والمهرجانات المستضافة على شُرفة. اضغط على أي فعالية وتدخل صفحتها.</p>
      <div class="hub-ev-list" style="padding:0">${list.map(hubEvCard).join("")}</div></div><div class="sp"></div>`;
  }

  /* ---------------- حسابي ---------------- */
  function renderAccount() {
    if (S.me && isAdmin()) {
      const p = S.me.profile || {};
      scr.innerHTML = `<div class="ohead" style="background:linear-gradient(150deg,#5F4486,#7B5BA7)"><div><div style="font-size:12.5px;opacity:.85">إدارة شُرفة</div><h2>حسابي</h2></div></div>
        <div class="pad stack" style="padding-top:16px">
          <div class="card row"><span class="avatar lg" style="background:var(--purple)">${esc(firstName(p.name).charAt(0))}</span><div class="grow"><b style="font-size:17px">${esc(p.name || "")}</b>
            <div class="sub" dir="ltr" style="text-align:right">${esc(S.me.email)}</div><div class="sub" dir="ltr" style="text-align:right">${esc(p.phone || "")}</div></div></div>
          <div class="card" style="padding:0;overflow:hidden">
            <button class="menu-btn" data-a="go-tab" data-tab="admin">${ic("shield", 20)}<span class="grow">الطلبات والمؤشرات</span>${ic("fwd", 16, 2)}</button>
            <a class="menu-btn" href="admin.html?e=${encodeURIComponent(EV)}">${ic("grid", 20)}<span class="grow">لوحة التحكم الكاملة</span>${ic("ext", 16, 2)}</a>
            <button class="menu-btn" data-a="edit-profile">${ic("edit", 20)}<span class="grow">تعديل بياناتي</span>${ic("fwd", 16, 2)}</button>
            <button class="menu-btn" data-a="sub" data-name="mfa">${ic("shield", 20)}<span class="grow">التحقق بخطوتين</span>${ic("fwd", 16, 2)}</button>
            <a class="menu-btn" href="/">${ic("home", 20)}<span class="grow">موقع شُرفة</span>${ic("ext", 16, 2)}</a>
            <button class="menu-btn danger" data-a="logout">${ic("logout", 20)}<span class="grow">تسجيل الخروج</span></button>
          </div></div>`;
      return;
    }
    if (!S.me) {
      scr.innerHTML = `${head("حسابي", false)}
        <div class="pad stack">
          <div class="card stack" style="align-items:center;text-align:center;gap:10px;padding:26px 18px"><span class="avatar lg">${ic("user", 26)}</span>
            <b style="font-size:18px">سجّل دخولك إلى شُرفة</b><span class="sub">${isTheater() ? "لحجز مقاعد العروض وحفظ تذاكرك في حسابك." : (isOffers() ? "لشراء الجواز الرقمي والاستفادة من خصومات الأكشاك" : "لشراء الجواز الرقمي وجمع الأختام") + "، أو للتسجيل كشريك."}</span>
            <button class="btn btn-dark" data-a="login">تسجيل الدخول</button><button class="btn btn-line" data-a="signup">إنشاء حساب</button></div>
          <div class="card" style="padding:0;overflow:hidden">
            ${isTheater() ? "" : `<button class="menu-btn" data-a="partner-login">${ic("users", 20)}<span class="grow">بوابة الشركاء (دخول أو تسجيل)</span>${ic("fwd", 16, 2)}</button>`}
            <button class="menu-btn" data-a="org-login">${ic("chart", 20)}<span class="grow">دخول المنظمين</span>${ic("fwd", 16, 2)}</button>
            <button class="menu-btn" data-a="go-tab" data-tab="events">${ic("compass", 20)}<span class="grow">فعاليات شُرفة</span>${ic("fwd", 16, 2)}</button>
            <a class="menu-btn" href="privacy.html">${ic("shield", 20)}<span class="grow">الخصوصية والبيانات</span>${ic("fwd", 16, 2)}</a>
            <a class="menu-btn" href="/">${ic("home", 20)}<span class="grow">موقع شُرفة</span>${ic("ext", 16, 2)}</a>
          </div></div><div class="sp"></div>`;
      return;
    }
    const p = S.me.profile || {};
    const roles = ['<span class="st st-purple">زائر</span>'];
    if (S.me.partner || isStaff()) roles.push('<span class="st st-warn">شريك</span>');
    if (isOrg()) roles.push('<span class="st st-teal">منظم</span>');
    if (isAdmin()) roles.push('<span class="st st-purple">إدارة شُرفة</span>');
    scr.innerHTML = `${head("حسابي", false)}
      <div class="pad"><div class="card row"><span class="avatar lg">${esc(firstName(p.name).charAt(0))}</span><div class="grow"><b style="font-size:17px">${esc(p.name)}</b>
        <div class="sub" dir="ltr" style="text-align:right">${esc(S.me.email)}</div><div class="sub" dir="ltr" style="text-align:right">${esc(p.phone)}</div></div></div>
        <div class="tags" style="margin-top:10px">${roles.join("")}</div></div>
      <div class="sp"></div>
      <div class="pad"><div class="card" style="padding:0;overflow:hidden">
        ${isTheater() ? `<button class="menu-btn" data-a="go-tab" data-tab="shows">${bi("ticket")}<span class="grow">عروض الفعالية</span>${ic("fwd", 16, 2)}</button>
        <button class="menu-btn" data-a="go-tab" data-tab="mine">${ic("list", 20)}<span class="grow">تذاكري</span>${ic("fwd", 16, 2)}</button>` : `
        <button class="menu-btn" data-a="go-tab" data-tab="pass">${ic("award", 20)}<span class="grow">جوازي الرقمي</span>${ic("fwd", 16, 2)}</button>
        <button class="menu-btn" data-a="go-tab" data-tab="mine">${bi("ticket")}<span class="grow">تذاكري وباقاتي وأساوري</span>${(S.tickets || []).length ? `<span class="st st-ok">${S.tickets.length}</span>` : ""}${ic("fwd", 16, 2)}</button>
        <button class="menu-btn" data-a="go-tab" data-tab="map">${bi("map")}<span class="grow">خريطة المهرجان</span>${ic("fwd", 16, 2)}</button>
        <button class="menu-btn" data-a="sub" data-name="bands">${bi("band")}<span class="grow">سوار الأمان (أساوري)</span>${(S.bands || []).length ? `<span class="st st-ok">${S.bands.length}</span>` : ""}${ic("fwd", 16, 2)}</button>
        <button class="menu-btn" data-a="sub" data-name="partner">${ic("users", 20)}<span class="grow">${S.me.partner ? (isOffers() ? "بيانات الشريك والعرض" : "بيانات الشريك وبطاقة الولاء") : "انضم كشريك"}</span>${ic("fwd", 16, 2)}</button>`}
        ${isWorker() ? `<button class="menu-btn" data-a="go-tab" data-tab="work">${ic("scan", 20)}<span class="grow">${isStaff() ? "واجهة الكشك" : isOrg() ? "اعتماد الجوازات" : "مشغّل اللعبة"}</span>${ic("fwd", 16, 2)}</button>` : ""}
        ${isOrg() ? "" : `<button class="menu-btn" data-a="sub" data-name="orgapply">${ic("chart", 20)}<span class="grow">سجّل كمنظم فعالية</span>${S.me.org_request === "pending" ? '<span class="st st-warn">قيد المراجعة</span>' : ""}${ic("fwd", 16, 2)}</button>`}
        ${isAdmin() ? `<button class="menu-btn" data-a="go-tab" data-tab="admin">${ic("shield", 20)}<span class="grow">إدارة شُرفة</span>${ic("fwd", 16, 2)}</button>
          <a class="menu-btn" href="admin.html?e=${encodeURIComponent(EV)}">${ic("grid", 20)}<span class="grow">لوحة التحكم الكاملة</span>${ic("ext", 16, 2)}</a>` : ""}
        <button class="menu-btn" data-a="edit-profile">${ic("edit", 20)}<span class="grow">تعديل بياناتي</span>${ic("fwd", 16, 2)}</button>
        <button class="menu-btn" data-a="sub" data-name="mfa">${ic("shield", 20)}<span class="grow">التحقق بخطوتين</span>${ic("fwd", 16, 2)}</button>
      </div></div>
      <div class="sp"></div>
      <div class="pad"><div class="card" style="padding:0;overflow:hidden">
        <a class="menu-btn" href="privacy.html">${ic("shield", 20)}<span class="grow">الخصوصية والبيانات</span>${ic("fwd", 16, 2)}</a>
        <a class="menu-btn" href="/">${ic("home", 20)}<span class="grow">موقع شُرفة</span>${ic("ext", 16, 2)}</a>
        <button class="menu-btn danger" data-a="delete-data">${ic("trash", 20)}<span class="grow">حذف بياناتي وجوازاتي</span></button>
        <button class="menu-btn danger" data-a="logout">${ic("logout", 20)}<span class="grow">تسجيل الخروج</span></button>
      </div></div>
      <p class="sub" style="text-align:center;padding:18px">شُرفة · النسخة التجريبية</p>`;
  }

  /* ---------------- الشاشات الفرعية ---------------- */
  /* =========================================================
     تذاكري: تذاكر الألعاب + الباقات + سوار الأمان في مكان واحد
     ========================================================= */
  async function loadBandOrders() {
    if (!S.me) { S.bandOrders = []; return S.bandOrders; }
    try { S.bandOrders = await A.urpc("my_band_orders", { p_event: EV }); } catch (e) { S.bandOrders = S.bandOrders || []; }
    return S.bandOrders;
  }
  const bandPrice = () => { const e = EVDB[EV] || {}; return e.band_price == null ? null : e.band_price; };
  const mineShop = () => isTheater() ? `<h3 class="sec-t">احجز مقعدك</h3>
    <div class="feat-grid"><button class="feat" data-a="go-tab" data-tab="shows" style="--c1:#A8235F;--c2:#5A2A78"><span class="feat-ico">${bi("ticket")}</span><span class="grow"><b>عروض ${esc(((evById(EV) || {}).name || "").split("—")[0].trim())}</b><span class="sub">جدول العروض وحجز المقاعد</span></span></button></div>`
    : `<h3 class="sec-t">احجز واشترِ</h3>
    <div class="feat-grid">
      ${hasSvc("tickets") ? `<button class="feat" data-a="sub" data-name="games" style="--c1:#F5A623;--c2:#9A5B00"><span class="feat-ico">${bi("ticket")}</span><span class="grow"><b>تذاكر الألعاب</b><span class="sub">احجز وادفع لمشغّل اللعبة</span></span></button>` : ""}
      ${hasSvc("packages") ? `<button class="feat" data-a="sub" data-name="packages" style="--c1:#E4573D;--c2:#8E2A17"><span class="feat-ico">${bi("box")}</span><span class="grow"><b>الباقات</b><span class="sub">الفرد والعائلة والربع</span></span></button>` : ""}
      ${hasSvc("safety") ? `<button class="feat" data-a="sub" data-name="bands" style="--c1:#2CA6A4;--c2:#14524F"><span class="feat-ico">${bi("band")}</span><span class="grow"><b>سوار الأمان</b><span class="sub">${bandPrice() != null ? "اطلبه من التطبيق واستلمه من منصة المنظمين" : "لراحة بالك على أطفالك"}</span></span></button>` : ""}
    </div>`;
  const BO_ST = { pending: ["بانتظار الدفع والاستلام", "st-warn"], delivered: ["استلمته", "st-ok"] };
  function bandOrderHTML(o) {
    return `<div class="card stack ticket" style="gap:10px">
      <div class="between"><b style="font-size:16px">سوار الأمان · ${o.qty === 1 ? "سوار واحد" : o.qty === 2 ? "سواران" : o.qty + " أساور"}</b><span class="st ${BO_ST[o.status][1]}">${BO_ST[o.status][0]}</span></div>
      ${o.status === "pending" ? `<div class="row" style="gap:14px;align-items:center"><div class="tqr bo-qr" data-code="${esc(o.code)}"></div>
        <div class="stack grow" style="gap:6px"><span class="pp-code" style="font-size:17px;letter-spacing:3px;color:var(--ink)">${esc(o.code)}</span>
          <span class="sub" style="color:var(--ink)">ادفع <b>${fmtPrice(o.amount_baisa)}</b> في <b>منصة المنظمين</b> واعرض هذا الرمز لتستلم السوار.</span>
          <button class="linkbtn" data-a="bo-cancel" data-code="${esc(o.code)}" style="color:var(--err);padding:0;min-height:auto;align-self:flex-start">إلغاء الطلب</button></div></div>`
        : `<span class="sub" style="color:var(--ink)">استلمت السوار. <b>اربطه بحسابك</b> ليصلك إشعار إذا مسحه فريق التنظيم.</span>
           <button class="btn btn-line btn-sm" data-a="sub" data-name="bands" style="align-self:flex-start;width:auto;padding:0 14px">${bi("band")} اربط السوار</button>`}</div>`;
  }
  async function renderMine() {
    scr.innerHTML = `${head("تذاكري", false)}<div class="pad stack" id="mineBody"><div class="skel"></div><div class="skel"></div></div><div class="sp"></div>`;
    const box = () => $("#mineBody");
    if (!S.me) {
      box().innerHTML = `<div class="empty card">${bi("ticket")}<b>${isTheater() ? "تذاكر عروضك في مكان واحد" : "تذاكرك وباقاتك وأساورك في مكان واحد"}</b><span>سجّل دخولك لتشوفها وتعرض رموزها.</span>
        <button class="btn btn-cta" data-a="login" style="max-width:260px">${ic("user", 18)} دخول</button></div>${mineShop()}`;
      return;
    }
    const [tk, pk, , , vo, stk] = await Promise.all([loadTickets(), A.urpc("my_packages", { p_event: EV }).catch(() => []), loadBandOrders(), loadBands(), A.urpc("my_vouchers").catch(() => []), A.urpc("my_show_tickets").catch(() => [])]);
    if (!box()) return;
    const T = (tk || []).filter((t) => t.status !== "used"), used = (tk || []).length - T.length;
    const PK = pk || [], BO = S.bandOrders || [], BD = S.bands || [];
    const TS = { pending_payment: ["بانتظار الدفع", "st-warn"], active: ["صالحة", "st-ok"] };
    const sec = (t, n) => `<div class="between"><h3 class="sec-t">${t}</h3>${n ? `<span class="st st-mute">${n}</span>` : ""}</div>`;
    let h = "";
    const SA = (stk || []).filter((t) => t.status === "active");
    if (SA.length) h += sec("تذاكر العروض", SA.length) + SA.map((t) => `<div class="card stack ticket" style="gap:10px">
        <div class="between"><span class="row" style="gap:10px">${t.poster ? `<img src="${esc(img(t.poster))}" alt="" style="width:40px;height:54px;border-radius:8px;object-fit:cover">` : ""}<span><b>${esc(t.title)}</b><span class="sub" style="display:block">${esc((t.event || "").split("—")[0].trim())}${t.troupe ? " · " + esc(t.troupe) : ""}</span></span></span>
          <span class="st ${t.show_status === "cancelled" ? "st-mute" : "st-ok"}">${t.show_status === "cancelled" ? "العرض ملغي" : "مؤكد"}</span></div>
        <div class="row" style="gap:14px;align-items:center"><div class="tqr sqr" data-code="${esc(t.code)}"></div>
          <div class="stack grow" style="gap:6px"><b>${t.qty === 1 ? "مقعد واحد" : t.qty === 2 ? "مقعدين" : t.qty + " مقاعد"}</b>
            <span class="sub" style="color:var(--ink)">${t.date ? esc(arDay(t.date)) : "الموعد يُعلن"}${t.time ? " · " + esc(arTime(t.time)) : ""}</span>${t.venue ? `<span class="sub">${esc(t.venue)}</span>` : ""}
            <span class="pp-code" style="font-size:12.5px;letter-spacing:2px;color:var(--muted)">${esc(t.code)}</span>
            <button class="linkbtn" data-a="st-cancel" data-code="${esc(t.code)}" style="align-self:flex-start;padding:0;min-height:auto">إلغاء الحجز</button></div></div></div>`).join("");
    const VA = (vo || []).filter((v) => v.status === "active"), VX = (vo || []).length - VA.length;
    if (VA.length) h += sec("قسائمي", VA.length) + VA.map(voucherCard).join("") + (VX ? `<p class="sub" style="text-align:center">${VX} ${VX === 1 ? "قسيمة مستخدمة أو منتهية" : "قسائم مستخدمة أو منتهية"}</p>` : "");
    if (T.length) h += sec("تذاكر الألعاب", T.length) + T.map((t) => `<div class="card stack ticket ${t.status}" style="gap:10px">
        <div class="between"><b style="font-size:16px">${esc(t.game)}</b><span class="st ${TS[t.status][1]}">${TS[t.status][0]}</span></div>
        <div class="row" style="gap:14px;align-items:center">
          ${t.status === "pending_payment" ? `<div class="tqr-lock">${ic("lock", 26)}<span>QR التذكرة يظهر بعد الدفع</span></div>` : `<div class="tqr" data-code="${esc(t.code)}"></div>`}
          <div class="stack grow" style="gap:6px"><span class="pp-code" style="font-size:17px;letter-spacing:3px;color:var(--ink)">${esc(t.code)}</span>
            <span class="sub">${tktCount(t.qty)}${t.used ? ` · دخل ${t.used}` : ""}</span>
            <span class="sub" style="color:var(--ink)">${t.status === "pending_payment" ? `ادفع <b>${fmtPrice(t.amount_baisa)}</b> لمشغّل اللعبة واعطه رقم الحجز` : "اعرض الرمز لمشغّل اللعبة عند الدخول"}</span></div></div></div>`).join("");
    if (PK.length) h += sec("باقاتي", PK.length) + PK.map((k) => { const open = k.lines.filter((l) => l.state !== "used").length; return `<button class="card row" data-a="sub" data-name="packages" style="gap:12px">
        <span class="ico-tile" style="background:var(--brick-soft);color:var(--brick)">${bi("box")}</span>
        <span class="grow"><b>${esc(k.name)}</b><span class="sub" style="display:block">${open ? `${open} من ${k.lines.length} متبقية · اعرض رمز جوازك عند كل كشك` : "استخدمت كل مكوّناتها"}</span></span>${ic("fwd", 16, 2)}</button>`; }).join("");
    if (BO.length || BD.length) h += sec("سوار الأمان", BD.length ? `${BD.length} مرتبط` : "") + BO.map(bandOrderHTML).join("")
      + (BD.length ? `<button class="card row" data-a="sub" data-name="bands" style="gap:12px"><span class="ico-tile" style="background:var(--teal-soft);color:var(--teal-ink)">${bi("band")}</span><span class="grow"><b>أساوري المرتبطة</b><span class="sub" style="display:block">${BD.map((b) => esc(b.child || "سوار " + serial(b.serial))).join("، ")}</span></span>${ic("fwd", 16, 2)}</button>` : "");
    if (!h) h = `<div class="empty card">${bi("ticket")}<b>ما عندك شي هنا بعد</b><span>${isTheater() ? "تذاكر العروض اللي تحجزها تظهر هنا برمز QR." : "تذاكر الألعاب والباقات وطلبات سوار الأمان تظهر هنا مع رموزها."}</span></div>`;
    if (used) h += `<p class="sub" style="text-align:center">${used === 1 ? "تذكرة مستخدمة" : used + " تذاكر مستخدمة"} · <button class="linkbtn" data-a="sub" data-name="tickets" style="display:inline;padding:0;min-height:auto">السجل</button></p>`;
    box().innerHTML = h + mineShop();
    document.querySelectorAll("#mineBody .tqr:not(.bo-qr):not(.vqr):not(.sqr)").forEach((el) => A.qr(el, "SHURFA-T:" + el.dataset.code, 120));
    document.querySelectorAll("#mineBody .sqr").forEach((el) => A.qr(el, "SHURFA-S:" + el.dataset.code, 120));
    document.querySelectorAll("#mineBody .vqr").forEach((el) => A.qr(el, "SHURFA-V:" + el.dataset.code, 120));
    document.querySelectorAll("#mineBody .bo-qr").forEach((el) => A.qr(el, "SHURFA-B:" + el.dataset.code, 120));
  }

  /* =========================================================
     خريطة الفعالية: البوابات ودورات المياه والمسرح ومواقع الشركاء + الوصول والتوصيل
     ========================================================= */
  const MAPK = {
    gate: ["البوابات", "login", "#2A1E40"], wc: ["دورات المياه", "", "#2CA6A4"], stage: ["المسرح", "stage", "#7B5BA7"],
    partner: ["شركاء شُرفة", "partners", "#F5A623"], food: ["المطاعم", "restaurant", "#E4573D"], games: ["الألعاب", "activities", "#F5A623"],
    kids: ["منطقة الأطفال", "family", "#2CA6A4"], shop: ["المتاجر", "crafts", "#7B5BA7"], firstaid: ["الإسعاف", "plus", "#E4573D"],
    prayer: ["المصلى", "muscat", "#2A1E40"], info: ["منصة المنظمين", "info", "#7B5BA7"], parking: ["المواقف", "parking", "#2A1E40"], taxi: ["نقطة التوصيل", "vehicles", "#2CA6A4"]
  };
  async function loadMap(force) {
    if (!force && S.map && S.map.ev === EV && Date.now() - S.map.at < 120000) return S.map;
    try { const d = await A.rpc("event_map", { p_event: EV }); S.map = Object.assign({ points: [] }, d || {}, { ev: EV, at: Date.now() }); }
    catch (e) { S.map = S.map && S.map.ev === EV ? S.map : { points: [], ev: EV, at: 0 }; }
    return S.map;
  }
  const pinHTML = (p, sel) => { const k = MAPK[p.kind] || MAPK.info;
    const inner = p.kind === "partner" && p.logo ? `<img src="${esc(p.logo)}" alt="">` : p.kind === "wc" ? "<b>WC</b>" : bi(k[1]);
    return `<button type="button" class="mpin${sel ? " on" : ""}${p.kind === "partner" ? " is-partner" : ""}" data-a="map-pin" data-id="${esc(p.id)}" style="left:${p.x}%;top:${p.y}%;--pc:${k[2]}" aria-label="${esc(p.name || k[0])}">${inner}</button>`; };
  const mapBoxHTML = (m, pts, sel, extra = "") => `<div class="map-wrap" id="mapWrap"><div class="map-box${m.image ? "" : " plan"}" id="mapBox" dir="ltr" ${extra}
      style="aspect-ratio:${+m.ratio || 1.3};width:${(S.mapZoom || 1) * 100}%;${m.image ? `background-image:url('${esc(m.image)}')` : ""}">
      ${m.image ? "" : '<span class="plan-note">مخطط توضيحي</span>'}${pts.map((p) => pinHTML(p, p.id === sel)).join("")}</div></div>`;
  function directionsURL(m) {
    const ev = evById(EV) || {}, q = (m && m.geo && m.geo.q) || ev.location || ev.name || "";
    return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q);
  }
  function arriveHTML(m) {
    const r = m.ride || (EVDB[EV] || {}).ride, ev = evById(EV) || {};
    const ride = r && r.status && r.status !== "off" ? `<div class="card stack ride-card" style="gap:10px">
        <div class="row" style="gap:12px"><span class="ico-tile" style="background:var(--teal-soft);color:var(--teal-ink)">${bi("vehicles")}</span>
          <span class="grow"><b>ما عندك سيارة؟ نوصلك للمهرجان</b><span class="sub" style="display:block">${r.provider ? "بالتعاون مع " + esc(r.provider) : "خدمة توصيل للزوار"}${r.note ? " · " + esc(r.note) : ""}</span></span>
          ${r.status === "soon" ? '<span class="st st-warn">قريبًا</span>' : ""}</div>
        ${r.status === "live" && r.url ? `<a class="btn btn-cta" href="${esc(r.url)}" target="_blank" rel="noopener">${bi("vehicles")} اطلب توصيلة</a>` : ""}</div>` : "";
    return `<h3 class="sec-t">الوصول للمهرجان</h3>
      <a class="card row" href="${esc(directionsURL(m))}" target="_blank" rel="noopener" style="gap:12px;text-decoration:none;color:inherit">
        <span class="ico-tile" style="background:var(--purple-soft);color:var(--purple)">${bi("pin")}</span>
        <span class="grow"><b>الاتجاهات إلى المهرجان</b><span class="sub" style="display:block">${esc(ev.location || "افتح الموقع في خرائط Google")}</span></span>${ic("ext", 16, 2)}</a>
      ${ride}`;
  }
  async function renderMap() {
    const ev = evById(EV) || {};
    scr.innerHTML = `${head("خريطة " + ((ev.name || "").split("—")[0].trim() || "الفعالية"), false)}<div class="pad stack" id="mapBody"><div class="skel" style="min-height:260px"></div></div><div class="sp"></div>`;
    const m = await loadMap();
    if (!$("#mapBody")) return;
    paintMap(m);
  }
  function paintMap(m) {
    const box = $("#mapBody"); if (!box) return;
    const all = m.points || [];
    if (!all.length) {
      box.innerHTML = `<div class="soon-hero" style="--c1:#7B5BA7;--c2:#2A1E40"><span class="feat-ico">${bi("map")}</span><b>خريطة المهرجان</b><span class="st st-glass">قريبًا</span>
          <span style="font-size:13.5px;opacity:.92">البوابات ودورات المياه والمسرح ومواقع الشركاء على خريطة واحدة. اضغط على أي شريك ويوصلك لمكانه.</span></div>
        ${arriveHTML(m)}`;
      return;
    }
    const kinds = Object.keys(MAPK).filter((k) => all.some((p) => p.kind === k));
    const f = S.mapFilter && kinds.includes(S.mapFilter) ? S.mapFilter : "";
    const pts = f ? all.filter((p) => p.kind === f) : all;
    let sel = S.mapSel; if (sel && !pts.some((p) => p.id === sel)) sel = null;
    const cur = all.find((p) => p.id === sel);
    box.innerHTML = `<div class="chips map-chips"><button data-a="map-filter" data-k="" aria-pressed="${!f}">الكل</button>${kinds.map((k) => `<button data-a="map-filter" data-k="${k}" aria-pressed="${f === k}"><i style="background:${MAPK[k][2]}"></i>${MAPK[k][0]}</button>`).join("")}</div>
      <div class="map-frame">${mapBoxHTML(m, pts, sel)}
        <div class="map-zoom"><button data-a="map-zoom" data-d="1" aria-label="تكبير">+</button><button data-a="map-zoom" data-d="-1" aria-label="تصغير">−</button></div></div>
      <div id="mapSheet">${cur ? mapSheetHTML(cur) : `<p class="sub" style="text-align:center">اضغط على أي نقطة في الخريطة لتعرف تفاصيلها.</p>`}</div>
      <h3 class="sec-t">${f ? MAPK[f][0] : "كل الأماكن"}</h3>
      <div class="card" style="padding:2px 14px">${pts.map((p) => { const k = MAPK[p.kind] || MAPK.info; return `<button class="li map-li" data-a="map-pin" data-id="${esc(p.id)}" style="width:100%;border:0;background:none;text-align:right">
        <span class="mdot" style="--pc:${k[2]}">${p.kind === "partner" && p.logo ? `<img src="${esc(p.logo)}" alt="">` : p.kind === "wc" ? "<b>WC</b>" : bi(k[1])}</span>
        <span class="grow"><b style="font-size:14px">${esc(p.name || k[0])}</b><span class="sub" style="display:block">${esc(p.kind === "partner" && p.offer ? p.offer : (p.note || k[0]))}</span></span>${ic("fwd", 14, 2)}</button>`; }).join("")}</div>
      ${arriveHTML(m)}`;
    if (cur) centerPin(cur.id);
  }
  function mapSheetHTML(p) {
    const k = MAPK[p.kind] || MAPK.info;
    if (p.kind === "partner") return `<div class="card stack map-sheet" style="gap:10px"><div class="row" style="gap:12px">${p.logo ? `<img src="${esc(p.logo)}" alt="" style="width:48px;height:48px;border-radius:12px;object-fit:cover">` : `<span class="ico-tile" style="background:var(--gold-soft);color:var(--gold-ink)">${bi("partners")}</span>`}
        <span class="grow"><b style="font-size:16px">${esc(p.name)}</b><span class="sub" style="display:block">${esc(p.offer || "شريك شُرفة")}</span></span><span class="st st-warn">شريك</span></div>
        <div class="row" style="gap:8px"><button class="btn btn-dark btn-sm" data-a="sub" data-name="stall" data-id="${esc(p.stall)}" style="flex:1">تفاصيل العرض</button>
        ${myPassRef() ? `<button class="btn btn-cta btn-sm" data-a="go-tab" data-tab="pass" style="flex:1">${ic("qr", 16)} اعرض جوازي</button>` : `<button class="btn btn-cta btn-sm" data-a="buy" style="flex:1">احصل على الجواز</button>`}</div></div>`;
    return `<div class="card row map-sheet" style="gap:12px"><span class="mdot lg" style="--pc:${k[2]}">${p.kind === "wc" ? "<b>WC</b>" : bi(k[1])}</span>
      <span class="grow"><b style="font-size:16px">${esc(p.name || k[0])}</b><span class="sub" style="display:block">${esc(p.note || k[0])}</span></span></div>`;
  }
  function centerPin(id) {
    requestAnimationFrame(() => { const w = $("#mapWrap"), pin = document.querySelector(`#mapBox [data-id="${CSS.escape(id)}"]`); if (!w || !pin) return;
      w.scrollTo({ left: pin.offsetLeft - w.clientWidth / 2, top: pin.offsetTop - w.clientHeight / 2, behavior: "smooth" }); });
  }
  async function stallMapLink() {
    const el = $("#stMap"); if (!el) return;
    const m = await loadMap(); const p = (m.points || []).find((x) => x.stall === el.dataset.id);
    if (p && $("#stMap")) $("#stMap").innerHTML = `<button class="btn btn-line" data-a="map-go" data-id="${esc(p.id)}">${bi("map")} مكانه في المهرجان</button>`;
  }

  /* ---------- محرر الخريطة (إدارة شُرفة أو منظم الفعالية) ---------- */
  let ME = null;
  async function loadMapEditor(o) {
    const box = $("#meBody"); if (!box) return;
    try { const d = await A.urpc("admin_event_map", { p_event: o.id }); ME = { ev: o.id, map: Object.assign({ points: [] }, d.map || {}), stalls: d.stalls || [], band: d.band_price, kind: "gate", sel: null, moving: false }; }
    catch (e) { box.innerHTML = `<div class="msg err">${esc(errMsg(e))}</div>`; return; }
    ME.map.points = ME.map.points || []; ME.map.ride = ME.map.ride || { status: "off" }; ME.map.geo = ME.map.geo || {};
    paintEditor();
  }
  function paintEditor() {
    const box = $("#meBody"); if (!box || !ME) return;
    const m = ME.map, stallsOk = ME.stalls.filter((s) => s.status === "approved");
    const name = (p) => p.kind === "partner" ? ((ME.stalls.find((s) => s.id === p.stall) || {}).name || "شريك") : p.name;
    const pts = m.points.map((p) => Object.assign({}, p, { name: name(p) }));
    const sel = m.points.find((p) => p.id === ME.sel);
    box.innerHTML = `
      <div class="card stack" style="gap:10px"><b>1) صورة الخريطة</b>
        <span class="sub">ارفع مخطط المهرجان (صورة من المنظمين). بدونها تظهر النقاط على مخطط توضيحي.</span>
        <label class="btn btn-line btn-sm" style="width:auto;align-self:flex-start;padding:0 14px">${ic("edit", 16)} ${m.image ? "غيّر الصورة" : "ارفع صورة الخريطة"}<input type="file" accept="image/*" data-c="me-img" hidden></label>
        ${m.image ? `<button type="button" class="linkbtn" data-a="me-img-del" style="color:var(--err);align-self:flex-start;padding:0">احذف الصورة</button>` : ""}<div id="meImgMsg"></div></div>
      <div class="card stack" style="gap:10px"><b>2) أضف النقاط</b>
        <div class="chips">${Object.entries(MAPK).map(([k, v]) => `<button type="button" data-a="me-kind" data-k="${k}" aria-pressed="${ME.kind === k}"><i style="background:${v[2]}"></i>${v[0]}</button>`).join("")}</div>
        ${ME.kind === "partner" ? `<div class="field"><label for="me-stall">الشريك</label><select class="input" id="me-stall">${stallsOk.length ? stallsOk.map((s) => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join("") : '<option value="">لا يوجد شركاء معتمدون بعد</option>'}</select></div>`
          : `<div class="field"><label for="me-name">الاسم الظاهر</label><input class="input" id="me-name" maxlength="60" placeholder="${esc(MAPK[ME.kind][0])}${ME.kind === "gate" ? " — البوابة الشمالية" : ""}"></div>`}
        <span class="sub" style="color:var(--ink)">${ME.moving && sel ? "<b>اضغط مكان النقطة الجديد على الخريطة.</b>" : "اضغط على الخريطة لإضافة النقطة في مكانها."}</span></div>
      <div class="map-frame">${mapBoxHTML(m, pts, ME.sel, 'data-a="me-map"')}</div>
      ${sel ? `<div class="card row" style="gap:10px"><span class="grow"><b>${esc(name(sel) || "")}</b><span class="sub" style="display:block">${esc(MAPK[sel.kind][0])}</span></span>
        <button type="button" class="btn btn-line btn-sm" data-a="me-move" style="width:auto;padding:0 12px">${ME.moving ? "إلغاء النقل" : "انقلها"}</button>
        <button type="button" class="btn btn-line btn-sm" data-a="me-del" style="width:auto;padding:0 12px;color:var(--err)">${ic("trash", 14)} احذف</button></div>` : ""}
      <p class="sub">${m.points.length ? `${m.points.length} نقطة على الخريطة.` : "ما فيه نقاط بعد."} اضغط على نقطة لتحديدها.</p>
      <form class="stack" data-f="mapedit" style="gap:14px">
        <div class="card stack" style="gap:10px"><b>3) الوصول والتوصيل</b>
          <div class="field"><label for="me-geo">موقع المهرجان في خرائط Google (اسم أو عنوان)</label><input class="input" id="me-geo" name="geo" maxlength="120" value="${esc(m.geo.q || "")}" placeholder="${esc((evById(ME.ev) || {}).location || "مثال: مهرجان صحار، صحار")}"></div>
          <div class="field"><label for="me-ride">خدمة التوصيل</label><select class="input" id="me-ride" name="ride">${[["off", "لا تظهر"], ["soon", "قريبًا"], ["live", "متاحة (رابط الطلب)"]].map(([v, l]) => `<option value="${v}" ${m.ride.status === v ? "selected" : ""}>${l}</option>`).join("")}</select></div>
          <div class="grid2"><div class="field"><label for="me-prov">الشركة (اختياري)</label><input class="input" id="me-prov" name="provider" maxlength="40" value="${esc(m.ride.provider || "")}" placeholder="مثال: أوتاكسي"></div>
            <div class="field"><label for="me-url">رابط الطلب</label><input class="input" id="me-url" name="url" dir="ltr" maxlength="300" value="${esc(m.ride.url || "")}" placeholder="https://"></div></div>
          <div class="field"><label for="me-note">ملاحظة قصيرة</label><input class="input" id="me-note" name="note" maxlength="120" value="${esc(m.ride.note || "")}" placeholder="مثال: خصم لحاملي جواز شُرفة"></div>
          <span class="sub">لا تكتب اسم الشركة قبل الاتفاق الرسمي معها.</span></div>
        <div class="card stack" style="gap:10px"><b>4) سوار الأمان</b>
          <label class="check"><input type="checkbox" name="bandon" ${ME.band != null ? "checked" : ""}> <span>بيع السوار من التطبيق (الدفع والاستلام في منصة المنظمين)</span></label>
          <div class="field"><label for="me-band">سعر السوار (ريال)</label><input class="input" id="me-band" name="band" type="number" min="0" max="100" step="0.1" value="${ME.band != null ? ME.band / 1000 : ""}" placeholder="مثال: 1"></div></div>
        <div id="meMsg"></div>
        <button class="btn btn-cta" type="submit">${ic("check", 18, 2)} احفظ الخريطة</button></form>`;
  }
  async function orgBandOrder(code) {
    try {
      const d = await A.urpc("org_band_order", { p_event: orgEv(), p_code: code, p_deliver: false });
      if (!d.ok && d.error === "order_delivered") return showRes("warn", "b:band", "سبق تسليم هذا الطلب", `${esc(d.name || "")} استلم ${d.qty} ${d.qty === 1 ? "سوار" : "أساور"}${d.delivered_at ? " · " + esc(dayTime(d.delivered_at)) : ""}`, scanNextBtn(), 8000);
      if (!d.ok) return showRes("err", "x", A.errText(d.error), "", scanNextBtn(), 6000);
      overlay({ k: "gold", icon: "b:band", title: "طلب سوار أمان", body: `<b>${esc(d.name || "زائر")}</b><br>${d.qty === 1 ? "سوار واحد" : d.qty === 2 ? "سواران" : d.qty + " أساور"} · المبلغ <b>${fmtPrice(d.amount_baisa)}</b>`,
        extra: `<button class="btn btn-cta" data-a="bo-deliver" data-code="${esc(code)}">${ic("check", 18, 2)} استلمت المبلغ وسلّمت السوار</button><button class="btn btn-line" data-a="ovl-close">إلغاء</button>` });
    } catch (e) { scanErr(e); }
  }

  const SUB = {
    evhome() { S.focusEv = true; renderEventHome(); },
    show(o) {
      const x = ((S.evShows && S.evShows.list) || []).find((y) => y.id === o.id);
      if (!x) return `${head("العرض")}<div class="pad"><div class="empty card">العرض غير متاح</div></div>`;
      const row = (k, v) => v ? `<div class="between" style="border-bottom:1px solid var(--sand-2);padding:8px 0;gap:12px"><span class="muted">${k}</span><b style="text-align:left">${esc(v)}</b></div>` : "";
      return `${head(x.title)}<div class="pad stack wrap-md">
        <div class="show-hero"${((evById(EV) || {}).colors || {}).from ? ` style="background:linear-gradient(160deg, ${esc(evById(EV).colors.from)}, ${esc(evById(EV).colors.to || evById(EV).colors.from)})"` : ""}>${x.poster ? `<img src="${esc(img(x.poster))}" alt="بوستر ${esc(x.title)}">` : `<span class="show-ph">${bi("ticket")}</span>`}</div>
        <div class="row" style="gap:6px;flex-wrap:wrap"><span class="st st-purple">${esc(SH_KIND[x.kind] || "عرض")}</span><span class="st ${SH_ST[x.status][1]}">${SH_ST[x.status][0]}</span></div>
        <div class="card" style="padding:6px 16px">${row("الفرقة", x.troupe)}${row("الإخراج", x.director)}${row("اليوم", x.date ? arDay(x.date) : "")}${row("الوقت", arTime(x.time))}
          ${row("المكان", x.venue)}${row("المدة", x.duration ? x.duration + " دقيقة" : "")}${row("الفئة العمرية", x.age)}</div>
        ${x.description ? `<div class="card stack" style="gap:6px"><b>نبذة العرض</b><p style="line-height:1.9;white-space:pre-line">${esc(x.description)}</p></div>` : ""}
        ${x.cast ? `<div class="card stack" style="gap:6px"><b>فريق العمل</b><p class="sub" style="line-height:1.9;white-space:pre-line;color:var(--ink)">${esc(x.cast)}</p></div>` : ""}
        ${x.status === "cancelled" ? `<div class="msg err">هذا العرض ملغي.</div>`
          : x.booking && x.status === "scheduled" ? (x.left === 0 ? `<div class="msg info">اكتملت المقاعد لهذا العرض.</div>`
            : `<div class="card stack" style="gap:10px"><div class="between"><b>احجز مقعدك</b>${x.left != null ? `<span class="st st-warn">باقي ${x.left} مقعد</span>` : ""}</div>
              <div class="between"><span class="muted">عدد المقاعد</span><div class="qty"><button class="qbtn" data-a="sh-q" data-d="-1" aria-label="أقل">−</button><b id="shq">1</b><button class="qbtn" data-a="sh-q" data-d="1" data-max="${Math.min(x.max_per || 4, x.left ?? 99)}" aria-label="أكثر">+</button></div></div>
              <button class="btn btn-cta" data-a="sh-book" data-id="${esc(x.id)}">${S.me ? "احجز الحين" : "سجّل دخولك واحجز"}</button>
              <span class="sub">تذكرتك تنحفظ في «تذاكري» برمز QR، وتعرضها عند باب المسرح.</span></div>`)
          : x.ticket_url ? `<a class="btn btn-cta" href="${esc(x.ticket_url)}" target="_blank" rel="noopener">${x.status === "soldout" ? "اكتملت المقاعد · شوف التفاصيل" : "احجز مقعدك"}</a>` : `<div class="card flat sub" style="text-align:center">الحجز يُعلن قريبًا.</div>`}
      </div><div class="sp"></div>`;
    },
    wheel() { return `${head("عجلة الحظ اليومية")}<div class="pad stack wrap-md" id="whBody"><div class="skel" style="min-height:320px"></div></div><div class="sp"></div>`; },
    bundle() { return `${head("باقة شُرفة")}<div class="pad stack wrap-md" id="bnBody"><div class="skel" style="min-height:160px"></div><div class="skel"></div></div><div class="sp"></div>`; },
    promos() { return `${head("الإعلانات في الرئيسية")}<div class="pad stack wrap-md" id="prBody"><div class="skel"></div><div class="skel"></div></div><div class="sp"></div>`; },
    mapedit(o) {
      return `${head("خريطة الفعالية")}<div class="pad stack wrap-md" id="meBody"><div class="skel" style="min-height:240px"></div></div><div class="sp"></div>`;
    },
    event(o) {
      const e = evById(o.id) || {};
      const svcs = (e.page && e.page.services) || [];
      const isCur = e.id === EV;
      const ref = isCur && myPassRef();
      return `${head(e.name || "", true, S.me ? "" : loginBtn())}
        <div class="pad stack">
          <div class="evc full" style="cursor:default"><span class="img" style="height:180px;background-image:url('${esc(img(e.image))}');background-color:${esc((e.colors || {}).from || "#2A1E40")};background-position:${esc(e.imagePosition || "center")}">${statusChip(e.status)}</span>
            <span class="b"><span class="sub row" style="gap:6px">${ic("pin", 14)}${esc(e.location || "")}</span><span class="sub row" style="gap:6px">${ic("cal", 14)}${esc(e.date || e.dateNote || "يُعلن قريبًا")}</span>
            <p style="font-size:14.5px;margin-top:4px">${esc(e.summary || "")}</p></span></div>
          ${isTheater(e.id) ? `<button class="btn btn-cta" data-a="ev-open" data-id="${esc(e.id)}">${bi("ticket")} العروض واحجز مقعدك</button>` : svcs.length ? `<h3 class="sec-t">خدماتك في هذه الفعالية</h3><div class="feat-grid">${featList(e).map((k) => { const f = feat(k, e, isCur); return `<button class="feat" ${f.a} style="--c1:${f.c1};--c2:${f.c2}">
              <span class="feat-ico">${bi(f.main)}</span><span class="grow"><b>${esc(f.t)}</b><span class="sub">${esc(f.d)}</span></span>
              ${f.soon ? '<span class="st st-mute">قريبًا</span>' : '<span class="st st-ok">متاح</span>'}</button>`; }).join("")}</div>`
            : `<div class="card flat sub">نعمل مع المنظمين على إعداد خدمات الفعالية داخل شُرفة. سنعلن عنها فور إطلاقها.</div>`}
          ${!isCur ? `<button class="btn btn-cta" data-a="ev-go" data-id="${esc(e.id)}" data-go="home">ادخل تجربة ${esc((e.name || "").split("—")[0].trim())} في التطبيق</button>` : ""}
          ${isCur && canSell() ? (ref ? `<button class="btn btn-dark" data-a="go-tab" data-tab="pass">${ic("award", 20)} جوازي في هذه الفعالية</button>`
            : `<button class="btn btn-cta" data-a="buy">${ic("award", 20)} ${price() ? "اشترِ الجواز الرقمي · " + fmtPrice(price()) : "احصل على الجواز الرقمي مجانًا"}</button>`) : ""}
          ${isCur && !isTheater(e.id) ? `<button class="btn btn-line" data-a="partner-join">${ic("users", 18)} سجّل كشريك في هذه الفعالية</button>` : ""}
          ${e.url ? `<a class="btn btn-soft" href="${esc(img(e.url))}">صفحة الفعالية ${ic("ext", 16, 2)}</a>` : ""}
        </div><div class="sp"></div>`;
    },
    stall(o) {
      const s = (S.stalls || []).find((x) => x.id === o.id);
      if (!s) return `${head("الشريك")}<div class="pad"><div class="empty card">غير متاح</div></div>`;
      const cyc = s.required + (s.reward2 ? 2 : 1);
      let slots = ""; for (let i = 1; i <= cyc; i++) slots += i <= s.required ? `<span class="slot">${i}</span>` : `<span class="slot reward">${esc(i === s.required + 1 ? s.reward1 : s.reward2)}</span>`;
      return `${head(s.name)}<div class="pad stack">
        <div class="card stack" style="align-items:center;text-align:center;gap:10px">${logoTile(s, 96)}<b style="font-size:20px">${esc(s.name)}</b><span class="st st-mute">${esc(A.KIND[s.kind] || "")}</span>
          ${s.description ? `<p style="font-size:14.5px">${esc(s.description)}</p>` : ""}
          ${s.instagram ? `<a class="linkbtn" dir="ltr" href="https://instagram.com/${esc(s.instagram)}" target="_blank" rel="noopener">@${esc(s.instagram)}</a>` : ""}</div>
        ${isOffers() ? `<div class="loyalty"><div class="loyalty-head"><b>عرض الجواز</b><span class="st st-warn">مرة واحدة</span></div>
          <div id="stDeal" data-id="${esc(s.id)}" style="margin:6px 0">${dealHTML(((S.evOffers || []).find((x) => x.id === s.id) || {}).deal, { fallback: s.reward1 })}</div>
          <p class="loyalty-next">اعرض رمز جوازك عند الطلب ← يطبّق لك الكشك الخصم أو الباقة ← تدفع له مباشرة.</p></div>`
        : `<div class="loyalty"><div class="loyalty-head"><b>بطاقة الولاء</b><span class="st st-purple">${esc(A.offerText(s))}</span></div><div class="slots">${slots}</div>
          <p class="loyalty-next">اعرض رمز جوازك عند كل زيارة لتُضاف الأختام.</p></div>`}
        <div id="stMap" data-id="${esc(s.id)}"></div>
        ${myPassRef() ? "" : `<button class="btn btn-cta" data-a="buy">احصل على الجواز الرقمي${price() ? " · " + fmtPrice(price()) : ""}</button>`}
      </div><div class="sp"></div>`;
    },
    checkout() {
      const ev = evById(EV) || {};
      if (!price()) {   // جواز مجاني: بدون دفع، يتفعّل فورًا
        const when = [ev.date, ev.hours].filter(Boolean).join(" · ");
        return `${head("الجواز الرقمي المجاني")}
        <div class="pad stack">
          <div class="card stack" style="gap:8px"><b>ملخص الطلب</b>
            <div class="between"><span>الجواز الرقمي · ${esc((ev.name || "").split("—")[0].trim())}</span><b class="num" style="color:var(--ok)">مجانًا</b></div>
            <span class="sub">${isOffers() ? "خصم من كل كشك مشارك · بدون دفع" : "بطاقة ولاء لكل كشك مشارك · بدون دفع"}</span></div>
          <div class="card stack" style="gap:6px;border:1.5px solid var(--gold);background:var(--gold-soft)">
            <b class="row" style="gap:8px">${ic("cal", 18)} متاح ${when ? "خلال الفعالية فقط" : "لفترة محدودة"}</b>
            ${when ? `<span style="font-size:14px">${esc(when)}</span>` : ""}
            ${S.ev && S.ev.pay_note ? `<span class="sub" style="color:var(--ink)">${esc(S.ev.pay_note)}</span>` : ""}</div>
          <div class="card flat stack" style="gap:6px"><b style="font-size:14px">كيف يتم؟</b>
            <span class="sub">1) اضغط «احصل على جوازك مجانًا».</span>
            <span class="sub">2) يتفعّل جوازك فورًا ويظهر رمزك.</span>
            <span class="sub">3) ${isOffers() ? "اعرض رمزك عند الأكشاك المشاركة واحصل على خصمها أو باقتها." : "اعرض رمزك عند الأكشاك المشاركة واجمع الأختام والمكافآت."}</span></div>
          <div id="coMsg"></div>
          <button class="btn btn-cta" data-a="confirm-buy">${ic("award", 20)} احصل على جوازك مجانًا</button>
        </div><div class="sp"></div>`;
      }
      return `${head("شراء الجواز الرقمي")}
        <div class="pad stack">
          <div class="card stack" style="gap:8px"><b>ملخص الطلب</b>
            <div class="between"><span>الجواز الرقمي · ${esc((ev.name || "").split("—")[0].trim())}</span><b class="num">${fmtPrice(price())}</b></div>
            <span class="sub">صالح طوال أيام الفعالية · ${isOffers() ? "خصم من كل كشك مشارك، وباقات شُرفة" : "بطاقة ولاء لكل كشك مشارك"}</span>
            <div style="height:1px;background:var(--sand)"></div><div class="between"><b>الإجمالي</b><b class="num" style="font-size:20px">${fmtPrice(price())}</b></div></div>
          <h3 class="sec-t">طريقة الدفع</h3>
          <label class="opt" style="opacity:.55;cursor:not-allowed"><input type="radio" name="pm" disabled>${ic("phone", 20)}<span class="grow">Apple Pay</span><span class="st st-mute">قريبًا</span></label>
          <label class="opt" style="opacity:.55;cursor:not-allowed"><input type="radio" name="pm" disabled>${ic("lock", 20)}<span class="grow">بطاقة بنكية (عبر بوابة دفع آمنة)</span><span class="st st-mute">قريبًا</span></label>
          <label class="opt"><input type="radio" name="pm" value="desk" checked>${ic("users", 20)}<span class="grow">الدفع لدى منصة المنظمين<span class="sub" style="display:block;font-weight:500">نقدًا أو بالتحويل البنكي</span></span></label>
          <div class="card flat stack" style="gap:6px"><b style="font-size:14px">كيف يتم؟</b>
            <span class="sub">1) أكّد الطلب الآن فيظهر لك رمز جوازك.</span>
            <span class="sub">2) ادفع ${fmtPrice(price())} لدى منصة المنظمين في الفعالية.</span>
            <span class="sub">3) يمسح المنظم رمزك فيتفعّل جوازك فورًا${isOffers() ? "، وتقدر تستخدم خصومات الأكشاك." : "، وتبدأ بجمع الأختام."}</span></div>
          <p class="sub row" style="gap:6px">${ic("shield", 14)} لا نطلب ولا نحفظ بيانات بطاقتك في شُرفة. الدفع الإلكتروني سيتم عبر بوابة دفع مرخّصة.</p>
          <div id="coMsg"></div>
          <button class="btn btn-cta" data-a="confirm-buy">تأكيد الطلب · ${fmtPrice(price())}</button>
        </div><div class="sp"></div>`;
    },
    partner() {
      return `${head(isOffers() ? "الشريك والعرض" : "الشريك وبطاقة الولاء")}<div class="pad stack" id="ptBody"><div class="skel"></div><div class="skel"></div></div>`;
    },
    orgapply() {
      return `${head("طلب منظم فعالية")}<div class="pad stack" id="oaBody"><div class="skel"></div><div class="skel"></div></div>`;
    },
    soon(o) {
      const [t, icon, c, steps] = SOON[o.id] || SOON.tickets;
      return `${head(t)}<div class="pad stack">
        <div class="soon-hero" style="--c1:${c}"><span class="feat-ico">${bi(icon)}</span><b>${esc(t)}</b><span class="st st-glass">قريبًا</span></div>
        <div class="card stack" style="gap:10px"><b>كيف ستعمل؟</b>${steps.map((x, i) => `<div class="row" style="gap:10px"><span class="ico-tile" style="width:34px;height:34px;background:var(--sand-2);color:var(--ink)">${i + 1}</span><span class="grow" style="font-size:14px">${esc(x)}</span></div>`).join("")}</div>
        <p class="sub" style="text-align:center">نعمل مع المنظمين على إطلاق هذه الخدمة. نعلن عنها في التطبيق فور تفعيلها.</p></div><div class="sp"></div>`;
    },
    mfa() {
      return `${head("التحقق بخطوتين")}<div class="pad stack wrap-md">
        <div class="card stack" style="gap:8px"><b>حماية إضافية لحسابك</b><span class="sub" style="line-height:1.7">بعد التفعيل، يطلب منك الدخول رمزًا متغيرًا من تطبيق المصادقة في جوالك، إضافة لكلمة المرور. حتى لو عرف أحد كلمة مرورك، ما يقدر يدخل بدون جوالك. <b>ننصح به بقوة لحسابات الإدارة والمنظمين ومشغّلي الألعاب.</b></span></div>
        <div id="mfaBody" class="stack"><div class="skel"></div></div></div><div class="sp"></div>`;
    },
    games() {
      const list = S.games || [], my = S.tickets || [];
      const hero = `<div class="soon-hero" style="--c1:#F5A623;--c2:#9A5B00"><span class="feat-ico">${bi("ticket")}</span><b>تذاكر الألعاب</b><span style="font-size:13.5px;opacity:.95">احجز تذكرتك، وادفع عند اللعبة لمشغّلها، واعرض الرمز عند الدخول.</span></div>`;
      if (!list.length) {
        const [, , , steps] = SOON.tickets;
        return `${head("تذاكر الألعاب")}<div class="pad stack">${hero.replace("</div>", '<span class="st st-glass">قريبًا</span></div>')}
          <div class="card stack" style="gap:10px"><b>كيف تعمل؟</b>${steps.map((x, i) => `<div class="row" style="gap:10px"><span class="ico-tile" style="width:34px;height:34px;background:var(--sand-2);color:var(--ink)">${i + 1}</span><span class="grow" style="font-size:14px">${esc(x)}</span></div>`).join("")}</div>
          <p class="sub" style="text-align:center">تُضاف الألعاب هنا فور إعلانها من المنظمين.</p></div><div class="sp"></div>`;
      }
      return `${head("تذاكر الألعاب", true, my.length ? `<button class="btn btn-dark btn-sm" data-a="sub" data-name="tickets" style="width:auto;padding:0 14px">${bi("ticket")} تذاكري (${my.length})</button>` : "")}
        <div class="pad stack">${hero}
        <div class="games-grid">${list.map((g) => { const out = g.remaining === 0, off = g.door_baisa > g.price_baisa ? Math.round((1 - g.price_baisa / g.door_baisa) * 100) : 0; return `<div class="game">
          <div class="game-img"${g.image ? ` style="background-image:url('${esc(img(g.image))}')"` : ""}>${g.image ? "" : bi("game")}${off ? `<span class="game-off">خصم ${off}%</span>` : ""}${g.min_age ? `<span class="st st-glass">+${g.min_age} سنوات</span>` : ""}</div>
          <div class="stack" style="gap:6px;padding:14px">
            <div class="between" style="align-items:flex-start;gap:10px"><b style="font-size:17px">${esc(g.name)}</b>${off ? `<span class="deal-price"><s>${fmtPrice(g.door_baisa)} عند الشباك</s><b class="num" style="color:var(--gold-ink)">${fmtPrice(g.price_baisa)}</b><small class="sub">سعر شُرفة</small></span>` : `<b class="num" style="color:var(--gold-ink)">${fmtPrice(g.price_baisa)}</b>`}</div>
            ${off ? `<span class="sub" style="color:var(--ok);font-weight:700">توفّر ${fmtPrice(g.door_baisa - g.price_baisa)} على كل تذكرة لما تحجز من شُرفة</span>` : ""}
            ${g.description ? `<span class="sub" style="line-height:1.6">${esc(g.description)}</span>` : ""}
            ${g.remaining != null ? `<span class="sub">${out ? '<span class="st st-err">نفدت التذاكر</span>' : `المتبقي: <b>${g.remaining}</b> تذكرة`}</span>` : ""}
            ${out ? "" : `<div class="row" style="gap:10px;margin-top:6px">
              <div class="qty"><button type="button" data-a="qty" data-id="${esc(g.id)}" data-d="-1" aria-label="أقل">−</button><b id="q-${esc(g.id)}">1</b><button type="button" data-a="qty" data-id="${esc(g.id)}" data-d="1" data-max="${Math.min(10, g.remaining == null ? 10 : g.remaining)}" aria-label="أكثر">+</button></div>
              <button class="btn btn-cta btn-sm grow" data-a="game-book" data-id="${esc(g.id)}" data-price="${g.price_baisa}">احجز · <span id="t-${esc(g.id)}">${fmtPrice(g.price_baisa)}</span></button></div>`}
          </div></div>`; }).join("")}</div>
        <p class="sub" style="text-align:center">الدفع عند اللعبة لمشغّلها (نقدًا أو تحويل). الدفع الإلكتروني قريبًا.</p></div><div class="sp"></div>`;
    },
    tickets() {
      const my = S.tickets || [];
      const ST = { pending_payment: ["بانتظار الدفع", "st-warn"], active: ["صالحة", "st-ok"], used: ["مستخدمة", "st-mute"] };
      return `${head("تذاكري")}<div class="pad stack">
        ${my.length ? my.map((t) => `<div class="card stack ticket ${t.status}" style="gap:10px">
          <div class="between"><b style="font-size:17px">${esc(t.game)}</b><span class="st ${ST[t.status][1]}">${ST[t.status][0]}</span></div>
          <div class="row" style="gap:14px;align-items:center">
            ${t.status === "pending_payment" ? `<div class="tqr-lock">${ic("lock", 26)}<span>QR التذكرة يظهر بعد الدفع</span></div>` : `<div class="tqr" data-code="${esc(t.code)}"></div>`}
            <div class="stack grow" style="gap:6px">${t.status === "pending_payment" ? `<span class="sub">رقم الحجز</span>` : ""}<span class="pp-code" style="font-size:18px;letter-spacing:3px;color:var(--ink)">${esc(t.code)}</span>
              <span class="sub">${t.qty === 1 ? "تذكرة واحدة" : t.qty === 2 ? "تذكرتان" : t.qty + " تذاكر"}${t.used ? ` · دخل ${t.used}` : ""}</span>
              ${t.status === "pending_payment" ? `<span class="sub" style="color:var(--ink)">ادفع <b>${fmtPrice(t.amount_baisa)}</b> لمشغّل اللعبة واعطه رقم الحجز</span>
                <button class="linkbtn" data-a="ticket-cancel" data-code="${esc(t.code)}" style="color:var(--err);padding:0;min-height:auto;align-self:flex-start">إلغاء الحجز</button>`
                : t.status === "active" ? `<span class="sub" style="color:var(--ink)">اعرض الرمز لمشغّل اللعبة عند الدخول</span>` : `<span class="sub">استُخدمت التذكرة بالكامل</span>`}</div></div></div>`).join("")
          : `<div class="empty card">${bi("ticket")}<b>ما عندك تذاكر بعد</b><span>احجز من صفحة تذاكر الألعاب.</span></div>`}
        <button class="btn btn-line" data-a="sub" data-name="games">${bi("game")} تصفّح الألعاب</button></div><div class="sp"></div>`;
    },
    bands(o) {
      const steps = [["band", bandPrice() != null ? "اطلب السوار من هنا، وادفع واستلمه من منصة المنظمين" : "استلم السوار من منصة المنظمين"], ["scan", "امسح رمزه من هنا واربطه بحسابك"], ["bell", "يصلك إشعار فوري إذا مسحه فريق التنظيم"]];
      return `${head("سوار الأمان")}<div class="pad stack">
        <div class="soon-hero" style="--c1:#2CA6A4;--c2:#14524F"><span class="feat-ico">${bi("band")}</span><b>راحة بال أكبر لعائلتك</b><span style="font-size:13.5px;opacity:.92">سوار برمز QR مرتبط بحسابك. إذا ضاع طفلك يمسحه فريق التنظيم، فيصلك إشعار بمكان استلامه.</span></div>
        <div class="card stack" style="gap:10px">${steps.map(([i, x], n) => `<div class="row" style="gap:10px"><span class="ico-tile" style="width:36px;height:36px;background:var(--teal-soft);color:var(--teal-ink)">${bi(i)}</span><span class="grow" style="font-size:14px"><b>${n + 1}.</b> ${esc(x)}</span></div>`).join("")}
          <div class="tags"><span class="st st-mute">رقمك لا يظهر للمنظم</span><span class="st st-mute">بدون GPS أو تتبع</span><span class="st st-mute">الرمز لا يحمل بيانات الطفل</span></div></div>
        <div id="bandsBody" class="stack"><div class="skel"></div></div></div><div class="sp"></div>`;
    },
    packages() {
      if (isOffers()) return `${head("باقات شُرفة")}<div class="pad stack" id="pkBody"><div class="skel"></div><div class="skel"></div></div><div class="sp"></div>`;
      const ev = evById(EV) || {}, pk = (ev.page && ev.page.packages) || { items: [], presets: {} };
      const item = (id) => pk.items.find((i) => i.id === id) || {};
      return `${head("الباقات")}
        <div class="pad stack"><p class="sub">باقات من الأكشاك المشاركة. اعرض الباقة عند الكشك، وتُضاف زيارتك لبطاقته في جوازك.</p>
        ${Object.values(pk.presets).filter((p) => p.items.length).map((p) => `<div class="card stack" style="gap:10px"><b style="font-size:17px">${esc(p.title)}</b><span class="sub">${esc(p.hint)}</span>
          <div>${p.items.map((id) => `<div class="li"><span class="ico-tile" style="width:36px;height:36px;color:#fff;background:${esc(item(id).art || "var(--sand-2)")}">${ic("food", 18)}</span><div class="grow"><b style="font-size:14px">${esc(item(id).name)}</b><div class="sub">${esc(item(id).note || "")}</div></div></div>`).join("")}</div></div>`).join("")}
        <div class="card flat stack" style="gap:6px;border-style:dashed"><b>${esc((pk.presets.custom || {}).title || "باقتك")}</b><span class="sub">${esc((pk.presets.custom || {}).hint || "")}</span></div>
        <p class="sub" style="text-align:center">الأسعار والمكونات النهائية تحددها الأكشاك المشاركة.</p></div><div class="sp"></div>`;
    },
    program(o) {
      const ev = evById(EV) || {}, it = ((ev.page && ev.page.program && ev.page.program.items) || []).find((x) => x.title === o.title) || {};
      return `${head(it.title || "")}<div class="pad stack"><div class="card stack" style="gap:10px"><p>${esc(it.desc || "")}</p>
        ${(it.rows || []).map((r) => `<div class="between" style="border-bottom:1px solid var(--sand-2);padding:6px 0"><span class="muted">${esc(r[0])}</span><b>${esc(r[1])}</b></div>`).join("")}
        ${it.note ? `<span class="sub">${esc(it.note)}</span>` : ""}</div></div>`;
    }
  };
  /* ---------- باقات شُرفة: جاهزة (الفرد / العائلة / الربع) + «كوّن باقتك» + باقاتي ---------- */
  const PK_IC = { single: "user", family: "users", friends: "users" };
  async function loadPackages(reload = true) {
    if (!$("#pkBody")) return;
    S.pk = S.pk || { tab: "ready", sel: {} };
    if (reload) {
      const [list, cat, mine] = await Promise.all([
        A.rpc("event_packages", { p_event: EV }).catch(() => []), A.rpc("event_package_catalog", { p_event: EV }).catch(() => []),
        S.me ? A.urpc("my_packages", { p_event: EV }).catch(() => []) : []]);
      Object.assign(S.pk, { list: list || [], cat: cat || [], mine: mine || [] });
    }
    renderPackages();
  }
  const pkItemLi = (i) => `<div class="li"><span class="ico-tile" style="width:34px;height:34px;background:var(--gold-soft);color:var(--gold-ink)">${ic(CAT_IC[i.category] || "food", 16)}</span>
      <div class="grow"><b style="font-size:14px">${i.qty > 1 ? i.qty + " × " : ""}${esc(i.name)}</b><div class="sub">${esc(i.stall_name)}</div></div>
      <span class="deal-price"><s>${omr(i.before * i.qty)}</s><b>${omr(i.after * i.qty)}</b></span></div>`;
  function renderPackages() {
    const box = $("#pkBody"); if (!box) return;
    const P = S.pk, ref = myPassRef(), active = !!(ref && ref.status === "active");
    const gate = active ? "" : `<div class="card row" style="gap:12px;border:1.5px solid var(--purple)">${ic("lock", 20)}<span class="grow sub" style="color:var(--ink)">${!S.me ? "سجّل دخولك واشترِ جواز الفعالية عشان تاخذ الباقات." : !ref ? "الباقات لحاملي جواز الفعالية." : "جوازك بانتظار الدفع. بعد التفعيل تقدر تاخذ الباقات."}</span>${ref ? "" : `<button class="btn btn-cta btn-sm" data-a="buy" style="width:auto;padding:0 14px">احصل على الجواز</button>`}</div>`;
    const tabs = `<div class="seg" role="group" aria-label="الباقات">${[["ready", "الباقات الجاهزة"], ["custom", "كوّن باقتك"], ["mine", `باقاتي${P.mine.length ? " (" + P.mine.length + ")" : ""}`]].map(([k, l]) => `<button data-a="pk-tab" data-k="${k}" aria-pressed="${P.tab === k}">${l}</button>`).join("")}</div>`;
    const how = `<div class="card flat row" style="gap:10px;align-items:flex-start">${ic("qr", 20)}<span class="grow sub" style="color:var(--ink);line-height:1.7">الباقة تجمع منتجات من <b>أكثر من كشك</b> بسعر أقل. عند كل كشك: اعرض رمز جوازك ← استلم منتجك ← ادفع للكشك سعره في الباقة.</span></div>`;
    let h = "";
    if (P.tab === "ready") {
      h = P.list.length ? P.list.map((k) => `<div class="card stack" style="gap:10px">
          <div class="row" style="gap:12px"><span class="ico-tile" style="background:var(--purple-soft);color:var(--purple)">${ic(PK_IC[k.kind] || "grid", 22)}</span>
            <span class="grow"><b style="font-size:17px">${esc(k.name)}</b>${k.description ? `<span class="sub" style="display:block">${esc(k.description)}</span>` : ""}</span>
            <span class="st st-ok">وفّر ${savePct(k.before, k.after)}%</span></div>
          <div class="card flat" style="padding:2px 12px">${k.items.map(pkItemLi).join("")}</div>
          <div class="between"><span class="sub">من ${k.stalls} ${k.stalls > 2 ? "أكشاك" : k.stalls === 2 ? "كشكين" : "كشك"}</span><span class="deal-price" style="flex-direction:row;gap:8px;align-items:baseline"><s>${omr(k.before)}</s><b style="font-size:19px">${omr(k.after)}</b></span></div>
          <button class="btn btn-cta" data-a="pk-take" data-k="${esc(k.kind)}" ${active ? "" : "disabled"}>خذ ${esc(k.name)}</button></div>`).join("")
        : `<div class="empty card">${ic("grid", 36)}<b>الباقات الجاهزة تُعلن قريبًا</b><span>تقدر الحين تكوّن باقتك بنفسك من منتجات الأكشاك.</span></div>`;
    } else if (P.tab === "custom") {
      const sel = P.sel, chosen = P.cat.filter((i) => sel[i.id]);
      const tb = chosen.reduce((t, i) => t + i.before * sel[i.id], 0), ta = chosen.reduce((t, i) => t + i.after * sel[i.id], 0);
      const groups = Object.keys(CAT).map((c) => [c, P.cat.filter((i) => i.category === c)]).filter((g) => g[1].length);
      h = groups.length ? groups.map(([c, L]) => `<h3 class="sec-t" style="margin:4px 0 0">${CAT[c]}</h3><div class="card" style="padding:2px 12px">${L.map((i) => `<div class="li">
            <div class="grow"><b style="font-size:14px">${esc(i.name)}</b><div class="sub">${esc(i.stall_name)} · <s>${omr(i.before)}</s> <b style="color:var(--ink)">${omr(i.after)}</b></div></div>
            <span class="stepper"><button data-a="pk-q" data-id="${esc(i.id)}" data-d="-1" aria-label="أنقص" ${sel[i.id] ? "" : "disabled"}>−</button><b class="num">${sel[i.id] || 0}</b><button data-a="pk-q" data-id="${esc(i.id)}" data-d="1" aria-label="زِد">+</button></span></div>`).join("")}</div>`).join("")
          + `<div class="pk-total"><div class="grow"><span class="sub">${chosen.length ? `${plural(chosen.length, "منتج واحد", "منتجين", "منتجات", "منتج")} · وفّرت ${omr(tb - ta)}` : "اختر منتجاتك"}</span>
              <div class="row" style="gap:8px;align-items:baseline">${chosen.length ? `<s class="sub">${omr(tb)}</s>` : ""}<b style="font-size:19px">${omr(ta)}</b></div></div>
            <button class="btn btn-cta btn-sm" data-a="pk-save" style="width:auto;padding:0 16px" ${chosen.length && active ? "" : "disabled"}>احفظ باقتي</button></div>`
        : `<div class="empty card">${ic("grid", 36)}<b>ما فيه منتجات بعد</b><span>تظهر هنا منتجات الأكشاك المشاركة أول ما يعتمدها فريق شُرفة.</span></div>`;
    } else {
      const ST = { open: ["متاح عند الكشك", "st-ok"], pending: ["بانتظار تأكيدك", "st-warn"], done: ["استلمته", "st-mute"] };
      h = P.mine.length ? P.mine.map((k) => `<div class="card stack" style="gap:8px">
          <div class="between"><b style="font-size:16px">${esc(k.name)}</b><span class="deal-price" style="flex-direction:row;gap:8px;align-items:baseline"><s>${omr(k.before)}</s><b>${omr(k.after)}</b></span></div>
          <div class="card flat" style="padding:2px 12px">${k.lines.map((l) => `<div class="li"><div class="grow"><b style="font-size:14px">${l.qty > 1 ? l.qty + " × " : ""}${esc(l.item)}</b><div class="sub">${esc(l.stall)} · ادفع له ${omr(l.after * l.qty)}</div></div><span class="st ${ST[l.state][1]}">${ST[l.state][0]}</span></div>`).join("")}</div>
          ${k.lines.every((l) => l.state === "open") ? `<button class="linkbtn" data-a="pk-cancel" data-id="${esc(k.id)}" style="color:var(--err);align-self:flex-start">${ic("trash", 14)} إلغاء الباقة</button>` : ""}</div>`).join("")
        : `<div class="empty card">${ic("grid", 36)}<b>ما عندك باقات بعد</b><span>خذ باقة جاهزة أو كوّن باقتك.</span></div>`;
    }
    box.innerHTML = gate + how + tabs + h;
  }
  async function pkAction(a, b) {
    const P = S.pk || {};
    if (a === "pk-tab") { P.tab = b.dataset.k; return renderPackages(); }
    if (a === "pk-q") { const id = b.dataset.id, q = Math.max(0, Math.min(10, (P.sel[id] || 0) + parseInt(b.dataset.d, 10))); if (q) P.sel[id] = q; else delete P.sel[id]; return renderPackages(); }
    b.disabled = true;
    try {
      if (a === "pk-take") await A.urpc("pass_take_package", { p_event: EV, p_kind: b.dataset.k, p_items: null });
      else if (a === "pk-save") { await A.urpc("pass_take_package", { p_event: EV, p_kind: "custom", p_items: Object.entries(P.sel).map(([item, qty]) => ({ item, qty })) }); P.sel = {}; }
      else if (a === "pk-cancel") { if (!confirm("تلغي هذه الباقة؟")) { b.disabled = false; return; } await A.urpc("pass_cancel_package", { p_id: b.dataset.id }); }
      toast(a === "pk-cancel" ? "أُلغيت الباقة" : "أُضيفت الباقة إلى «باقاتي». اعرض رمز جوازك عند كل كشك.", "ok");
      P.tab = "mine"; await loadPackages(true); window.scrollTo(0, 0);
    } catch (e) { toast(errMsg(e), "err"); b.disabled = false; }
  }
  function afterSub(o) {
    if (o.name === "wheel") loadWheel();
    if (o.name === "show" && !(S.evShows && S.evShows.list.some((y) => y.id === o.id))) { S.evShows = null; loadEvShows().then(() => { if (S.sub && S.sub.name === "show") render(); }); }
    if (o.name === "bundle") loadBundle(o.id);
    if (o.name === "partner") loadPartnerForm();
    if (o.name === "orgapply") loadOrgApply();
    if (o.name === "bands") loadBandsScreen(o);
    if (o.name === "mapedit") loadMapEditor(o);
    if (o.name === "stall") stallMapLink();
    if (o.name === "mfa") loadMfaScreen();
    if (o.name === "packages" && isOffers()) loadPackages();
    if (o.name === "tickets") { document.querySelectorAll(".tqr").forEach((el) => A.qr(el, "SHURFA-T:" + el.dataset.code, 120)); }
    if (o.name === "games" && S.me && A.session.get("book")) {
      let bk = null; try { bk = JSON.parse(A.session.get("book")); } catch (e) { bk = null; }
      const g = bk && (S.games || []).find((x) => x.id === bk.id);
      if (!g) A.session.del("book");
      else {
        const q = Math.max(1, Math.min(10, bk.qty || 1)), qe = $("#q-" + g.id); if (qe) qe.textContent = q;
        overlay({ k: "gold", icon: "b:ticket", title: "أكمل حجزك", body: `<b>${esc(g.name)}</b> · ${tktCount(q)}<br>المبلغ: <b>${fmtPrice(g.price_baisa * q)}</b>${g.door_baisa > g.price_baisa ? `<br><span class="sub">بدل ${fmtPrice(g.door_baisa * q)} عند الشباك</span>` : ""}`,
          extra: `<button class="btn btn-cta" data-a="game-book" data-id="${esc(g.id)}" data-qty="${q}">احجز الحين</button>`,
          onClose: () => A.session.del("book") });
      }
    }
    const sd = $("#stDeal");
    if (sd && !(S.evOffers || []).some((x) => x.id === sd.dataset.id && x.deal)) A.rpc("event_offers", { p_event: EV }).then((L) => {
      S.evOffers = L || []; const box = $("#stDeal"), it = S.evOffers.find((x) => x.id === (box && box.dataset.id));
      if (box && it && it.deal) box.innerHTML = dealHTML(it.deal); }).catch(() => {});


  }

  /* ---------- التحقق بخطوتين: الإعداد ---------- */
  async function loadMfaScreen() {
    const box = $("#mfaBody"); if (!box) return;
    let fs = [];
    try { fs = await A.auth.factors(); } catch (e) { box.innerHTML = `<div class="msg err">${esc(errMsg(e))}</div>`; return; }
    const on = fs.find((f) => f.status === "verified");
    box.innerHTML = on
      ? `<div class="result r-ok"><span class="big">${ic("shield", 28, 2.2)}</span><h3>التحقق بخطوتين مفعّل</h3><span class="sub" style="color:var(--ink)">يُطلب رمز من تطبيق المصادقة عند كل دخول.</span></div>
         <button class="btn btn-line" data-a="mfa-off" data-id="${esc(on.id)}" style="color:var(--err)">إيقاف التحقق بخطوتين</button>`
      : `<div class="card stack" style="gap:10px"><b>خطوات التفعيل</b>
          <span class="sub">1) نزّل تطبيق مصادقة: Google Authenticator أو Microsoft Authenticator.</span>
          <span class="sub">2) اضغط «ابدأ التفعيل» وامسح الرمز بالتطبيق.</span>
          <span class="sub">3) أدخل الرمز المكوّن من 6 أرقام اللي يظهر في التطبيق.</span></div>
         <button class="btn btn-cta" data-a="mfa-start">${ic("shield", 18)} ابدأ التفعيل</button>`;
  }

  /* ---------- سوار الأمان: ولي الأمر ---------- */
  const serial = (n) => "#" + String(n || 0).padStart(3, "0");
  async function loadBands() {
    if (!S.me) { S.bands = []; return S.bands; }
    try { S.bands = await A.urpc("my_bands"); } catch (e) { S.bands = S.bands || []; }
    return S.bands;
  }
  async function loadBandsScreen(o) {
    const box = $("#bandsBody"); if (!box) return;
    if (!S.me) {
      box.innerHTML = `<div class="card stack" style="gap:10px;border:1.5px solid var(--teal)">${o.code ? `<b>وجدت طفلًا يرتدي هذا السوار؟</b><span class="sub" style="color:var(--ink)">اصطحبه إلى منصة المنظمين أو أقرب فرد من فريق التنظيم. لا تُعرض هنا أي بيانات عن الطفل أو أهله.</span><div style="height:1px;background:var(--sand)"></div>` : ""}
        <b>${o.code ? "هل هذا سوار طفلك؟" : "فعّل سوار طفلك"}</b><span class="sub">سجّل دخولك لربط السوار بحسابك.</span>
        <button class="btn btn-cta" data-a="band-login">${ic("user", 18)} سجّل دخولك</button></div>`;
      return;
    }
    await Promise.all([loadBands(), loadBandOrders()]);
    let top = "";
    const bp = bandPrice(), BO = S.bandOrders || [];
    const buy = bp != null ? `<div class="card stack" style="gap:10px;border:1.5px solid var(--teal)"><div class="between"><b>اطلب سوار الأمان</b><b class="num" style="color:var(--teal-ink)">${bp ? fmtPrice(bp) + " للسوار" : "مجانًا"}</b></div>
        <span class="sub" style="color:var(--ink)">اطلبه من هنا، ثم ادفع واستلمه من <b>منصة المنظمين</b> بعرض رمز الطلب، واربطه بحسابك.</span>
        <div class="row" style="gap:10px"><div class="qty"><button type="button" data-a="qty" data-id="band" data-d="-1" aria-label="أقل">−</button><b id="q-band">1</b><button type="button" data-a="qty" data-id="band" data-d="1" data-max="5" aria-label="أكثر">+</button></div>
          <button class="btn btn-cta btn-sm grow" data-a="band-buy" data-price="${bp}">اطلب · <span id="t-band">${fmtPrice(bp)}</span></button></div></div>` : "";
    const orders = BO.length ? `<h3 class="sec-t">طلباتي</h3>${BO.map(bandOrderHTML).join("")}` : "";
    if (o.code) {
      try {
        const st = await A.urpc("band_status", { p_code: o.code });
        top = st.state === "free" ? "" : st.state === "taken"
          ? `<div class="result r-warn"><span class="big">${ic("lock", 28, 2.2)}</span><h3>هذا السوار مرتبط بحساب آخر</h3><span class="sub" style="color:var(--ink)">إذا وجدت طفلًا يرتديه، اصطحبه إلى منصة المنظمين.</span></div>`
          : `<div class="result r-ok"><span class="big">${ic("check", 28, 2.4)}</span><h3>هذا السوار مرتبط بحسابك</h3><span class="sub" style="color:var(--ink)">سوار ${serial(st.serial)}</span></div>`;
        if (st.state !== "free") o.code = "";
      } catch (e) { top = `<div class="msg err">${esc(errMsg(e))}</div>`; o.code = ""; }
    }
    const list = S.bands || [];
    box.innerHTML = `${top}${buy}${orders}
      ${list.length ? `<h3 class="sec-t">أساوري</h3>${list.map((b) => `<div class="card stack" style="gap:8px">
        <div class="row" style="gap:12px"><span class="ico-tile" style="background:var(--teal-soft);color:var(--teal-ink)">${bi("band")}</span>
          <div class="grow"><b>${esc(b.child || "سوار بدون اسم")}</b><div class="sub">سوار ${serial(b.serial)}${b.last_alert ? ` · آخر مسح: ${esc(dayTime(b.last_alert.at))}` : ""}</div></div>
          ${b.lost ? '<span class="st st-err">مفقود</span>' : '<span class="st st-ok">مفعّل</span>'}</div>
        <div class="row" style="gap:6px;flex-wrap:wrap">
          <button class="linkbtn" data-a="band-rename" data-code="${esc(b.code)}" data-child="${esc(b.child || "")}">${ic("edit", 16)} الاسم</button>
          <button class="linkbtn" data-a="band-lost" data-code="${esc(b.code)}" data-lost="${b.lost ? 0 : 1}">${b.lost ? "وجدت السوار" : "أبلغ عن فقدان السوار"}</button>
          <button class="linkbtn" data-a="band-unlink" data-code="${esc(b.code)}" style="color:var(--err)">فك الربط</button></div></div>`).join("")}` : ""}
      <h3 class="sec-t">${list.length ? "أضف سوارًا آخر" : "اربط سوار طفلك"}</h3>
      ${o.code ? "" : scanUI("امسح رمز السوار", "بالكاميرا الخلفية لربطه بحسابك")}
      <form class="card stack" data-f="band-add" style="gap:10px">
        <div class="field"><label for="bd-code">رمز السوار</label><input class="input" id="bd-code" name="code" dir="ltr" maxlength="10" placeholder="مثال: 5Q664Z9ZBC" value="${esc(o.code || "")}" autocomplete="off" required></div>
        <div class="field"><label for="bd-child">اسم الطفل الأول (اختياري)</label><input class="input" id="bd-child" name="child" maxlength="40" placeholder="يظهر لك وحدك في الإشعار"></div>
        <div id="bd-msg"></div>
        <button class="btn btn-cta" type="submit">${ic("check", 18, 2)} اربط السوار بحسابي</button>
        <span class="sub">بالربط توافق على أن يُرسل لك إشعار عند مسح السوار من فريق التنظيم. لا نخزّن صورًا أو مواقع.</span></form>`;
    document.querySelectorAll("#bandsBody .bo-qr").forEach((el) => A.qr(el, "SHURFA-B:" + el.dataset.code, 120));
    onBand = (code) => { closeOverlay(false); const i = $("#bd-code"); if (i) { i.value = code; const c = $("#bd-child"); if (c) c.focus(); toast("تمت قراءة رمز السوار", "ok"); } };
    if (o.code) { const c = $("#bd-child"); if (c) c.focus(); }
  }
  // إشعار ولي الأمر عند مسح السوار
  let bandShown = 0;
  async function bandTick() {
    if (!S.me || !(S.bands || []).length) return;
    let d; try { d = await A.urpc("band_pulse"); } catch (e) { return; }
    const al = d && d.alert; if (!al || al.id === bandShown) return;
    bandShown = al.id;
    try { if (navigator.vibrate) navigator.vibrate([400, 150, 400, 150, 400]); } catch (e) { /* ignore */ }
    overlay({ k: "alert", icon: "b:bell", title: `🔔 تم العثور على ${al.child || "طفلك"}`,
      body: `مسح فريق التنظيم سوار ${serial(al.serial)}${al.event ? ` في <b>${esc(al.event.split("—")[0].trim())}</b>` : ""}.<br>توجّه الآن إلى: <b style="font-size:1.15rem">${esc(al.point || "منصة المنظمين")}</b><br><span class="sub">${esc(time(al.at))}</span>`,
      onClose: () => { A.urpc("band_ack", { p_id: al.id }).catch(() => {}); } });
    const b = $("#ovl [data-a=ovl-close]"); if (b) b.textContent = "حسنًا، أنا في الطريق";
  }

  /* ---------- المنظم: مسح السوار ---------- */
  const orgPoint = () => A.local.get("org-point") || "منصة المنظمين";
  async function orgBand(code) {
    try {
      const d = await A.urpc("band_scan", { p_event: orgEv(), p_code: code, p_point: orgPoint() });
      try { if (navigator.vibrate) navigator.vibrate([80, 40, 80]); } catch (x) { /* ignore */ }
      showRes("ok", "b:bell", "وصل الإشعار لولي الأمر", `سوار <b>${serial(d.serial)}</b>${d.lost ? " (مُبلّغ عن فقدانه)" : ""}<br>طلبنا من ولي الأمر التوجّه إلى: <b>${esc(d.point)}</b><br><span class="sub">ابقَ مع الطفل في هذه النقطة حتى يصل.</span>`, scanNextBtn());
    } catch (e) {
      const d = e.data || {};
      if (e.code === "band_unlinked") showRes("warn", "b:band", "السوار غير مفعّل", `سوار <b>${serial(d.serial)}</b> لم يربطه ولي الأمر بحسابه، فلا يمكن إرسال إشعار.<br>أبقِ الطفل في منصة المنظمين وأعلن عنه.`, scanNextBtn());
      else showRes("err", "x", "تعذّر قراءة السوار", esc(errMsg(e)), scanNextBtn(), 8000);
    }
  }

  /* ---------- مشغّل اللعبة: «لعبتي» ---------- */
  const opGame = () => { const l = S.myGames || []; if (!S.work.game || !l.find((g) => g.id === S.work.game)) S.work.game = (l.find((g) => g.event === EV) || l[0] || {}).id; return l.find((g) => g.id === S.work.game) || {}; };
  function renderOperator(sw) {
    const l = S.myGames || [], g = opGame();
    onTicket = orgTicket;
    onScan = () => showRes("warn", "award", "هذا جواز رقمي", "الجواز يمسحه موظف الكشك أو منظم المهرجان. امسح <b>تذكرة اللعبة</b> من «تذاكري» في جوال الزائر.", scanNextBtn(), 7000);
    scr.innerHTML = `<div class="ohead" style="background:linear-gradient(150deg,#B07400,#7A4F00)">${sw}
        <div class="between"><div><div style="font-size:12.5px;opacity:.85">مشغّل اللعبة · ${esc(firstName(myName()))}</div><h2>${esc(g.name || "")}</h2></div>${g.active === false ? '<span class="st st-mute">متوقفة</span>' : ""}</div>
        ${l.length > 1 ? `<select data-c="op-game" aria-label="اللعبة">${l.map((x) => `<option value="${esc(x.id)}" ${x.id === g.id ? "selected" : ""}>${esc(x.name)} · ${esc((x.event_name || "").split("—")[0].trim())}</option>`).join("")}</select>` : ""}
        <span style="font-size:13px;opacity:.9">${esc((g.event_name || "").split("—")[0].trim())} · ${fmtPrice(g.price_baisa || 0)} للتذكرة${g.min_age ? ` · +${g.min_age} سنوات` : ""}</span></div>
      <div class="pad stack" style="padding-top:16px">
        ${scanUI("امسح تذكرة الزائر", "استلام الدفع · تسجيل الدخول")}
        <div class="kpis3"><div><b class="num">${g.today_entered || 0}</b><span>دخلوا اليوم</span></div><div><b class="num" style="font-size:16px">${g.today_paid ? fmtPrice(g.today_paid) : "0"}</b><span>دفع اليوم</span></div><div><b class="num">${g.entered || 0}/${g.paid || 0}</b><span>دخلوا/مدفوعة</span></div></div>
        <p class="sub" style="text-align:center">الزائر يعرض التذكرة من «تذاكري». إذا ما دفع، استلم المبلغ ثم سجّل دخوله.</p>
      </div>`;
  }
  async function refreshMyGames() { try { S.myGames = await A.urpc("my_games"); } catch (e) { /* ignore */ } }

  /* ---------- الشريك: متابعة تأكيد المكافأة من الزائر ---------- */
  let rwTimer = null;
  function watchReward(id, reward, final, offer) {
    clearInterval(rwTimer); const t0 = Date.now();
    rwTimer = setInterval(async () => {
      const el = $("#rwState"); if (!el || Date.now() - t0 > 180000) { clearInterval(rwTimer); return; }
      let r; try { r = await A.urpc("staff_reward_status", { p_stall: S.work.stall, p_id: id }); } catch (e) { return; }
      if (r.status === "confirmed") {
        clearInterval(rwTimer); try { if (navigator.vibrate) navigator.vibrate([60, 40, 60]); } catch (x) { /* ignore */ }
        showRes("ok", "check", offer ? "أكّد الزائر استلام العرض ✓" : "أكّد الزائر استلام المكافأة ✓", `<b>${esc(reward)}</b>${offer ? "<br>انحسبت لك زيارة في صندوق الجواز." : final ? "<br>اكتملت بطاقته، وتبدأ له بطاقة جديدة." : ""}`, scanNextBtn(), 6000, () => { const x = $("#scanRes"); if (x) x.innerHTML = ""; });
        loadStaffStats();
      } else if (r.status === "declined") {
        clearInterval(rwTimer);
        showRes("warn", "gift", offer ? "الزائر يقول ما حصل على العرض" : "الزائر يقول ما حصل على المكافأة", `طبّق <b>${esc(reward)}</b> على طلبه، ثم <b>امسح رمزه مرة ثانية</b> ليؤكد الاستلام.<br><span class="sub">${offer ? "الزيارة ما تنحسب لك إلا بعد تأكيده." : "المكافأة باقية له ولن تُحسب إلا بعد تأكيده."}</span>`, scanNextBtn());
      }
    }, 2000);
  }

  /* ---------- مشغّل اللعبة: تذاكر الألعاب ---------- */
  const tktCount = (n) => n === 1 ? "تذكرة واحدة" : n === 2 ? "تذكرتان" : n + " تذاكر";
  /* تذكرة عرض: المنظم يقرأها ثم يسجّل الدخول */
  async function orgShowTicket(code) {
    try {
      const d = await A.urpc("org_show_ticket", { p_event: orgEv(), p_code: code, p_checkin: false });
      showRes("ok", "b:ticket", d.title, `${d.name ? `الزائر: <b>${esc(d.name)}</b><br>` : ""}عدد المقاعد: <b>${d.qty}</b><br><span class="sub">${d.date ? esc(arDay(d.date)) : ""}${d.time ? " · " + esc(arTime(d.time)) : ""}${d.venue ? " · " + esc(d.venue) : ""}</span>`,
        `<button class="btn btn-cta" data-a="st-in" data-code="${esc(d.code)}">سجّل دخول ${d.qty === 1 ? "الزائر" : d.qty === 2 ? "شخصين" : d.qty + " أشخاص"}</button>`);
    } catch (e) {
      const raw = (e.raw && e.raw) || {};
      showRes("err", "x", errMsg(e), e.code === "ticket_used" ? "دخلت هذي التذكرة قبل." : e.code === "ticket_other_event" ? "هذي التذكرة لفعالية ثانية." : "", scanNextBtn(), 7000);
    }
  }
  async function orgTicket(code) {
    try {
      const d = await A.urpc("ticket_lookup", { p_event: orgEv(), p_code: code });
      const head = `<b>${esc(d.game)}</b> · ${esc(d.name)} · ${tktCount(d.qty)}${d.min_age ? `<br><span class="sub">العمر المسموح: +${d.min_age} سنوات</span>` : ""}`;
      if (d.status === "pending_payment") return showRes("warn", "lock", "تذكرة بانتظار الدفع", `${head}<br>المبلغ المطلوب: <b>${fmtPrice(d.amount_baisa)}</b>`,
        `<div class="row" style="gap:8px;width:100%"><button class="btn btn-cta btn-sm" style="flex:1" data-a="ticket-pay" data-code="${esc(d.code)}" data-m="cash">استلمت نقدًا</button><button class="btn btn-line btn-sm" style="flex:1" data-a="ticket-pay" data-code="${esc(d.code)}" data-m="transfer">تحويل بنكي</button></div>`);
      if (d.status === "active") {
        const left = d.qty - d.used, opts = [...new Set([1, Math.min(2, left), left])].filter((n) => n >= 1 && n <= left);
        return showRes("ok", "b:ticket", "تذكرة صالحة", `${head}<br>المتبقي للدخول: <b>${left}</b> من ${d.qty}`,
          `<div class="row" style="gap:8px;width:100%;flex-wrap:wrap">${opts.map((n) => `<button class="btn ${n === left ? "btn-cta" : "btn-line"} btn-sm" style="flex:1" data-a="ticket-use" data-code="${esc(d.code)}" data-n="${n}">${n === left && left > 1 ? `دخول الكل (${n})` : `دخول ${n}`}</button>`).join("")}</div>`);
      }
      showRes("err", "x", "التذكرة مستخدمة", `${head}<br>دخل ${d.used} من ${d.qty}.`, scanNextBtn(), 7000);
    } catch (e) {
      if (e.code === "ticket_other_game") return showRes("warn", "b:ticket", "تذكرة لعبة أخرى", `هذه التذكرة للعبة <b>${esc((e.data || {}).game || "")}</b>. وجّه الزائر لها.`, scanNextBtn(), 8000);
      showRes("err", "x", "لم يُعثر على التذكرة", esc(errMsg(e)), scanNextBtn(), 7000);
    }
  }

  /* ---------- طلب المنظم ---------- */
  async function loadOrgApply() {
    const box = $("#oaBody"); if (!box) return;
    if (!S.me) return requireLogin("organizer", "organizer");
    let r = null, evs = [];
    try { [r, evs] = await Promise.all([A.urpc("my_organizer_request"), A.rpc("list_events")]); r = r.request; }
    catch (e) { box.innerHTML = `<div class="msg err">${esc(errMsg(e))}</div>`; return; }
    r = r || {};
    const st = r.status;
    const statusBox = st ? `<div class="result ${st === "approved" ? "r-ok" : st === "rejected" ? "r-err" : "r-warn"}" style="padding:14px">
        <h3 style="font-size:17px">${st === "approved" ? "تم اعتمادك كمنظم" : st === "rejected" ? "لم يُعتمد الطلب" : "طلبك قيد مراجعة فريق شُرفة"}</h3>
        <span class="sub" style="color:var(--ink)">${st === "approved" ? "تبويب «الاعتماد» متاح لك الآن لمسح جوازات الزوار وتفعيلها." : st === "rejected" ? (r.review_note ? "ملاحظة: " + esc(r.review_note) : "يمكنك تعديل البيانات وإعادة الإرسال.") : "سنراجع بيانات الجهة والفعالية ونفعّل لك أداة اعتماد الجوازات بعد الموافقة."}</span>
        ${st === "approved" ? `<button class="btn btn-dark btn-sm" data-a="org-open">${ic("scan", 18)} افتح اعتماد الجوازات</button>` : ""}</div>` : "";
    if (st === "approved") { box.innerHTML = statusBox; return; }
    const evOpts = evs.map((e) => `<label class="opt"><input type="radio" name="event" value="${esc(e.id)}" ${r.event === e.id || (!r.event && !r.event_name && e.id === EV) ? "checked" : ""}><span class="grow">${esc(e.name)}</span></label>`).join("");
    box.innerHTML = `${statusBox}
      ${st ? "" : `<div class="row" style="gap:8px"><span class="st st-mute">1 الحساب ✓</span><span class="sub">←</span><span class="st st-teal">2 الجهة والفعالية</span></div>`}
      <form class="stack" data-f="orgapply" novalidate>
        <div class="card stack" style="gap:12px"><b>الجهة المنظمة</b>
          <div class="field"><label for="oa-org">اسم الجهة</label><input class="input" id="oa-org" name="org" maxlength="80" placeholder="مثال: جماعة التجارة — جامعة السلطان قابوس" value="${esc(r.org || "")}" required></div>
          <div class="field"><label for="oa-pos">منصبك</label><input class="input" id="oa-pos" name="position" maxlength="60" placeholder="مثال: رئيس اللجنة المنظمة" value="${esc(r.position || "")}"></div>
          <div class="field"><label for="oa-ph">رقم التواصل</label><input class="input" id="oa-ph" name="phone" inputmode="tel" dir="ltr" style="text-align:right" value="${esc(r.phone || (S.me.profile || {}).phone || "")}"></div>
        </div>
        <div class="card stack" style="gap:10px"><b>الفعالية</b>
          ${evOpts}
          <label class="opt"><input type="radio" name="event" value="" ${!r.event && r.event_name ? "checked" : ""}><span class="grow">فعالية جديدة غير موجودة في شُرفة</span></label>
          <div class="stack" id="oaNew" style="gap:10px">
            <div class="field"><label for="oa-en">اسم الفعالية</label><input class="input" id="oa-en" name="event_name" maxlength="80" value="${esc(r.event_name || "")}"></div>
            <div class="field"><label for="oa-ed">التاريخ</label><input class="input" id="oa-ed" name="event_date" maxlength="60" placeholder="مثال: 20 – 25 ديسمبر 2026" value="${esc(r.event_date || "")}"></div>
            <div class="field"><label for="oa-el">المكان</label><input class="input" id="oa-el" name="event_location" maxlength="80" value="${esc(r.event_location || "")}"></div>
          </div>
        </div>
        <div class="field"><label for="oa-note">ملاحظات (اختياري)</label><textarea class="input" id="oa-note" name="note" maxlength="400" rows="3" style="height:auto;padding:10px 14px">${esc(r.note || "")}</textarea></div>
        <label class="check"><input type="checkbox" name="consent" ${r.org ? "checked" : ""}> <span>أؤكد أنني مخوّل بتمثيل الجهة المنظمة، وألتزم بحماية بيانات الزوار.</span></label>
        <div id="oaMsg"></div>
        <button class="btn btn-cta" type="submit">${st ? "إعادة إرسال الطلب" : "إرسال الطلب لفريق شُرفة"}</button>
      </form>`;
    toggleNewEvent();
  }
  function toggleNewEvent() {
    const f = $("form[data-f=orgapply]"); if (!f) return;
    const v = (f.querySelector("input[name=event]:checked") || {}).value;
    $("#oaNew").hidden = !!v;
  }

  /* ---------- إدارة شُرفة: اعتماد المنظمين ---------- */
  /* منظمو الفعالية: إدارة شُرفة تحوّل حساب زائر إلى منظم (يمسح التذاكر والجوازات) */
  async function loadEventOrgs(ev) {
    const box = $("#pfBody"); if (!box) return;
    let L = []; try { L = await A.urpc("admin_list_organizers", { p_event: ev }); } catch (e) { L = []; }
    const old = $("#eoCard"); if (old) old.remove();
    const el = document.createElement("div"); el.id = "eoCard"; el.className = "card stack"; el.style.gap = "10px";
    el.innerHTML = `<b>منظمو «${esc(((evById(ev) || {}).name || ev).split("—")[0].trim())}»</b>
      <span class="sub">اكتب بريد حساب مسجّل في شُرفة، ويصير منظم لهذي الفعالية: يمسح تذاكر العروض والجوازات من تبويب «الاعتماد».</span>
      <form class="row" data-f="eo-add" novalidate style="gap:8px"><input class="input grow" name="email" type="email" dir="ltr" placeholder="name@example.com" required><button class="btn btn-dark btn-sm" type="submit" style="width:auto">إضافة منظم</button></form>
      <div id="eo-msg"></div>
      ${L.length ? L.map((o) => `<div class="between" style="border-top:1px solid var(--sand-2);padding-top:8px"><span><b style="font-size:14px">${esc(o.name || "")}</b><span class="sub" dir="ltr" style="display:block;text-align:right">${esc(o.email)}</span></span>
          <button class="btn btn-line btn-sm" style="width:auto" data-a="eo-del" data-email="${esc(o.email)}">إرجاعه زائر</button></div>`).join("") : `<span class="sub">ما فيه منظمون لهذي الفعالية للحين.</span>`}`;
    box.prepend(el);
  }
  async function loadPlatform() {
    const box = $("#pfBody"); if (!box) return;
    try {
      const all = await A.urpc("shurfa_list_org_requests");
      const list = S.tab === "admin" ? all.filter((r) => r.event === adminEv() || !r.event) : all;
      const ST = { pending: ["قيد المراجعة", "st-warn"], approved: ["معتمد", "st-ok"], rejected: ["مرفوض", "st-err"] };
      box.innerHTML = list.length ? list.map((r) => `<div class="card stack" style="gap:8px">
          <div class="between"><b>${esc(r.org)}</b><span class="st ${ST[r.status][1]}">${ST[r.status][0]}</span></div>
          <span class="sub">${esc(r.name || "")}${r.position ? " · " + esc(r.position) : ""}</span>
          <span class="sub" dir="ltr" style="text-align:right">${esc(r.email || "")}${r.phone ? " · " + esc(r.phone) : ""}</span>
          <div class="card flat" style="padding:10px 12px"><span class="sub">الفعالية</span><div><b>${esc(r.event_title || r.event_name || "")}</b></div>
            ${r.event ? "" : `<span class="sub">${esc([r.event_date, r.event_location].filter(Boolean).join(" · "))} · فعالية جديدة (تُضاف لاحقًا)</span>`}</div>
          ${r.note ? `<span class="sub">ملاحظات: ${esc(r.note)}</span>` : ""}
          ${r.review_note ? `<span class="sub">ملاحظة المراجعة: ${esc(r.review_note)}</span>` : ""}
          ${r.status === "pending" ? `<div class="row" style="gap:8px"><button class="btn btn-dark btn-sm" style="flex:1" data-a="org-review" data-id="${esc(r.id)}" data-ok="1">${ic("check", 18, 2)} اعتماد</button><button class="btn btn-danger btn-sm" style="flex:1" data-a="org-review" data-id="${esc(r.id)}" data-ok="0">رفض</button></div>`
            : r.status === "approved" ? `<button class="linkbtn" data-a="org-review" data-id="${esc(r.id)}" data-ok="0" style="color:var(--err);align-self:flex-start">إيقاف صلاحية المنظم</button>`
            : `<button class="linkbtn" data-a="org-review" data-id="${esc(r.id)}" data-ok="1" style="align-self:flex-start">اعتماد</button>`}
        </div>`).join("") : `<div class="empty card">${ic("users", 36)}<b>لا توجد طلبات منظمين بعد</b><span>رابط تسجيل المنظمين: <b dir="ltr">${esc(location.origin + location.pathname)}?role=organizer</b></span></div>`;
    } catch (e) { box.innerHTML = `<div class="msg err">${esc(errMsg(e))}</div>`; }
  }

  /* ---------- نموذج الشريك + مصمم بطاقة الولاء ---------- */
  let ptLogo = null;   // رابط الشعار بعد الرفع
  async function loadPartnerForm() {
    const box = $("#ptBody"); if (!box) return;
    if (!S.me) return requireLogin("partner");
    let d = { partner: null, stalls: [] };
    try { d = await A.urpc("my_partner"); } catch (e) { box.innerHTML = `<div class="msg err">${esc(errMsg(e))}</div>`; return; }
    const p = d.partner || {}, st = (d.stalls || []).find((x) => x.event === EV) || {};
    ptLogo = p.logo || null;
    const locked = st.status === "approved";   // بعد الاعتماد: البطاقة يعدّلها مدير النظام فقط
    const ev = evById(EV) || {};
    if (st.id) { try { const so = await A.urpc("stall_offer", { p_stall: st.id }); ptOffer = (so && so.offer) || null; ptItems = (so && so.items) || []; } catch (e) { ptOffer = null; ptItems = []; } }
    else { ptOffer = null; ptItems = []; }
    const statusBox = st.status ? `<div class="result ${st.status === "approved" ? "r-ok" : st.status === "rejected" ? "r-err" : "r-warn"}" style="padding:14px">
        <h3 style="font-size:17px">${st.status === "approved" ? "معتمد في " : st.status === "rejected" ? "لم يُعتمد في " : "قيد المراجعة في "}${esc((ev.name || "").split("—")[0].trim())}</h3>
        ${st.note ? `<span class="sub" style="color:var(--ink)">ملاحظة المنظم: ${esc(st.note)}</span>` : ""}
        ${st.status === "approved" ? `<button class="btn btn-dark btn-sm" data-a="go-tab" data-tab="work">${ic("scan", 18)} افتح واجهة الكشك</button>` : ""}</div>` : "";
    box.innerHTML = `${statusBox}
      <form class="stack" data-f="partner" novalidate>
        <div class="card stack" style="gap:12px"><b>بيانات المشروع</b>
          <label class="logo-drop${ptLogo ? " has-img" : ""}" id="ptLogoBox">
            <span id="ptLogoPrev" class="logo-drop-img">${ptLogo ? logoTile({ name: p.name || "؟", logo: ptLogo }, 88) : ic("user", 34)}</span>
            <span class="grow stack" style="gap:4px">
              <b style="font-size:15px">صورة المشروع أو الشعار <span class="req">إلزامي</span></b>
              <span class="sub" style="line-height:1.6">تظهر للزوار في الجواز وقائمة الأكشاك والباقات. صورة واضحة لكشكك أو شعارك تجيب زوار أكثر.</span>
              <span class="btn btn-soft btn-sm logo-drop-btn">${ic("edit", 16)} <span id="ptLogoBtn">${ptLogo ? "تغيير الصورة" : "اختر صورة من جوالك"}</span></span>
              <span class="sub" id="ptLogoMsg">${ptLogo ? `<span style="color:var(--ok);font-weight:700;display:inline-flex;align-items:center;gap:4px">${ic("check", 14, 2.4)} تم رفع الصورة</span>` : "PNG أو JPG. نصغّرها تلقائيًا."}</span>
            </span>
            <input type="file" accept="image/png,image/jpeg,image/webp" data-c="pt-logo" hidden></label>
          <div class="field"><label for="pt-name">اسم المشروع / الكشك</label><input class="input" id="pt-name" name="name" maxlength="60" value="${esc(p.name || "")}" required></div>
          <div class="field"><label for="pt-kind">النوع</label><select class="input" id="pt-kind" name="kind" data-c="pt-kind">${Object.entries(A.KIND).map(([k, l]) => `<option value="${k}" ${p.kind === k ? "selected" : ""}>${l}</option>`).join("")}</select></div>
          <div class="field"><label for="pt-desc">نبذة قصيرة</label><textarea class="input" id="pt-desc" name="description" maxlength="300" rows="3" style="height:auto;padding:10px 14px">${esc(p.description || "")}</textarea></div>
          <div class="field"><label for="pt-phone">رقم التواصل</label><input class="input" id="pt-phone" name="phone" inputmode="tel" dir="ltr" style="text-align:right" value="${esc(p.phone || (S.me.profile || {}).phone || "")}"></div>
          <div class="field"><label for="pt-ig">انستقرام (اختياري)</label><input class="input" id="pt-ig" name="instagram" dir="ltr" placeholder="@shop" value="${esc(p.instagram ? "@" + p.instagram : "")}"></div>
        </div>
        <div id="ptOfferBox">${offerBoxHTML(p.kind || "food", ptOffer, ptItems, locked)}</div>
        <div class="card stack" style="gap:10px"><b>المشاركة</b>
          <label class="opt"><input type="radio" name="event" value="${esc(EV)}" checked><span class="grow">${esc((ev.name || EV).split("—")[0].trim())}<span class="sub" style="display:block;font-weight:500">يراجع المنظم طلبك قبل ظهوره للزوار</span></span></label>
          <label class="opt"><input type="radio" name="event" value=""><span class="grow">شريك في شُرفة بشكل عام<span class="sub" style="display:block;font-weight:500">نحفظ بياناتك ونتواصل معك للفعاليات القادمة</span></span></label>
        </div>
        <label class="check"><input type="checkbox" name="consent" ${p.name ? "checked" : ""}> <span id="ptConsentTxt">${consentTxt(p.kind || "food")}</span></label>
        <div id="ptMsg"></div>
        <button class="btn btn-cta" type="submit">${st.status ? "حفظ التعديلات" : "إرسال طلب الشراكة"}</button>
      </form>`;
    previewOffer();
  }

  /* ---------- عرض الشريك: خصم الكشك + منتجاته في باقات شُرفة، أو تذكرة لعبة ---------- */
  let ptOffer = null, ptItems = [];
  const omr = (b) => `${(Math.round(b || 0) / 1000).toLocaleString("en", { maximumFractionDigits: 3 })} ريال`;
  const toBaisa = (v) => { const n = parseFloat(String(v || "").replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(",", ".")); return isFinite(n) ? Math.round(n * 1000) : NaN; };
  const savePct = (b, a) => (b > 0 && a < b ? Math.round((1 - a / b) * 100) : 0);
  const CAT = { meal: "وجبة", drink: "مشروب", dessert: "حلى", snack: "سناك", other: "أخرى" };
  const CAT_IC = { meal: "food", drink: "cafe", dessert: "sweets", snack: "star", other: "gift" };
  const consentTxt = (kind) => kind === "games"
    ? "أؤكد صحة البيانات، وألتزم بسعر شُرفة للتذاكر المحجوزة من التطبيق."
    : "أؤكد صحة البيانات، وألتزم بخصمي لحاملي الجواز، وبأسعار منتجاتي داخل باقات شُرفة.";
  function offerLabel(o) {
    if (!o) return "";
    if (o.type === "ticket") return `تذكرة بـ ${omr(o.online)} بدل ${omr(o.door)}`.slice(0, 40);
    return `خصم ${o.pct}%${o.on ? " " + o.on : ""}`.slice(0, 40);
  }
  const discountOn = (o) => (o.scope === "items" && (o.items || []).length ? "على " + o.items.join(" و") : "على كل المنيو");
  // بطاقة العرض كما يشوفها الزائر (الجواز وصفحة الكشك ومعاينة الشريك)
  function dealHTML(o, opt = {}) {
    if (!o) return opt.fallback ? `<p style="font-size:16px;font-weight:700;margin:4px 0">${ic("gift", 18)} ${esc(opt.fallback)}</p>` : "";
    if (o.type === "ticket") return `<div class="deal"><div class="deal-head"><span class="deal-pct deal-tk">${bi("ticket")}</span>
        <span class="grow"><b>تذكرة بسعر شُرفة</b><span class="sub" style="display:block">احجزها من «تذاكر الألعاب»</span></span></div>
        <div class="deal-row"><span>عند الشباك</span><s>${omr(o.door)}</s></div>
        <div class="deal-row"><span>من شُرفة</span><b>${omr(o.online)}</b><span class="st st-ok">وفّر ${savePct(o.door, o.online)}%</span></div>
        ${o.note ? `<span class="sub">${esc(o.note)}</span>` : ""}</div>`;
    const its = o.scope === "items" ? (o.items || []) : [];
    return `<div class="deal"><div class="deal-head"><span class="deal-pct">${esc(o.pct)}%</span>
        <span class="grow"><b>خصم ${esc(o.pct)}%</b><span class="sub" style="display:block">${its.length ? "على منتجات محددة" : "على كل المنيو"}</span></span></div>
        ${its.length ? `<div class="chip-list">${its.map((x) => `<span>${esc(x)}</span>`).join("")}</div>` : ""}</div>`;
  }
  // منتج في باقات شُرفة (سطر في النموذج)
  function itemRow(k, i, locked) {
    const dis = locked ? "disabled" : "";
    return `<div class="card flat stack pt-item" data-id="${esc(k.id || "")}" style="gap:8px;padding:12px">
        <div class="between"><b style="font-size:14px">منتج ${i + 1}</b>${locked ? "" : `<button type="button" class="linkbtn" data-a="pt-item-del" style="padding:0;min-height:auto;color:var(--err)">${ic("trash", 14)} حذف</button>`}</div>
        <div class="row" style="gap:8px">
          <input class="input grow" name="it_name" maxlength="40" placeholder="اسم المنتج، مثال: برجر لحم" value="${esc(k.name || "")}" ${dis} data-c="pt-offer" aria-label="اسم المنتج">
          <select class="input" name="it_cat" style="width:104px" ${dis} data-c="pt-offer" aria-label="النوع">${Object.entries(CAT).map(([c, l]) => `<option value="${c}" ${(k.category || "meal") === c ? "selected" : ""}>${l}</option>`).join("")}</select></div>
        <div class="row" style="gap:8px;align-items:flex-end">
          <div class="field grow"><label>سعره العادي (ريال)</label><input class="input" name="it_before" inputmode="decimal" dir="ltr" placeholder="2" value="${k.before ? k.before / 1000 : ""}" ${dis} data-c="pt-offer"></div>
          <div class="field grow"><label>سعره في الباقة (ريال)</label><input class="input" name="it_after" inputmode="decimal" dir="ltr" placeholder="1.5" value="${k.before && k.after != null ? k.after / 1000 : ""}" ${dis} data-c="pt-offer"></div></div>
      </div>`;
  }
  function poolExplainHTML() {
    const e = EVDB[EV] || {}, pct = e.pool_pct ?? 40, price = (evById(EV) || {}).price_baisa || e.price_baisa || 1000;
    const passes = 300, total = 600, mine = 60, pool = Math.round(passes * price * pct / 100), share = Math.round(pool * mine / total);
    return `<div class="card flat stack" style="gap:8px;padding:14px;background:var(--gold-soft)">
        <b class="ihead" style="font-size:15px">${ic("chart", 16)} كم تجمع؟ وكم زيارة؟</b>
        <span class="sub" style="color:var(--ink);line-height:1.8">• من كل جواز ينباع (${omr(price)}) يروح <b>${pct}%</b> لصندوق الشركاء، يعني <b>${omr(price * pct / 100)}</b> عن كل جواز.<br>
        • كل زائر تخدمه بخصمك أو بمنتج من باقة = <b>زيارة وحدة</b> لكشكك (مرة لكل زائر)، وتنحسب <b>لما يأكدها الزائر من جواله</b>.<br>
        • نصيبك = (زياراتك ÷ زيارات كل الأكشاك) × الصندوق، ويتحوّل لك بعد الفعالية.</span>
        <div class="pool-ex"><div><span>${passes} جواز</span><b>${omr(pool)}</b><small>الصندوق</small></div><div><span>${mine} من ${total} زيارة</span><b>${Math.round(mine * 100 / total)}%</b><small>حصتك</small></div><div><span>نصيبك</span><b>${omr(share)}</b><small>غير مبيعاتك</small></div></div>
        <span class="sub">مثال توضيحي. تتابع زياراتك ونصيبك أول بأول من «كشكي».</span></div>`;
  }
  function offerBoxHTML(kind, o, items, locked) {
    const dis = locked ? "disabled" : "";
    const lockMsg = locked ? `<div class="msg info">العرض معتمد. لأي تعديل تواصل مع إدارة شُرفة.</div>` : "";
    if (kind === "games") {
      const t = o && o.type === "ticket" ? o : {};
      return `<div class="card stack" style="gap:12px"><b class="ihead">${bi("ticket")} تذكرة لعبتك على شُرفة</b>
          <span class="sub">الألعاب لها <b>نظام تذاكر منفصل</b> عن خصومات الجواز. زوار شُرفة يحجزون تذكرتك من التطبيق بسعر أقل من الشباك، وأنت أو موظفك تمسح التذكرة عند الدخول.</span>
          ${lockMsg}
          <div class="row" style="gap:8px;align-items:flex-end">
            <div class="field grow"><label for="pt-door">سعر التذكرة عند الشباك (ريال)</label><input class="input" id="pt-door" name="t_door" inputmode="decimal" dir="ltr" placeholder="2" value="${t.door ? t.door / 1000 : ""}" ${dis} data-c="pt-offer"></div>
            <div class="field grow"><label for="pt-online">سعرها من شُرفة (ريال)</label><input class="input" id="pt-online" name="t_online" inputmode="decimal" dir="ltr" placeholder="1.5" value="${t.door && t.online != null ? t.online / 1000 : ""}" ${dis} data-c="pt-offer"></div></div>
          <div class="field"><label for="pt-tnote">ملاحظة للزائر (اختياري)</label><input class="input" id="pt-tnote" name="t_note" maxlength="120" placeholder="مثال: التذكرة لمدة 10 دقائق، للأعمار 6+" value="${esc(t.note || "")}" ${dis} data-c="pt-offer"></div>
          <div class="card flat stack" style="gap:6px;padding:12px"><b class="ihead" style="font-size:14px">${ic("chart", 16)} وش تستفيد؟</b>
            <span class="sub" style="line-height:1.8">• حجوزات مسبقة من زوار المهرجان قبل ما يوصلون لعبتك.<br>• دخلك من التذاكر نفسها، والألعاب ما تدخل صندوق الجواز.<br>• تشوف عدد التذاكر المحجوزة والمستخدمة من حسابك.</span></div>
          <div><span class="sub" style="font-weight:700">كذا يشوفها الزائر:</span><div id="ptOfferPrev" style="margin-top:6px"></div></div>
        </div>`;
    }
    const d = o && o.type === "discount" ? o : {}, sc = d.scope === "items" ? "items" : "all", dItems = d.items || [];
    return `<div class="card stack" style="gap:12px"><b class="ihead">${ic("gift", 18)} 1) خصمك لحاملي جواز الفعالية</b>
        <span class="sub">كل زائر معه الجواز ياخذ خصمك عند كشكك <b>مرة وحدة</b>: يعرض رمزه، تمسحه، ويدفع لك مباشرة بالسعر بعد الخصم.</span>
        ${lockMsg}
        <div class="field" style="width:130px"><label for="pt-pct">نسبة الخصم %</label><input class="input" id="pt-pct" name="o_pct" type="number" min="5" max="90" dir="ltr" placeholder="20" value="${esc(d.pct || "")}" ${dis} data-c="pt-offer"></div>
        <div class="stack" style="gap:6px"><span style="font-weight:700;font-size:14px">الخصم على:</span>
          <label class="opt"><input type="radio" name="o_scope" value="all" ${sc === "all" ? "checked" : ""} ${dis} data-c="pt-scope"><span class="grow">كل المنيو</span></label>
          <label class="opt"><input type="radio" name="o_scope" value="items" ${sc === "items" ? "checked" : ""} ${dis} data-c="pt-scope"><span class="grow">منتجات محددة</span></label></div>
        <div class="stack" id="ptScopeItems" style="gap:6px" ${sc === "items" ? "" : "hidden"}>
          ${[0, 1, 2, 3, 4].map((i) => `<input class="input" name="o_item" maxlength="40" placeholder="${i === 0 ? "مثال: برجر لحم" : "منتج آخر (اختياري)"}" value="${esc(dItems[i] || "")}" ${dis} data-c="pt-offer" aria-label="منتج عليه الخصم ${i + 1}">`).join("")}</div>
        <div><span class="sub" style="font-weight:700">كذا يشوفه الزائر في جوازه:</span><div id="ptOfferPrev" style="margin-top:6px"></div></div>
      </div>
      <div class="card stack" style="gap:12px;margin-top:12px"><b class="ihead">${ic("grid", 18)} 2) منتجاتك في باقات شُرفة <span class="sub" style="font-weight:500">(اختياري)</span></b>
        <span class="sub" style="line-height:1.8">باقات شُرفة تجمع منتجات من <b>أكثر من كشك</b>: برجر من كشك، ومشروب من كشك ثاني، وحلى من ثالث.
          الباقات: <b>باقة الفرد، باقة العائلة، باقة الربع</b>، وباقة يكوّنها الزائر بنفسه. أضف المنتجات اللي توافق تدخل الباقات، وحدد سعرها داخل الباقة.
          الزائر يدفع لك سعر منتجك مباشرة لما يستلمه.</span>
        <div class="stack" id="ptItems" style="gap:8px">${(items || []).map((k, i) => itemRow(k, i, locked)).join("")}</div>
        ${locked ? "" : `<button type="button" class="btn btn-soft btn-sm" data-a="pt-item-add" ${(items || []).length >= 6 ? "hidden" : ""}>+ أضف منتج للباقات</button>`}
      </div>
      <div style="margin-top:12px">${poolExplainHTML()}</div>`;
  }
  // يقرأ العرض والمنتجات من النموذج: {offer, items} أو {error}
  function readOffer(f) {
    const kind = f.kind.value;
    if (kind === "games") {
      const door = toBaisa(f.t_door.value), online = toBaisa(f.t_online.value);
      if (!(door >= 100 && door <= 100000) || !(online >= 0 && online < door)) return { error: "bad_ticket" };
      return { offer: { type: "ticket", door, online, note: f.t_note.value.trim() || null }, items: [] };
    }
    const pct = parseInt(f.o_pct.value, 10);
    if (!(pct >= 5 && pct <= 90)) return { error: "bad_discount" };
    const scope = (f.querySelector("input[name=o_scope]:checked") || {}).value === "items" ? "items" : "all";
    const dItems = scope === "items" ? [...f.querySelectorAll("input[name=o_item]")].map((x) => x.value.trim()).filter((x) => x.length >= 2) : [];
    if (scope === "items" && !dItems.length) return { error: "bad_discount_items" };
    const items = [];
    for (const r of f.querySelectorAll(".pt-item")) {
      const name = r.querySelector("[name=it_name]").value.trim(), category = r.querySelector("[name=it_cat]").value;
      const before = toBaisa(r.querySelector("[name=it_before]").value), after = toBaisa(r.querySelector("[name=it_after]").value);
      if (!name && !(before > 0)) continue;   // سطر فاضي يُتجاهل
      if (name.length < 2 || !(before >= 100 && before <= 100000) || !(after >= 0 && after < before)) return { error: "bad_item" };
      items.push({ id: r.dataset.id || null, name, category, before, after });
    }
    const offer = { type: "discount", pct, scope, items: dItems };
    offer.on = discountOn(offer);
    return { offer, items };
  }
  function previewOffer() {
    const f = $("form[data-f=partner]"), box = $("#ptOfferPrev"); if (!f || !box) return;
    const r = readOffer(f);
    if (r.offer) { box.innerHTML = dealHTML(r.offer); return; }
    const fill = f.kind.value === "games" ? { type: "ticket", door: 2000, online: 1500 } : { type: "discount", pct: 20, scope: "all" };
    box.innerHTML = `<div style="opacity:.55">${dealHTML(fill)}</div>`;
  }
  async function uploadLogo(file, maxSide = 400) {
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) throw { code: "bad_logo" };
    const bmp = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(file); });
    const n = maxSide, sc = Math.min(1, n / Math.max(bmp.width, bmp.height));
    const cv = document.createElement("canvas"); cv.width = Math.round(bmp.width * sc); cv.height = Math.round(bmp.height * sc);
    cv.getContext("2d").drawImage(bmp, 0, 0, cv.width, cv.height);
    URL.revokeObjectURL(bmp.src);
    let blob = await new Promise((r) => cv.toBlob(r, "image/webp", 0.86));
    if (!blob || blob.type !== "image/webp") blob = await new Promise((r) => cv.toBlob(r, "image/png"));
    if (blob.size > 1048576) throw { code: "bad_logo" };
    const token = await A.auth.token();
    const me = await A.call("/auth/v1/user", { method: "GET", token });
    const uid = me && me.id; if (!uid) throw { code: "upload_failed" };
    const path = `${uid}/logo-${Date.now()}.${blob.type === "image/webp" ? "webp" : "png"}`;
    const base = A.SB.url.replace(/\/$/, "");
    const r = await fetch(`${base}/storage/v1/object/logos/${path}`, {
      method: "POST", headers: { apikey: A.SB.anonKey, Authorization: "Bearer " + token, "Content-Type": blob.type }, body: blob
    });
    if (!r.ok) { let t = ""; try { t = await r.text(); } catch (x) { /* ignore */ } throw { code: "upload_failed" }; }
    return `${base}/storage/v1/object/public/logos/${path}`;
  }

  /* ---------------- الخروج ---------------- */
  async function signedOut() {
    await A.auth.signOut();
    S.me = null; S.pass = null; S.sub = null; S.tab = "home";
    toast(A.errText("not_signed_in"), "err");
    render();
  }
  async function logout() {
    await A.auth.signOut(); A.session.del("pending-email");
    clearInterval(pulseT); pulseKey = null; closeOverlay(false);
    S.me = null; S.pass = null; S.tab = "home"; S.sub = null; S.email = ""; S.work = { stall: null, mode: "stall", res: null, last: null, busy: false };
    setRole("visitor"); A.session.del("after");
    render();
  }

  /* =========================================================
     الأحداث
     ========================================================= */
  document.addEventListener("click", async (ev) => {
    if (ev.target.closest("#menuBtn")) { const d = $("#drawer"), open = d.hidden; d.hidden = !open; $("#menuBtn").setAttribute("aria-expanded", String(open)); return; }
    const b = ev.target.closest("[data-a]"); if (!b) return;
    const a = b.dataset.a;
    if (a === "go-tab") { if (b.closest("#ovl")) closeOverlay(false); S.tab = b.dataset.tab; S.sub = null; S.authOpen = false; render(); }
    else if (a === "sub") { S.sub = { name: b.dataset.name, id: b.dataset.id, title: b.dataset.title }; render(); }
    else if (a === "back") { if (!S.sub && S.focusEv && S.tab === "home") { location.href = location.pathname; return; } const st = history.state; if (st && st.s && st.depth > 1 && st.sub) history.back(); else { S.sub = null; render(); } }
    else if (a === "ovl-close") closeOverlay();
    else if (a === "bd-flip") { const w = $("#bd3"); if (w) { w.classList.toggle("flipped"); const t = b.querySelector("span"); if (t) t.textContent = w.classList.contains("flipped") ? "رجّع الوجه: رمز الجواز" : "اقلب الجواز: خصومات الشركاء"; } }
    else if (a === "map-pin") {
      if (ME && b.closest("#meBody")) { ME.sel = ME.sel === b.dataset.id ? null : b.dataset.id; ME.moving = false; return paintEditor(); }
      S.mapSel = b.dataset.id; if (S.map) paintMap(S.map); const sh = $("#mapSheet"); if (sh && b.classList.contains("map-li")) sh.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
    else if (a === "map-filter") { S.mapFilter = b.dataset.k || ""; S.mapSel = null; if (S.map) paintMap(S.map); }
    else if (a === "map-zoom") {
      S.mapZoom = Math.min(3, Math.max(1, (S.mapZoom || 1) + (+b.dataset.d) * 0.6));
      const mb = $("#mapBox"); if (mb) mb.style.width = S.mapZoom * 100 + "%"; if (S.mapSel) centerPin(S.mapSel);
    }
    else if (a === "map-go") { S.mapSel = b.dataset.id; S.mapFilter = ""; S.tab = "map"; S.sub = null; render(); }
    else if (a === "me-kind") { ME.kind = b.dataset.k; ME.moving = false; paintEditor(); }
    else if (a === "me-map") {
      const r = b.getBoundingClientRect(), x = Math.round((ev.clientX - r.left) / r.width * 1000) / 10, y = Math.round((ev.clientY - r.top) / r.height * 1000) / 10;
      if (ME.moving && ME.sel) { const p = ME.map.points.find((q) => q.id === ME.sel); if (p) { p.x = x; p.y = y; } ME.moving = false; return paintEditor(); }
      if (ME.map.points.length >= 300) return toast("الحد الأعلى 300 نقطة", "err");
      const p = { id: Math.random().toString(36).slice(2, 10), kind: ME.kind, x, y };
      if (ME.kind === "partner") { const st = ($("#me-stall") || {}).value; if (!st) return toast("اختر الشريك أولًا", "err"); p.stall = st; }
      else { const nm = (($("#me-name") || {}).value || "").trim() || MAPK[ME.kind][0]; p.name = nm.slice(0, 60); }
      ME.map.points.push(p); ME.sel = p.id; paintEditor();
      const nmI = $("#me-name"); if (nmI) nmI.value = "";
    }
    else if (a === "me-move") { ME.moving = !ME.moving; paintEditor(); }
    else if (a === "me-del") { ME.map.points = ME.map.points.filter((p) => p.id !== ME.sel); ME.sel = null; paintEditor(); }
    else if (a === "me-img-del") { ME.map.image = null; paintEditor(); }
    else if (a === "band-buy") {
      if (!S.me) return requireLogin("band", "visitor");
      if (!hasPhone()) return needPhone(() => document.body.contains(b) && b.click());
      const n = +($("#q-band") || {}).textContent || 1; b.disabled = true;
      try { const d = await A.urpc("band_order", { p_event: EV, p_qty: n }); if (!d.ok) throw Object.assign(new Error(d.error), { code: d.error });
        overlay({ k: "ok", icon: "b:band", title: "تم طلب السوار", body: `ادفع <b>${fmtPrice(d.amount_baisa)}</b> في منصة المنظمين واعرض رمز الطلب لتستلمه.<br><span class="sub">تلقاه في «تذاكري» و«سوار الأمان».</span>`, auto: 6000 });
        loadBandsScreen(S.sub || { name: "bands" }); }
      catch (e) { b.disabled = false; toast(errMsg(e), "err"); }
    }
    else if (a === "bo-cancel") {
      if (!confirm("إلغاء طلب السوار؟")) return;
      try { const d = await A.urpc("band_order_cancel", { p_code: b.dataset.code }); if (!d.ok) throw Object.assign(new Error(d.error), { code: d.error }); toast("أُلغي الطلب", "ok"); S.tab === "mine" && !S.sub ? renderMine() : loadBandsScreen(S.sub || { name: "bands" }); }
      catch (e) { toast(errMsg(e), "err"); }
    }
    else if (a === "bo-deliver") {
      b.disabled = true;
      try { const d = await A.urpc("org_band_order", { p_event: orgEv(), p_code: b.dataset.code, p_deliver: true });
        if (!d.ok) return showRes("err", "x", A.errText(d.error), "", scanNextBtn(), 6000);
        showRes("ok", "b:band", "تم تسليم السوار", `سلّم ${esc(d.name || "الزائر")} <b>${d.qty === 1 ? "سوارًا واحدًا" : d.qty + " أساور"}</b>.<br>ذكّره يربط السوار بحسابه من «سوار الأمان».`, scanNextBtn(), 9000); }
      catch (e) { scanErr(e); }
    }
    else if (a === "adm-deal") {
      const box = $("#admDeal-" + b.dataset.id); if (!box) return;
      if (box.innerHTML) { box.innerHTML = ""; return; }
      try { const d = await A.urpc("stall_offer", { p_stall: b.dataset.id }); box.innerHTML = (d.offer ? `<div style="margin-top:8px">${dealHTML(d.offer)}</div>` : `<span class="sub">ما فيه تفاصيل خصم.</span>`)
        + ((d.items || []).length ? `<div class="card flat" style="padding:2px 12px;margin-top:8px"><span class="sub" style="font-weight:700;display:block;padding-top:8px">منتجاته في الباقات</span>${d.items.map((i) => `<div class="li"><div class="grow"><b style="font-size:14px">${esc(i.name)}</b><div class="sub">${esc(CAT[i.category] || "")}</div></div><span class="deal-price"><s>${omr(i.before)}</s><b>${omr(i.after)}</b></span></div>`).join("")}</div>` : ""); }
      catch (e) { toast(errMsg(e), "err"); }
    }
    else if (/^pk-(tab|q|take|save|cancel)$/.test(a)) pkAction(a, b);
    else if (a === "lk-disc" || a === "lk-line") {
      if (S.work.busy || !S.work.last) return; S.work.busy = true; b.disabled = true;
      try {
        const d = a === "lk-disc" ? await A.urpc("staff_scan_offer", { p_stall: S.work.stall, p_code: S.work.last, p_choice: 0 })
          : await A.urpc("staff_redeem_line", { p_stall: S.work.stall, p_code: S.work.last, p_line: b.dataset.id });
        offerResult(d);
      } catch (e) { scanErr(e); }
      finally { S.work.busy = false; }
    }
    else if (a === "pt-item-add") {
      const list = $("#ptItems"); if (!list) return;
      const n = list.querySelectorAll(".pt-item").length; if (n >= 6) return;
      list.insertAdjacentHTML("beforeend", itemRow({}, n, false));
      if (n + 1 >= 6) b.hidden = true;
      list.lastElementChild.querySelector("input").focus();
    }
    else if (a === "pt-item-del") {
      b.closest(".pt-item").remove();
      document.querySelectorAll("#ptItems .pt-item").forEach((r, i) => { r.querySelector("b").textContent = `منتج ${i + 1}`; });
      const add = $("[data-a=pt-item-add]"); if (add) add.hidden = false;
    }
    else if (a === "card-edit") {
      const box = $("#cardv-" + b.dataset.id); if (!box) return;
      box.innerHTML = `<form class="stack" data-f="card-admin" data-id="${esc(b.dataset.id)}" style="gap:8px"><b style="font-size:14px">تعديل بطاقة الولاء (إدارة شُرفة)</b>
        <div class="grid2"><div class="field"><label>عدد الزيارات</label><input class="input" name="required" type="number" min="1" max="20" value="${esc(b.dataset.req)}"></div>
        <div class="field"><label>الفاصل (دقائق)</label><input class="input" name="cooldown" type="number" min="0" max="1440" value="${esc(b.dataset.cd)}"></div></div>
        <div class="field"><label>المكافأة الأولى</label><input class="input" name="reward1" maxlength="40" value="${esc(b.dataset.r1)}"></div>
        <div class="field"><label>مكافأة ثانية (اختياري)</label><input class="input" name="reward2" maxlength="40" value="${esc(b.dataset.r2)}"></div>
        <span class="sub" style="color:var(--warn)">تغيير عدد الزيارات يغيّر مكان الزوار في بطاقاتهم. يُفضّل تعديله قبل بدء الفعالية.</span>
        <div class="row" style="gap:8px"><button class="btn btn-dark btn-sm" type="submit" style="flex:1">حفظ البطاقة</button><button class="btn btn-line btn-sm" type="button" data-a="card-cancel" style="flex:1">إلغاء</button></div></form>`;
    }
    else if (a === "card-cancel") loadAdminPartners();
    else if (a === "pool-csv" && S.poolData) {
      const p = S.poolData, R = (b) => (b / 1000).toFixed(3);
      A.csvDownload(`shurfa-pool-${adminEv()}.csv`, [["الترتيب", "الشريك", "العرض", "الزيارات المؤكدة", "بانتظار التأكيد", "رفض الزوار", "جوازات مجانية", "مسح سريع (دقائق)", "تكرار بين كشكين", "المؤشر", "النسبة %", "النصيب (ر.ع)"],
        ...p.stalls.map((x) => [x.rank, x.name, x.offer, x.visits, x.pending || 0, x.declined || 0, x.free || 0, x.bursts || 0, x.fast_dup || 0, RISK[riskOf(x).level][0], x.share_pct, R(x.amount_baisa)]),
        [], ["مبيعات الجواز", R(p.revenue_baisa)], ["الصندوق", R(p.pool_baisa)], ["نصيب شُرفة", R(p.revenue_baisa - p.pool_baisa)]]);
    }
    else if (a === "reward-yes" || a === "reward-no") {
      const ok = a === "reward-yes"; b.disabled = true;
      try {
        const r = await A.urpc("confirm_reward", { p_id: +b.dataset.id, p_ok: ok });
        askingReward = 0; closeOverlay(false); await loadPass(); if (S.passFill) S.passFill();
        if (ok && isOffers()) overlay({ k: "ok", icon: "check", title: "استمتع بالعرض 🎉", body: `<b>${esc(r.reward)}</b> من ${esc(r.stall)}<br>شوف باقي العروض في جوازك.`, auto: 7000 });
        else if (ok) overlay({ k: "ok", icon: "check", title: "استمتع بمكافأتك 🎉", body: `<b>${esc(r.reward)}</b> من ${esc(r.stall)}<br>${r.final ? "اكتملت بطاقتك، وتبدأ بطاقة جديدة من زيارتك القادمة." : r.next_reward ? `زيارتك القادمة: <b>${esc(r.next_reward)}</b>` : ""}`, auto: 7000 });
        else overlay({ k: "warn", icon: "gift", title: "أخبر مزود الخدمة", body: `عندك ${isOffers() ? "عرض" : "مكافأة"} <b>${esc(r.reward)}</b> في ${esc(r.stall)}.<br>أخبر الموظف ليطبّقه على طلبك، ثم يمسح رمزك مرة ثانية لتأكيده.<br><span class="sub">${isOffers() ? "العرض باقٍ لك ولن يضيع." : "مكافأتك باقية ولن تضيع."}</span>` });
        if (S.pass && (S.pass.pending_rewards || []).length && ok) setTimeout(() => askReward(S.pass.pending_rewards[0]), 7500);
      } catch (e) { b.disabled = false; toast(errMsg(e), "err"); }
    }
    else if (a === "ev-go") { const g = b.dataset.go, id = b.dataset.id; location.href = location.pathname + "?e=" + encodeURIComponent(id) + (g && g !== "home" ? "&go=" + g + (g === "soon" ? "&k=" + (b.dataset.k || "") : "") : "&go=evhome"); }
    else if (a === "ev-open") { const id = b.dataset.id; if (id === EV) { S.tab = "home"; S.sub = null; S.focusEv = true; render(); } else location.href = location.pathname + "?e=" + encodeURIComponent(id) + "&go=evhome"; }
    else if (a === "promo") {
      const p = (S.promoList || [])[+b.dataset.i]; if (!p) return;
      if (p.kind === "event") { if (p.event_id === EV) { S.tab = "home"; S.sub = null; S.focusEv = true; render(); } else location.href = location.pathname + "?e=" + encodeURIComponent(p.event_id) + "&go=evhome"; }
      else if (p.kind === "partner") {
        if (p.event_id === EV) { await loadStalls(); S.sub = { name: "stall", id: p.stall_id }; render(); }
        else location.href = location.pathname + "?e=" + encodeURIComponent(p.event_id) + "&go=stall&id=" + encodeURIComponent(p.stall_id);
      } else if (p.link && /^https:\/\//.test(p.link)) window.open(p.link, "_blank", "noopener");
    }
    else if (a === "lost-child") {
      if (!S.me) return requireLogin("band", "visitor");
      const list = await loadBands();
      if (!list.length) return overlay({ k: "gold", icon: "b:band", title: "ما عندك أساور مسجّلة", body: "أضف سوار طفلك أول: امسح رمزه أو اكتب رقمه. بعدها تقدر تبلّغ عنه بضغطة إذا ضاع.",
        extra: `<button class="btn btn-cta" data-a="lost-add">${bi("band")} أضف سوار طفلك</button>` });
      overlay({ k: "gold", icon: "b:band", title: "أبلغ عن فقدان طفل", body: "اختر سوار الطفل اللي ضاع:",
        extra: list.map((x) => x.lost
          ? `<div class="card flat row" style="gap:10px;width:100%"><span class="grow" style="text-align:right"><b>${esc(x.child || "سوار " + serial(x.serial))}</b><span class="sub" style="display:block">مُبلّغ عنه</span></span><button class="btn btn-line btn-sm" data-a="lost-found" data-code="${esc(x.code)}" style="width:auto">لقيته</button></div>`
          : `<button class="btn btn-cta" data-a="lost-confirm" data-code="${esc(x.code)}" data-serial="${esc(serial(x.serial))}">${esc(x.child || "سوار " + serial(x.serial))}</button>`).join("") });
    }
    else if (a === "hub-story") {
      overlay({ k: "story", logo: `<img src="../assets/img/brand/monogram-160.png?v=2" alt="" width="64" height="64" style="margin:0 auto">`, title: "قصة شُرفة",
        body: `<div style="text-align:right;line-height:1.95;display:flex;flex-direction:column;gap:10px">
          <p style="margin:0">في كل بيت عُماني قديم <b>شُرفة</b>، منها كان الأهل يطلّون على الحارة ويعرفون وين الفرح الليلة.</p>
          <p style="margin:0">اليوم الفرح في كل مكان: مهرجان في صحار، ومسرح في مسقط، وأمسية في الجامعة. والزائر يدوّر التفاصيل بين حساب وحساب، والمشاريع الصغيرة تتعب عشان يوصلها أحد.</p>
          <p style="margin:0">فسوّينا <b>شُرفة</b>: الفعاليات في مكان واحد، وتذكرتك في جوالك، وعروض المشاريع اللي تشارك.</p>
          <p style="margin:0;font-weight:800;color:var(--purple)">شُرفة… عُمان من زاوية أقرب.</p></div>` });
    }
    else if (a === "hub-events") { const t = $("#hubEvents"); if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); }
    else if (a === "bcat") { S.bcat = b.dataset.k; paintBundles(); }
    else if (a === "wheel-login") { requireLogin("wheel", "visitor"); }
    else if (a === "wheel-spin") { spinWheel(b); }
    else if (a === "bundle-take") {
      const id = b.dataset.id;
      if (!S.me) { A.session.set("bundle", id); return requireLogin("bundle", "visitor"); }
      if (!hasPhone()) return needPhone(() => document.body.contains(b) && b.click());
      b.disabled = true;
      try {
        const d = await A.urpc("take_bundle", { p_bundle: id });
        overlay({ k: "ok", icon: "b:box", title: "قسائمك جاهزة 🎉", body: `نزلت لك ${d.vouchers === 1 ? "<b>قسيمة</b>" : d.vouchers === 2 ? "<b>قسيمتين</b>" : `<b>${d.vouchers}</b> قسائم`} في «تذاكري»، صالحة لين ${arDate(d.expires_at)}.<br>اعرض كل قسيمة للمزوّد وادفع له مباشرة.`,
          extra: `<button class="btn btn-cta" data-a="go-tab" data-tab="mine">افتح قسائمي</button>` });
        S.bundles = null;
      } catch (e) { b.disabled = false; if (e.code === "phone_required") return needPhone(() => document.body.contains(b) && b.click()); toast(errMsg(e), "err"); }
    }
    else if (a === "v-use") {
      b.disabled = true;
      try {
        await A.urpc("provider_voucher", { p_provider: S.work.prov, p_code: b.dataset.code, p_use: true });
        try { S.myProviders = await A.urpc("my_providers"); } catch (x) { /* ignore */ }
        showRes("ok", "check", "تم استخدام القسيمة ✓", "", scanNextBtn(), 5000, () => { if (S.tab === "work" && !S.sub) render(); });
      } catch (e) { b.disabled = false; showRes("err", "x", errMsg(e), "", scanNextBtn(), 6000); }
    }
    else if (a === "lost-add") { closeOverlay(false); S.tab = "home"; S.sub = { name: "bands" }; render(); }
    else if (a === "lost-confirm") {
      b.disabled = true;
      try {
        await A.urpc("band_set_lost", { p_code: b.dataset.code, p_lost: true }); await loadBands();
        overlay({ k: "ok", icon: "b:band", title: "سجّلنا البلاغ", body: `أي فرد من فريق التنظيم يمسح سوار طفلك يشوف إنه مفقود، ويوصلك إشعار فوري هنا.<br><b>توجّه الحين لأقرب بوابة أو نقطة تنظيم</b> وأعطهم رقم السوار: <b dir="ltr">${esc(b.dataset.serial || "")}</b>` });
        if ((S.sub && S.sub.name === "evhome") || (S.tab === "home" && !S.sub)) render();
      } catch (e) { b.disabled = false; toast(errMsg(e), "err"); }
    }
    else if (a === "lost-found") {
      try { await A.urpc("band_set_lost", { p_code: b.dataset.code, p_lost: false }); await loadBands(); closeOverlay(false); toast("الحمد لله على السلامة 🤍", "ok"); render(); } catch (e) { toast(errMsg(e), "err"); }
    }
    else if (a === "band-login") requireLogin("band", "visitor");
    else if (a === "mfa-start") {
      b.disabled = true;
      try {
        const d = await A.auth.mfaEnroll(); S.mfaFactor = d.id;
        $("#mfaBody").innerHTML = `<div class="card stack" style="gap:12px;align-items:center;text-align:center">
            <b>امسح الرمز بتطبيق المصادقة</b>
            <img src="${esc(d.totp.qr_code)}" alt="رمز QR للتحقق بخطوتين" style="width:200px;height:200px;background:#fff;border-radius:12px;padding:6px">
            <span class="sub">أو أدخل هذا المفتاح يدويًا:</span><code dir="ltr" style="word-break:break-all;font-size:14px">${esc(d.totp.secret)}</code></div>
          <form class="card stack" data-f="mfa-enroll" style="gap:10px">
            <div class="field"><label for="mf-code">الرمز من التطبيق</label><input class="input code" id="mf-code" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="••••••" required></div>
            <div id="mf-msg"></div><button class="btn btn-cta" type="submit">تأكيد وتفعيل</button></form>`;
      } catch (e) { b.disabled = false; toast(errMsg(e), "err"); }
    }
    else if (a === "mfa-off") {
      if (!confirm("إيقاف التحقق بخطوتين؟ سيصير الدخول بكلمة المرور فقط.")) return;
      try { await A.auth.mfaUnenroll(b.dataset.id); toast("أُوقف التحقق بخطوتين", "ok"); loadMfaScreen(); } catch (e) { toast(errMsg(e), "err"); }
    }
    else if (a === "qty") {
      const id = b.dataset.id, el = $("#q-" + id), up = b.parentElement.querySelector("[data-max]"), max = +(up && up.dataset.max) || 10;
      const n = Math.min(max, Math.max(1, (+el.textContent || 1) + (+b.dataset.d))); el.textContent = n;
      const bk = document.querySelector(`[data-a="game-book"][data-id="${id}"]`) || (id === "band" && document.querySelector('[data-a="band-buy"]')); if (bk) $("#t-" + id).textContent = fmtPrice(+bk.dataset.price * n);
    }
    else if (a === "game-book") {
      const n = +($("#q-" + b.dataset.id) || {}).textContent || +b.dataset.qty || 1;
      if (!S.me) { A.session.set("book", JSON.stringify({ id: b.dataset.id, qty: n })); return requireLogin("games", "visitor"); }
      if (!hasPhone()) { A.session.set("book", JSON.stringify({ id: b.dataset.id, qty: n })); return needPhone(() => { S.sub = { name: "games" }; render(); }); }
      A.session.del("book"); const ov = $("#ovl"); if (ov && b.closest("#ovl")) ov.remove();
      b.disabled = true;
      try {
        const d = await A.urpc("book_game", { p_game: b.dataset.id, p_qty: n });
        await Promise.all([loadTickets(), loadGames()]); tickSig = null;
        S.sub = { name: "tickets" }; render();
        overlay(d.status === "active" ? { k: "ok", icon: "b:ticket", title: "تذكرتك جاهزة 🎟️", body: "اعرض الرمز لمشغّل اللعبة عند الدخول.", auto: 6000 }
          : { k: "gold", icon: "b:ticket", title: "تم الحجز ✓", body: `ادفع <b>${fmtPrice(d.amount_baisa)}</b> لمشغّل اللعبة، واعطه <b>رقم الحجز</b>.<br>بعد الدفع يظهر لك <b>QR التذكرة</b> هنا تلقائيًا.`, auto: 9000 });
      } catch (e) { b.disabled = false; toast(errMsg(e), "err"); }
    }
    else if (a === "ticket-cancel") {
      if (!confirm("إلغاء هذا الحجز؟")) return;
      try { await A.urpc("cancel_my_ticket", { p_code: b.dataset.code }); await Promise.all([loadTickets(), loadGames()]); tickSig = null; toast("أُلغي الحجز", "ok"); render(); } catch (e) { toast(errMsg(e), "err"); }
    }
    else if (a === "ticket-pay") {
      b.disabled = true;
      try { await A.urpc("ticket_pay", { p_event: orgEv(), p_code: b.dataset.code, p_method: b.dataset.m });
        try { if (navigator.vibrate) navigator.vibrate([60, 40, 60]); } catch (x) { /* ignore */ }
        toast("تم استلام الدفع · وصل الزائر إشعار", "ok"); refreshMyGames(); orgTicket(b.dataset.code); }
      catch (e) { b.disabled = false; toast(errMsg(e), "err"); }
    }
    else if (a === "ticket-use") {
      b.disabled = true;
      try { const d = await A.urpc("ticket_use", { p_event: orgEv(), p_code: b.dataset.code, p_count: +b.dataset.n });
        try { if (navigator.vibrate) navigator.vibrate(60); } catch (x) { /* ignore */ }
        showRes("ok", "check", `تم تسجيل دخول ${d.entered}`, d.qty - d.used ? `المتبقي في التذكرة: <b>${d.qty - d.used}</b> من ${d.qty}` : "استُخدمت التذكرة بالكامل.", scanNextBtn(), 6000, () => { refreshMyGames().then(() => { if (S.tab === "work" && S.work.mode === "game" && !S.sub) render(); }); }); }
      catch (e) { b.disabled = false; toast(errMsg(e), "err"); }
    }
    else if (a === "game-staff-rm") {
      if (!confirm("حذف هذا المشغّل من اللعبة؟")) return;
      try { await A.urpc("admin_remove_game_staff", { p_game: b.dataset.id, p_email: b.dataset.email }); loadGameStaff(b.dataset.id); } catch (e) { toast(errMsg(e), "err"); }
    }
    else if (a === "game-new") { S.gameEdit = "new"; loadGamesAdmin(S.gameEv); }
    else if (a === "game-edit") { S.gameEdit = b.dataset.id; loadGamesAdmin(S.gameEv); }
    else if (a === "game-back") { S.gameEdit = null; loadGamesAdmin(S.gameEv); }
    else if (a === "band-unlink") {
      if (!confirm("فك ربط هذا السوار من حسابك؟ لن يصلك إشعار إذا مُسح بعد ذلك.")) return;
      try { await A.urpc("band_unlink", { p_code: b.dataset.code }); toast("تم فك الربط", "ok"); render(); } catch (e) { toast(errMsg(e), "err"); }
    }
    else if (a === "band-lost") {
      try { await A.urpc("band_set_lost", { p_code: b.dataset.code, p_lost: b.dataset.lost === "1" }); toast(b.dataset.lost === "1" ? "سُجّل السوار كمفقود" : "تم تحديث الحالة", "ok"); render(); } catch (e) { toast(errMsg(e), "err"); }
    }
    else if (a === "band-rename") {
      const n = prompt("اسم الطفل الأول (يظهر لك وحدك):", b.dataset.child || ""); if (n === null) return;
      try { await A.urpc("band_link", { p_code: b.dataset.code, p_child: n }); toast("حُفظ الاسم", "ok"); render(); } catch (e) { toast(errMsg(e), "err"); }
    }
    else if (a === "scan-next") { closeOverlay(false); toggleScan(); }
    else if (a === "login") requireLogin(null, null);
    else if (a === "who") { const k = b.dataset.k; setRole(k); S.after = k === "visitor" ? null : k; A.session.set("after", S.after); goAuth(k === "admin" ? "login" : entryStep()); }
    else if (a === "google") {
      // يرجع للتطبيق برموز الجلسة في الرابط (#access_token)، والتطبيق الأصلي يرجع عبر shurfah://
      const native = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
      const back = native ? "shurfah://app/" + (S.focusEv ? "?e=" + EV : "") : location.origin + location.pathname + (S.focusEv ? "?e=" + EV : "");
      A.session.set("oauth", "google");
      location.href = A.SB.url.replace(/\/$/, "") + "/auth/v1/authorize?provider=google&redirect_to=" + encodeURIComponent(back);
    }
    else if (a === "who-event") { location.href = location.pathname + "?e=" + encodeURIComponent(b.dataset.id) + "&login=1&pick=1"; }
    else if (a === "signup") { S.after = null; setRole("visitor"); S.authOpen = true; goAuth("signup"); }
    else if (a === "browse") { S.authOpen = false; S.after = null; A.session.del("after"); A.session.del("pending-email"); setRole("visitor"); render(); }
    else if (a === "role") { setRole(b.dataset.k); S.after = b.dataset.k === "visitor" ? null : b.dataset.k; A.session.set("after", S.after); goAuth("login"); }
    else if (a === "partner-login") requireLogin("partner", "partner");
    else if (a === "org-login") requireLogin("organizer", "organizer");
    else if (a === "buy") { if (!canSell()) return toast("بيع الجواز غير متاح حاليًا.", "err"); startIntent("buy"); }
    else if (a === "partner-join") startIntent("partner");
    else if (a === "confirm-buy") {
      if (!hasPhone()) return needPhone(() => document.body.contains(b) && b.click());
      b.disabled = true;
      try {
        const d = await A.urpc("join_event", { p_event: EV });
        S.me = await A.urpc("me");
        S.sub = null; S.tab = "pass"; render();
        if (d.status === "active") overlay({ k: "ok", icon: "award", title: "جوازك جاهز 🎉", body: isOffers() ? "اعرض رمزك عند الأكشاك المشاركة واحصل على خصمها أو باقتها." : "اعرض رمزك عند الأكشاك المشاركة واجمع الأختام والمكافآت.", auto: 6000 });
        else toast("تم إنشاء طلبك. أكمل الدفع لدى منصة المنظمين.", "ok");
      } catch (e) {
        b.disabled = false;
        if (e.code === "phone_required") return needPhone(() => document.body.contains(b) && b.click());
        const m = $("#coMsg"); if (m) m.innerHTML = `<div class="msg err">${esc(errMsg(e))}</div>`;
      }
    }
    else if (a === "pass-tab") { S.passTab = b.dataset.k; S.tab = "pass"; S.sub = null; render(); }
    else if (a === "work-mode") { S.work.mode = b.dataset.k; render(); }
    else if (a === "work-refresh") loadStaffStats();
    else if (a === "sh-q") {
      const el = $("#shq"); if (!el) return; const mx = +(($('[data-a="sh-q"][data-d="1"]') || {}).dataset || {}).max || 4;
      el.textContent = Math.max(1, Math.min(mx, (+el.textContent || 1) + +b.dataset.d));
    }
    else if (a === "sh-book") {
      const id = b.dataset.id, n = +($("#shq") || {}).textContent || 1;
      if (!S.me) { A.session.set("showbook", id); return requireLogin("showbook", "visitor"); }
      if (!hasPhone()) return needPhone(() => document.body.contains(b) && b.click());
      b.disabled = true;
      try {
        const d = await A.urpc("book_show", { p_show: id, p_qty: n });
        S.evShows = null; await loadEvShows();
        overlay({ k: "ok", icon: "b:ticket", title: "تم الحجز 🎭", body: `حجزت <b>${d.qty === 1 ? "مقعد واحد" : d.qty === 2 ? "مقعدين" : d.qty + " مقاعد"}</b>. تذكرتك في «تذاكري» برمز QR، اعرضها عند باب المسرح.`,
          extra: `<button class="btn btn-cta" data-a="go-tab" data-tab="mine">افتح تذاكري</button>` });
      } catch (e) {
        b.disabled = false;
        if (e.code === "phone_required") return needPhone(() => document.body.contains(b) && b.click());
        toast(e.code === "not_enough_seats" && e.raw && e.raw.left != null ? `باقي ${e.raw.left} مقعد بس.` : errMsg(e), "err");
      }
    }
    else if (a === "st-in") {
      b.disabled = true;
      try { const d = await A.urpc("org_show_ticket", { p_event: orgEv(), p_code: b.dataset.code, p_checkin: true });
        showRes("ok", "check", `تم الدخول ✓`, `${esc(d.title)} · ${d.qty === 1 ? "شخص واحد" : d.qty === 2 ? "شخصين" : d.qty + " أشخاص"}<br><span class="sub">دخل العرض ${d.entered} من ${d.booked} محجوز</span>`, scanNextBtn(), 5000); }
      catch (e) { b.disabled = false; showRes("err", "x", errMsg(e), "", scanNextBtn(), 6000); }
    }
    else if (a === "st-cancel") {
      if (!confirm("إلغاء هذا الحجز؟ المقاعد ترجع متاحة لغيرك.")) return;
      try { await A.urpc("cancel_show_ticket", { p_code: b.dataset.code }); S.evShows = null; toast("أُلغي الحجز", "ok"); render(); } catch (e) { toast(errMsg(e), "err"); }
    }
    else if (a === "eo-del") {
      if (!confirm("إرجاع هذا الحساب زائر؟ ما يقدر يمسح التذاكر بعدها.")) return;
      try { await A.urpc("admin_set_organizer", { p_event: adminEv(), p_email: b.dataset.email, p_on: false }); toast("صار زائر", "ok"); loadEventOrgs(adminEv()); } catch (e) { toast(errMsg(e), "err"); }
    }
    else if (a === "sh-new") { S.shEdit = { kind: "show", status: "scheduled", sort: 100, published: true }; paintShowsAdmin(); }
    else if (a === "sh-cancel") { S.shEdit = null; paintShowsAdmin(); }
    else if (a === "sh-edit") { S.shEdit = Object.assign({}, (S.shList || []).find((x) => x.id === b.dataset.id)); paintShowsAdmin(); window.scrollTo(0, 0); }
    else if (a === "sh-del") {
      if (!confirm("حذف هذا العرض؟")) return;
      try { await A.urpc("admin_delete_show", { p_id: b.dataset.id }); toast("حُذف العرض", "ok"); loadShowsAdmin(S.shEv); } catch (e) { toast(errMsg(e), "err"); }
    }
    else if (a === "mk-tab") { S.mkTab = b.dataset.k; S.mkEdit = null; paintMarketAdmin(); }
    else if (a === "mk-new") { S.mkEdit = { type: b.dataset.k, o: b.dataset.k === "bundle" ? { items: [{}], valid_days: 14 } : b.dataset.k === "prize" ? { weight: 10, valid_days: 7 } : { kind: "cafe" } }; paintMarketAdmin(); }
    else if (a === "mk-edit") {
      const k = b.dataset.k, L = k === "prov" ? S.mk.pv : k === "bundle" ? S.mk.bu : S.mk.wh.prizes;
      S.mkEdit = { type: k, o: JSON.parse(JSON.stringify(L.find((x) => x.id === b.dataset.id) || {})) }; paintMarketAdmin(); window.scrollTo(0, 0);
    }
    else if (a === "mk-cancel") { S.mkEdit = null; paintMarketAdmin(); }
    else if (a === "mk-item-add") {
      const box = $("#mk-items"); if (box.children.length >= 10) return toast("الحد 10 عناصر", "err");
      const c = box.firstElementChild.cloneNode(true); c.querySelectorAll("input").forEach((i) => { i.value = i.name === "i_qty" ? "1" : ""; }); box.appendChild(c);
    }
    else if (a === "mk-item-del") { const box = $("#mk-items"); if (box.children.length > 1) b.closest(".mk-item").remove(); }
    else if (a === "mk-del") {
      if (!confirm("حذف هذه الجائزة؟")) return;
      try { await A.urpc("admin_delete_prize", { p_id: b.dataset.id }); toast("حُذفت", "ok"); S.wheel = null; loadMarketAdmin(); } catch (e) { toast(errMsg(e), "err"); }
    }
    else if (a === "pr-new") { S.prEdit = { kind: "event", sort: 100, active: true }; paintPromosAdmin(); }
    else if (a === "pr-cancel") { S.prEdit = null; paintPromosAdmin(); }
    else if (a === "pr-edit") { S.prEdit = Object.assign({}, (S.prList || []).find((x) => x.id === b.dataset.id)); paintPromosAdmin(); window.scrollTo(0, 0); }
    else if (a === "pr-kind") {
      const f = b.closest("form"); f.dataset.kind = b.dataset.k;
      f.querySelectorAll("[data-a=pr-kind]").forEach((x) => x.setAttribute("aria-pressed", x === b));
      if (S.prEdit) S.prEdit.kind = b.dataset.k;
    }
    else if (a === "pr-toggle" || a === "pr-del") {
      const p = (S.prList || []).find((x) => x.id === b.dataset.id); if (!p) return;
      if (a === "pr-del" && !confirm("حذف هذا الإعلان نهائيًا؟")) return;
      try {
        if (a === "pr-del") await A.urpc("admin_delete_promo", { p_id: p.id });
        else await A.urpc("admin_save_promo", { p_id: p.id, p: { kind: p.kind, event_id: p.event_id, stall_id: p.stall_id, title: p.title, subtitle: p.subtitle, image: p.image, link: p.link, cta: p.cta, starts_at: p.starts_at, ends_at: p.ends_at, sort: p.sort, active: !p.active } });
        S.promos = null; toast(a === "pr-del" ? "حُذف الإعلان" : p.active ? "أُوقف الإعلان" : "صار الإعلان ظاهرًا", "ok"); loadPromosAdmin();
      } catch (e) { toast(errMsg(e), "err"); }
    }
    else if (a === "admin-tab") { S.adminTab = b.dataset.k; S.newEvent = false; S.gameEdit = null; render(); }
    else if (a === "admin-ev") { S.adminEv = b.dataset.id; S.newEvent = false; render(); }
    else if (a === "admin-new-ev") { S.newEvent = true; S.adminTab = "content"; render(); }
    else if (a === "admin-preview") { if (adminEv() !== EV) { location.href = location.pathname + "?e=" + encodeURIComponent(adminEv()) + "&go=evhome"; return; } S.tab = "home"; S.sub = null; render(); }
    else if (a === "org-open") { S.me = await A.urpc("me"); S.tab = "work"; S.work.mode = "org"; S.sub = null; render(); }
    else if (a === "org-review") {
      const okv = b.dataset.ok === "1"; let note = null;
      if (!okv) { note = prompt("سبب الرفض أو الإيقاف (يظهر للمنظم):", ""); if (note === null) return; }
      try { await A.urpc("shurfa_review_org_request", { p_id: b.dataset.id, p_approve: okv, p_note: note }); toast(okv ? "تم اعتماد المنظم" : "تم تحديث الحالة", "ok"); loadPlatform(); }
      catch (e) { toast(errMsg(e), "err"); }
    }
    else if (a === "scan-toggle") toggleScan();
    else if (a === "undo") {
      if (!S.work.last) return;
      try { await A.urpc("staff_undo", { p_stall: S.work.stall, p_code: S.work.last }); S.work.res = ""; closeOverlay(false); toast("تم التراجع عن آخر عملية", "ok"); loadStaffStats(); }
      catch (e) { toast(errMsg(e), "err"); }
    }
    else if (a === "activate") {
      b.disabled = true;
      try { const d = await A.urpc("admin_activate_pass", { p_event: orgEv(), p_code: b.dataset.code, p_method: b.dataset.m });
        try { if (navigator.vibrate) navigator.vibrate([60, 40, 60]); } catch (x) { /* ignore */ }
        showRes("ok", "check", "تم تفعيل الجواز", `<b>${esc(d.name)}</b> · ${b.dataset.m === "cash" ? "نقدًا" : "تحويل بنكي"}<br><span class="sub">وصل للزائر إشعار بتفعيل جوازه.</span>`, scanNextBtn(), 6000); loadOrgActivity(); }
      catch (e) { b.disabled = false; toast(e.code === "already_active" ? "الجواز مفعّل مسبقًا." : errMsg(e), "err"); }
    }
    else if (a === "review") {
      const okv = b.dataset.ok === "1";
      let note = null;
      if (!okv) { note = prompt("سبب الرفض أو الإيقاف (يظهر للشريك):", ""); if (note === null) return; }
      try { await A.urpc("admin_review_stall", { p_stall: b.dataset.id, p_approve: okv, p_note: note }); toast(okv ? "تم اعتماد الشريك" : "تم تحديث الحالة", "ok"); loadAdminPartners(); }
      catch (e) { toast(errMsg(e), "err"); }
    }
    else if (a === "edit-profile") { S.authOpen = true; goAuth("profile"); }
    else if (a === "logout") logout();
    else if (a === "delete-data") {
      if (!confirm("سيتم حذف بياناتك وجوازاتك وأختامها نهائيًا من شُرفة. هل أنت متأكد؟")) return;
      try { await A.urpc("delete_my_data"); await logout(); toast("حُذفت بياناتك", "ok"); }
      catch (e) { toast(errMsg(e), "err"); }
    }
    else if (a === "auth-go") { if (b.dataset.k === "login") A.session.del("pending-email"); goAuth(b.dataset.k); }
    else if (a === "login-by") { S.loginBy = b.dataset.k; goAuth("login"); }
    else if (a === "pw-toggle") { const i = b.parentElement.querySelector("input"); i.type = i.type === "password" ? "text" : "password"; }
    else if (a === "au-resend") { try { await A.auth.resendConfirm(S.email); S.resendAt = Date.now() + 60000; tickResend(); toast("أرسلنا رمزًا جديدًا", "ok"); } catch (e) { authMsg(errMsg(e)); } }
    else if (a === "reload") boot();
  });

  document.addEventListener("change", async (ev) => {
    const t = ev.target;
    if (t.dataset.c === "ev-media" && t.files && t.files[0]) {
      const k = t.dataset.k, m = $("#evMsg"); m.innerHTML = `<div class="msg info">جارٍ رفع الصورة…</div>`;
      try { media[k] = await uploadLogo(t.files[0], k === "image" ? 1600 : 500); t.parentElement.querySelector("img, span").outerHTML = `<img src="${esc(media[k])}" alt="" style="width:100%;height:100%;object-fit:cover">`; m.innerHTML = `<div class="msg ok">تم رفع الصورة. اضغط «حفظ المحتوى».</div>`; }
      catch (e) { m.innerHTML = `<div class="msg err">${esc(A.errText(e.code === "bad_logo" ? "bad_logo" : "upload_failed"))}</div>`; }
      return;
    }
    if (t.dataset.c === "org-event") { S.work.orgEvent = t.value; render(); return; }
    if (t.dataset.c === "me-img" && t.files && t.files[0] && ME) {
      const m = $("#meImgMsg"); if (m) m.innerHTML = `<div class="msg info">جارٍ رفع الصورة…</div>`;
      try {
        const f0 = t.files[0], url = URL.createObjectURL(f0);
        const ratio = await new Promise((ok) => { const im = new Image(); im.onload = () => ok(im.naturalWidth / im.naturalHeight); im.onerror = () => ok(1.3); im.src = url; });
        ME.map.image = await uploadLogo(f0, 2000); ME.map.ratio = Math.round(Math.min(3, Math.max(0.4, ratio)) * 1000) / 1000; paintEditor();
      } catch (e) { if (m) m.innerHTML = `<div class="msg err">${esc(errMsg(e))}</div>`; }
      return;
    }
    if (t.dataset.c === "op-game") { S.work.game = t.value; render(); return; }
    if (t.dataset.c === "prov-pick") { S.work.prov = t.value; render(); return; }
    if (t.dataset.c === "game-img" && t.files && t.files[0]) {
      const m = $("#gmMsg"); m.innerHTML = `<div class="msg info">جارٍ رفع الصورة…</div>`;
      try { gameMedia.image = await uploadLogo(t.files[0], 1200); t.parentElement.querySelector("img, span").outerHTML = `<img src="${esc(gameMedia.image)}" alt="" style="width:100%;height:100%;object-fit:cover">`; m.innerHTML = `<div class="msg ok">تم رفع الصورة.</div>`; }
      catch (e) { m.innerHTML = `<div class="msg err">${esc(A.errText(e.code === "bad_logo" ? "bad_logo" : "upload_failed"))}</div>`; }
      return;
    }
    if (t.dataset.c === "org-point") { A.local.set("org-point", t.value.trim().slice(0, 60) || "منصة المنظمين"); toast("حُفظت نقطة التنظيم", "ok"); return; }
    if (t.dataset.c === "work-stall") { S.work.stall = t.value; S.work.res = ""; A.local.set("work-stall", t.value); render(); }
    else if (t.dataset.c === "pt-logo" && t.files && t.files[0]) {
      const m = $("#ptLogoMsg"), box = $("#ptLogoBox"); box.classList.remove("is-missing");
      m.innerHTML = `<span class="row" style="gap:6px"><span class="spin" style="width:14px;height:14px;border-width:2px"></span> جارٍ رفع الصورة…</span>`;
      try {
        ptLogo = await uploadLogo(t.files[0]);
        $("#ptLogoPrev").innerHTML = logoTile({ name: "", logo: ptLogo }, 88); box.classList.add("has-img");
        $("#ptLogoBtn").textContent = "تغيير الصورة";
        m.innerHTML = `<span style="color:var(--ok);font-weight:700;display:inline-flex;align-items:center;gap:4px">${ic("check", 14, 2.4)} تم رفع الصورة</span>`;
      } catch (e) { m.innerHTML = `<span style="color:var(--err);font-weight:700">${esc(A.errText(e.code === "bad_logo" ? "bad_logo" : "upload_failed"))}</span>`; }
      t.value = "";
    }
  });
  document.addEventListener("change", (ev) => { if (ev.target.name === "event" && ev.target.closest("form[data-f=orgapply]")) toggleNewEvent(); });
  document.addEventListener("input", (ev) => { if (ev.target.dataset && ev.target.dataset.c === "pt-offer") previewOffer(); });
  document.addEventListener("input", (ev) => { if (ev.target.dataset && ev.target.dataset.c === "pk-adm") pkAdmTotal(ev.target.closest("form")); });
  document.addEventListener("change", (ev) => {
    if (!(ev.target.dataset && ev.target.dataset.c === "pt-scope")) return;
    const box = $("#ptScopeItems"); if (box) box.hidden = ev.target.value !== "items";
    if (ev.target.value === "items") { const i = box && box.querySelector("input"); if (i) i.focus(); }
    previewOffer();
  });
  document.addEventListener("change", (ev) => {
    if (!(ev.target.dataset && ev.target.dataset.c === "pt-kind")) return;
    const box = $("#ptOfferBox"); if (!box) return;
    box.innerHTML = offerBoxHTML(ev.target.value, null, [], !!box.querySelector("[disabled]"));
    const ct = $("#ptConsentTxt"); if (ct) ct.textContent = consentTxt(ev.target.value);
    previewOffer();
  });

  document.addEventListener("submit", async (ev) => {
    const f = ev.target.closest("form[data-f]"); if (!f) return;
    ev.preventDefault();
    const btn = f.querySelector("button[type=submit]");
    const k = f.dataset.f;
    if (k === "eo-add") {
      const m = $("#eo-msg"), em = f.email.value.trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { m.innerHTML = `<div class="msg err">${esc(A.errText("bad_email"))}</div>`; return; }
      btn.disabled = true;
      try { await A.urpc("admin_set_organizer", { p_event: adminEv(), p_email: em, p_on: true }); toast("صار منظم لهذي الفعالية", "ok"); loadEventOrgs(adminEv()); }
      catch (e) { btn.disabled = false; m.innerHTML = `<div class="msg err">${esc(errMsg(e))}</div>`; }
      return;
    }
    if (k === "show") {
      const m = $("#sh-msg"), d = { title: f.title.value.trim(), kind: f.kind.value, poster: f.poster.value, troupe: f.troupe.value.trim(), director: f.director.value.trim(),
        date: f.date.value, time: f.time.value, venue: f.venue.value.trim(), duration: f.duration.value, age: f.age.value.trim(), description: f.description.value.trim(),
        cast: f.cast.value.trim(), ticket_url: f.ticket_url.value.trim(), status: f.status.value, sort: +f.sort.value || 100, published: f.published.checked,
        booking: f.booking.checked, seats: f.seats.value, max_per: +f.max_per.value || 4 };
      if (d.title.length < 2) { m.innerHTML = `<div class="msg err">اكتب اسم العرض.</div>`; return; }
      if (d.ticket_url && !/^https:\/\//.test(d.ticket_url)) { m.innerHTML = `<div class="msg err">رابط الحجز لازم يبدأ بـ https://</div>`; return; }
      btn.disabled = true;
      try { await A.urpc("admin_save_show", { p_id: (S.shEdit && S.shEdit.id) || null, p_event: S.shEv, p: d }); S.shEdit = null; S.evShows = null; toast("حُفظ العرض", "ok"); loadShowsAdmin(S.shEv); }
      catch (e) { btn.disabled = false; m.innerHTML = `<div class="msg err">${esc(errMsg(e))}</div>`; }
      return;
    }
    if (k === "mk-prov" || k === "mk-bundle" || k === "mk-prize") {
      const m = $("#mk-msg"), id = (S.mkEdit && S.mkEdit.o && S.mkEdit.o.id) || null, dd = (x, end) => x ? `${x}T${end ? "23:59:59" : "00:00:00"}+04:00` : null;
      let fn, d;
      if (k === "mk-prov") { fn = "admin_save_provider"; d = { name: f.name.value.trim(), kind: f.kind.value, city: f.city.value.trim(), description: f.description.value.trim(), logo: f.logo.value, active: f.active.checked, staff: f.staff.value.split(/[\s,;]+/).filter(Boolean) }; }
      else if (k === "mk-bundle") {
        fn = "admin_save_bundle";
        const items = [...f.querySelectorAll(".mk-item")].map((r) => ({ provider_id: r.querySelector("[name=i_prov]").value, label: r.querySelector("[name=i_label]").value.trim(),
          before: mkBaisa(r.querySelector("[name=i_before]").value), after: mkBaisa(r.querySelector("[name=i_after]").value), qty: +r.querySelector("[name=i_qty]").value || 1 }));
        if (items.some((i) => !i.label || i.before == null || i.after == null || i.after > i.before)) { m.innerHTML = `<div class="msg err">كل عنصر يحتاج اسم وسعر أصلي وسعر بعد الخصم (أقل أو يساوي الأصلي).</div>`; return; }
        d = { title: f.title.value.trim(), subtitle: f.subtitle.value.trim(), category: f.category.value, pay_mode: f.pay_mode.value, image: f.image.value, price: mkBaisa(f.price.value),
          valid_days: +f.valid_days.value || 14, stock: f.stock.value ? +f.stock.value : null, starts_at: dd(f.starts_at.value), ends_at: dd(f.ends_at.value, true), sort: +f.sort.value || 100, active: f.active.checked, items };
        if (d.pay_mode === "full" && d.price == null) { m.innerHTML = `<div class="msg err">حدد سعر الباقة للدفع الكامل.</div>`; return; }
      } else { fn = "admin_save_prize"; d = { provider_id: f.provider_id.value || null, label: f.label.value.trim(), before: mkBaisa(f.before.value), after: mkBaisa(f.after.value), weight: +f.weight.value || 10,
          daily_cap: f.daily_cap.value ? +f.daily_cap.value : null, valid_days: +f.valid_days.value || 7, color: f.color.value, sort: +f.sort.value || 100, active: f.active.checked }; }
      btn.disabled = true;
      try { await A.urpc(fn, { p_id: id, p: d }); S.mkEdit = null; S.bundles = null; S.wheel = null; toast("حُفظ", "ok"); loadMarketAdmin(); }
      catch (e) { btn.disabled = false; m.innerHTML = `<div class="msg err">${esc(errMsg(e))}</div>`; }
      return;
    }
    if (k === "promo") {
      const m = $("#pr-msg"), d = promoPayload(f);
      if (d.kind === "custom" && (!d.title || !d.image || !/^https:\/\//.test(d.link || ""))) { m.innerHTML = `<div class="msg err">الإعلان الخاص يحتاج عنوان وصورة ورابط يبدأ بـ https://</div>`; return; }
      if (d.kind === "partner" && !d.stall_id) { m.innerHTML = `<div class="msg err">اختر الشريك.</div>`; return; }
      btn.disabled = true;
      try { await A.urpc("admin_save_promo", { p_id: (S.prEdit && S.prEdit.id) || null, p: d }); S.prEdit = null; S.promos = null; toast("حُفظ الإعلان", "ok"); loadPromosAdmin(); }
      catch (e) { btn.disabled = false; m.innerHTML = `<div class="msg err">${esc(errMsg(e))}</div>`; }
      return;
    }
    if (k === "phonegate") {
      const m = $("#pg-msg"), ph = f.phone.value.replace(/[\s-]/g, "");
      if (!/^\+?[0-9]{8,15}$/.test(ph)) { m.innerHTML = `<div class="msg err">${esc(A.errText("bad_phone"))}</div>`; return; }
      btn.disabled = true;
      try {
        await A.urpc("save_phone", { p_phone: ph });
        S.me = await A.urpc("me");
        const nx = phoneNext; phoneNext = null; closeOverlay(false);
        toast("حُفظ رقمك", "ok");
        if (nx) nx();
      } catch (e) { btn.disabled = false; m.innerHTML = `<div class="msg err">${esc(errMsg(e))}</div>`; }
      return;
    }
    if (k === "mapedit" && ME) {
      const m = $("#meMsg"), bandOn = f.bandon.checked, bp = Math.round(parseFloat(f.band.value) * 1000);
      if (bandOn && !(bp >= 0 && bp <= 100000)) { m.innerHTML = `<div class="msg err">اكتب سعر السوار بالريال (مثال: 1).</div>`; return; }
      const body = { image: ME.map.image || null, ratio: ME.map.ratio || 1.3, points: ME.map.points,
        ride: { status: f.ride.value, provider: f.provider.value.trim(), url: f.url.value.trim(), note: f.note.value.trim() }, geo: { q: f.geo.value.trim() } };
      btn.disabled = true;
      try {
        const d = await A.urpc("admin_save_event_map", { p_event: ME.ev, p_map: body }); if (!d.ok) throw Object.assign(new Error(d.error), { code: d.error });
        const d2 = await A.urpc("admin_set_band_price", { p_event: ME.ev, p_price: bandOn ? bp : null }); if (!d2.ok) throw Object.assign(new Error(d2.error), { code: d2.error });
        ME.band = bandOn ? bp : null; S.map = null; await loadEvInfo();
        m.innerHTML = `<div class="msg ok">حُفظت الخريطة (${d.points} نقطة)${bandOn ? " وسعر السوار" : ""}.</div>`;
      } catch (e) { m.innerHTML = `<div class="msg err">${esc(errMsg(e))}</div>`; }
      finally { btn.disabled = false; }
      return;
    }
    if (k === "card-admin") {
      const f = ev.target, req = parseInt(f.required.value, 10);
      if (!(req >= 1 && req <= 20) || !f.reward1.value.trim()) return toast(A.errText("bad_card"), "err");
      try { await A.urpc("admin_update_stall_card", { p_stall: f.dataset.id, p_required: req, p_reward1: f.reward1.value.trim(), p_reward2: f.reward2.value.trim() || null, p_cooldown: parseInt(f.cooldown.value || "30", 10) });
        toast("حُفظت بطاقة الولاء", "ok"); loadAdminPartners(); S.stalls = null; }
      catch (e) { toast(errMsg(e), "err"); }
      return;
    }
    if (k === "mfa-enroll") {
      const f = ev.target, m = $("#mf-msg"), code = f.code.value.replace(/\D/g, "");
      if (code.length !== 6) { m.innerHTML = `<div class="msg err">${esc(A.errText("mfa_bad_code"))}</div>`; return; }
      try { await A.auth.mfaVerify(S.mfaFactor, code); toast("تم تفعيل التحقق بخطوتين ✓", "ok"); loadMfaScreen(); }
      catch (e) { m.innerHTML = `<div class="msg err">${esc(errMsg(e))}</div>`; }
      return;
    }
    if (k === "game-staff") {
      const f = ev.target, id = f.dataset.id;
      try { const d = await A.urpc("admin_add_game_staff", { p_game: id, p_email: f.email.value.trim() }); f.reset(); loadGameStaff(id);
        toast(d.linked ? "أُضيف المشغّل · تظهر له «لعبتي»" : "أُضيف المشغّل · تظهر له «لعبتي» بعد ما يسجّل بنفس البريد", "ok"); }
      catch (e) { toast(errMsg(e), "err"); }
      return;
    }
    if (k === "game") {
      const f = ev.target, m = $("#gmMsg"), btn = f.querySelector("[type=submit]"); m.innerHTML = "";
      const num = (v) => (String(v).trim() === "" ? null : parseInt(v, 10));
      btn.disabled = true;
      try {
        await A.urpc("admin_save_game", { p_id: S.gameEdit === "new" ? null : S.gameEdit, p_event: S.gameEv, p_name: f.name.value.trim(), p_description: f.description.value.trim(),
          p_image: gameMedia.image, p_price: parseInt(f.price.value || "0", 10), p_min_age: num(f.min_age.value), p_capacity: num(f.capacity.value),
          p_active: f.active.checked, p_sort: parseInt(f.sort.value || "100", 10) });
        S.gameEdit = null; toast("حُفظت اللعبة · تظهر للزوار مباشرة", "ok");
        if (S.gameEv === EV) loadGames();
        loadGamesAdmin(S.gameEv);
      } catch (e) { m.innerHTML = `<div class="msg err">${esc(errMsg(e))}</div>`; btn.disabled = false; }
      return;
    }
    if (k === "band-add") {
      const f = ev.target, m = $("#bd-msg"), code = f.code.value.trim().toUpperCase().replace(/.*BAND=/, "");
      if (!/^[A-Z0-9]{10}$/.test(code)) { m.innerHTML = `<div class="msg err">${esc(A.errText("band_not_found"))}</div>`; return; }
      const btn = f.querySelector("[type=submit]"); btn.disabled = true;
      try {
        const d = await A.urpc("band_link", { p_code: code, p_child: f.child.value });
        await loadBands();
        overlay({ k: "ok", icon: "check", title: "تم ربط السوار ✓", body: `سوار ${serial(d.serial)}${f.child.value.trim() ? ` · ${esc(f.child.value.trim())}` : ""}<br>إذا مسحه فريق التنظيم يصلك إشعار فوري هنا.`, auto: 6000 });
        S.sub = { name: "bands" }; render();
      } catch (e) { m.innerHTML = `<div class="msg err">${esc(errMsg(e))}</div>`; btn.disabled = false; }
      return;
    }
    if (k === "manual") { const i = $("#manualCode"); lastScan = { code: "", at: 0 }; scanned(i.value); i.value = ""; i.blur(); return; }
    if (k === "event") {
      const m = $("#evMsg"); m.innerHTML = "";
      const id = f.id && f.id.value !== undefined && f.querySelector("#ev-id") ? f.querySelector("#ev-id").value.trim().toLowerCase() : adminEv();
      btn.disabled = true;
      try {
        await A.urpc("admin_save_event", { p_id: id, p_name: f.name.value.trim(), p_summary: f.summary.value.trim(), p_location: f.location.value.trim(),
          p_date: f.date.value.trim(), p_hours: f.hours.value.trim(), p_status: f.status.value, p_price: parseInt(f.price.value || "0", 10),
          p_pay_note: f.pay_note.value.trim(), p_active: f.active.checked, p_partner_signup: f.partner_signup.checked,
          p_image: media.image, p_logo: media.logo, p_color_from: f.color_from.value, p_color_to: f.color_to.value, p_sort: parseInt(f.sort.value || "100", 10) });
        const vis = f.visible.checked, was = (evById(id) || {}).visible !== false;
        if (vis !== was || !vis) await A.urpc("admin_set_event_visible", { p_id: id, p_visible: vis });
        const pm = (f.querySelector("input[name=pass_mode]:checked") || {}).value || "loyalty", pp = parseInt(f.pool_pct.value || "50", 10);
        if (pm !== ((EVDB[id] || {}).pass_mode || "loyalty") || pp !== ((EVDB[id] || {}).pool_pct ?? 50)) await A.urpc("admin_set_event_pass_mode", { p_id: id, p_mode: pm, p_pool_pct: pp });
        await loadEvInfo();
        S.adminEv = id; S.newEvent = false;
        toast(f.visible.checked ? "حُفظ محتوى الفعالية" : "حُفظت الفعالية وهي مخفية عن الزوار", "ok"); render();
      } catch (e) { m.innerHTML = `<div class="msg err">${esc(A.errText(e.code))}</div>`; }
      finally { if (document.body.contains(btn)) btn.disabled = false; }
      return;
    }
    if (k === "orgapply") {
      const m = $("#oaMsg"); m.innerHTML = "";
      const err = (c) => { m.innerHTML = `<div class="msg err">${esc(A.errText(c))}</div>`; };
      const evSel = (f.querySelector("input[name=event]:checked") || {}).value;
      if (f.org.value.trim().length < 2) return err("bad_org");
      if (evSel === undefined || (!evSel && f.event_name.value.trim().length < 2)) return err("bad_event");
      if (!f.consent.checked) return err("consent_required");
      btn.disabled = true;
      try {
        await A.urpc("organizer_apply", { p_org: f.org.value.trim(), p_position: f.position.value.trim(), p_phone: f.phone.value.replace(/[\s-]/g, ""),
          p_event: evSel || null, p_event_name: evSel ? null : f.event_name.value.trim(), p_event_date: evSel ? null : f.event_date.value.trim(),
          p_event_location: evSel ? null : f.event_location.value.trim(), p_note: f.note.value.trim() });
        S.me = await A.urpc("me");
        toast("تم إرسال طلبك لفريق شُرفة", "ok"); loadOrgApply(); window.scrollTo(0, 0);
      } catch (e) { err(e.code); }
      finally { if (document.body.contains(btn)) btn.disabled = false; }
      return;
    }
    if (k === "pkg-admin") {
      const items = [...f.querySelectorAll("input[name=q]")].map((x) => ({ item: x.dataset.item, qty: Math.max(0, Math.min(10, parseInt(x.value || "0", 10) || 0)) })).filter((x) => x.qty);
      btn.disabled = true;
      try { await A.urpc("admin_save_package", { p_event: adminEv(), p_kind: f.dataset.kind, p_name: f.name.value.trim(), p_description: f.description.value.trim(), p_items: items, p_active: f.active.checked }); toast("حُفظت الباقة", "ok"); }
      catch (e) { toast(errMsg(e), "err"); }
      finally { btn.disabled = false; }
      return;
    }
    if (k === "partner") {
      const m = $("#ptMsg"); m.innerHTML = "";
      const err = (c) => { m.innerHTML = `<div class="msg err">${esc(A.errText(c))}</div>`; };
      if (f.name.value.trim().length < 2) return err("bad_name");
      if (!ptLogo) {
        const box = $("#ptLogoBox"); if (box) { box.classList.add("is-missing"); box.scrollIntoView({ behavior: "smooth", block: "center" }); }
        const lm = $("#ptLogoMsg"); if (lm) lm.innerHTML = `<span style="color:var(--err);font-weight:700">${esc(A.errText("logo_required"))}</span>`;
        return err("logo_required");
      }
      const evSel = (f.querySelector("input[name=event]:checked") || {}).value || "";
      const locked = !!f.querySelector("#ptOfferBox [disabled]");
      const r = locked || !evSel ? { offer: null } : readOffer(f);
      if (r.error) return err(r.error);
      if (!f.consent.checked) return err("consent_required");
      btn.disabled = true;
      try {
        const d = await A.urpc("partner_apply", {
          p_name: f.name.value.trim(), p_kind: f.kind.value, p_description: f.description.value.trim(), p_phone: f.phone.value.replace(/[\s-]/g, ""),
          p_instagram: f.instagram.value.trim(), p_logo: ptLogo, p_event: evSel || null, p_required: 1,
          p_reward1: (r.offer ? offerLabel(r.offer) : "") || "عرض الجواز", p_reward2: null, p_cooldown: 0
        });
        if (r.offer && d.stall && !d.card_locked) {
          await A.urpc("partner_set_offer", { p_stall: d.stall, p_offer: r.offer });
          await A.urpc("partner_set_items", { p_stall: d.stall, p_items: r.items || [] });
        }
        S.me = await A.urpc("me");
        toast(d.status === "pending" ? "تم إرسال طلبك للمنظم" : "حُفظت بياناتك", "ok");
        renderBar(); loadPartnerForm(); window.scrollTo(0, 0);
      } catch (e) { err(e.code); }
      finally { if (document.body.contains(btn)) btn.disabled = false; }
      return;
    }
    authMsg("");
    btn.disabled = true;
    try {
      if (k === "login") {
        const id = f.ident.value.trim(), pass = f.password.value;
        if (!id || !pass) throw { code: "bad_login" };
        let email = id.toLowerCase();
        if (!id.includes("@")) {
          const d = await A.rpc("login_email_for_phone", { p_phone: id.replace(/[\s-]/g, ""), p_password: pass });
          email = d.email;
        } else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw { code: "bad_email" };
        try { await A.auth.signIn(email, pass); if (await needMfa()) return; }
        catch (e) {
          if (e.code === "email_not_confirmed") { S.email = email; A.session.set("pending-email", email); try { await A.auth.resendConfirm(email); S.resendAt = Date.now() + 60000; } catch (x) { /* ignore */ } goAuth("code"); return; }
          throw e;
        }
        await boot();
      } else if (k === "signup") {
        const v = { name: f.name.value.trim(), email: f.email.value.trim().toLowerCase(),
          type: (f.querySelector("input[name=type]:checked") || {}).value || "visitor" };
        S.signup = v;
        if (S.role === "partner" || S.role === "organizer") { S.after = S.role; A.session.set("after", S.role); }
        if (v.name.length < 2) throw { code: "bad_name" };
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email)) throw { code: "bad_email" };
        if (f.password.value.length < 6) throw { code: "weak_password" };
        if (!f.consent.checked) throw { code: "consent_required" };
        const r = await A.auth.signUp(v.email, f.password.value, { name: v.name, type: v.type, consent: true });
        S.email = v.email;
        if (r.session) { S.signup = null; await boot(); }
        else { A.session.set("pending-email", v.email); S.resendAt = Date.now() + 60000; goAuth("code"); }
      } else if (k === "mfa") {
        const code = f.code.value.replace(/\D/g, "");
        if (code.length !== 6) throw { code: "mfa_bad_code" };
        await A.auth.mfaVerify(S.mfaFactor, code);
        await boot();
      } else if (k === "code") {
        const code = f.code.value.replace(/\D/g, "");
        if (code.length < 6) throw { code: "bad_otp" };
        await A.auth.verify(S.email, code);
        A.session.del("pending-email"); S.signup = null;
        await boot();
      } else if (k === "forgot") {
        const email = f.email.value.trim().toLowerCase();
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw { code: "bad_email" };
        await A.auth.recover(email);
        S.email = email;
        authMsg("إذا كان البريد مسجّلًا لدينا فسيصلك رابط الاستعادة خلال دقائق. افتحه من هذا الجهاز.", "ok");
      } else if (k === "reset") {
        if (f.password.value.length < 6) throw { code: "weak_password" };
        if (f.password.value !== f.password2.value) throw { code: "password_mismatch" };
        await A.auth.setPassword(f.password.value);
        toast("تم تغيير كلمة المرور", "ok");
        await boot();
      } else if (k === "profile") {
        if (!f.consent.checked) throw { code: "consent_required" };
        const phone = f.phone.value.replace(/[\s-]/g, "");
        if (f.name.value.trim().length < 2) throw { code: "bad_name" };
        if (phone && !/^\+?[0-9]{8,15}$/.test(phone)) throw { code: "bad_phone" };
        const first = !(S.me && S.me.profile);
        await A.urpc("save_profile", { p_name: f.name.value.trim(), p_phone: phone, p_type: (f.querySelector("input[name=type]:checked") || {}).value || "visitor", p_consent: true });
        S.me = await A.urpc("me");
        S.authOpen = false;
        if (first) { await boot(); } else { S.tab = "account"; toast("حُفظت بياناتك", "ok"); render(); }
      }
    } catch (e) {
      if (e && e.code === "not_signed_in") return signedOut();
      authMsg(errMsg(e));
    } finally { if (document.body.contains(btn)) btn.disabled = false; }
  });

  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") stopScanner(); });

  boot();
})();
