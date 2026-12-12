/* menu.js — menú hamburguesa accesible (JavaScript mínimo) */

// Se ejecuta de inmediato (el script va en el <head>) para evitar parpadeos:
// los estilos del menú móvil solo se activan si hay JavaScript.
document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', function () {
  var toggle = document.querySelector('.nav-toggle');
  var menu = document.getElementById('menu-principal');
  if (!toggle || !menu) return;

  function setOpen(open) {
    toggle.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('is-open', open);
  }

  // Abrir / cerrar con el botón
  toggle.addEventListener('click', function () {
    setOpen(toggle.getAttribute('aria-expanded') !== 'true');
  });

  // Cerrar con la tecla Escape (y devolver el foco al botón)
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu.classList.contains('is-open')) {
      setOpen(false);
      toggle.focus();
    }
  });

  // Cerrar al hacer clic fuera del menú
  document.addEventListener('click', function (e) {
    if (!menu.contains(e.target) && !toggle.contains(e.target)) setOpen(false);
  });

  // Cerrar al elegir un enlace
  menu.addEventListener('click', function (e) {
    if (e.target.closest('a')) setOpen(false);
  });

  // Cerrar si la pantalla pasa a tamaño escritorio
  window.matchMedia('(min-width: 768px)').addEventListener('change', function (e) {
    if (e.matches) setOpen(false);
  });
});
