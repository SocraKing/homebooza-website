/* 홈부자 분양 상세 템플릿 공통 스크립트 (2026-12-06)
   스티키 내비 스크롤스파이 / 갤러리 필터·라이트박스 / 디파짓 탭 /
   평면도 필터 / 구매비용 계산기 / 상담 폼(mailto) */
(function () {
  "use strict";

  /* ---------- Sticky nav scroll-spy ---------- */
  var navLinks = [].slice.call(document.querySelectorAll(".pd-nav a[href^='#']"));
  if (navLinks.length && "IntersectionObserver" in window) {
    var map = {};
    navLinks.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && map[e.target.id]) {
          navLinks.forEach(function (a) { a.classList.remove("on"); });
          map[e.target.id].classList.add("on");
        }
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    Object.keys(map).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) spy.observe(el);
    });
  }

  /* ---------- Chip filters (gallery + floor plans) ---------- */
  function chipFilter(chipSel, itemSel) {
    var chips = [].slice.call(document.querySelectorAll(chipSel));
    if (!chips.length) return;
    var items = [].slice.call(document.querySelectorAll(itemSel));
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        chips.forEach(function (c) { c.classList.remove("on"); });
        chip.classList.add("on");
        var f = chip.getAttribute("data-filter");
        items.forEach(function (it) {
          var cats = (it.getAttribute("data-cat") || "").split(" ");
          it.style.display = (f === "all" || cats.indexOf(f) >= 0) ? "" : "none";
        });
      });
    });
  }
  chipFilter(".pd-gal-chips button", ".pd-gal figure");
  chipFilter(".pd-plan-chips button", ".pd-plan");

  /* ---------- Lightbox ---------- */
  var lb = document.querySelector(".pd-lb");
  if (lb) {
    var lbImg = lb.querySelector("img"),
        lbCap = lb.querySelector(".cap"),
        figs = [].slice.call(document.querySelectorAll(".pd-gal figure")),
        cur = 0;
    function visibleFigs() {
      return figs.filter(function (f) { return f.style.display !== "none"; });
    }
    function show(list, i) {
      cur = (i + list.length) % list.length;
      var img = list[cur].querySelector("img");
      lbImg.src = img.src; lbImg.alt = img.alt;
      var cap = list[cur].querySelector("figcaption");
      lbCap.textContent = cap ? cap.textContent : img.alt;
      lb.dataset.list = figs.indexOf(list[cur]);
    }
    figs.forEach(function (fig) {
      fig.addEventListener("click", function () {
        var list = visibleFigs();
        lb.classList.add("open");
        document.body.style.overflow = "hidden";
        show(list, list.indexOf(fig));
      });
    });
    function step(d) {
      var list = visibleFigs();
      var idx = list.indexOf(figs[parseInt(lb.dataset.list || "0", 10)]);
      show(list, idx + d);
    }
    function close() {
      lb.classList.remove("open");
      document.body.style.overflow = "";
    }
    lb.querySelector(".x").addEventListener("click", close);
    lb.querySelector(".prev").addEventListener("click", function (e) { e.stopPropagation(); step(-1); });
    lb.querySelector(".next").addEventListener("click", function (e) { e.stopPropagation(); step(1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    });
  }

  /* ---------- Deposit tabs ---------- */
  var depBtns = [].slice.call(document.querySelectorAll(".pd-tabs button"));
  if (depBtns.length) {
    var panels = [].slice.call(document.querySelectorAll(".pd-dep-panel"));
    depBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        depBtns.forEach(function (b) { b.classList.remove("on"); });
        btn.classList.add("on");
        var t = btn.getAttribute("data-tab");
        panels.forEach(function (p) {
          p.classList.toggle("on", p.getAttribute("data-panel") === t);
        });
      });
    });
  }

  /* ---------- Purchase cost calculator ---------- */
  var calc = document.getElementById("pd-calc");
  if (calc) {
    function num(id) {
      var el = document.getElementById(id);
      var v = el ? parseFloat(String(el.value).replace(/[^0-9.]/g, "")) : 0;
      return isNaN(v) ? 0 : v;
    }
    function money(n) {
      return "$" + Math.round(n).toLocaleString("en-CA");
    }
    function ontarioLTT(price) {
      var tiers = [[385000, 0.005], [215000, 0.01], [400000, 0.015], [2000000, 0.02], [Infinity, 0.025]];
      var tax = 0, prev = 0;
      for (var i = 0; i < tiers.length; i++) {
        if (price <= prev) break;
        tax += (Math.min(price, tiers[i][0]) - prev) * tiers[i][1];
        prev = tiers[i][0];
      }
      return tax;
    }
    function run() {
      var price = num("pd-c-price"),
          downPctEl = document.getElementById("pd-c-down"),
          down = downPctEl && downPctEl.value !== ""
            ? num("pd-c-down")
            : Math.round(price * 0.2),
          deposit = num("pd-c-deposit"),
          rate = num("pd-c-rate"),
          years = num("pd-c-years") || 25,
          lawyer = num("pd-c-lawyer"),
          other = num("pd-c-other"),
          fthb = document.getElementById("pd-c-fthb").value === "yes";
      var mortgage = Math.max(price - down, 0);
      var r = Math.pow(1 + rate / 100 / 2, 1 / 6) - 1; // Canadian semi-annual → monthly
      var n = years * 12, pay = 0;
      if (mortgage > 0) {
        pay = r > 0 ? mortgage * r / (1 - Math.pow(1 + r, -n)) : mortgage / n;
      }
      var ltt = ontarioLTT(price);
      var rebate = fthb ? Math.min(ltt, 4000) : 0;
      var closing = ltt - rebate + lawyer + other;
      var atClosing = Math.max(down - deposit, 0) + closing;
      function set(id, v) {
        var el = document.getElementById(id);
        if (el) el.textContent = v;
      }
      set("pd-r-down", money(down));
      set("pd-r-mortgage", money(mortgage));
      set("pd-r-monthly", money(pay) + (pay ? " /월" : ""));
      set("pd-r-ltt", money(ltt) + (rebate ? " (첫 구매 환급 −" + money(rebate) + ")" : ""));
      set("pd-r-closing", money(closing));
      set("pd-r-total", money(atClosing));
    }
    var hstSel = document.getElementById("pd-c-hst"),
        hstNote = document.getElementById("pd-r-hst-note"),
        hstBase = hstNote ? hstNote.textContent : "";
    function hstNoteUpdate() {
      if (!hstSel || !hstNote) return;
      if (hstSel.value === "assumed") {
        hstNote.textContent = "Enhanced HST Rebate 적용을 가정한 경우에도, 표시 가격 자체가 이미 리베이트 크레딧을 반영한 전제 가격이므로 별도 HST를 가산하지 않았습니다. 자격 요건은 계약 전 확인이 필요합니다.";
      } else if (hstSel.value === "consult") {
        hstNote.textContent = "HST와 리베이트 적용 여부는 구매 목적(실거주·임대)과 자격에 따라 달라집니다. 이 계산에는 HST를 포함하지 않았으니, 상담 시 본인 조건으로 정확히 계산해 드립니다.";
      } else {
        hstNote.textContent = hstBase;
      }
    }
    if (hstSel) hstSel.addEventListener("change", hstNoteUpdate);
    calc.addEventListener("input", run);
    calc.addEventListener("change", run);
    run();
  }

  /* ---------- Consultation form → mailto ---------- */
  var form = document.getElementById("pd-consult-form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var fd = new FormData(form);
      var docs = fd.getAll("docs").join(", ") || "미선택";
      var body = [
        "프로젝트: " + (form.getAttribute("data-project") || ""),
        "성함: " + (fd.get("name") || ""),
        "연락처: " + (fd.get("contact") || ""),
        "관심 주택 유형: " + (fd.get("type") || ""),
        "요청 자료: " + docs
      ].join("\n");
      location.href = "mailto:socratang@gmail.com?subject=" +
        encodeURIComponent("[homebooza] " + (form.getAttribute("data-project") || "분양") + " 자료·상담 신청") +
        "&body=" + encodeURIComponent(body);
    });
  }

  /* ---------- Share buttons (SNS 홍보 시스템) ---------- */
  // 카카오톡 공유: Kakao Developers(https://developers.kakao.com)에서 발급한
  // JavaScript 키를 여기에 넣으면 카카오 SDK 공유가 동작한다.
  // 비어 있는 동안에는 링크 복사로 대체하고 안내 토스트를 띄운다.
  var KAKAO_JS_KEY = "f00ded57626604cc27da2747eaf39616";
  var KAKAO_SDK_URL = "https://t1.kakaocdn.net/kakao_js_sdk/2.7.2/kakao.min.js";

  var shareBoxes = [].slice.call(document.querySelectorAll(".pd-share"));
  if (shareBoxes.length) {
    var toast = document.createElement("div");
    toast.className = "pd-toast";
    toast.setAttribute("role", "status");
    document.body.appendChild(toast);
    var toastTimer = null;
    function showToast(msg) {
      toast.textContent = msg;
      toast.classList.add("show");
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 2800);
    }
    function copyText(text, msg) {
      function done() { showToast(msg); }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { legacyCopy(text, done); });
      } else {
        legacyCopy(text, done);
      }
    }
    function legacyCopy(text, done) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch (e) { /* 복사 실패 시에도 안내 */ }
      document.body.removeChild(ta);
      done();
    }
    function metaContent(sel) {
      var el = document.querySelector(sel);
      return el ? (el.getAttribute("content") || "") : "";
    }
    var kakaoLoading = null;
    function loadKakao(cb) {
      if (window.Kakao) { cb(); return; }
      if (kakaoLoading) { kakaoLoading.push(cb); return; }
      kakaoLoading = [cb];
      var s = document.createElement("script");
      s.src = KAKAO_SDK_URL;
      s.onload = function () {
        var cbs = kakaoLoading; kakaoLoading = null;
        cbs.forEach(function (f) { f(); });
      };
      s.onerror = function () { kakaoLoading = null; cb(); };
      document.head.appendChild(s);
    }
    function kakaoShare(box) {
      var url = box.getAttribute("data-canonical") || location.href;
      if (!KAKAO_JS_KEY) {
        copyText(url, "링크가 복사됐어요. 카카오톡에 붙여넣어 공유하세요");
        return;
      }
      loadKakao(function () {
        try {
          if (!window.Kakao) throw new Error("no sdk");
          if (!window.Kakao.isInitialized()) window.Kakao.init(KAKAO_JS_KEY);
          window.Kakao.Share.sendDefault({
            objectType: "feed",
            content: {
              title: box.getAttribute("data-title") || document.title,
              description: metaContent('meta[property="og:description"]'),
              imageUrl: metaContent('meta[property="og:image"]'),
              link: { mobileWebUrl: url, webUrl: url }
            },
            buttons: [{
              title: "상세정보 보기",
              link: { mobileWebUrl: url, webUrl: url }
            }]
          });
        } catch (e) {
          copyText(url, "링크가 복사됐어요. 카카오톡에 붙여넣어 공유하세요");
        }
      });
    }
    shareBoxes.forEach(function (box) {
      var url = box.getAttribute("data-canonical") || location.href;
      var nativeBtn = box.querySelector('[data-share="native"]');
      if (nativeBtn && !navigator.share) nativeBtn.style.display = "none";
      box.addEventListener("click", function (e) {
        var t = e.target;
        var btn = (t && t.closest) ? t.closest("[data-share]") : null;
        if (!btn || !box.contains(btn)) return;
        var kind = btn.getAttribute("data-share");
        if (kind === "copy") {
          copyText(url, "링크가 복사됐어요.");
        } else if (kind === "native") {
          if (navigator.share) {
            navigator.share({
              title: box.getAttribute("data-title") || document.title,
              url: url
            }).catch(function () { /* 사용자가 취소한 경우 */ });
          }
        } else if (kind === "kakao") {
          kakaoShare(box);
        }
      });
    });
  }
})();
