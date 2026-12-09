// Conexión a la base de datos (Supabase) · PLATAFORMA 2027 (proyecto ctp-lms-2027).
// La plataforma 2026 (rama main, ctp-lms.vercel.app) sigue en el proyecto ctp-lms.
// La "publishable key" es segura para usar en el navegador: no da acceso
// administrativo, solo lo que las políticas de la base de datos permitan.
const SUPABASE_URL = "https://ggtktdjqlfljztabrcia.supabase.co";
const SUPABASE_KEY = "sb_publishable_mugsdQLU9PlsUG0TLrXsCw_pXEXDFxI";

const sb = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// Exámenes para estudiantes: interruptor general (cerrados por pedido del docente, 11-11-2026).
//  · false: los estudiantes no ven «Exámenes» en el menú, la página no les muestra nada y el
//    «modo examen» (js/volver-plataforma.js) queda apagado.
//  · true: ven sus exámenes publicados y, mientras tengan uno abierto, la plataforma solo les
//    muestra el examen.
const EXAMENES_ABIERTOS = true;

const INSTITUCION = {
  nombre: "CTP Mercedes Norte",
  especialidad: "Contabilidad"
};
