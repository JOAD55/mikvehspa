/* ============================================================
   Mikveh Spa — contacto.js
   Select "Servicio de interés" + preselección desde el catálogo
   + validación básica + envío de la solicitud por WhatsApp (wa.me).
   ============================================================ */

(function () {
  // Número de desarrollo: sustituir por el número real de producción
  // cuando el negocio confirme cuál usar para recibir reservas.
  const WHATSAPP_NUMERO = "525613290110";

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

  const emailValido = (valor) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor);

  function construirMensajeWhatsapp(datos) {
    const lineas = [
      "Hola, me gustaría agendar una cita en Mikveh Spa.",
      "",
      `Nombre: ${datos.nombre}`,
      `Servicio de interés: ${datos.servicioNombre}`,
    ];

    if (datos.telefono) lineas.push(`Teléfono: ${datos.telefono}`);
    if (datos.email) lineas.push(`Correo: ${datos.email}`);
    if (datos.fecha) lineas.push(`Fecha preferida: ${datos.fecha}`);
    if (datos.mensaje) lineas.push(`Mensaje: ${datos.mensaje}`);

    return lineas.join("\n");
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    // Nombre y servicio son indispensables para identificar la solicitud;
    // teléfono y correo quedan a discreción de quien reserva.
    const requeridos = ["nombre", "servicio"];
    let esValido = true;

    requeridos.forEach((nombreCampo) => {
      const input = form.elements[nombreCampo];
      const campo = input.closest(".form__field");
      const ok = input.value.trim() !== "";
      marcarInvalido(campo, !ok);
      if (!ok) esValido = false;
    });

    const emailInput = form.elements.email;
    const campoEmail = emailInput.closest(".form__field");
    const emailEscrito = emailInput.value.trim();
    const emailOk = emailEscrito === "" || emailValido(emailEscrito);
    marcarInvalido(campoEmail, !emailOk);
    if (!emailOk) esValido = false;

    if (!esValido) {
      estado.textContent = "Revisa los campos marcados antes de continuar.";
      estado.className = "form__estado is-error";
      return;
    }

    const servicioTexto = selectServicio.options[selectServicio.selectedIndex]?.text || "";

    const mensaje = construirMensajeWhatsapp({
      nombre: form.elements.nombre.value.trim(),
      telefono: form.elements.telefono.value.trim(),
      email: emailEscrito,
      servicioNombre: servicioTexto,
      fecha: form.elements.fecha.value,
      mensaje: form.elements.mensaje.value.trim(),
    });

    const urlWhatsapp = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensaje)}`;
    window.open(urlWhatsapp, "_blank", "noopener");

    estado.textContent = "Te estamos redirigiendo a WhatsApp para confirmar tu solicitud.";
    estado.className = "form__estado is-success";
    form.reset();
  });
})();
