/* ============================================================
   Mikveh Spa — services.js
   Fuente única de datos del catálogo.

   HOY: lee data/services.json (archivo temporal).
   MAÑANA: cuando la app interna de administración de servicios
   esté lista, este es el ÚNICO lugar que hay que tocar — cambiar
   el fetch() de abajo por la llamada a la API real. El resto del
   sitio (carrusel + select del formulario) sigue funcionando igual
   porque ambos consumen la forma de datos que devuelve `cargar()`.
   ============================================================ */

const MikvehServicios = (() => {
  let cachePromise = null;

  function cargar() {
    if (!cachePromise) {
      cachePromise = fetch("data/services.json").then((res) => {
        if (!res.ok) throw new Error("No se pudieron cargar los servicios");
        return res.json();
      });
    }
    return cachePromise;
  }

  return { cargar };
})();
