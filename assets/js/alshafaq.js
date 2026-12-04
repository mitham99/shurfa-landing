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

  // أيام المهرجان: 20 – 30 يناير 2027
  var WD = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
  var days = $("#days"), list = $("#showList");
  if (days && list) {
    var html = "";
    for (var d = 20; d <= 30; d++) {
      var wd = WD[new Date(Date.UTC(2027, 0, d)).getUTCDay()];
      html += '<button class="day" type="button" data-d="' + d + '" aria-pressed="' + (d === 20) + '"><b>' + d + '</b><span>' + wd + "</span></button>";
    }
    days.innerHTML = html;
    var cards = function (d) {
      var wd = WD[new Date(Date.UTC(2027, 0, d)).getUTCDay()], out = "";
      for (var i = 1; i <= 2; i++) {
        out += '<article class="show">' +
          '<div class="poster" aria-hidden="true">' + (d === 20 && i === 1 ? '<b class="w">افتتاح</b>' : d === 30 && i === 2 ? '<b class="w">ختام</b>' : "<b>؟</b>") + "</div>" +
          "<div><span class=\"chip soon\">يُعلن قريبًا</span>" +
          '<h3 class="ph">' + (d === 20 && i === 1 ? "عرض الافتتاح" : d === 30 && i === 2 ? "عرض الختام" : "اسم العرض") + "</h3>" +
          "<dl><dt>الفرقة</dt><dd>—</dd><dt>الإخراج</dt><dd>—</dd><dt>الموعد</dt><dd>" + wd + " " + d + " يناير · الوقت يُعلن</dd><dt>المكان</dt><dd>مسقط</dd><dt>المدة</dt><dd>—</dd></dl>" +
          '<div class="acts"><span class="btn btn-ghost mini" aria-disabled="true">احجز مقعدك</span><span class="btn btn-ghost mini" aria-disabled="true">نبذة العرض</span></div></div></article>';
      }
      list.innerHTML = out;
    };
    cards(20);
    days.addEventListener("click", function (e) {
      var b = e.target.closest(".day"); if (!b) return;
      $$(".day", days).forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
      cards(+b.getAttribute("data-d"));
    });
  }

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
