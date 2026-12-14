// nginx.org home page. A few small helpers, no dependencies.
// The page still works without this file: all code examples are shown at once,
// and the theme follows the system setting.

// ---------- Theme ----------

// The theme chosen with the switch: 'light', 'dark', or null if never chosen.
function savedTheme() {
  try {
    var theme = localStorage.getItem('theme');
    return theme === 'light' || theme === 'dark' ? theme : null;
  } catch (error) {
    return null; // storage is blocked
  }
}

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem('theme', theme);
  } catch (error) {
    // storage is blocked: the choice lasts until the page is closed
  }
}

function systemTheme() {
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

// Apply a saved choice right away, before the page is drawn.
if (savedTheme()) {
  setTheme(savedTheme());
}

// ---------- Tabs and copy buttons ----------

// Tabs: show the panel whose id matches the selected radio button.
function showPanel(radio) {
  var panels = radio.closest('.tabs').querySelectorAll('.tab-panel');
  panels.forEach(function (panel) {
    panel.hidden = panel.id !== radio.value;
  });
}

// Copy: put the code from the same panel on the clipboard.
function copyCode(button) {
  var code = button.parentNode.querySelector('code').textContent;
  navigator.clipboard.writeText(code).then(function () {
    button.textContent = 'Copied';
    setTimeout(function () {
      button.textContent = 'Copy';
    }, 2000);
  });
}

// ---------- Set up the page once it has loaded ----------

document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('.tab-list input').forEach(function (radio) {
    radio.addEventListener('change', function () {
      showPanel(radio);
    });
    if (radio.checked) {
      showPanel(radio);
    }
  });

  // Copy buttons start hidden. Show them only if the browser can copy.
  if (navigator.clipboard) {
    document.querySelectorAll('.copy').forEach(function (button) {
      button.hidden = false;
      button.addEventListener('click', function () {
        copyCode(button);
      });
    });
  }

  // The theme switch starts hidden too. Select the icon of the theme in use.
  var themeSwitch = document.querySelector('.theme-switch');
  var currentTheme = savedTheme() || systemTheme();
  themeSwitch.querySelectorAll('input').forEach(function (radio) {
    radio.checked = radio.value === currentTheme;
    radio.addEventListener('change', function () {
      setTheme(radio.value);
    });
  });
  themeSwitch.hidden = false;
});
