/* =========================================================
   شُرفة — النظام التجريبي (مشترك بين صفحات app/)
   الاتصال بـ Supabase عبر REST فقط (بدون مكتبات)، وكل العمليات
   العامة تمر بدوال قاعدة البيانات (RPC) المحمية.
   الإعداد: ../assets/js/config.js ← supabase { url, anonKey, eventId }
   ========================================================= */
(() => {
  "use strict";

  const CFG = window.SHURFA_CONFIG || {};
  const SB = CFG.supabase || {};
  const ready = /^https?:\/\//.test(SB.url || "") && !!SB.anonKey;
  const params = new URLSearchParams(location.search);
  const eventId = (params.get("e") || SB.eventId || "sohar-festival").replace(/[^a-z0-9-]/gi, "");

  /* ---------- رسائل الأخطاء بالعربي ---------- */
  const ERR = {
    consent_required: "يلزم الموافقة على استخدام البيانات للمتابعة.",
    event_closed: "التسجيل لهذه الفعالية غير متاح حاليًا.",
    bad_name: "أدخل اسمًا صحيحًا (حرفان على الأقل).",
    bad_phone: "أدخل رقم هاتف صحيحًا (8 أرقام على الأقل).",
    phone_required: "أضف رقم الواتساب لإكمال الحجز.",
    bundle_unavailable: "هذي الباقة خلصت أو انتهى وقتها.",
    pay_unavailable: "الدفع الإلكتروني لهذي الباقة قريبًا.",
    bundle_already_taken: "عندك قسائم هذي الباقة وما استخدمتها للحين. تلقاها في «تذاكري».",
    already_spun: "لفّيت العجلة اليوم. رجع بكرة!",
    wheel_off: "عجلة الحظ متوقفة حاليًا.",
    voucher_not_found: "القسيمة غير موجودة. تأكد من الرمز.",
    voucher_other_provider: "هذي القسيمة لمزوّد ثاني.",
    voucher_used: "هذي القسيمة مستخدمة من قبل.",
    voucher_expired: "انتهت صلاحية هذي القسيمة.",
    bad_provider: "بيانات المزوّد غير صحيحة.",
    bad_bundle: "بيانات الباقة غير صحيحة: تأكد من العناصر والأسعار والتواريخ.",
    bad_prize: "بيانات الجائزة غير صحيحة.",
    bad_show: "بيانات العرض غير صحيحة: تأكد من الاسم والوقت والرابط.",
    show_unavailable: "هذا العرض غير متاح.",
    booking_closed: "الحجز لهذا العرض مغلق.",
    already_booked: "عندك حجز لهذا العرض. تلقاه في «تذاكري».",
    not_enough_seats: "ما فيه مقاعد كافية.",
    ticket_used: "هذي التذكرة مستخدمة من قبل.",
    ticket_cancelled: "هذي التذكرة ملغية.",
    ticket_other_event: "هذي التذكرة لفعالية ثانية.",
    user_not_found: "ما فيه حساب بهذا البريد في شُرفة. خله يسجّل أول من التطبيق.",
    bad_promo: "بيانات الإعلان غير صحيحة: تأكد من النوع والصورة والرابط والتواريخ.",
    bad_game: "اختر اللعبة.",
    rate_limited: "محاولات كثيرة خلال وقت قصير. حاول بعد دقائق.",
    not_found: "لم نجد هذا الجواز. سجّل من جديد أو راجع المنظمين.",
    bad_pin: "رمز الكشك غير صحيح.",
    stall_locked: "تم قفل الكشك مؤقتًا بسبب محاولات خاطئة. حاول بعد 15 دقيقة.",
    stall_not_found: "الكشك غير موجود أو غير مفعّل.",
    visitor_not_found: "رمز الجواز غير صحيح لهذه الفعالية.",
    cooldown: "تمت إضافة زيارة لهذا الزائر قبل قليل.",
    nothing_to_undo: "لا توجد عملية حديثة للتراجع عنها.",
    already_registered: "أحد اللاعبَين مسجّل مسبقًا في فريق آخر.",
    not_authorized: "ليس لديك صلاحية المنظم.",
    network: "تعذّر الاتصال. تحقق من الإنترنت وحاول مرة أخرى.",
    not_ready: "النظام قيد التجهيز وسيُفعَّل قريبًا."
  };
  const errText = (code) => ERR[code] || ERR.network;

  /* ---------- الاتصال ---------- */
  async function call(path, { method = "POST", body, token, headers = {} } = {}) {
    if (!ready) throw Object.assign(new Error("not_ready"), { code: "not_ready" });
    let res;
    try {
      res = await fetch(SB.url.replace(/\/$/, "") + path, {
        method,
        headers: Object.assign({
          apikey: SB.anonKey,
          Authorization: "Bearer " + (token || SB.anonKey),
          "Content-Type": "application/json"
        }, headers),
        body: body === undefined ? undefined : JSON.stringify(body)
      });
    } catch (e) {
      throw Object.assign(new Error("network"), { code: "network" });
    }
    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch (e) { data = text; }
    if (!res.ok) {
      const msg = (data && (data.message || data.error_description || data.msg)) || "network";
      const code = res.status === 429 ? "otp_wait"
        : Object.keys(ERR).find((k) => String(msg).includes(k)) || (res.status === 401 ? "not_authorized" : "network");
      throw Object.assign(new Error(code), { code, status: res.status, raw: data });
    }
    return data;
  }

  /* دالة RPC: ترجع { ok, ... } أو ترمي خطأ برمز مفهوم */
  async function rpc(fn, args, token) {
    const data = await call("/rest/v1/rpc/" + fn, { body: args || {}, token });
    if (data && typeof data === "object" && data.ok === false) {
      throw Object.assign(new Error(data.error || "network"), { code: data.error || "network", data });
    }
    return data;
  }

  /* ---------- تخزين آمن (قد يفشل في التصفح الخاص) ---------- */
  const mk = (area) => ({
    get(k) { try { return JSON.parse(area.getItem("shurfa:" + k)); } catch (e) { return null; } },
    set(k, v) { try { area.setItem("shurfa:" + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
    del(k) { try { area.removeItem("shurfa:" + k); } catch (e) { /* ignore */ } }
  });
  let local, session;
  try { local = mk(window.localStorage); session = mk(window.sessionStorage); }
  catch (e) { const mem = {}; local = session = { get: (k) => mem[k] ?? null, set: (k, v) => { mem[k] = v; return true; }, del: (k) => { delete mem[k]; } }; }

  /* ---------- أدوات واجهة ---------- */
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  function toast(msg, type = "info") {
    let t = $("#appToast");
    if (!t) { t = document.createElement("div"); t.id = "appToast"; t.className = "app-toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg;
    t.className = "app-toast show " + type;
    clearTimeout(t._h);
    t._h = setTimeout(() => t.classList.remove("show"), 3200);
  }

  function qr(el, text, size = 220) {
    el.innerHTML = "";
    if (!window.QRCode) { el.textContent = text; return; }
    new window.QRCode(el, { text, width: size, height: size, colorDark: "#2A1E40", colorLight: "#FFFFFF", correctLevel: window.QRCode.CorrectLevel.M });
  }

  /* بطاقة الولاء: موقع الزائر في الدورة الحالية */
  function cardState(c) {
    const cycle = c.required + (c.reward2 ? 2 : 1);
    const done = c.visits % cycle;           // زيارات الدورة الحالية
    let next;
    if (done < c.required) {
      const left = c.required - done;
      next = (left === 1 ? "بقيت زيارة واحدة" : left === 2 ? "بقيت زيارتان" : `بقيت ${left} زيارات`) + `، ثم ${c.reward1}`;
    } else if (done === c.required) {
      next = `زيارتك القادمة: ${c.reward1}`;
    } else {
      next = `زيارتك القادمة: ${c.reward2}`;
    }
    if (done === 0 && c.visits > 0) next = "اكتملت بطاقتك! بدأت بطاقة جديدة — " + next;
    return { cycle, done, next };
  }

  function slotsHTML(c) {
    const { cycle, done } = cardState(c);
    let h = "";
    for (let i = 1; i <= cycle; i++) {
      const isReward = i > c.required;
      const label = i === c.required + 1 ? c.reward1 : c.reward2;
      h += isReward
        ? `<span class="slot reward${i <= done ? " on" : ""}${i === done + 1 ? " next" : ""}" title="${esc(label)}">${esc(label)}</span>`
        : `<span class="slot${i <= done ? " on" : ""}">${i <= done ? "✓" : i}</span>`;
    }
    return h;
  }

  function offerText(s) {
    const n = s.required, v = n === 1 ? "زيارة واحدة" : n === 2 ? "زيارتان" : n <= 10 ? `${n} زيارات` : `${n} زيارة`;
    return `${v} ← ${s.reward1}` + (s.reward2 ? ` ← ${s.reward2}` : "");
  }

  const KIND = { food: "مطعم / طعام", cafe: "مقهى", sweets: "حلويات", games: "ألعاب وأنشطة", other: "أخرى" };

  function csvDownload(filename, rows) {
    const escCsv = (v) => { const s = String(v ?? ""); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
    const csv = "﻿" + rows.map((r) => r.map(escCsv).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  /* ---------- الحساب: دخول برمز البريد (Supabase Auth) ----------
     الجلسة تُحفظ في الجهاز (localStorage) وتتجدد تلقائيًا، فيبقى المستخدم مسجّلًا */
  const AUTH_KEY = "auth";
  // انتهاء الجلسة تلقائيًا: 7 أيام كحد أقصى من الدخول، أو 24 ساعة بدون استخدام
  const SESSION_MAX = 7 * 24 * 3600 * 1000, IDLE_MAX = 24 * 3600 * 1000;
  const expired = (s) => !s || !s.login_at || Date.now() - s.login_at > SESSION_MAX || Date.now() - (s.last_active || s.login_at) > IDLE_MAX;
  const auth = {
    get() { return local.get(AUTH_KEY); },
    signedIn() { const s = local.get(AUTH_KEY); if (s && s.refresh_token && expired(s)) { auth.signOut(); return false; } return !!(s && s.refresh_token); },
    email() { const s = local.get(AUTH_KEY); return s ? s.email : ""; },
    _save(d, email, keep) {
      const prev = keep ? local.get(AUTH_KEY) : null;
      const s = { access_token: d.access_token, refresh_token: d.refresh_token,
        expires_at: Date.now() + (d.expires_in || 3600) * 1000 - 60000,
        email: (d.user && d.user.email) || email || "",
        login_at: (prev && prev.login_at) || Date.now(), last_active: Date.now() };
      local.set(AUTH_KEY, s);
      return s;
    },
    async sendCode(email) {
      await call("/auth/v1/otp", { body: { email, create_user: true } });
    },
    /* إنشاء حساب: يرجع { session } إذا لم يُطلب تأكيد البريد، أو { confirm: true } */
    async signUp(email, password, data) {
      let d;
      try { d = await call("/auth/v1/signup", { body: { email, password, data } }); }
      catch (e) {
        const m = JSON.stringify(e.raw || "");
        if (/already.*registered|user_already_exists/i.test(m)) throw Object.assign(new Error("email_taken"), { code: "email_taken" });
        if (/weak_password|Password should/i.test(m)) throw Object.assign(new Error("weak_password"), { code: "weak_password" });
        if (/sending.*email|smtp/i.test(m)) throw Object.assign(new Error("email_send_failed"), { code: "email_send_failed" });
        throw e;
      }
      if (d && d.access_token) return { session: auth._save(d, email) };
      const u = (d && d.user) || d || {};
      if (Array.isArray(u.identities) && u.identities.length === 0) throw Object.assign(new Error("email_taken"), { code: "email_taken" });
      return { confirm: true };
    },
    async signIn(email, password) {
      try {
        const d = await call("/auth/v1/token?grant_type=password", { body: { email, password } });
        return auth._save(d, email);
      } catch (e) {
        const m = JSON.stringify(e.raw || "");
        if (/not.*confirmed/i.test(m)) throw Object.assign(new Error("email_not_confirmed"), { code: "email_not_confirmed" });
        if (e.status === 400) throw Object.assign(new Error("bad_login"), { code: "bad_login" });
        throw e;
      }
    },
    async resendConfirm(email) { await call("/auth/v1/resend", { body: { type: "signup", email } }); },
    async recover(email) { await call("/auth/v1/recover", { body: { email } }); },
    async setPassword(password) {
      try { await call("/auth/v1/user", { method: "PUT", body: { password }, token: await auth.token() }); }
      catch (e) {
        const m = JSON.stringify(e.raw || "");
        if (/weak_password|Password should/i.test(m)) throw Object.assign(new Error("weak_password"), { code: "weak_password" });
        if (/same_password|different from the old/i.test(m)) throw Object.assign(new Error("same_password"), { code: "same_password" });
        throw e;
      }
    },
    async verify(email, code) {
      let d;
      try { d = await call("/auth/v1/verify", { body: { type: "email", email, token: code } }); }
      catch (e) {
        if (e.status === 400 || e.status === 403) {
          try { d = await call("/auth/v1/verify", { body: { type: "signup", email, token: code } }); }
          catch (e2) { throw Object.assign(new Error("bad_otp"), { code: "bad_otp" }); }
        } else throw e;
      }
      if (!d || !d.access_token) throw Object.assign(new Error("bad_otp"), { code: "bad_otp" });
      return auth._save(d, email);
    },
    _refreshing: null,
    async token() {
      const s = local.get(AUTH_KEY);
      if (!s || !s.refresh_token) throw Object.assign(new Error("not_signed_in"), { code: "not_signed_in" });
      if (expired(s)) { await auth.signOut(); throw Object.assign(new Error("session_expired"), { code: "not_signed_in" }); }
      if (Date.now() - (s.last_active || 0) > 60000) { s.last_active = Date.now(); local.set(AUTH_KEY, s); }
      if (Date.now() < s.expires_at) return s.access_token;
      if (!auth._refreshing) {
        auth._refreshing = call("/auth/v1/token?grant_type=refresh_token", { body: { refresh_token: s.refresh_token } })
          .then((d) => auth._save(d, s.email, true).access_token)
          .catch((e) => { if (e.status === 400 || e.status === 401) local.del(AUTH_KEY); throw Object.assign(new Error("not_signed_in"), { code: e.code === "network" ? "network" : "not_signed_in" }); })
          .finally(() => { auth._refreshing = null; });
      }
      return auth._refreshing;
    },
    /* التحقق بخطوتين (TOTP) عبر Supabase Auth MFA */
    async user() { return call("/auth/v1/user", { method: "GET", token: await auth.token() }); },
    async factors() { const u = await auth.user(); return ((u && u.factors) || []).filter((f) => f.factor_type === "totp"); },
    async mfaEnroll() {
      const t = await auth.token();
      for (const f of await auth.factors()) if (f.status !== "verified") { try { await call(`/auth/v1/factors/${f.id}`, { method: "DELETE", token: t }); } catch (e) { /* ignore */ } }
      return call("/auth/v1/factors", { body: { factor_type: "totp", friendly_name: "Shurfa " + new Date().toISOString().slice(0, 16), issuer: "Shurfa" }, token: t });
    },
    async mfaVerify(factorId, code) {
      const t = await auth.token();
      const ch = await call(`/auth/v1/factors/${factorId}/challenge`, { body: {}, token: t });
      let d;
      try { d = await call(`/auth/v1/factors/${factorId}/verify`, { body: { challenge_id: ch.id, code }, token: t }); }
      catch (e) { throw Object.assign(new Error("mfa_bad_code"), { code: "mfa_bad_code" }); }
      if (d && d.access_token) auth._save(d, auth.email(), true);
      return d;
    },
    async mfaUnenroll(factorId) { await call(`/auth/v1/factors/${factorId}`, { method: "DELETE", token: await auth.token() }); },
    async signOut() {
      const s = local.get(AUTH_KEY);
      local.del(AUTH_KEY);
      if (s && s.access_token) { try { await call("/auth/v1/logout", { body: {}, token: s.access_token }); } catch (e) { /* ignore */ } }
    }
  };
  /* RPC باسم المستخدم المسجّل */
  async function urpc(fn, args) { return rpc(fn, args, await auth.token()); }
  Object.assign(ERR, {
    bad_otp: "الرمز غير صحيح أو انتهت صلاحيته. اطلب رمزًا جديدًا.",
    bad_email: "أدخل بريدًا إلكترونيًا صحيحًا.",
    not_signed_in: "انتهت الجلسة. سجّل الدخول من جديد.",
    profile_required: "أكمل بياناتك أولًا.",
    otp_wait: "محاولات كثيرة. انتظر قليلًا ثم حاول مرة أخرى.",
    bad_login: "بيانات الدخول غير صحيحة.",
    email_taken: "هذا البريد مسجّل مسبقًا. سجّل الدخول أو استعد كلمة المرور.",
    phone_taken: "رقم الهاتف مسجّل في حساب آخر.",
    weak_password: "كلمة المرور قصيرة. اكتب 6 أحرف أو أرقام على الأقل.",
    same_password: "اختر كلمة مرور مختلفة عن السابقة.",
    password_mismatch: "كلمتا المرور غير متطابقتين.",
    event_missing: "الفعالية المطلوبة غير موجودة في شُرفة بعد. أضفها أولًا ثم اعتمد المنظم.",
    bad_org: "أدخل اسم الجهة المنظمة.",
    bad_event: "اختر الفعالية أو اكتب اسم الفعالية الجديدة.",
    bad_card: "أكمل بطاقة الولاء: عدد الزيارات (1–20) والمكافأة الأولى.",
    bad_logo: "الصورة لازم تكون PNG أو JPG أو WEBP.",
    logo_required: "ارفع صورة مشروعك أو شعاره قبل الإرسال.",
    upload_failed: "تعذّر رفع الشعار. حاول مرة أخرى.",
    pass_not_paid: "جواز الزائر غير مفعّل بعد (لم يكتمل الدفع).",
    stall_not_approved: "الكشك غير معتمد بعد من المنظم.",
    offer_used: "الزائر استخدم عرض هذا الكشك مسبقًا.",
    bad_discount: "اكتب نسبة الخصم من 5% إلى 90%.",
    bad_package: "أكمل الباقة: الاسم، والسعر الأصلي، وسعر الجواز (لازم يكون أقل من الأصلي).",
    bad_ticket: "اكتب سعر التذكرة عند الشباك، وسعرها من شُرفة (لازم يكون أقل).",
    bad_offer: "أكمل بيانات العرض.",
    card_locked: "العرض معتمد. لتعديله تواصل مع إدارة شُرفة.",
    bad_discount_items: "اكتب منتج واحد على الأقل عليه الخصم، أو اختر «كل المنيو».",
    bad_item: "أكمل المنتج: الاسم، وسعره العادي، وسعره في الباقة (لازم يكون أقل).",
    no_pass: "الباقات لحاملي جواز الفعالية. احصل على جوازك أول.",
    package_limit: "وصلت للحد الأعلى (5 باقات). استخدم باقاتك الحالية أو ألغِ وحدة.",
    package_missing: "الباقة غير متاحة حاليًا.",
    bad_selection: "اختر منتج واحد على الأقل.",
    package_in_use: "ما تقدر تلغي باقة استلمت منها منتج.",
    item_redeemed: "هذا المنتج من الباقة مُسلَّم مسبقًا.",
    line_not_found: "هذا المنتج مو من باقات الزائر عند كشكك.",
    game_use_tickets: "الألعاب لها تذاكر خاصة: امسح تذكرة اللعبة من «تذاكر الألعاب».",
    band_sale_off: "طلب السوار من التطبيق غير متاح في هذه الفعالية. استلمه من منصة المنظمين.",
    too_many_orders: "عندك طلبان بانتظار الاستلام. استلمهما أو ألغِ واحدًا أولًا.",
    order_not_found: "ما لقينا هذا الطلب.",
    order_cancelled: "هذا الطلب ملغى.",
    order_delivered: "سبق تسليم هذا الطلب.",
    bad_map: "في نقطة غير صحيحة في الخريطة. تأكد من الاسم والمكان والشريك.",
    bad_mode: "نوع الجواز غير صحيح.",
    bad_pool: "نسبة صندوق الشركاء لازم تكون من 0 إلى 90.",
    already_active: "الجواز مفعّل مسبقًا.",
    bad_method: "طريقة دفع غير صحيحة.",
    email_send_failed: "تعذّر إرسال رسالة التأكيد إلى بريدك حاليًا. حاول بعد قليل أو تواصل مع فريق شُرفة.",
    email_not_confirmed: "لم يتم تأكيد بريدك بعد. أدخل رمز التأكيد المرسل إليك.",
    band_not_found: "رمز السوار غير صحيح. تأكد من الرمز المطبوع على السوار.",
    band_taken: "هذا السوار مرتبط بحساب آخر.",
    band_limit: "وصلت للحد الأقصى (10 أساور) في حسابك.",
    band_unlinked: "هذا السوار غير مرتبط بأي حساب بعد.",
    bad_price: "أدخل سعرًا صحيحًا بالبيسة.",
    bad_qty: "اختر عدد التذاكر من 1 إلى 10.",
    game_closed: "الحجز لهذه اللعبة غير متاح حاليًا.",
    game_not_found: "اللعبة غير موجودة.",
    sold_out: "نفدت التذاكر المتاحة لهذه اللعبة.",
    too_many_pending: "عندك حجوزات كثيرة بانتظار الدفع. ادفعها أو ألغِ بعضها أولًا.",
    ticket_not_found: "لم يُعثر على التذكرة في هذه الفعالية.",
    ticket_already_paid: "التذكرة مدفوعة مسبقًا.",
    ticket_not_paid: "التذكرة لم تُدفع بعد.",
    ticket_used: "التذكرة مستخدمة بالكامل.",
    ticket_other_game: "هذه التذكرة للعبة أخرى.",
    reward_not_found: "المكافأة غير موجودة.",
    locked_out: "أوقفنا المحاولات مؤقتًا بعد 5 محاولات خاطئة. حاول بعد 15 دقيقة، أو استعد كلمة المرور.",
    mfa_required: "أدخل رمز التحقق بخطوتين من تطبيق المصادقة.",
    mfa_bad_code: "رمز التحقق غير صحيح أو انتهت صلاحيته. أدخل الرمز الجديد من التطبيق.",
    session_expired: "انتهت جلستك لحمايتك. سجّل الدخول من جديد."
  });

  window.ShurfaApp = { ready, SB, eventId, call, rpc, urpc, auth, ERR, errText, local, session, esc, $, $$, toast, qr, cardState, slotsHTML, offerText, KIND, csvDownload };
})();
