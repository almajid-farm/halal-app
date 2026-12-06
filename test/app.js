(function () {
  'use strict';

  var LOAD_TIMEOUT_MS = 20000; // بعد هذي المدة نعرض رسالة إعادة المحاولة
  var SLOW_HINT_MS = 7000;     // بعد هذي المدة نطمّن المستخدم إن التحميل مستمر

  var frame = document.getElementById('app');
  var splash = document.getElementById('splash');
  var splashMsg = document.getElementById('splash-msg');
  var errorPanel = document.getElementById('error');
  var errorTitle = document.getElementById('error-title');
  var errorMsg = document.getElementById('error-msg');
  var retryBtn = document.getElementById('retry');
  var offlineBar = document.getElementById('offline-bar');

  var SRC = frame.getAttribute('data-src');
  var loaded = false, timeoutTimer = null, slowTimer = null;

  function clearTimers() {
    clearTimeout(timeoutTimer); clearTimeout(slowTimer);
  }

  function showError(title, msg) {
    clearTimers();
    errorTitle.textContent = title;
    errorMsg.textContent = msg;
    errorPanel.hidden = false;
    splash.classList.add('hide');
    retryBtn.focus();
  }

  function load() {
    errorPanel.hidden = true;
    splash.classList.remove('hide');
    splashMsg.textContent = 'جاري التحميل...';
    loaded = false;
    clearTimers();

    if (!navigator.onLine) {
      showError('لا يوجد اتصال بالإنترنت', 'النظام يحتاج اتصال بالإنترنت. تأكد من الشبكة ثم اضغط إعادة المحاولة.');
      return;
    }

    slowTimer = setTimeout(function () {
      if (!loaded) splashMsg.textContent = 'الاتصال بطيء، لحظات...';
    }, SLOW_HINT_MS);

    timeoutTimer = setTimeout(function () {
      if (!loaded) showError('التحميل أخذ وقت أطول من المعتاد', 'قد يكون الاتصال ضعيفاً. اضغط إعادة المحاولة.');
    }, LOAD_TIMEOUT_MS);

    frame.src = SRC;
  }

  frame.addEventListener('load', function () {
    if (!frame.getAttribute('src')) return;
    loaded = true;
    clearTimers();
    setTimeout(function () { splash.classList.add('hide'); }, 300);
  });

  retryBtn.addEventListener('click', function () {
    frame.removeAttribute('src');
    load();
  });

  function updateOnline() {
    offlineBar.hidden = navigator.onLine;
    // لو رجع النت وكانت شاشة الخطأ ظاهرة، نعيد التحميل تلقائياً
    if (navigator.onLine && !errorPanel.hidden) retryBtn.click();
  }
  window.addEventListener('online', updateOnline);
  window.addEventListener('offline', updateOnline);

  // منع فتح التطبيق داخل موقع آخر (حماية من الاحتيال بالإطارات)
  if (window.top !== window.self) {
    try { window.top.location = window.self.location.href; } catch (e) { document.body.textContent = ''; return; }
  }

  // تسجيل الـ Service Worker والتحديث التلقائي عند صدور نسخة جديدة
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').then(function (reg) {
      reg.update().catch(function () {});
    }).catch(function () {});
  }

  load();
})();
