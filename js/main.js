(function () {
  'use strict';

  // Formdan gelen mesajların gideceği adres — kendi adresinizle değiştirin.
  var CONTACT_EMAIL = 'info@sirketadi.com';

  // Alt bilgideki yıl
  document.getElementById('yil').textContent = new Date().getFullYear();

  // Mobil menü
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('ana-menu');

  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  }

  toggle.addEventListener('click', function () {
    setMenu(!nav.classList.contains('is-open'));
  });
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) {
      setMenu(false);
      toggle.focus();
    }
  });

  // Kaydırırken menüde etkin bölümü işaretle
  var links = Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]'));
  var sections = links
    .map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); })
    .filter(function (el) { return el && el.tagName === 'SECTION'; });

  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) {
          a.classList.toggle('is-current', a.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    sections.forEach(function (s) { observer.observe(s); });
  }

  // Proje filtreleri
  var filters = document.querySelectorAll('.filter');
  var projects = document.querySelectorAll('.project');

  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var cat = btn.dataset.filter;
      filters.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      projects.forEach(function (p) {
        p.hidden = cat !== 'tum' && p.dataset.cat !== cat;
      });
    });
  });

  // İletişim formu: doğrula, sonra kullanıcının e-posta uygulamasında hazır bir ileti aç
  var form = document.getElementById('iletisim-formu');
  var status = document.getElementById('form-durum');

  function validate(field) {
    var value = field.value.trim();
    var ok = value !== '';
    if (ok && field.type === 'email') ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    var error = document.getElementById(field.id + '-hata');
    field.setAttribute('aria-invalid', String(!ok));
    if (ok) field.removeAttribute('aria-describedby');
    else field.setAttribute('aria-describedby', error.id);
    error.hidden = ok;
    return ok;
  }

  var required = Array.prototype.slice.call(form.querySelectorAll('[required]'));
  required.forEach(function (field) {
    field.addEventListener('input', function () {
      if (field.getAttribute('aria-invalid') === 'true') validate(field);
    });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var invalid = required.filter(function (f) { return !validate(f); });
    if (invalid.length) {
      status.textContent = '';
      invalid[0].focus();
      return;
    }
    var data = new FormData(form);
    var subject = data.get('konu').trim() || 'Web sitesinden mesaj';
    var body = data.get('mesaj').trim() + '\n\n' + data.get('ad').trim() + '\n' + data.get('eposta').trim();
    window.location.href = 'mailto:' + CONTACT_EMAIL +
      '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(body);
    status.textContent = 'E-posta uygulamanız açılıyor; mesajı oradan gönderebilirsiniz.';
  });
})();
