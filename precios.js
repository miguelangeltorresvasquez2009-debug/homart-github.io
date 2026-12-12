/* precios.js — HOMART
   ============================================================
   AQUÍ CAMBIAS TUS PRECIOS. Solo edita los números.
   Los precios que hay ahora son DE EJEMPLO.
   El cotizador de la página de Contacto lee este archivo.
   ============================================================ */
window.HOMART_PRECIOS = {
  moneda: 'S/',

  // Precio base de cada tipo de página (los nombres deben ser idénticos a los de la web)
  tipos: {
    'Páginas educativas':    30,
    'Páginas universitarias': 40,
    'Páginas empresariales': 60,
    'Páginas informativas':  35,
    'Páginas personalizadas': 80
  },

  // Tipos cuyo precio se muestra como "desde" (el valor final se conversa por WhatsApp)
  tiposDesde: ['Páginas personalizadas'],

  // Costo del tipo de envío
  envios: {
    'Archivo comprimido': 0,
    'Link temporal + archivo comprimido permanente': 15
  },

  // Extras
  extras: {
    seccion: 8,    // por cada sección extra
    video:   12,   // por cada video
    rapida:  20    // entrega rápida (cargo único)
  },

  // Cuántas secciones ya incluye cada página (solo informativo)
  seccionesIncluidas: 4
};
