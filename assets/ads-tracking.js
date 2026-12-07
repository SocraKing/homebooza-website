/* ============================================================
   HOMEBOOZA — Google Ads 전환 추적 (gtag.js)
   ------------------------------------------------------------
   ▶ 설정은 아래 CONFIG 한 곳에서만 합니다.
   ▶ GOOGLE_ADS_ID: 구글 애즈 전환 태그 ID (AW-로 시작하는 값)
     ※ 구글 애즈 "고객 ID"(411-171-8170)와는 다른 값입니다.
       Google Ads → 도구(Tools) → 전환(Conversions)에서 전환
       액션을 만들면 태그 설치 안내에서 AW- ID와 라벨을 줍니다.
   ▶ 라벨 3개: 전환 액션별 Conversion Label
   ▶ ID가 비어 있거나 AW- 형식이 아니면 이 스크립트는 아무것도
     하지 않습니다. 페이지·폼·mailto 동작에 영향이 없습니다.
   ============================================================ */
(function () {
  'use strict';

  var CONFIG = {
    GOOGLE_ADS_ID: 'AW-752706557',              // 구글 애즈 전환 태그 ID (계정 411-171-8170, 2026-12-07 발급)
    VALUATION_LABEL: 'I5E7CM_nqccdEP3H9eYC',    // Website - Valuation Form Submit
    PHONE_LABEL: 'sFaaCInsq8cdEP3H9eYC',        // Website - Phone Click
    EMAIL_LABEL: 'DUm_CML1q8cdEP3H9eYC'         // Website - Email Click
  };

  try {
    if (!/^AW-\d+$/.test(CONFIG.GOOGLE_ADS_ID)) return; // 미설정 시 비활성

    // gtag.js 로드 + 기본 설정
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(CONFIG.GOOGLE_ADS_ID);
    document.head.appendChild(s);

    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', CONFIG.GOOGLE_ADS_ID);

    function fireConversion(label) {
      try {
        if (label && typeof window.gtag === 'function') {
          window.gtag('event', 'conversion', {
            'send_to': CONFIG.GOOGLE_ADS_ID + '/' + label
          });
        }
      } catch (e) { /* 추적 실패가 페이지 동작을 막지 않도록 무시 */ }
    }

    // 전화 걸기·이메일 문의 링크 클릭 (이벤트 위임 — 나중에 생기는 링크도 포함)
    document.addEventListener('click', function (e) {
      var t = e.target;
      var a = (t && t.closest) ? t.closest('a[href^="tel:"], a[href^="mailto:"]') : null;
      if (!a) return;
      var href = a.getAttribute('href') || '';
      if (href.indexOf('tel:') === 0) fireConversion(CONFIG.PHONE_LABEL);
      else if (href.indexOf('mailto:') === 0) fireConversion(CONFIG.EMAIL_LABEL);
    }, true);

    // 무료 홈 밸류에이션 폼 제출 (index.html #valuationForm)
    function bindValuation() {
      var form = document.getElementById('valuationForm');
      if (form) {
        form.addEventListener('submit', function () {
          fireConversion(CONFIG.VALUATION_LABEL);
        });
      }
    }
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', bindValuation);
    } else {
      bindValuation();
    }
  } catch (e) { /* 무시 — 추적 코드는 어떤 경우에도 페이지 동작을 방해하지 않음 */ }
})();
