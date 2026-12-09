// Apartados de las NIA del programa de Auditoría (Duodécimo, CSE 37-2020, págs. 94-95).
// Un apartado por cada NIA que nombra el programa, de 28 minutos cada uno (lo esencial ampliado a 15 min, 09-12-2026):
// enganche 2 + lo esencial 7 + ejemplo 3 + práctica 6 + cierre 2.
// Versiones revisadas a diciembre de 2026 (IAASB). Donde el programa usa un número antiguo
// (310, 400, Declaración 5) se trabaja la norma que hoy la sustituye y se indica la equivalencia.
window.NIA_TIEMPOS = [["Enganche", 2], ["Lo esencial", 15], ["Ejemplo", 3], ["Práctica", 6], ["Cierre", 2]];
window.NIA_DATOS = [
{
  id: "210", num: "NIA 210", tit: "Acuerdo de los términos del encargo", prog: "Tema 210: términos de los trabajos de auditoría", ra: 1,
  vig: "Versión vigente: NIA 210, con modificaciones de concordancia por la NIA 220 (Revisada) y la NIA 240 (Revisada).",
  eng: "Una empresa le pide a un auditor «revisar los números» sin firmar nada. ¿Qué podría salir mal si después no están de acuerdo en qué se iba a revisar ni en quién era responsable de qué?",
  idea: "Antes de empezar, el auditor y la entidad dejan por escrito qué se va a auditar, con qué marco y quién responde por qué. Así se evitan malentendidos.",
  claves: [
    "Primero se verifican las <b>condiciones previas</b>: que el marco de información financiera (NIIF, NIIF para PYMES, NICSP) sea aceptable y que la administración acepte sus responsabilidades.",
    "La administración responde por preparar los estados financieros, por el control interno y por dar al auditor acceso a toda la información.",
    "Los términos quedan en una <b>carta de encargo</b> (o contrato): objetivo y alcance, responsabilidades de cada parte, marco aplicable y forma del informe.",
    "Si la administración pone límites al alcance que impedirían opinar, el auditor no debe aceptar el encargo.",
    "En auditorías recurrentes se valora cada año si hay que recordar o cambiar los términos."
  ],
  ej: "Comercial La Unión S.A., en Cartago, contrata a un despacho para auditar sus estados financieros 2026, preparados con NIIF para PYMES. El gerente quiere que el auditor «no revise inventarios porque eso lo vemos nosotros». El socio explica que esa limitación impediría opinar sobre los estados financieros. Se firma la carta de encargo con el alcance completo.",
  prac: [
    { q: "¿Qué documento deja por escrito el alcance y las responsabilidades de una auditoría?", o: ["El dictamen", "La carta de encargo", "El legajo permanente", "La carta de gerencia"], c: 1, fb: "La NIA 210 pide acordar los términos en una carta de encargo u otro acuerdo escrito." },
    { q: "Es una condición previa para aceptar el encargo:", o: ["Que la empresa tenga utilidades", "Que el marco de información financiera sea aceptable", "Que el auditor sea amigo del gerente", "Que no haya inventarios"], c: 1, fb: "La NIA 210 exige confirmar que el marco es aceptable y que la administración acepta sus responsabilidades." },
    { q: "¿Quién es responsable de preparar los estados financieros?", o: ["El auditor externo", "La administración de la entidad", "Hacienda", "El Colegio de Contadores"], c: 1, fb: "La preparación es responsabilidad de la administración; el auditor solo opina sobre ellos." },
    { q: "Si la gerencia prohíbe revisar una cuenta importante antes de iniciar, el auditor debe:", o: ["Aceptar y no decir nada", "Cobrar más", "No aceptar el encargo si eso le impide opinar", "Revisar a escondidas"], c: 2, fb: "Una limitación impuesta por la administración que impida opinar es motivo para no aceptar." }
  ],
  caso: { q: "Redacte dos responsabilidades de la administración y dos del auditor que deben aparecer en la carta de encargo de Comercial La Unión.", r: "Administración: preparar los estados financieros con NIIF para PYMES; mantener el control interno necesario y dar acceso a toda la información. Auditor: planificar y ejecutar la auditoría según las NIA; emitir un informe con su opinión." },
  cierre: "Sin carta de encargo no hay auditoría clara: primero se ponen de acuerdo, después se audita.",
  ticket: "¿Qué pasaría si no existiera la carta de encargo?"
},
{
  id: "220", num: "NIA 220 (Revisada)", tit: "Gestión de la calidad de una auditoría", prog: "Tema 220: control de calidad para el trabajo de auditoría", ra: 1,
  vig: "Vigente desde el 15/12/2022 (IAASB). Reemplaza el enfoque de «control de calidad» por <b>gestión de la calidad</b>. A nivel de la firma se complementa con la NIGC 1 (ISQM 1) y la NIGC 2.",
  eng: "Si un equipo de fútbol pierde por errores del portero, ¿de quién es la responsabilidad final: solo del portero o también del entrenador?",
  idea: "El <b>socio del encargo</b> es el responsable final de que cada auditoría tenga calidad: dirige, supervisa y revisa el trabajo del equipo.",
  claves: [
    "El socio responde por la calidad <b>de principio a fin</b> y debe estar suficiente y adecuadamente involucrado.",
    "Se cumplen los requisitos de ética: independencia, integridad, objetividad, competencia y confidencialidad.",
    "Antes de aceptar o continuar con un cliente, se evalúa si hay riesgos (integridad del cliente, capacidad del equipo).",
    "El equipo debe tener recursos suficientes: personas con competencia, tiempo y herramientas tecnológicas.",
    "Dirección, supervisión y revisión: el trabajo de los asistentes lo revisa alguien con más experiencia, y las consultas difíciles se documentan."
  ],
  ej: "Un despacho en San José asigna a dos asistentes recién graduados la auditoría de una cooperativa grande. El socio casi no revisa sus papeles de trabajo. En la revisión de calidad del despacho se señala que el socio no cumplió la NIA 220: no hubo supervisión suficiente ni recursos adecuados.",
  prac: [
    { q: "Según la NIA 220 (Revisada), el responsable final de la calidad del encargo es:", o: ["El asistente más nuevo", "El socio del encargo", "El cliente", "La secretaria del despacho"], c: 1, fb: "La norma asigna al socio del encargo la responsabilidad global de gestionar y alcanzar la calidad." },
    { q: "La versión revisada cambió el nombre del enfoque de «control de calidad» a:", o: ["Gestión de la calidad", "Calidad total", "Auditoría de calidad", "Control interno"], c: 0, fb: "Desde 2022 se habla de gestión de la calidad (NIA 220 Revisada y NIGC 1)." },
    { q: "Es parte de la dirección y supervisión del equipo:", o: ["Revisar los papeles de trabajo de los asistentes", "Firmar sin leer", "Delegar todo al cliente", "Eliminar la documentación"], c: 0, fb: "La revisión del trabajo por personal con más experiencia es un requisito central." },
    { q: "La norma que regula la gestión de la calidad a nivel de toda la firma es:", o: ["NIA 700", "NIGC 1 (ISQM 1)", "NIA 530", "NIIF 9"], c: 1, fb: "La NIGC 1 regula el sistema de gestión de la calidad de la firma; la NIA 220, el de cada encargo." }
  ],
  caso: { q: "Mencione tres acciones que debió tomar el socio en el caso de la cooperativa.", r: "Asignar personal con experiencia suficiente; revisar personalmente los papeles de trabajo clave; dar más tiempo y recursos; consultar los temas difíciles y documentar esas consultas." },
  cierre: "La calidad no se revisa al final: se gestiona desde el primer día, y el socio la lidera.",
  ticket: "¿Por qué el socio no puede «delegar» la responsabilidad de la calidad?"
},
{
  id: "230", num: "NIA 230", tit: "Documentación de auditoría", prog: "Tema 230: documentación", ra: 1,
  vig: "Versión vigente: NIA 230 con modificaciones de concordancia (2022-2025). El IAASB trabaja en mejoras relacionadas con el uso de tecnología.",
  eng: "Si mañana otro auditor tuviera que continuar su trabajo, ¿entendería lo que usted hizo solo con sus apuntes?",
  idea: "Todo lo que el auditor hace, encuentra y concluye se documenta en los <b>papeles de trabajo</b>, de manera que un auditor experimentado ajeno al encargo lo pueda entender.",
  claves: [
    "Prueba del <b>auditor experimentado</b>: la documentación debe permitir entender qué procedimientos se hicieron, qué evidencia se obtuvo y qué se concluyó.",
    "Se registra quién preparó cada papel, quién lo revisó y en qué fechas.",
    "Se documentan los asuntos significativos y las discusiones importantes con la administración.",
    "El archivo final se ordena dentro de un plazo apropiado, normalmente <b>no más de 60 días</b> después de la fecha del informe.",
    "Después de cerrado el archivo no se elimina ni se descarta documentación; los cambios posteriores se justifican y se fechan. Se conserva normalmente al menos 5 años."
  ],
  ej: "En la auditoría de una ferretería de Turrialba, el asistente confirmó saldos con tres bancos, pero no anotó quién envió las confirmaciones ni las respuestas recibidas. En la revisión, el encargado lo devuelve: sin esa documentación no hay prueba de que el procedimiento se realizó.",
  prac: [
    { q: "La documentación debe permitir que la entienda:", o: ["Solo el que la hizo", "Un auditor experimentado que no participó en el encargo", "El cliente", "Cualquier persona sin formación"], c: 1, fb: "Es el criterio del auditor experimentado de la NIA 230." },
    { q: "Plazo usual para terminar de ordenar el archivo final:", o: ["5 días", "No más de 60 días después del informe", "Un año", "No hay plazo"], c: 1, fb: "La NIA 230 indica que normalmente no excede 60 días desde la fecha del informe." },
    { q: "Después de cerrar el archivo final, el auditor:", o: ["Puede borrar papeles que no le gusten", "No debe eliminar documentación antes del fin del periodo de conservación", "Debe entregar el archivo al cliente", "Debe destruirlo"], c: 1, fb: "La norma prohíbe eliminar o descartar documentación del archivo final antes del fin del periodo de conservación." },
    { q: "En cada papel de trabajo debe quedar registrado:", o: ["Quién lo preparó y quién lo revisó, con fechas", "El salario del auditor", "La opinión del cliente sobre el auditor", "Nada más que números"], c: 0, fb: "Se identifica al preparador, al revisor y las fechas." }
  ],
  caso: { q: "¿Qué datos debió anotar el asistente en el papel de trabajo de las confirmaciones bancarias?", r: "Bancos y saldos confirmados; quién preparó y envió las solicitudes y en qué fecha; respuestas recibidas y comparación con los libros; diferencias y su seguimiento; conclusión; iniciales del preparador y del revisor con fechas." },
  cierre: "Lo que no está documentado, para la auditoría, no se hizo.",
  ticket: "Escriba qué significa la «prueba del auditor experimentado»."
},
{
  id: "240", num: "NIA 240 (Revisada)", tit: "Responsabilidades del auditor respecto al fraude", prog: "Tema 240: fraude y error", ra: 1,
  vig: "La NIA 240 (Revisada) fue emitida por el IAASB en julio de 2025 y aplica a periodos que inician desde el <b>15/12/2026</b> (auditorías de 2027 en adelante). Hasta entonces convive con la versión anterior.",
  eng: "Un cajero se equivoca al sumar y otro esconde dinero a propósito. Los dos dejan la caja descuadrada. ¿Es lo mismo?",
  idea: "La diferencia entre <b>error</b> y <b>fraude</b> es la intención. El auditor busca seguridad razonable de que no hay incorrecciones materiales por fraude y lo aborda con escepticismo profesional.",
  claves: [
    "Dos tipos de fraude relevantes: <b>información financiera fraudulenta</b> (maquillar cifras) y <b>apropiación indebida de activos</b> (robo).",
    "<b>Triángulo del fraude</b>: incentivo o presión, oportunidad y actitud o racionalización.",
    "Se presume riesgo de fraude en el <b>reconocimiento de ingresos</b>, y siempre existe el riesgo de que la dirección eluda los controles.",
    "La versión revisada refuerza el <b>escepticismo profesional</b> y pide aplicar un «lente de fraude» en todas las etapas de la auditoría.",
    "También mejora la transparencia: comunicar asuntos de fraude a los responsables del gobierno y, en entidades cotizadas, incluirlos en el informe cuando sean cuestiones clave."
  ],
  ej: "En una distribuidora de Heredia, el gerente recibe un bono si las ventas superan ₡500 millones. En diciembre aparecen ventas grandes a clientes nuevos que en enero se anulan. Hay presión (el bono), oportunidad (el gerente aprueba sus propias notas) y racionalización («todos lo hacen»).",
  prac: [
    { q: "Lo que diferencia el fraude del error es:", o: ["El monto", "La intención", "El departamento", "La fecha"], c: 1, fb: "El fraude es intencional; el error, no." },
    { q: "Son los tres elementos del triángulo del fraude:", o: ["Activo, pasivo, patrimonio", "Presión, oportunidad y racionalización", "Ingreso, gasto, utilidad", "Planear, ejecutar, informar"], c: 1, fb: "Presión o incentivo, oportunidad y actitud o racionalización." },
    { q: "La NIA 240 (Revisada) aplica a periodos que inician desde:", o: ["15/12/2022", "15/12/2026", "1/1/2030", "Ya no está vigente"], c: 1, fb: "La versión revisada aplica a periodos iniciados el 15 de diciembre de 2026 o después." },
    { q: "Inflar ventas para cobrar un bono es un caso de:", o: ["Apropiación indebida", "Información financiera fraudulenta", "Error de suma", "Muestreo"], c: 1, fb: "Manipular cifras para aparentar resultados es información financiera fraudulenta." }
  ],
  caso: { q: "Identifique los tres lados del triángulo del fraude en la distribuidora y proponga un procedimiento de auditoría.", r: "Presión: el bono por ventas; oportunidad: el gerente aprueba sus propias notas de crédito; racionalización: «todos lo hacen». Procedimiento: revisar las ventas de fin de año y las notas de crédito de enero (corte de ventas), y confirmar saldos con los clientes nuevos." },
  cierre: "Error es sin querer; fraude es a propósito. El auditor siempre trabaja con escepticismo.",
  ticket: "Dé un ejemplo de apropiación indebida de activos en un colegio."
},
{
  id: "250", num: "NIA 250 (Revisada)", tit: "Leyes y reglamentos en una auditoría", prog: "Tema 250: consideración de leyes y reglamentos", ra: 1,
  vig: "NIA 250 (Revisada), vigente desde 2017, incluye la respuesta al incumplimiento de leyes y regulaciones (NOCLAR, del código de ética IESBA).",
  eng: "Una empresa no paga las cargas sociales a la CCSS durante seis meses. ¿Eso tiene que ver con sus estados financieros?",
  idea: "El auditor no es abogado, pero debe considerar si los incumplimientos de leyes pueden causar incorrecciones materiales en los estados financieros.",
  claves: [
    "Leyes con <b>efecto directo</b> en las cifras: impuestos (renta, IVA), cargas sociales, pensiones. Aquí se obtiene evidencia suficiente de su cumplimiento.",
    "Leyes con <b>efecto indirecto</b>: permisos de funcionamiento, normas ambientales, salud ocupacional. Su incumplimiento puede traer multas o el cierre.",
    "Procedimientos: indagar con la administración, revisar correspondencia con entes reguladores, leer actas.",
    "La responsabilidad de cumplir las leyes es de la administración, no del auditor.",
    "Si detecta un incumplimiento, lo comunica a la administración y a los responsables del gobierno; según su gravedad, puede afectar el informe."
  ],
  ej: "Al auditar una panadería de Cartago, el auditor revisa la morosidad en el sistema de la CCSS y encuentra deudas por cuotas obrero-patronales no registradas. Además, el permiso sanitario del Ministerio de Salud está vencido. Lo primero afecta directamente los pasivos; lo segundo podría implicar una multa o el cierre del local.",
  prac: [
    { q: "Un ejemplo de ley con efecto directo en los estados financieros es:", o: ["La ley de tránsito", "La Ley del Impuesto sobre la Renta", "El reglamento del parque", "La ley de bandas de música"], c: 1, fb: "Los impuestos determinan cifras de gastos y pasivos." },
    { q: "La responsabilidad de cumplir las leyes es de:", o: ["El auditor", "La administración de la entidad", "Los clientes de la empresa", "El MEP"], c: 1, fb: "La NIA 250 dice que es de la administración bajo la supervisión del gobierno de la entidad." },
    { q: "Un permiso sanitario vencido es un ejemplo de ley con efecto:", o: ["Directo", "Indirecto", "Ninguno", "Contable obligatorio"], c: 1, fb: "No determina cifras directamente, pero puede traer multas o el cierre." },
    { q: "Si el auditor detecta un incumplimiento, debe:", o: ["Ignorarlo", "Comunicarlo a la administración y a los responsables del gobierno", "Publicarlo en redes", "Pagarlo él"], c: 1, fb: "Se comunica y se evalúa su efecto en el informe." }
  ],
  caso: { q: "Clasifique como efecto directo o indirecto: IVA, permiso de bomberos, póliza de riesgos del trabajo del INS, licencia municipal.", r: "IVA: directo. Póliza de riesgos del trabajo (obligatoria): directo, porque genera un gasto y un pasivo. Permiso de bomberos: indirecto. Licencia municipal: indirecto." },
  cierre: "El auditor no hace de abogado, pero no puede ignorar una ley que mueva las cifras.",
  ticket: "Nombre una ley costarricense con efecto directo en los estados financieros."
},
{
  id: "300", num: "NIA 300", tit: "Planificación de la auditoría", prog: "Tema 300: planeación", ra: 1,
  vig: "Versión vigente: NIA 300 con modificaciones de concordancia por la NIA 315 (Revisada 2019) y la NIA 220 (Revisada).",
  eng: "¿Haría una gira con su grupo sin decidir antes adónde van, quién maneja y cuánto dinero llevan?",
  idea: "Planificar es diseñar la <b>estrategia global</b> y el <b>plan de auditoría</b> para hacer el trabajo con eficacia. La planificación no es una fase aislada: se actualiza durante toda la auditoría.",
  claves: [
    "<b>Estrategia global</b>: alcance, tiempos, dirección y recursos (quién, cuándo y cuánto).",
    "<b>Plan de auditoría</b>: naturaleza, momento y extensión de los procedimientos (qué se hará en cada cuenta).",
    "Actividades preliminares: evaluar la aceptación del cliente, la independencia y confirmar los términos (NIA 210).",
    "El socio y el equipo participan en la planificación, incluida la discusión sobre riesgos.",
    "Si cambian las circunstancias, la estrategia y el plan se actualizan y se documentan."
  ],
  ej: "Un despacho planifica la auditoría de una cooperativa de ahorro en Pérez Zeledón. Estrategia: 3 auditores, visita preliminar en octubre y trabajo final en febrero, con foco en cartera de crédito. Plan: confirmar préstamos con asociados, recalcular intereses y revisar las estimaciones por incobrables.",
  prac: [
    { q: "Define alcance, tiempos y recursos de la auditoría:", o: ["El plan de auditoría", "La estrategia global", "El dictamen", "La carta de gerencia"], c: 1, fb: "La estrategia global fija alcance, momento, dirección y recursos." },
    { q: "Detalla la naturaleza, el momento y la extensión de los procedimientos:", o: ["La estrategia global", "El plan de auditoría", "La carta de encargo", "El código de ética"], c: 1, fb: "El plan de auditoría baja a los procedimientos concretos." },
    { q: "La planificación es:", o: ["Una fase que se hace una vez y no cambia", "Un proceso continuo que se actualiza", "Opcional", "Tarea del cliente"], c: 1, fb: "La NIA 300 la describe como continua e iterativa." },
    { q: "Es una actividad preliminar de la auditoría:", o: ["Firmar el dictamen", "Evaluar la independencia del equipo", "Archivar papeles", "Enviar la factura"], c: 1, fb: "Antes de planificar se evalúan la independencia y la aceptación del cliente." }
  ],
  caso: { q: "Para la cooperativa de Pérez Zeledón, escriba un elemento de la estrategia global y dos procedimientos del plan de auditoría.", r: "Estrategia: equipo de 3 auditores con visita preliminar en octubre y final en febrero, enfocada en cartera de crédito. Plan: confirmar saldos de préstamos con asociados; recalcular intereses; revisar la estimación por incobrables." },
  cierre: "Estrategia = el mapa general; plan = las indicaciones paso a paso.",
  ticket: "¿En qué se diferencian la estrategia global y el plan?"
},
{
  id: "315", num: "NIA 315 (Revisada 2019)", tit: "Conocer la entidad e identificar riesgos", prog: "Tema 310: conocimiento del negocio (hoy NIA 315)", ra: 2,
  vig: "La antigua NIA 310 se integró en la NIA 315. La versión vigente es la NIA 315 (Revisada 2019), aplicable desde el 15/12/2021.",
  eng: "¿Podría detectar si algo raro pasa en una soda si no sabe cuánto vende un día normal ni cómo se cobra?",
  idea: "Para identificar y valorar los <b>riesgos de incorrección material</b>, el auditor primero comprende la entidad, su entorno, su marco contable y su sistema de control interno.",
  claves: [
    "Se comprende: la estructura y la propiedad, el modelo de negocio, la industria y la regulación, los indicadores de desempeño y el marco contable.",
    "<b>Sistema de control interno</b> en cinco componentes: entorno de control, proceso de valoración del riesgo, seguimiento, sistema de información y comunicación, y actividades de control.",
    "<b>Factores de riesgo inherente</b>: complejidad, subjetividad, cambio, incertidumbre y susceptibilidad al sesgo o al fraude.",
    "Los riesgos se valoran en un <b>espectro</b>: de bajo a alto; los del extremo superior son <b>riesgos significativos</b>.",
    "Se incluye la comprensión del uso de tecnologías de la información (sistemas, controles generales de TI)."
  ],
  ej: "Antes de auditar un hotel en Guanacaste, el equipo estudia la temporada alta, la dependencia de turistas extranjeros, el tipo de cambio, el sistema de reservas en línea y la licencia del ICT. Identifica un riesgo: ingresos cobrados por adelantado que se registran como venta antes de la estadía.",
  prac: [
    { q: "La antigua NIA 310 (conocimiento del negocio) hoy está dentro de la:", o: ["NIA 700", "NIA 315 (Revisada 2019)", "NIA 530", "NIA 610"], c: 1, fb: "La comprensión de la entidad se trabaja en la NIA 315." },
    { q: "Es un componente del sistema de control interno según la NIA 315:", o: ["El entorno de control", "La utilidad neta", "El dictamen", "La materialidad"], c: 0, fb: "Los cinco componentes empiezan por el entorno de control." },
    { q: "Es un factor de riesgo inherente:", o: ["La subjetividad", "El color del logo", "El horario del auditor", "La cantidad de sillas"], c: 0, fb: "Complejidad, subjetividad, cambio, incertidumbre y susceptibilidad al sesgo o fraude." },
    { q: "Los riesgos del extremo superior del espectro se llaman:", o: ["Riesgos bajos", "Riesgos significativos", "Riesgos de muestreo", "Riesgos de calidad"], c: 1, fb: "La NIA 315 los denomina riesgos significativos." }
  ],
  caso: { q: "Para el hotel de Guanacaste, mencione dos factores del entorno que debe conocer el auditor y un riesgo que se derive de ellos.", r: "Factores: estacionalidad turística, tipo de cambio, regulación del ICT, el sistema de reservas en línea. Riesgo: registrar como ingreso los depósitos de reservas futuras (corte de ingresos), o diferencias cambiarias mal registradas." },
  cierre: "No se pueden encontrar los riesgos de un negocio que no se conoce.",
  ticket: "Nombre los cinco componentes del control interno."
},
{
  id: "320", num: "NIA 320", tit: "Importancia relativa (materialidad)", prog: "Tema 320: importancia relativa", ra: 1,
  vig: "Versión vigente: NIA 320. En la práctica se usan referencias (porcentajes) definidas por cada firma; la NIA no fija porcentajes obligatorios.",
  eng: "Si en su cuaderno falta un lápiz no pasa nada, pero si falta la mitad de las hojas sí. ¿Cómo decide qué es «importante»?",
  idea: "Una incorrección es <b>material</b> si, sola o sumada con otras, podría cambiar las decisiones de quienes usan los estados financieros. El auditor fija una cifra de materialidad para planear y evaluar.",
  claves: [
    "<b>Materialidad global</b>: para los estados financieros en su conjunto. Se calcula con una referencia (base) y un porcentaje según el juicio del auditor.",
    "Referencias usuales: utilidad antes de impuestos (por ejemplo 5 %), ingresos (por ejemplo 0,5 % a 1 %) o activos totales (por ejemplo 1 % a 2 %).",
    "<b>Materialidad de ejecución</b>: una cifra menor (por ejemplo 60 % a 75 % de la global) para reducir el riesgo de que los errores no detectados sumen más de la global.",
    "Puede haber materialidad específica para partidas sensibles (por ejemplo, salarios de la gerencia).",
    "Se revisa si durante la auditoría aparece información nueva."
  ],
  ej: "Una mueblería de Desamparados tiene utilidad antes de impuestos de ₡80 000 000. El auditor usa el 5 %: materialidad global de ₡4 000 000. Con 75 %, la materialidad de ejecución es de ₡3 000 000. Un error de ₡250 000 en gastos no es material por sí solo, pero se acumula con los demás.",
  prac: [
    { q: "Si la utilidad antes de impuestos es ₡60 000 000 y se usa el 5 %, la materialidad global es:", o: ["₡300 000", "₡3 000 000", "₡30 000 000", "₡6 000 000"], c: 1, fb: "60 000 000 × 5 % = ₡3 000 000." },
    { q: "Con una materialidad global de ₡3 000 000 y un 70 %, la materialidad de ejecución es:", o: ["₡2 100 000", "₡300 000", "₡4 200 000", "₡700 000"], c: 0, fb: "3 000 000 × 70 % = ₡2 100 000." },
    { q: "Una incorrección es material cuando:", o: ["Es mayor que ₡1", "Podría cambiar las decisiones de los usuarios", "La encuentra el cliente", "Está en dólares"], c: 1, fb: "Es la definición de la NIA 320." },
    { q: "¿Para qué sirve la materialidad de ejecución?", o: ["Para cobrar honorarios", "Para reducir el riesgo de que los errores sumados superen la materialidad global", "Para firmar el informe", "Para elegir al socio"], c: 1, fb: "Es una cifra menor que da margen ante errores no detectados." }
  ],
  caso: { q: "Una soda tiene ingresos anuales de ₡120 000 000 y pérdidas. ¿Qué referencia usaría y cuál sería la materialidad global con el 1 %? ¿Y la de ejecución con el 75 %?", r: "Con pérdidas, la utilidad no sirve de referencia; se usan los ingresos. Global: 120 000 000 × 1 % = ₡1 200 000. Ejecución: 1 200 000 × 75 % = ₡900 000." },
  cierre: "Material = lo que cambia una decisión. Primero se calcula la global y luego la de ejecución.",
  ticket: "Calcule la materialidad global de una empresa con utilidad de ₡40 000 000 al 5 %."
},
{
  id: "330", num: "NIA 330 y NIA 265", tit: "Respuestas a los riesgos y deficiencias de control interno", prog: "Tema 400: evaluación de riesgos y control interno (hoy NIA 315, 330 y 265)", ra: 3,
  vig: "La antigua NIA 400 se distribuyó entre la NIA 315 (valorar riesgos), la NIA 330 (responder a ellos) y la NIA 265 (comunicar deficiencias). El IAASB publicó en 2026 un borrador para revisar la NIA 330 junto con la 500 y la 520; la versión vigente sigue siendo la actual.",
  eng: "Si sabe que la puerta de atrás de su casa no cierra bien, ¿revisa igual todas las puertas o pone más atención en esa?",
  idea: "Valorados los riesgos, el auditor <b>responde</b>: diseña pruebas proporcionales al riesgo. Las deficiencias de control importantes se comunican a la entidad.",
  claves: [
    "<b>Respuestas globales</b>: más escepticismo, personal con más experiencia, más supervisión, elementos de imprevisibilidad.",
    "<b>Pruebas de controles</b>: verifican si un control funcionó durante el periodo (por ejemplo, si las órdenes de compra se aprobaron).",
    "<b>Procedimientos sustantivos</b>: detectan errores en las cifras (pruebas de detalle y procedimientos analíticos). Siempre se aplican a las cuentas materiales.",
    "A mayor riesgo, evidencia más persuasiva: más cantidad, mejor calidad o fecha más cercana al cierre.",
    "NIA 265: las <b>deficiencias significativas</b> de control interno se comunican <b>por escrito</b> a los responsables del gobierno (por ejemplo, en la carta de gerencia)."
  ],
  ej: "En una farmacia de Alajuela, la misma persona compra, recibe y paga a proveedores (no hay segregación de funciones). El auditor no confía en ese control: amplía las pruebas sustantivas de cuentas por pagar y de inventario, y comunica la deficiencia por escrito a la junta directiva.",
  prac: [
    { q: "Verificar que las compras tienen la firma de aprobación es una:", o: ["Prueba de controles", "Prueba sustantiva de detalle", "Materialidad", "Carta de encargo"], c: 0, fb: "Comprueba que el control funcionó." },
    { q: "Si el riesgo es alto, la evidencia debe ser:", o: ["Menos persuasiva", "Más persuasiva", "Inexistente", "Solo verbal"], c: 1, fb: "La NIA 330 pide evidencia más persuasiva cuanto mayor es el riesgo." },
    { q: "La NIA 265 pide comunicar las deficiencias significativas:", o: ["Por WhatsApp", "Por escrito a los responsables del gobierno", "Solo de forma verbal", "No se comunican"], c: 1, fb: "Deben comunicarse por escrito oportunamente." },
    { q: "Las pruebas sustantivas sobre cuentas materiales:", o: ["Nunca se hacen", "Siempre se realizan, sin importar el riesgo", "Solo si el cliente lo pide", "Reemplazan el dictamen"], c: 1, fb: "La NIA 330 exige procedimientos sustantivos para cada tipo de transacción, saldo o revelación material." }
  ],
  caso: { q: "Para la farmacia de Alajuela, redacte la deficiencia, su riesgo y una recomendación, como en una carta de gerencia.", r: "Deficiencia: una sola persona compra, recibe y paga. Riesgo: compras ficticias o pagos indebidos que no se detecten. Recomendación: separar funciones (una persona compra, otra recibe y una tercera aprueba los pagos) o, al menos, que la gerencia revise y apruebe cada pago." },
  cierre: "Riesgo alto, más pruebas. Control débil, se comunica por escrito.",
  ticket: "Diferencie prueba de controles y procedimiento sustantivo con un ejemplo."
},
{
  id: "500", num: "NIA 500", tit: "Evidencia de auditoría", prog: "Tema 500: evidencia de auditoría", ra: 1,
  vig: "Versión vigente: NIA 500. En agosto de 2026 el IAASB publicó un borrador para revisar las NIA 330, 500 y 520 (nueva definición de evidencia para el entorno digital). Todavía no es norma ni tiene fecha de vigencia.",
  eng: "Para demostrar que pagó una factura, ¿qué convence más: decir «yo pagué» o mostrar el comprobante del banco?",
  idea: "El auditor obtiene evidencia <b>suficiente</b> (cantidad) y <b>adecuada</b> (calidad: pertinente y fiable) para sustentar su opinión.",
  claves: [
    "<b>Suficiencia</b> = cantidad; <b>adecuación</b> = calidad (relevancia y fiabilidad).",
    "Es más fiable la evidencia: externa e independiente, en documentos (no solo verbal), original (no copias), obtenida directamente por el auditor y con buenos controles.",
    "Procedimientos: <b>inspección</b>, <b>observación</b>, <b>confirmación externa</b> (NIA 505), <b>recálculo</b>, <b>reejecución</b>, <b>procedimientos analíticos</b> e <b>indagación</b>.",
    "La indagación sola casi nunca es suficiente; se complementa con otros procedimientos.",
    "Se evalúa la información generada por la entidad (reportes del sistema): que sea exacta y completa."
  ],
  ej: "Para validar las cuentas por cobrar de una distribuidora en Liberia, el auditor envía confirmaciones a 20 clientes (evidencia externa), recalcula la antigüedad de saldos y observa el conteo de inventario al cierre. La lista que imprime el contador se coteja contra el sistema antes de usarla.",
  prac: [
    { q: "La «suficiencia» de la evidencia se refiere a:", o: ["Su calidad", "Su cantidad", "Su precio", "Su color"], c: 1, fb: "Suficiencia es cantidad; adecuación es calidad." },
    { q: "Es generalmente más fiable:", o: ["Una afirmación verbal del gerente", "Una confirmación enviada directamente por el banco al auditor", "Una fotocopia sin firma", "Un rumor"], c: 1, fb: "La evidencia externa obtenida directamente por el auditor es más fiable." },
    { q: "Volver a calcular la depreciación del periodo es:", o: ["Observación", "Recálculo", "Indagación", "Confirmación"], c: 1, fb: "Recálculo: comprobar la exactitud aritmética." },
    { q: "Presenciar el conteo físico de inventario es:", o: ["Observación", "Confirmación externa", "Reejecución", "Muestreo"], c: 0, fb: "Observación: ver un proceso mientras lo realizan otros." }
  ],
  caso: { q: "Asigne un procedimiento de evidencia a cada caso: saldo en banco, maquinaria comprada, cálculo de intereses, opinión del gerente sobre juicios pendientes.", r: "Saldo en banco: confirmación externa. Maquinaria: inspección física y de la factura. Intereses: recálculo. Juicios: indagación con la administración, confirmada con una carta del abogado (confirmación externa)." },
  cierre: "Evidencia = suficiente (cuánta) + adecuada (qué tan buena).",
  ticket: "Ordene de más a menos fiable: copia, original, verbal."
},
{
  id: "510", num: "NIA 510", tit: "Encargos iniciales: saldos de apertura", prog: "Tema 510: trabajos iniciales, balances de apertura", ra: 1,
  vig: "Versión vigente: NIA 510 con modificaciones de concordancia.",
  eng: "Le toca terminar un trabajo en grupo que otro compañero empezó. ¿Confía en lo que él dejó o lo revisa?",
  idea: "En la primera auditoría de un cliente, el auditor obtiene evidencia de que los <b>saldos de apertura</b> no tienen errores que afecten el año actual y de que las políticas contables se aplicaron de manera uniforme.",
  claves: [
    "Un encargo inicial ocurre cuando el año anterior no se auditó o lo auditó otro auditor.",
    "Se revisa que los saldos de cierre del año anterior pasaron correctamente como saldos de apertura.",
    "Si hubo otro auditor, se pueden revisar sus papeles de trabajo (con autorización) y su informe.",
    "Se verifica que las políticas contables se apliquen igual que el año anterior, o que los cambios estén bien revelados.",
    "Si no se obtiene evidencia suficiente de los saldos de apertura, la opinión se modifica (con salvedades o denegada)."
  ],
  ej: "Un despacho audita por primera vez a una empresa de transporte en Limón. El año anterior nadie la auditó. El inventario de repuestos inicial era de ₡35 millones. El auditor revisa las facturas de compra y las salidas de enero para comprobar ese saldo inicial.",
  prac: [
    { q: "Un encargo inicial se da cuando:", o: ["El cliente es nuevo para el auditor", "El auditor lleva 10 años con el cliente", "La empresa cierra", "Se paga el impuesto"], c: 0, fb: "El periodo anterior no fue auditado o lo auditó otro auditor." },
    { q: "Con los saldos de apertura, el auditor verifica:", o: ["Que no tengan errores que afecten el periodo actual", "Que sean números redondos", "Que sumen cero", "Nada"], c: 0, fb: "Es el objetivo central de la NIA 510." },
    { q: "Si hubo un auditor anterior, puede:", o: ["Revisar sus papeles de trabajo, con autorización", "Copiar su opinión sin leerla", "Ignorarlo siempre", "Cobrarle"], c: 0, fb: "La revisión de los papeles del auditor anterior es una fuente de evidencia." },
    { q: "Si no hay evidencia suficiente de los saldos de apertura, la opinión:", o: ["No cambia", "Se modifica", "Se publica en La Gaceta", "Se repite la del año pasado"], c: 1, fb: "Se emite una opinión con salvedades o se deniega, según la importancia." }
  ],
  caso: { q: "Proponga dos procedimientos para validar el saldo inicial de inventario de la empresa de Limón.", r: "Revisar las facturas de compra de los repuestos con más valor; analizar las salidas de enero (si se usaron, existían al inicio); recalcular el costo; revisar el conteo físico más cercano y retroceder (roll-back) al saldo inicial." },
  cierre: "En la primera auditoría, el punto de partida también se audita.",
  ticket: "¿Por qué importan los saldos de apertura si se audita el año actual?"
},
{
  id: "520", num: "NIA 520", tit: "Procedimientos analíticos", prog: "Tema 520: procedimientos analíticos", ra: 1,
  vig: "Versión vigente: NIA 520. Forma parte del borrador de revisión del IAASB de 2026 (junto con las NIA 330 y 500), aún no aprobado.",
  eng: "Si la luz de su casa siempre sale en ₡20 000 y este mes llegó en ₡60 000, ¿qué hace?",
  idea: "Los procedimientos analíticos evalúan la información financiera mediante <b>relaciones razonables</b> entre datos financieros y no financieros, e investigan las variaciones inusuales.",
  claves: [
    "Se usan en la <b>planificación</b> (detectar riesgos), como <b>procedimiento sustantivo</b> y obligatoriamente al <b>final</b> de la auditoría (revisión global).",
    "Pasos: 1) formar una expectativa; 2) definir un umbral de diferencia aceptable; 3) comparar con lo registrado; 4) investigar las diferencias.",
    "Herramientas: variaciones contra el año anterior, razones financieras (margen, rotación) y relaciones con datos no financieros (cantidad de empleados, habitaciones).",
    "Las diferencias se investigan con indagación y evidencia que la confirme, no solo con la explicación del cliente.",
    "Son más confiables si los datos de origen son fiables y la relación es predecible."
  ],
  ej: "Un colegio privado de Cartago tiene 400 estudiantes y cobra ₡90 000 de mensualidad durante 10 meses. Expectativa de ingresos: ₡360 000 000. Están registrados ₡300 000 000. La diferencia de ₡60 millones se investiga: becas, morosidad o ingresos no registrados.",
  prac: [
    { q: "El primer paso de un procedimiento analítico sustantivo es:", o: ["Firmar el informe", "Formar una expectativa", "Enviar confirmaciones", "Contar el inventario"], c: 1, fb: "Primero se calcula lo que se espera que haya." },
    { q: "Al final de la auditoría, los procedimientos analíticos son:", o: ["Prohibidos", "Obligatorios", "Opcionales siempre", "Solo para bancos"], c: 1, fb: "La NIA 520 exige una revisión analítica global al final." },
    { q: "Una empresa con 50 empleados que paga ₡500 000 mensuales a cada uno debería tener un gasto anual de planilla (12 meses) cercano a:", o: ["₡25 000 000", "₡300 000 000", "₡30 000 000", "₡3 000 000"], c: 1, fb: "50 × 500 000 × 12 = ₡300 000 000 (sin aguinaldo ni cargas)." },
    { q: "Cuando aparece una diferencia significativa, el auditor:", o: ["Acepta cualquier explicación", "La investiga y busca evidencia que confirme la explicación", "La borra", "Cambia la expectativa para que coincida"], c: 1, fb: "Las explicaciones deben corroborarse con evidencia." }
  ],
  caso: { q: "Un hotel de 40 habitaciones con tarifa de US$80 y ocupación del 60 % registra ingresos anuales de US$560 000. Calcule la expectativa (365 días) y diga si hay que investigar.", r: "40 × 80 × 0,60 × 365 = US$700 800. Lo registrado (US$560 000) es unos US$140 800 menor (≈ 20 %). Supera cualquier umbral razonable: hay que investigar descuentos, la ocupación real o ingresos no registrados." },
  cierre: "Expectativa, comparación, umbral e investigación: así se encuentra lo que «no cuadra».",
  ticket: "Dé un ejemplo de relación entre un dato no financiero y una cuenta."
},
{
  id: "530", num: "NIA 530", tit: "Muestreo de auditoría", prog: "Tema 530: muestreo de auditoría", ra: 1,
  vig: "Versión vigente: NIA 530.",
  eng: "Para saber si una olla de sopa está salada, ¿se la toma toda o prueba una cucharada bien revuelta?",
  idea: "El muestreo aplica procedimientos a <b>menos del 100 %</b> de los elementos de una población, de modo que todos tengan oportunidad de ser seleccionados, y permite concluir sobre toda la población.",
  claves: [
    "<b>Riesgo de muestreo</b>: que la conclusión de la muestra sea distinta de la que se obtendría revisando todo.",
    "Muestreo <b>estadístico</b> (selección aleatoria y cálculo de probabilidades) y <b>no estadístico</b> (basado en el juicio).",
    "Métodos de selección: aleatoria (números al azar), sistemática (cada «n» elementos) y al azar sin sesgo consciente.",
    "Los errores encontrados en la muestra se <b>proyectan</b> (extrapolan) a la población.",
    "Los elementos clave (montos muy grandes o raros) pueden revisarse al 100 % y quedan fuera del muestreo."
  ],
  ej: "Una municipalidad tiene 2 000 facturas de compra en el año. El auditor revisa al 100 % las 15 mayores de ₡10 millones y del resto toma una muestra sistemática: una de cada 50 facturas (40 facturas), empezando en la número 17, elegida al azar.",
  prac: [
    { q: "Seleccionar una de cada 50 facturas a partir de un inicio al azar es muestreo:", o: ["Aleatorio simple", "Sistemático", "Por bloque", "Imposible"], c: 1, fb: "La selección sistemática usa un intervalo fijo." },
    { q: "El riesgo de muestreo es:", o: ["Que se pierda la muestra", "Que la conclusión de la muestra difiera de la que daría revisar toda la población", "Que el cliente se enoje", "Que el auditor se canse"], c: 1, fb: "Es la definición de la NIA 530." },
    { q: "Si en una muestra que cubre el 10 % de la población se hallan ₡200 000 de errores, la proyección aproximada es:", o: ["₡200 000", "₡2 000 000", "₡20 000", "₡20 000 000"], c: 1, fb: "200 000 ÷ 10 % = ₡2 000 000 (proyección simple por proporción)." },
    { q: "Las partidas de monto muy grande normalmente:", o: ["Se ignoran", "Se revisan al 100 % como elementos clave", "Se sortean", "Se cambian"], c: 1, fb: "Se examinan todas por su importancia." }
  ],
  caso: { q: "Una población de 1 200 recibos; muestra sistemática de 30. ¿Cuál es el intervalo? Si el inicio aleatorio es 23, ¿cuáles son los tres primeros recibos?", r: "Intervalo: 1 200 ÷ 30 = 40. Primeros recibos: 23, 63 y 103." },
  cierre: "No se revisa todo: se revisa bien una parte representativa y se proyecta.",
  ticket: "¿Qué ventaja tiene el muestreo frente a revisar el 100 %?"
},
{
  id: "600", num: "NIA 600 (Revisada)", tit: "Auditorías de grupos y trabajo de otros auditores", prog: "Tema 600: uso del trabajo de otro auditor", ra: 1,
  vig: "NIA 600 (Revisada), vigente para auditorías de grupos de periodos iniciados desde el 15/12/2023. Aplica un enfoque basado en riesgos y refuerza la comunicación con los auditores de componentes.",
  eng: "Una cadena de supermercados tiene tiendas en Costa Rica y Panamá, y en Panamá las audita otra firma. ¿Puede el auditor del grupo firmar sin saber cómo trabajó esa otra firma?",
  idea: "En un grupo, el <b>auditor del grupo</b> es responsable de la opinión sobre los estados consolidados, aunque use el trabajo de <b>auditores de componentes</b>. Debe dirigirlos, supervisarlos y revisar su trabajo.",
  claves: [
    "El socio del grupo responde por toda la auditoría; no puede «repartir» la responsabilidad en su informe.",
    "Se evalúan la competencia, la capacidad y la independencia de los auditores de componentes.",
    "Enfoque basado en riesgos: se decide qué trabajo hacer en cada componente según los riesgos del grupo.",
    "Comunicación en ambas direcciones: instrucciones claras del grupo e informes de hallazgos de los componentes.",
    "Se considera el <b>riesgo de agregación</b>: errores pequeños en varios componentes que, sumados, resultan materiales."
  ],
  ej: "Café Dorado S.A. (Heredia) consolida una subsidiaria en Nicaragua auditada por otra firma. El auditor del grupo envía instrucciones con la materialidad del componente, pide los papeles de trabajo sobre inventarios y revisa sus conclusiones antes de firmar la opinión consolidada.",
  prac: [
    { q: "El responsable de la opinión sobre los estados consolidados es:", o: ["El auditor del componente", "El auditor del grupo", "El gerente de la subsidiaria", "Cada contador"], c: 1, fb: "El socio del grupo asume la responsabilidad total de la opinión." },
    { q: "La NIA 600 (Revisada) aplica a periodos iniciados desde:", o: ["15/12/2023", "1/1/2000", "15/12/2030", "No ha sido aprobada"], c: 0, fb: "Su vigencia empezó con los periodos iniciados el 15/12/2023." },
    { q: "El riesgo de agregación es:", o: ["Que errores pequeños en varios componentes sumen un monto material", "Que haya muchos auditores", "Que se agreguen facturas", "Que suba el IVA"], c: 0, fb: "La NIA 600 (Revisada) lo explica en el contexto de la materialidad del grupo." },
    { q: "Sobre el auditor de componente, el auditor del grupo evalúa:", o: ["Su competencia e independencia", "Su edad", "Su equipo de fútbol", "Nada"], c: 0, fb: "Debe confirmar que es competente y cumple los requisitos de ética." }
  ],
  caso: { q: "Escriba tres instrucciones que el auditor de Café Dorado debe enviar al auditor de Nicaragua.", r: "Materialidad del componente y umbral para reportar errores; riesgos que debe atender (por ejemplo, inventarios y tipo de cambio); confirmación de independencia; plazos y formato del informe de hallazgos; acceso a los papeles de trabajo." },
  cierre: "Se puede usar el trabajo de otros, pero la firma y la responsabilidad son del auditor del grupo.",
  ticket: "¿Qué significa el riesgo de agregación?"
},
{
  id: "610", num: "NIA 610 (Revisada 2013)", tit: "Uso del trabajo de los auditores internos", prog: "Tema 610: consideración del trabajo de auditoría interna", ra: 1,
  vig: "NIA 610 (Revisada 2013). Para la auditoría interna, el referente actual son las Normas Globales de Auditoría Interna del IIA (vigentes desde el 9/1/2025); en el sector público de Costa Rica, además, la Ley 8292 y la normativa de la Contraloría General.",
  eng: "Si un compañero ya revisó la tarea, ¿la entrega sin mirarla o primero verifica que la revisó bien?",
  idea: "El auditor externo puede usar el trabajo de la <b>auditoría interna</b> si evalúa que es objetiva, competente y sistemática, pero la responsabilidad de la opinión sigue siendo solo suya.",
  claves: [
    "Se evalúa: la <b>objetividad</b> (a quién reporta la auditoría interna), la <b>competencia</b> y si aplica un <b>enfoque sistemático y disciplinado</b> (con control de calidad).",
    "Cuanto más juicio requiera un área o más alto sea el riesgo, menos se puede usar el trabajo interno.",
    "El auditor externo reejecuta parte del trabajo de los auditores internos para comprobar que es adecuado.",
    "La <b>asistencia directa</b> (que los internos trabajen bajo dirección del externo) solo se permite si la ley lo autoriza y con salvaguardas.",
    "La auditoría interna es parte de la entidad; la externa es independiente."
  ],
  ej: "Una universidad pública tiene auditoría interna que reporta al Consejo Universitario (Ley General de Control Interno 8292). El auditor externo usa su revisión de los arqueos de caja chica, reejecuta 5 arqueos y comprueba que los resultados coinciden.",
  prac: [
    { q: "Para usar el trabajo de auditoría interna, se evalúa:", o: ["Objetividad, competencia y enfoque sistemático", "Solo el salario", "La cantidad de computadoras", "Nada"], c: 0, fb: "Son los tres aspectos de la NIA 610." },
    { q: "Si se usa el trabajo de auditoría interna, la responsabilidad de la opinión es:", o: ["Compartida", "Exclusiva del auditor externo", "Del auditor interno", "De la Contraloría"], c: 1, fb: "La NIA 610 no reduce la responsabilidad del auditor externo." },
    { q: "En áreas de alto riesgo o mucho juicio, el uso del trabajo interno debe ser:", o: ["Mayor", "Menor", "Igual", "Obligatorio"], c: 1, fb: "A mayor juicio o riesgo, menor uso." },
    { q: "La ley costarricense que regula la auditoría interna en el sector público es:", o: ["Ley 8292 de Control Interno", "Ley del IVA", "Código de Comercio solamente", "Ley de Tránsito"], c: 0, fb: "La Ley General de Control Interno (8292) regula la auditoría interna pública." }
  ],
  caso: { q: "¿Por qué importa a quién reporta la auditoría interna? Explique con el caso de la universidad.", r: "Si reporta a un órgano superior (el Consejo) y no a quien audita (por ejemplo, la tesorería), es más objetiva e independiente. Así su trabajo es más confiable para el auditor externo." },
  cierre: "Se puede apoyar en la auditoría interna, pero se verifica: la firma es del externo.",
  ticket: "Mencione una diferencia entre auditoría interna y externa."
},
{
  id: "700", num: "NIA 700 (Revisada), 705 y 706", tit: "El informe (dictamen) del auditor", prog: "Tema 700: el dictamen del auditor sobre los estados financieros", ra: 1,
  vig: "NIA 700 (Revisada) con la NIA 701 (cuestiones clave), la 705 (opinión modificada) y la 706 (párrafos de énfasis). Desde el 15/12/2026 hay cambios de concordancia por la NIA 570 (Revisada 2024) y la NIA 240 (Revisada).",
  eng: "Al final del periodo, el profe entrega la nota con una observación. ¿Qué tipos de «nota» puede dar un auditor a unos estados financieros?",
  idea: "El informe expresa la <b>opinión</b> del auditor: si los estados financieros están preparados, en todos los aspectos materiales, conforme al marco aplicable.",
  claves: [
    "<b>Opinión no modificada (limpia)</b>: los estados financieros se presentan razonablemente.",
    "<b>Con salvedades</b>: hay una incorrección material pero no generalizada, o no se obtuvo evidencia de un área concreta.",
    "<b>Desfavorable (adversa)</b>: las incorrecciones son materiales y generalizadas.",
    "<b>Denegación (abstención)</b>: no se pudo obtener evidencia suficiente y el posible efecto es material y generalizado.",
    "Estructura: título, destinatario, opinión primero, fundamento, responsabilidades de la administración y del auditor, firma, fecha y lugar. Las cuestiones clave de la auditoría son obligatorias para entidades cotizadas (NIA 701)."
  ],
  ej: "Una constructora de San Carlos no registró una estimación por una demanda que probablemente perderá, por ₡45 millones (material, pero solo afecta ese pasivo). El auditor emite opinión con salvedades. Si además los inventarios y los ingresos estuvieran mal en todo el balance, la opinión sería desfavorable.",
  prac: [
    { q: "Si hay una incorrección material pero no generalizada, la opinión es:", o: ["Limpia", "Con salvedades", "Desfavorable", "Denegada"], c: 1, fb: "Material pero no generalizada: salvedades (NIA 705)." },
    { q: "Si el auditor no pudo obtener evidencia y el posible efecto es material y generalizado:", o: ["Opinión limpia", "Denegación de opinión", "Con salvedades", "No emite nada y cobra"], c: 1, fb: "Se deniega (se abstiene de) la opinión." },
    { q: "En el informe según la NIA 700 (Revisada), la sección que va primero es:", o: ["La opinión", "La firma", "Los honorarios", "El índice"], c: 0, fb: "La NIA 700 (Revisada) coloca la opinión al inicio." },
    { q: "Las cuestiones clave de la auditoría (NIA 701) son obligatorias para:", o: ["Todas las sodas", "Entidades cotizadas en bolsa", "Personas físicas", "Ninguna entidad"], c: 1, fb: "Son obligatorias para entidades cotizadas y voluntarias en otros casos." }
  ],
  caso: { q: "Indique qué tipo de opinión corresponde: a) todo está razonable; b) un error material solo en propiedad, planta y equipo; c) errores materiales en casi todas las cuentas; d) se quemaron los registros contables.", r: "a) No modificada (limpia). b) Con salvedades. c) Desfavorable. d) Denegación de opinión." },
  cierre: "Cuatro opiniones: limpia, con salvedades, desfavorable y denegada. Lo que decide es si es material y si es generalizado.",
  ticket: "Explique la diferencia entre opinión desfavorable y denegación."
},
{
  id: "emc", num: "NIA para EMC", tit: "Auditoría de entidades menos complejas (antes Declaración 5)", prog: "Declaración 5: auditoría de pequeños negocios (hoy NIA para Entidades Menos Complejas)", ra: 1,
  vig: "La NIA para Entidades Menos Complejas (NIA para EMC) es una norma independiente del IAASB, vigente desde el 15/12/2025 donde se adopte. El IAASB ya prepara su primera revisión para incorporar la NIA 240 (Revisada) y la NIA 570 (Revisada 2024). En Costa Rica, verifique si el Colegio de Contadores Públicos la adoptó.",
  eng: "¿Es igual auditar una pulpería de barrio que un banco con miles de clientes? ¿Deberían usar exactamente las mismas reglas?",
  idea: "La NIA para EMC es una <b>norma separada y completa</b> para auditar empresas sencillas. Da una seguridad razonable igual que las NIA, pero con requisitos más simples y proporcionales.",
  claves: [
    "Reemplaza la antigua «Declaración 5» y la guía sobre pequeños negocios del programa.",
    "Es <b>independiente</b>: el auditor la usa completa, sin consultar las demás NIA (no se mezcla).",
    "No se puede usar en entidades cotizadas ni en las que la ley o el regulador lo prohíban; tampoco cuando hay asuntos complejos.",
    "Características de una entidad menos compleja: pocos dueños que también administran, operaciones sencillas, sistemas simples y pocas líneas de negocio.",
    "El informe indica que la auditoría se hizo con la NIA para EMC y da la misma seguridad razonable."
  ],
  ej: "Un taller mecánico familiar en Grecia, con un dueño-administrador, 6 empleados y un sistema contable sencillo, necesita estados auditados para un crédito bancario. Si la NIA para EMC está adoptada en el país, el auditor podría usarla. Un banco o una empresa que cotiza en la Bolsa Nacional de Valores no podría.",
  prac: [
    { q: "La NIA para EMC sustituye en el programa a la:", o: ["NIA 700", "Declaración 5", "NIA 320", "Ley 8292"], c: 1, fb: "La Declaración 5 trataba sobre pequeños negocios; hoy el referente es la NIA para EMC." },
    { q: "La NIA para EMC NO se puede usar en:", o: ["Un taller familiar", "Una entidad que cotiza en bolsa", "Una pulpería", "Una soda pequeña"], c: 1, fb: "Las entidades cotizadas quedan excluidas." },
    { q: "La NIA para EMC es:", o: ["Un resumen opcional de las NIA", "Una norma independiente que se aplica completa", "Una ley de Costa Rica", "Una NIIF"], c: 1, fb: "Es autónoma y no se combina con las NIA completas." },
    { q: "El nivel de seguridad que da una auditoría con la NIA para EMC es:", o: ["Menor que con las NIA", "Seguridad razonable, igual que con las NIA", "Ninguno", "Absoluto"], c: 1, fb: "Cambia la complejidad de los requisitos, no el nivel de seguridad." }
  ],
  caso: { q: "Clasifique si podría usarse la NIA para EMC (si está adoptada): a) soda con dueño-administrador; b) banco comercial; c) cooperativa de ahorro supervisada por SUGEF; d) librería familiar.", r: "a) Sí. b) No: entidad financiera regulada y compleja. c) Normalmente no: está supervisada y el regulador fija sus propias normas. d) Sí." },
  cierre: "Empresa sencilla, norma sencilla, pero con la misma seguridad razonable.",
  ticket: "Mencione dos características de una entidad menos compleja."
}
];
