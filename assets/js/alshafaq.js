/* صفحة مهرجان الشفق التجريبي (نموذج مقترح): العدّادات، أيام المهرجان، بطاقات العروض، تبويبات شُرفة */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var two = function (n) { return (n < 10 ? "0" : "") + n; };

  // العدّادات التنازلية
  function tick() {
    $$("[data-countdown]").forEach(function (box) {
      var ms = new Date(box.getAttribute("data-countdown")).getTime() - Date.now();
      if (ms <= 0) { box.innerHTML = '<div style="min-width:auto;padding:10px 18px"><b style="font-size:18px">بدأ!</b></div>'; box.removeAttribute("data-countdown"); return; }
      var s = Math.floor(ms / 1000), v = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
      $$("[data-u]", box).forEach(function (el) { var k = el.getAttribute("data-u"); el.textContent = k === "d" ? v.d : two(v[k]); });
    });
  }
  tick(); setInterval(tick, 1000);

  // أيام المهرجان: 20 – 30 يناير 2027 — العروض تُقرأ من شُرفة (لوحة الإدارة ← العروض)
  var WD = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
  var KIND = { show: "عرض", opening: "عرض الافتتاح", closing: "عرض الختام", workshop: "ورشة", other: "فعالية مصاحبة" };
  var STT = { soldout: "اكتملت المقاعد", cancelled: "ملغي" };
  var esc = function (v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var tm = function (t) { if (!t) return ""; var p = t.split(":"), h = +p[0]; return ((h + 11) % 12 + 1) + ":" + p[1] + (h < 12 ? " صباحًا" : " مساءً"); };
  var dayName = function (iso) { var d = new Date(iso + "T12:00:00"); return WD[d.getDay()] + " " + d.getDate() + " يناير"; };
  var days = $("#days"), list = $("#showList"), dlg = $("#showDlg"), SHOWS = null, cur = 20;
  function placeholders(d) {
    var wd = WD[new Date(Date.UTC(2027, 0, d)).getUTCDay()], out = "";
    for (var i = 1; i <= 2; i++) {
      out += '<article class="show"><div class="poster" aria-hidden="true">' + (d === 20 && i === 1 ? '<b class="w">افتتاح</b>' : d === 30 && i === 2 ? '<b class="w">ختام</b>' : "<b>؟</b>") + "</div>" +
        '<div><span class="chip soon">يُعلن قريبًا</span><h3 class="ph">' + (d === 20 && i === 1 ? "عرض الافتتاح" : d === 30 && i === 2 ? "عرض الختام" : "اسم العرض") + "</h3>" +
        '<div class="meta-l"><span>الفرقة · —</span><span>' + wd + " " + d + " يناير · الوقت يُعلن</span><span>مسقط</span></div>" +
        '<div class="acts"><span class="btn btn-ghost mini" aria-disabled="true">احجز مقعدك</span></div></div></article>';
    }
    return out;
  }
  function showCard(x) {
    var tag = STT[x.status] ? '<span class="st-tag x">' + STT[x.status] + "</span>" : x.kind && x.kind !== "show" ? '<span class="st-tag">' + esc(KIND[x.kind]) + "</span>" : "";
    var appUrl = "/app/?e=alshafaq-festival&go=show&id=" + encodeURIComponent(x.id);
    var book = x.status === "cancelled" ? ""
      : x.booking && x.status === "scheduled" ? (x.left === 0 ? '<span class="btn btn-ghost mini" aria-disabled="true">اكتملت المقاعد</span>' : '<a class="btn btn-gold mini" href="' + appUrl + '">احجز مقعدك</a>')
      : x.ticket_url ? '<a class="btn btn-gold mini" href="' + esc(x.ticket_url) + '" target="_blank" rel="noopener">احجز مقعدك</a>' : '<span class="btn btn-ghost mini" aria-disabled="true">الحجز قريبًا</span>';
    var when = (x.date ? dayName(x.date) : "الموعد يُعلن") + (x.time ? " · " + tm(x.time) : "");
    return '<article class="show"><div class="poster">' + (x.poster ? '<img src="' + esc(x.poster) + '" alt="بوستر ' + esc(x.title) + '" loading="lazy">' : "<b>" + esc((x.title || "؟").charAt(0)) + "</b>") + "</div>" +
      "<div>" + tag + '<h3 class="v">' + esc(x.title) + '</h3><div class="meta-l">' +
      (x.troupe ? "<span><b>" + esc(x.troupe) + "</b></span>" : "") + "<span>" + when + "</span>" + (x.venue ? "<span>" + esc(x.venue) + "</span>" : "") +
      (x.booking && x.left != null && x.left > 0 && x.left <= 20 ? '<span class="gold">باقي ' + x.left + " مقعد</span>" : "") + "</div>" +
      '<div class="acts">' + book + '<button class="btn btn-ghost mini" type="button" data-show="' + esc(x.id) + '">التفاصيل</button></div></div></article>';
  }
  function renderDays() {
    var html = "";
    for (var d = 20; d <= 30; d++) {
      var iso = "2027-01-" + d, has = SHOWS && SHOWS.some(function (x) { return x.date === iso; });
      html += '<button class="day" type="button" data-d="' + d + '" aria-pressed="' + (d === cur) + '"><b>' + d + "</b><span>" + WD[new Date(Date.UTC(2027, 0, d)).getUTCDay()] + "</span>" + (has ? "<i aria-label=\"فيه عروض\"></i>" : "") + "</button>";
    }
    days.innerHTML = html;
  }
  function renderList() {
    if (!SHOWS || !SHOWS.length) { list.innerHTML = placeholders(cur); return; }
    var iso = "2027-01-" + cur, L = SHOWS.filter(function (x) { return x.date === iso; });
    list.innerHTML = L.length ? L.map(showCard).join("") : '<div class="empty-day">ما فيه عروض معلنة في ' + dayName(iso) + ".</div>";
  }
  if (days && list) {
    renderDays(); renderList();
    days.addEventListener("click", function (e) { var b = e.target.closest(".day"); if (!b) return; cur = +b.getAttribute("data-d"); renderDays(); renderList(); });
    var sb = (window.SHURFA_CONFIG || {}).supabase || {};
    if (sb.url && sb.anonKey && window.fetch) {
      fetch(sb.url.replace(/\/$/, "") + "/rest/v1/rpc/list_event_shows", { method: "POST", headers: { apikey: sb.anonKey, "Content-Type": "application/json" }, body: JSON.stringify({ p_event: "alshafaq-festival" }) })
        .then(function (r) { return r.ok ? r.json() : []; }).then(function (l) {
          SHOWS = Array.isArray(l) ? l : [];
          if (SHOWS.length) { var first = SHOWS.filter(function (x) { return x.date && x.date >= "2027-01-20" && x.date <= "2027-01-30"; })[0]; if (first) cur = +first.date.slice(8); }
          renderDays(); renderList();
          var note = $(".shows-note"); if (note && SHOWS.length) note.hidden = true;
        }).catch(function () {});
    }
    list.addEventListener("click", function (e) {
      var b = e.target.closest("[data-show]"); if (!b || !dlg || !SHOWS) return;
      var x = SHOWS.filter(function (y) { return y.id === b.getAttribute("data-show"); })[0]; if (!x) return;
      var row = function (k, v) { return v ? "<dt>" + k + "</dt><dd>" + esc(v) + "</dd>" : ""; };
      $("#showDlgIn").innerHTML = (x.poster ? '<div class="sh-img"><img src="' + esc(x.poster) + '" alt="بوستر ' + esc(x.title) + '"></div>' : "") +
        '<h3 id="shT" style="font-size:24px">' + esc(x.title) + "</h3><dl>" + row("النوع", KIND[x.kind]) + row("الفرقة", x.troupe) + row("الإخراج", x.director) +
        row("الموعد", (x.date ? dayName(x.date) : "يُعلن") + (x.time ? " · " + tm(x.time) : "")) + row("المكان", x.venue) + row("المدة", x.duration ? x.duration + " دقيقة" : "") + row("الفئة العمرية", x.age) + row("الحالة", STT[x.status]) + "</dl>" +
        (x.description ? '<p style="white-space:pre-line;line-height:1.9">' + esc(x.description) + "</p>" : "") +
        (x.cast ? '<p style="white-space:pre-line;color:var(--muted);font-size:14px"><b style="color:var(--gold)">فريق العمل</b><br>' + esc(x.cast) + "</p>" : "") +
        (x.status === "cancelled" ? "" : x.booking && x.status === "scheduled" && x.left !== 0 ? '<a class="btn btn-gold" href="/app/?e=alshafaq-festival&go=show&id=' + encodeURIComponent(x.id) + '">احجز مقعدك من تطبيق شُرفة</a>'
          : x.ticket_url ? '<a class="btn btn-gold" href="' + esc(x.ticket_url) + '" target="_blank" rel="noopener">احجز مقعدك</a>' : "");
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
    });
    if (dlg) {
      dlg.addEventListener("click", function (e) { if (e.target === dlg || e.target.closest("[data-close]")) dlg.close(); });
    }
  }

  // القائمة الجانبية (همبرجر)
  var drawer = $("#drawer"), bg = $(".drawer-bg"), lastFocus = null;
  function setMenu(on) {
    if (!drawer) return;
    $$("[data-menu]").forEach(function (b) { b.setAttribute("aria-expanded", on); });
    if (on) {
      lastFocus = document.activeElement; drawer.hidden = false; bg.hidden = false;
      requestAnimationFrame(function () { drawer.classList.add("on"); bg.classList.add("on"); var f = $("a, button", drawer); if (f) f.focus(); });
      document.documentElement.style.overflow = "hidden";
    } else {
      drawer.classList.toggle("on", false); bg.classList.toggle("on", false); document.documentElement.style.overflow = "";
      setTimeout(function () { if (!drawer.classList.contains("on")) { drawer.hidden = true; bg.hidden = true; } }, 300);
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
  }
  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-menu]")) { setMenu(!(drawer && drawer.classList.contains("on"))); return; }
    if (e.target.closest("[data-menu-close]") || (drawer && e.target.closest(".drawer a"))) setMenu(false);
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && drawer && drawer.classList.contains("on")) setMenu(false); });

  // أقسام وأزرار تنتهي بموعد (مثل التسجيل بعد 15 ديسمبر)
  $$("[data-until]").forEach(function (el) { if (Date.now() > new Date(el.getAttribute("data-until")).getTime()) el.remove(); });

  // تبويبات «التجربة الرقمية»
  $$('[role="tab"]').forEach(function (t) {
    t.addEventListener("click", function () {
      $$('[role="tab"]').forEach(function (x) { var on = x === t; x.setAttribute("aria-selected", on); var p = document.getElementById(x.getAttribute("aria-controls")); if (p) p.hidden = !on; });
    });
  });

  // ظهور الأقسام عند التمرير
  var els = $$(".reveal");
  if (!("IntersectionObserver" in window)) { els.forEach(function (el) { el.classList.add("in"); }); return; }
  var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
  els.forEach(function (el) { io.observe(el); });
})();
