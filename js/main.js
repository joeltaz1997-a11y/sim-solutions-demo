/* ==========================================================================
   Sim Solutions — main.js
   JavaScript vanilla (sin jQuery, sin frameworks).
   Funcionalidades:
     1. Menú móvil (toggle hamburguesa + overlay + cierre con Escape)
     2. Header sticky con estado al hacer scroll
     3. Animaciones on-scroll (IntersectionObserver, reemplazo de AOS)
     4. Contadores animados (odómetro simple)
     5. Botón "volver arriba"
     6. Año dinámico del footer
     7. Validación básica de formularios
     8. Sistema de íconos SVG (reemplaza el icon-font Material Icons)
   Comentarios en español.
   ========================================================================== */

(function () {
    'use strict';

    /* Ejecuta una función cuando el DOM está listo. */
    function alCargar(fn) {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', fn);
        } else {
            fn();
        }
    }

    /* ======================================================================
       0. SISTEMA DE ÍCONOS SVG
       Tras eliminar el icon-font Material Icons, los íconos se declaran en el
       HTML como <span class="icon" data-icon="NOMBRE"></span>. Aquí definimos
       un set lineal coherente (viewBox 0 0 24 24, currentColor, trazo 1.75) e
       inyectamos el SVG correspondiente en cada [data-icon] al cargar el DOM.

       Convención de estilo:
         - Línea moderna: fill="none" stroke="currentColor" stroke-width="1.75"
           con uniones y extremos redondeados.
         - Excepción "star": estrella RELLENA (fill="currentColor") para ratings.
         - Todos heredan tamaño y color del contexto (font-size / color).
       ====================================================================== */

    /* Atributos comunes del trazo lineal (se interpolan en cada SVG). */
    var TRAZO = 'fill="none" stroke="currentColor" stroke-width="1.75" ' +
                'stroke-linecap="round" stroke-linejoin="round"';

    /* Envuelve el contenido interno en un <svg> 24x24 listo para inyectar. */
    function svg(interno, relleno) {
        var pres = relleno
            ? 'fill="currentColor"'
            : TRAZO;
        return '<svg viewBox="0 0 24 24" ' + pres +
               ' aria-hidden="true" focusable="false" role="img">' +
               interno + '</svg>';
    }

    /* Diccionario de íconos. Clave = valor de data-icon en el HTML. */
    var ICONOS = {
        /* --- Asientos / cabina --- */
        'airline_seat_recline_normal': svg('<circle cx="9" cy="4.5" r="2"/><path d="M7 8h3a2 2 0 0 1 2 2v4h4"/><path d="M7 8v7l-1.5 5"/><path d="M16 20l-1-3"/>'),
        'event_seat': svg('<path d="M6 18v-2h9v2"/><path d="M5 16l1-6a2 2 0 0 1 2-1.6h5A2 2 0 0 1 15 10l1 6"/><path d="M18 11v5"/><path d="M3 20h2"/><path d="M16 20h2"/>'),

        /* --- Aviación --- */
        'airlines': svg('<path d="M12 3c1.2 0 1.8 1.4 1.8 4.2L21 12v2l-7.2-1.6V17l2.2 1.4V20L12 19l-4 1.4V18.4L10.2 17v-4.6L3 14v-2l7.2-4.8C10.2 4.4 10.8 3 12 3Z"/>'),
        'flight': svg('<path d="M21 16v-2l-8-5V4.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V18l-2 1.5V21l3.5-1L15 21v-1.5L13 18v-4.5L21 16Z"/>'),
        'flight_takeoff': svg('<path d="M3 20h18"/><path d="M5.5 14.5l3 .8 6.4 1.7a1.6 1.6 0 0 0 .9-3.1l-3.1-1.1-2-6.3-1.9-.5.9 5.2-3.3-.9-1-2.2-1.4-.4.7 3.2-.7 2.8 2.5.5Z"/>'),
        'toys': svg('<circle cx="12" cy="12" r="2"/><path d="M12 10V4M12 14v6M14 12h6M10 12H4"/><path d="M12 10c2-2 4-3 6-2M12 14c-2 2-4 3-6 2"/>'),

        /* --- Comunicación --- */
        'alternate_email': svg('<path d="M18 8.5A6 6 0 1 0 18 16"/><circle cx="12" cy="12" r="3"/><path d="M15 9v4a2.5 2.5 0 0 0 5 0v-1a8.5 8.5 0 1 0-3 6.5"/>'),
        'call': svg('<path d="M6.5 4h-2A1.5 1.5 0 0 0 3 5.6 16 16 0 0 0 18.4 21a1.5 1.5 0 0 0 1.6-1.5v-2a1.2 1.2 0 0 0-1-1.2l-2.6-.5a1.2 1.2 0 0 0-1.2.5l-.8 1a12 12 0 0 1-5.4-5.4l1-.8a1.2 1.2 0 0 0 .5-1.2L9.7 6a1.2 1.2 0 0 0-1.2-1Z"/>'),
        'mail': svg('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 5.5L20 7"/>'),
        'support_agent': svg('<path d="M5 12a7 7 0 0 1 14 0"/><rect x="3" y="12" width="3.5" height="6" rx="1.5"/><rect x="17.5" y="12" width="3.5" height="6" rx="1.5"/><path d="M19 18v.5a3 3 0 0 1-3 3h-3"/>'),

        /* --- Acciones / sistema --- */
        'arrow_upward': svg('<path d="M12 19V5"/><path d="m6 11 6-6 6 6"/>'),
        'attach_money': svg('<path d="M12 3v18"/><path d="M16 7.5A3 3 0 0 0 13 5h-2a3 3 0 0 0 0 6h2a3 3 0 0 1 0 6h-2a3 3 0 0 1-3-2.5"/>'),
        'build': svg('<path d="M14.5 6.5a3.5 3.5 0 0 1-4.6 4.6L5 16v3h3l4.9-4.9a3.5 3.5 0 0 0 4.6-4.6l-2.2 2.2-2.1-.6-.6-2.1 2.2-2.2a3.5 3.5 0 0 0-.3 0Z"/>'),
        'cached': svg('<path d="M4 12a8 8 0 0 1 13.7-5.6L20 8"/><path d="M20 4v4h-4"/><path d="M20 12a8 8 0 0 1-13.7 5.6L4 16"/><path d="M4 20v-4h4"/>'),
        'calendar_month': svg('<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 9.5h17"/><path d="M8 3.5v3M16 3.5v3"/><path d="M7.5 13h2M11 13h2M14.5 13h2M7.5 16.5h2M11 16.5h2"/>'),
        'dashboard': svg('<rect x="3.5" y="3.5" width="7" height="8.5" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="5" rx="1.5"/><rect x="13.5" y="11.5" width="7" height="9" rx="1.5"/><rect x="3.5" y="15" width="7" height="5.5" rx="1.5"/>'),
        'done_all': svg('<path d="m2 13 4 4 8-9"/><path d="m10 14 1 1 9-10"/>'),
        'home_repair_service': svg('<rect x="3" y="8.5" width="18" height="11" rx="2"/><path d="M3 13h18"/><path d="M8.5 8.5V6.5A1.5 1.5 0 0 1 10 5h4a1.5 1.5 0 0 1 1.5 1.5v2"/><path d="M10.5 13v1.5h3V13"/>'),
        'hub': svg('<circle cx="12" cy="5" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="19" cy="18" r="2"/><circle cx="12" cy="13" r="2.5"/><path d="M12 7v3.5M10.3 14.7 6.5 16.7M13.7 14.7l3.8 2"/>'),
        'settings': svg('<circle cx="12" cy="12" r="3"/><path d="M12 2.5l1 2.4 2.6-.6 1.3 2.3 2.5.5-.3 2.6 2 1.7-1.4 2.2 1 2.4-2.4 1-.2 2.6-2.6-.2-1.6 2.1-2.3-1.1-2.3 1.1-1.6-2.1-2.6.2-.2-2.6-2.4-1 1-2.4-1.4-2.2 2-1.7-.3-2.6 2.5-.5L8 4.3l2.6.6Z"/>'),
        'tune': svg('<path d="M4 7h9M17 7h3"/><path d="M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),

        /* --- Dispositivos / pantallas --- */
        'desktop_windows': svg('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M9 20h6M12 16v4"/>'),
        'laptop_mac': svg('<rect x="5" y="5" width="14" height="10" rx="1.5"/><path d="M3 18.5h18"/><path d="M10.5 18.5h3"/>'),
        'monitor': svg('<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>'),
        'tablet_android': svg('<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M10.5 18h3"/>'),
        'smart_display': svg('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9.5 5 2.5-5 2.5Z"/>'),

        /* --- Ciencia / ingeniería --- */
        'eco': svg('<path d="M5 19c0-7 5-11 14-11 0 9-4 13-11 13-2 0-3-1-3-2Z"/><path d="M8 16c2-3.5 4.5-5.5 8-7"/>'),
        'memory': svg('<rect x="7" y="7" width="10" height="10" rx="1.5"/><rect x="10" y="10" width="4" height="4" rx="0.5"/><path d="M9 3v2M12 3v2M15 3v2M9 19v2M12 19v2M15 19v2M3 9h2M3 12h2M3 15h2M19 9h2M19 12h2M19 15h2"/>'),
        'precision_manufacturing': svg('<path d="M4 20h9"/><rect x="3.5" y="17" width="6" height="3" rx="1"/><path d="M6.5 17V9l6-2.5"/><circle cx="6.5" cy="6" r="2"/><path d="m11.5 6.5 4.5 1.5 1.5-2.5 2.5 1.5-2.5 4-4.5-1.5"/>'),
        'speed': svg('<path d="M4 18a8 8 0 1 1 16 0"/><path d="M12 14l4-4"/><circle cx="12" cy="14" r="1.2" fill="currentColor" stroke="none"/>'),
        'straighten': svg('<rect x="2.5" y="7.5" width="19" height="9" rx="1.5"/><path d="M7 7.5v3M11 7.5v4M15 7.5v3M19 7.5v4"/>'),

        /* --- Mundo / mapa / educación --- */
        'map': svg('<path d="m3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2Z"/><path d="M9 4v16M15 6v16"/>'),
        'public': svg('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17"/><path d="M12 3.5c2.5 2.3 2.5 14.7 0 17M12 3.5c-2.5 2.3-2.5 14.7 0 17"/>'),
        'school': svg('<path d="m12 4 9 4-9 4-9-4 9-4Z"/><path d="M6 10v4.5c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5V10"/><path d="M21 8v5"/>'),

        /* --- Calidad / confianza --- */
        'star': svg('<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 17.9 6.8 20.6l1-5.8-4.3-4.1 5.9-.9L12 3.5Z"/>', true),
        'verified': svg('<path d="m12 3 2.2 1.6 2.7-.2 1 2.5 2.3 1.4-.7 2.6.9 2.6-2.1 1.6-.5 2.7-2.7.3L13.6 21 12 19.4 10.4 21l-1.8-1.6-2.7-.3-.5-2.7-2.1-1.6.9-2.6-.7-2.6 2.3-1.4 1-2.5 2.7.2L12 3Z"/><path d="m9 12 2 2 4-4"/>'),
        'workspace_premium': svg('<circle cx="12" cy="9" r="5.5"/><path d="m9 13.5-1.5 7L12 18l4.5 2.5-1.5-7"/><path d="m12 6 1 2 2 .3-1.5 1.4.4 2-1.9-1-1.9 1 .4-2L9 8.3l2-.3Z"/>'),

        /* --- Interacción / visibilidad --- */
        'touch_app': svg('<path d="M9 11V6a1.75 1.75 0 0 1 3.5 0v5"/><path d="M12.5 11v-1.5a1.5 1.5 0 0 1 3 0V12"/><path d="M15.5 11.5a1.5 1.5 0 0 1 3 0V15a5 5 0 0 1-5 5h-1.4a4 4 0 0 1-3-1.3L6 16l.6-.7a1.6 1.6 0 0 1 2.1-.3L9 15.2V11"/><path d="M5.5 7.5a3.5 3.5 0 1 1 6 0"/>'),
        'visibility': svg('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>'),

        /* --- Juego / multimedia --- */
        'sports_esports': svg('<path d="M7 8h10a4.5 4.5 0 0 1 4.4 5.4l-.6 3a2.4 2.4 0 0 1-4.3 1L14.5 15h-5L7.5 17.4a2.4 2.4 0 0 1-4.3-1l-.6-3A4.5 4.5 0 0 1 7 8Z"/><path d="M7.5 10.5v3M6 12h3"/><circle cx="16" cy="11" r="0.8" fill="currentColor" stroke="none"/><circle cx="17.5" cy="13" r="0.8" fill="currentColor" stroke="none"/>'),
        'photo_camera': svg('<rect x="2.5" y="7" width="19" height="12.5" rx="2.5"/><path d="M8.5 7l1.2-2h4.6l1.2 2"/><circle cx="12" cy="13" r="3.2"/>'),

        /* --- Redes sociales --- */
        'facebook': svg('<path d="M14 8.5V6.8c0-.8.4-1.3 1.4-1.3H17V3h-2.4C12 3 11 4.4 11 6.6v1.9H9v2.6h2V21h3v-9.9h2.3l.4-2.6H14Z"/>', true)
    };

    /* Ícono de respaldo (nunca dejar el span vacío). */
    var ICONOS_FALLBACK = svg('<circle cx="12" cy="12" r="8"/><path d="m9 12 2 2 4-4"/>');

    /* Inyecta el SVG correspondiente en cada elemento con [data-icon]. */
    function inicializarIconos() {
        var nodos = document.querySelectorAll('[data-icon]');
        nodos.forEach(function (el) {
            var nombre = el.getAttribute('data-icon');
            el.innerHTML = ICONOS[nombre] || ICONOS_FALLBACK;
            // Mantener el carácter decorativo: el SVG no debe leerse.
            if (!el.hasAttribute('aria-hidden')) {
                el.setAttribute('aria-hidden', 'true');
            }
        });
    }

    alCargar(function () {
        inicializarIconos();
        inicializarMenuMovil();
        inicializarHeaderScroll();
        inicializarAnimacionesScroll();
        inicializarContadores();
        inicializarScrollTop();
        inicializarAnioFooter();
        inicializarFormularios();
        inicializarNewsletter();
        inicializarTilt();
    });

    /* ======================================================================
       1. MENÚ MÓVIL
       El navbar lleva la clase .menu-abierto cuando el panel está visible.
       El botón hamburguesa tiene [data-toggle-menu]; el panel es .navbar.
       ====================================================================== */
    function inicializarMenuMovil() {
        var navbar = document.querySelector('.navbar');
        var boton = document.querySelector('[data-toggle-menu]');
        if (!navbar || !boton) return;

        var overlay = document.querySelector('.menu-overlay');

        function abrir() {
            navbar.classList.add('menu-abierto');
            document.body.classList.add('menu-abierto');
            document.body.style.overflow = 'hidden'; // evita scroll del fondo
            boton.setAttribute('aria-expanded', 'true');
        }

        function cerrar() {
            navbar.classList.remove('menu-abierto');
            document.body.classList.remove('menu-abierto');
            document.body.style.overflow = '';
            boton.setAttribute('aria-expanded', 'false');
        }

        function alternar() {
            if (navbar.classList.contains('menu-abierto')) {
                cerrar();
            } else {
                abrir();
            }
        }

        boton.addEventListener('click', alternar);

        // Cerrar al pulsar el overlay oscuro
        if (overlay) {
            overlay.addEventListener('click', cerrar);
        }

        // Cerrar al pulsar un enlace de navegación (no los que abren submenús)
        navbar.querySelectorAll('.navbar__menu a').forEach(function (enlace) {
            enlace.addEventListener('click', function () {
                // Solo cerramos en vista móvil (panel deslizante activo)
                if (window.matchMedia('(max-width: 991px)').matches) {
                    cerrar();
                }
            });
        });

        // Cerrar con la tecla Escape
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && navbar.classList.contains('menu-abierto')) {
                cerrar();
            }
        });

        // Si se redimensiona a desktop, asegurar el estado limpio
        window.addEventListener('resize', function () {
            if (window.innerWidth > 991 && navbar.classList.contains('menu-abierto')) {
                cerrar();
            }
        });
    }

    /* ======================================================================
       2. HEADER STICKY — añade .is-scrolled tras desplazar un poco
       ====================================================================== */
    function inicializarHeaderScroll() {
        var navbar = document.querySelector('.navbar');
        if (!navbar) return;

        var ultimoEstado = false;

        function actualizar() {
            var desplazado = window.scrollY > 20;
            if (desplazado !== ultimoEstado) {
                navbar.classList.toggle('is-scrolled', desplazado);
                ultimoEstado = desplazado;
            }
        }

        actualizar();
        // requestAnimationFrame para no saturar el evento scroll
        var pendiente = false;
        window.addEventListener('scroll', function () {
            if (!pendiente) {
                pendiente = true;
                window.requestAnimationFrame(function () {
                    actualizar();
                    pendiente = false;
                });
            }
        }, { passive: true });
    }

    /* ======================================================================
       3. ANIMACIONES ON-SCROLL — IntersectionObserver
       Los elementos con [data-animar] reciben .es-visible al entrar en vista.
       Soporta retardo escalonado con [data-delay] (en ms).
       ====================================================================== */
    function inicializarAnimacionesScroll() {
        var elementos = document.querySelectorAll('[data-animar]');
        if (!elementos.length) return;

        // Sin soporte de IO o con movimiento reducido: mostrar todo de inmediato
        var movimientoReducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!('IntersectionObserver' in window) || movimientoReducido) {
            elementos.forEach(function (el) { el.classList.add('es-visible'); });
            return;
        }

        var observador = new IntersectionObserver(function (entradas, obs) {
            entradas.forEach(function (entrada) {
                if (entrada.isIntersecting) {
                    var el = entrada.target;
                    var delay = el.getAttribute('data-delay');
                    if (delay) {
                        el.style.setProperty('--delay-animar', delay + 'ms');
                    }
                    el.classList.add('es-visible');
                    obs.unobserve(el); // animar una sola vez
                }
            });
        }, {
            threshold: 0.12,
            rootMargin: '0px 0px -8% 0px'
        });

        elementos.forEach(function (el) { observador.observe(el); });
    }

    /* ======================================================================
       4. CONTADORES ANIMADOS — odómetro simple
       Elementos con [data-contador] cuyo valor final está en el atributo.
       Soporta sufijo opcional con [data-sufijo] (ej. "+", "%").
       ====================================================================== */
    function inicializarContadores() {
        var contadores = document.querySelectorAll('[data-contador]');
        if (!contadores.length) return;

        function animarContador(el) {
            var destino = parseFloat(el.getAttribute('data-contador')) || 0;
            var sufijo = el.getAttribute('data-sufijo') || '';
            var duracion = 1600; // ms
            var inicio = null;

            function paso(tiempo) {
                if (inicio === null) inicio = tiempo;
                var progreso = Math.min((tiempo - inicio) / duracion, 1);
                // Easing suave (easeOutCubic), sin rebote
                var eased = 1 - Math.pow(1 - progreso, 3);
                var valor = Math.round(destino * eased);
                el.textContent = valor.toLocaleString('en-US') + sufijo;
                if (progreso < 1) {
                    window.requestAnimationFrame(paso);
                }
            }
            window.requestAnimationFrame(paso);
        }

        if (!('IntersectionObserver' in window)) {
            contadores.forEach(animarContador);
            return;
        }

        var observador = new IntersectionObserver(function (entradas, obs) {
            entradas.forEach(function (entrada) {
                if (entrada.isIntersecting) {
                    animarContador(entrada.target);
                    obs.unobserve(entrada.target);
                }
            });
        }, { threshold: 0.5 });

        contadores.forEach(function (el) { observador.observe(el); });
    }

    /* ======================================================================
       5. SCROLL-TO-TOP — muestra el botón tras bajar y vuelve arriba
       ====================================================================== */
    function inicializarScrollTop() {
        var boton = document.querySelector('.scroll-top');
        if (!boton) return;

        function actualizar() {
            boton.classList.toggle('is-visible', window.scrollY > 500);
        }
        actualizar();
        window.addEventListener('scroll', actualizar, { passive: true });

        boton.addEventListener('click', function (e) {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    /* ======================================================================
       6. AÑO DINÁMICO DEL FOOTER — rellena [data-anio] con el año actual
       ====================================================================== */
    function inicializarAnioFooter() {
        var anio = new Date().getFullYear();
        document.querySelectorAll('[data-anio]').forEach(function (el) {
            el.textContent = anio;
        });
    }

    /* ======================================================================
       7. VALIDACIÓN BÁSICA DE FORMULARIOS
       Cualquier <form data-validar> se valida en el cliente:
         - campos [required] no vacíos
         - type="email" con formato válido
       Marca el .form-field con .tiene-error y muestra el .form-error.
       Si todo es válido, muestra un toast y previene el envío real (demo).
       ====================================================================== */
    function inicializarFormularios() {
        var formularios = document.querySelectorAll('form[data-validar]');
        if (!formularios.length) return;

        var patronEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        function validarCampo(campo) {
            var contenedor = campo.closest('.form-field') || campo.parentElement;
            var valido = true;

            var valor = (campo.value || '').trim();

            if (campo.hasAttribute('required') && valor === '') {
                valido = false;
            } else if (campo.type === 'email' && valor !== '' && !patronEmail.test(valor)) {
                valido = false;
            }

            if (contenedor) {
                contenedor.classList.toggle('tiene-error', !valido);
            }
            return valido;
        }

        formularios.forEach(function (form) {
            // Validación en tiempo real al salir de cada campo
            form.querySelectorAll('input, textarea, select').forEach(function (campo) {
                campo.addEventListener('blur', function () { validarCampo(campo); });
                campo.addEventListener('input', function () {
                    var contenedor = campo.closest('.form-field');
                    if (contenedor && contenedor.classList.contains('tiene-error')) {
                        validarCampo(campo);
                    }
                });
            });

            form.addEventListener('submit', function (e) {
                var todosValidos = true;
                form.querySelectorAll('input, textarea, select').forEach(function (campo) {
                    if (!validarCampo(campo)) {
                        todosValidos = false;
                    }
                });

                if (!todosValidos) {
                    e.preventDefault();
                    var primerError = form.querySelector('.tiene-error input, .tiene-error textarea');
                    if (primerError) primerError.focus();
                    return;
                }

                // Demo: si no hay backend real, prevenir y mostrar confirmación
                if (form.hasAttribute('data-demo')) {
                    e.preventDefault();
                    mostrarToast(form.getAttribute('data-mensaje') || '¡Mensaje enviado correctamente!');
                    form.reset();
                }
            });
        });
    }

    /* ======================================================================
       8. NEWSLETTER (footer) — validación inline + toast
       ====================================================================== */
    function inicializarNewsletter() {
        var formularios = document.querySelectorAll('form[data-newsletter]');
        if (!formularios.length) return;

        var patronEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        formularios.forEach(function (form) {
            form.addEventListener('submit', function (e) {
                e.preventDefault();
                var input = form.querySelector('input[type="email"]');
                if (input && patronEmail.test((input.value || '').trim())) {
                    mostrarToast('¡Te has suscrito correctamente!');
                    form.reset();
                } else if (input) {
                    input.focus();
                    input.style.boxShadow = '0 0 0 3px rgba(231, 76, 60, 0.3)';
                    setTimeout(function () { input.style.boxShadow = ''; }, 1500);
                }
            });
        });
    }

    /* ======================================================================
       9. TILT SUAVE (microinteracción bento)
       Los paneles con [data-tilt] inclinan ligeramente según la posición del
       cursor (perspectiva 3D leve, estética de instrumento). Se desactiva con
       movimiento reducido o en dispositivos sin puntero fino (táctiles).
       ====================================================================== */
    function inicializarTilt() {
        var paneles = document.querySelectorAll('[data-tilt]');
        if (!paneles.length) return;

        // Respetar accesibilidad y evitar tilt en pantallas táctiles
        var movimientoReducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        var punteroFino = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
        if (movimientoReducido || !punteroFino) return;

        var MAX = 5; // grados máximos de inclinación

        paneles.forEach(function (panel) {
            panel.classList.add('tilt');
            var rafPendiente = false;

            panel.addEventListener('mousemove', function (e) {
                if (rafPendiente) return;
                rafPendiente = true;
                window.requestAnimationFrame(function () {
                    var r = panel.getBoundingClientRect();
                    var px = (e.clientX - r.left) / r.width;   // 0..1
                    var py = (e.clientY - r.top) / r.height;   // 0..1
                    var rotY = (px - 0.5) * (MAX * 2);          // giro horizontal
                    var rotX = (0.5 - py) * (MAX * 2);          // giro vertical
                    panel.style.setProperty('--rx', rotY.toFixed(2) + 'deg');
                    panel.style.setProperty('--ry', rotX.toFixed(2) + 'deg');
                    panel.classList.add('is-tilting');
                    rafPendiente = false;
                });
            });

            panel.addEventListener('mouseleave', function () {
                panel.classList.remove('is-tilting');
                panel.style.removeProperty('--rx');
                panel.style.removeProperty('--ry');
            });
        });
    }

    /* ======================================================================
       UTILIDAD: toast de confirmación reutilizable
       Crea (o reutiliza) un .form-toast y lo muestra unos segundos.
       ====================================================================== */
    var temporizadorToast = null;
    function mostrarToast(mensaje) {
        var toast = document.querySelector('.form-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.className = 'form-toast';
            toast.setAttribute('role', 'status');
            toast.setAttribute('aria-live', 'polite');
            document.body.appendChild(toast);
        }
        toast.textContent = mensaje;
        // Forzar reflujo para reiniciar la transición si se llama seguido
        void toast.offsetWidth;
        toast.classList.add('is-visible');

        if (temporizadorToast) clearTimeout(temporizadorToast);
        temporizadorToast = setTimeout(function () {
            toast.classList.remove('is-visible');
        }, 3500);
    }

})();
