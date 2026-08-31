/* ============================================================
   Mikveh Spa — catalog.js
   Carrusel de catálogo + panel de detalle sincronizado.
   ============================================================ */

(function () {
  const track = document.getElementById("carouselTrack");
  const viewport = document.getElementById("carouselViewport");
  const detalle = document.getElementById("catalogoDetalle");
  const dotsWrap = document.getElementById("carouselDots");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const filtros = document.getElementById("catalogoFiltros");

  if (!track) return;

  let todosLosServicios = [];
  let serviciosVisibles = [];
  let indiceActivo = 0;
  let categoriaActual = "todos";

  const formateaPrecio = (valor) =>
    new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 }).format(valor);

  function renderCarousel() {
    track.innerHTML = serviciosVisibles
      .map(
        (s) => `
        <li class="carousel__card" data-id="${s.id}">
          <img src="${s.imagen}" alt="${s.nombre}" loading="lazy">
          <div class="carousel__card-body">
            <span class="tag">${s.categoriaLabel}</span>
            <h3>${s.nombre}</h3>
            <p class="carousel__card-price">${formateaPrecio(s.precio)} · ${s.duracion}</p>
          </div>
        </li>`
      )
      .join("");

    dotsWrap.innerHTML = serviciosVisibles
      .map((_, i) => `<button class="dot" type="button" aria-label="Ir al servicio ${i + 1}" data-i="${i}"></button>`)
      .join("");

    track.querySelectorAll(".carousel__card").forEach((card, i) => {
      card.addEventListener("click", () => irA(i));
    });

    dotsWrap.querySelectorAll(".dot").forEach((dot) => {
      dot.addEventListener("click", () => irA(Number(dot.dataset.i)));
    });
  }

  function renderDetalle() {
    const s = serviciosVisibles[indiceActivo];
    if (!s) {
      detalle.innerHTML = "<p>No hay servicios en esta categoría por ahora.</p>";
      return;
    }

    detalle.classList.add("is-updating");
    window.setTimeout(() => {
      detalle.innerHTML = `
        <span class="tag">${s.categoriaLabel}</span>
        <h3>${s.nombre}</h3>
        <p class="catalogo__detalle-desc">${s.descripcion}</p>
        <div class="catalogo__detalle-meta">
          <span><i class="fa-regular fa-clock" aria-hidden="true"></i> ${s.duracion}</span>
          <span>${formateaPrecio(s.precio)}</span>
        </div>
        <button class="btn btn--primary" id="btnReservarServicio" type="button">Reservar este servicio</button>
      `;
      document.getElementById("btnReservarServicio").addEventListener("click", () => reservar(s));
      detalle.classList.remove("is-updating");
    }, 140);
  }

  function reservar(servicio) {
    if (typeof window.mikvehPreseleccionarServicio === "function") {
      window.mikvehPreseleccionarServicio(servicio.id);
    } else {
      window.location.hash = "contacto";
    }
  }

  function actualizarUI() {
    track.style.transform = `translateX(-${indiceActivo * 100}%)`;

    dotsWrap.querySelectorAll(".dot").forEach((dot, i) => {
      dot.classList.toggle("is-active", i === indiceActivo);
    });

    prevBtn.disabled = indiceActivo === 0;
    nextBtn.disabled = indiceActivo === serviciosVisibles.length - 1;

    renderDetalle();
  }

  function irA(i) {
    indiceActivo = Math.max(0, Math.min(i, serviciosVisibles.length - 1));
    actualizarUI();
  }

  function aplicarFiltro(categoria) {
    categoriaActual = categoria;
    serviciosVisibles =
      categoria === "todos" ? todosLosServicios : todosLosServicios.filter((s) => s.categoria === categoria);
    indiceActivo = 0;
    renderCarousel();
    actualizarUI();

    filtros.querySelectorAll(".filtro").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.categoria === categoria);
    });
  }

  prevBtn.addEventListener("click", () => irA(indiceActivo - 1));
  nextBtn.addEventListener("click", () => irA(indiceActivo + 1));

  filtros.addEventListener("click", (e) => {
    const btn = e.target.closest(".filtro");
    if (btn) aplicarFiltro(btn.dataset.categoria);
  });

  viewport.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") irA(indiceActivo + 1);
    if (e.key === "ArrowLeft") irA(indiceActivo - 1);
  });

  // Arrastre / swipe táctil y de mouse
  let arrastreInicioX = null;

  viewport.addEventListener("pointerdown", (e) => {
    arrastreInicioX = e.clientX;
  });

  viewport.addEventListener("pointerup", (e) => {
    if (arrastreInicioX === null) return;
    const delta = e.clientX - arrastreInicioX;
    arrastreInicioX = null;
    if (Math.abs(delta) < 40) return;
    if (delta < 0) irA(indiceActivo + 1);
    else irA(indiceActivo - 1);
  });

  MikvehServicios.cargar()
    .then((servicios) => {
      todosLosServicios = servicios;
      aplicarFiltro("todos");
    })
    .catch(() => {
      track.innerHTML = "";
      detalle.innerHTML = "<p>No se pudo cargar el catálogo en este momento.</p>";
    });
})();
