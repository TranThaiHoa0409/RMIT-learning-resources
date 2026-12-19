// BizBoard UI - drawer behaviour (phone) and tabs.
// No libraries. Works by opening the HTML file directly.
(function () {
  var sidebar = document.getElementById('sidebar');
  var scrim = document.getElementById('scrim');
  var menuBtn = document.getElementById('menu-btn');
  var closeBtn = document.getElementById('close-btn');
  if (!sidebar || !menuBtn) return;

  function openDrawer() {
    sidebar.classList.add('is-open');
    scrim.classList.add('is-open');
    menuBtn.setAttribute('aria-expanded', 'true');
    var first = sidebar.querySelector('a');
    if (first) first.focus();
  }
  function closeDrawer() {
    sidebar.classList.remove('is-open');
    scrim.classList.remove('is-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.focus();
  }

  menuBtn.addEventListener('click', openDrawer);
  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
  scrim.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && sidebar.classList.contains('is-open')) closeDrawer();
  });

  // Tabs (Trend / Compare periods): only switches the selected look here.
  document.querySelectorAll('[role="tablist"]').forEach(function (list) {
    list.addEventListener('click', function (e) {
      var tab = e.target.closest('[role="tab"]');
      if (!tab) return;
      list.querySelectorAll('[role="tab"]').forEach(function (t) {
        t.setAttribute('aria-selected', t === tab ? 'true' : 'false');
      });
    });
  });
})();
