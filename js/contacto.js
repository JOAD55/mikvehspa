/* ============================================================
   Mikveh Spa — contacto.js
   Select "Servicio de interés" + preselección desde el catálogo
   + validación básica del formulario (sin backend por ahora).
   ============================================================ */

(function () {
  const form = document.getElementById("formReserva");
  const selectServicio = document.getElementById("servicio");
  const estado = document.getElementById("formEstado");

  if (!form) return;

  let listo = false;
  let pendienteId = null;

  function poblarSelect(servicios) {
    const porCategoria = servicios.reduce((acc, s) => {
      if (!acc[s.categoriaLabel]) acc[s.categoriaLabel] = [];
      acc[s.categoriaLabel].push(s);
      return acc;
    }, {});

    const optgroups = Object.entries(porCategoria)
      .map(
        ([categoria, items]) => `
        <optgroup label="${categoria}">
          ${items.map((s) => `<option value="${s.id}">${s.nombre}</option>`).join("")}
        </optgroup>`
      )
      .join("");

    selectServicio.insertAdjacentHTML("beforeend", optgroups);
    listo = true;

    if (pendienteId) {
      aplicarPreseleccion(pendienteId);
      pendienteId = null;
    }
  }

  function aplicarPreseleccion(id) {
    selectServicio.value = id;
    selectServicio.dispatchEvent(new Event("change"));

    document.getElementById("contacto").scrollIntoView({ behavior: "smooth", block: "start" });

    const campo = selectServicio.closest(".form__field");
    campo.classList.remove("is-invalid");
    campo.classList.add("form__field--highlight");
    window.setTimeout(() => campo.classList.remove("form__field--highlight"), 1600);
    selectServicio.focus({ preventScroll: true });
  }

  // Punto de enganche que usa el carrusel del catálogo al pulsar "Reservar".
  window.mikvehPreseleccionarServicio = function (id) {
    if (listo) aplicarPreseleccion(id);
    else pendienteId = id;
  };

  MikvehServicios.cargar().then(poblarSelect);

  function marcarInvalido(campo, invalido) {
    campo.classList.toggle("is-invalid", invalido);
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const requeridos = ["nombre", "telefono", "email", "servicio"];
    let esValido = true;

    requeridos.forEach((nombreCampo) => {
      const input = form.elements[nombreCampo];
      const campo = input.closest(".form__field");
      const ok = input.value.trim() !== "";
      marcarInvalido(campo, !ok);
      if (!ok) esValido = false;
    });

    if (!esValido) {
      estado.textContent = "Revisa los campos marcados antes de continuar.";
      estado.className = "form__estado is-error";
      return;
    }

    // Sin backend todavía: se simula el envío de la solicitud.
    estado.textContent = "¡Gracias! Recibimos tu solicitud, te contactaremos pronto para confirmar tu cita.";
    estado.className = "form__estado is-success";
    form.reset();
  });
})();
