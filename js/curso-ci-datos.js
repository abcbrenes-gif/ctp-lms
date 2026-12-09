// Curso «Control interno: Ley 8292 y COSO I, II y III» · 8 módulos de 60 min = 8 horas (pedido del docente, 09-12-2026).
// Fuentes: Ley General de Control Interno n.° 8292 (La Gaceta 169, 4/9/2002); Normas de control interno para el
// Sector Público N-2-2009-CO-DFOE (CGR); COSO Internal Control—Integrated Framework (1992 y 2013); COSO ERM (2004 y 2017).
// Tipos de actividad: x (marque con X), vf, clasifica, pareo, ordena, caso, grupo (en clase, con reloj), ruleta.
window.CURSO_CI = [
{
 id: "m1", tit: "¿Qué es el control interno y por qué existe?", min: 60,
 ind: "Explica el concepto, los objetivos y las limitaciones del control interno mediante ejemplos de la vida diaria y de una empresa.",
 niveles: ["Define el control interno sin relacionarlo con ejemplos.", "Explica el concepto y algunos objetivos con ejemplos incompletos.", "Explica concepto, objetivos y limitaciones con ejemplos propios y pertinentes."],
 guion: [["Activación", 5], ["Exposición paso a paso", 15], ["Actividad: ¿control o no?", 10], ["Actividad en grupo", 15], ["Práctica", 10], ["Cierre", 5]],
 act: "¿Cómo se asegura su familia de que la plata del mes alcance y nadie la gaste sin permiso? Hagan una lista de 3 «reglas» de la casa.",
 teoria: [
  "<b>Control interno:</b> el conjunto de acciones que diseña y aplica la administración para dar <b>seguridad razonable</b> de que se lograrán los objetivos de la organización.",
  "<b>No es solo de contadores:</b> lo hacen todas las personas de la organización, desde la junta directiva hasta el último colaborador.",
  "<b>Objetivos clásicos:</b> proteger los activos, tener información confiable, operar con eficiencia y eficacia, y cumplir las leyes.",
  "<b>Seguridad razonable, no absoluta:</b> ningún control es perfecto. Limitaciones: errores humanos, <b>colusión</b> (varias personas de acuerdo), la gerencia que se salta los controles y el <b>costo-beneficio</b> (el control no debe costar más que lo que protege).",
  "<b>¿Por qué nació COSO?</b> En EE. UU., tras escándalos de información financiera fraudulenta en los años 80, la Comisión Treadway estudió el problema. En 1985 cinco organizaciones profesionales (AICPA, AAA, FEI, IIA e IMA) formaron el <b>Committee of Sponsoring Organizations</b>: COSO.",
  "<b>Las tres versiones del curso:</b> COSO I (1992), marco de control interno · COSO II (2004), gestión de riesgos empresariales (ERM) · COSO III (2013), actualización del marco de control interno con 17 principios.",
  "<b>En Costa Rica:</b> la <b>Ley General de Control Interno n.° 8292</b> (2002) obliga a todo el sector público a tener un sistema de control interno; la Contraloría General emite las normas técnicas."
 ],
 acts: [
  { t: "clasifica", tit: "¿Es un control interno o no?", min: 10, cats: ["Sí es un control", "No es un control"], items: [
   ["La cajera cuenta el dinero al final del día y lo firma el supervisor.", 0], ["El gerente decide abrir una sucursal nueva.", 1], ["Las facturas tienen número consecutivo.", 0], ["Pagar los salarios a fin de mes.", 1],
   ["Solo el bodeguero tiene llave de la bodega.", 0], ["Vender más en diciembre.", 1], ["Comparar el saldo del banco con el de los libros cada mes.", 0], ["Contratar a un nuevo vendedor.", 1]] },
  { t: "grupo", tit: "Las reglas de la soda del colegio", min: 15, txt: "En grupos de 4: imaginen que administran la soda del colegio. Escriban 5 controles para que no se pierda dinero ni mercadería (quién cobra, quién cuenta, dónde se guarda, cómo se registra, quién revisa). Luego cada grupo dice cuál es la limitación de uno de sus controles (por ejemplo, ¿qué pasa si dos personas se ponen de acuerdo?)." },
  { t: "x", tit: "Práctica rápida", min: 10, q: [
   ["El control interno da una seguridad:", ["Absoluta", "Razonable", "Ninguna", "Solo legal"], 1, "Ningún sistema elimina todos los riesgos."],
   ["La colusión es:", ["Un control preventivo", "Que varias personas se pongan de acuerdo para burlar controles", "Un tipo de factura", "Un informe"], 1, "Es una limitación del control interno."],
   ["COSO se formó en:", ["1985", "2013", "1949", "2002"], 0, "Lo formaron cinco organizaciones profesionales de EE. UU."],
   ["La ley costarricense de control interno es la:", ["Ley 7428", "Ley 8292", "Ley 9986", "Ley 1038"], 1, "Ley General de Control Interno, de 2002."],
   ["¿Quién hace control interno?", ["Solo el auditor externo", "Todas las personas de la organización", "Solo Hacienda", "Nadie"], 1, "Es responsabilidad de toda la organización, liderada por la administración."]] }
 ],
 cierre: [["¿Qué significa seguridad razonable?", "Que el control da confianza alta, pero no garantiza que nunca habrá errores o fraudes."], ["Mencione dos limitaciones del control interno.", "Errores humanos, colusión, la gerencia que se salta los controles o el costo-beneficio."]]
},
{
 id: "m2", tit: "COSO I (1992): objetivos, componentes y el cubo", min: 60,
 ind: "Relaciona los tres objetivos y los cinco componentes del COSO I con situaciones de una empresa, mediante el cubo COSO.",
 niveles: ["Enumera los componentes sin relacionarlos con situaciones.", "Relaciona algunos componentes y objetivos con situaciones, con errores.", "Relaciona correctamente objetivos y componentes en todas las situaciones y explica el cubo."],
 guion: [["Activación", 5], ["Exposición paso a paso", 15], ["Actividad: pareo", 10], ["Actividad: clasificar", 10], ["Actividad en grupo: el cubo", 15], ["Cierre", 5]],
 act: "Un edificio tiene cimientos, paredes, puertas, cables y un vigilante. Si quitamos los cimientos, ¿qué pasa con lo demás?",
 teoria: [
  "<b>COSO I</b> se publicó en 1992 con el nombre <i>Internal Control—Integrated Framework</i>. Unificó qué se entiende por control interno.",
  "<b>Tres objetivos:</b> 1) <b>operaciones</b> eficaces y eficientes; 2) <b>confiabilidad de la información</b> financiera; 3) <b>cumplimiento</b> de leyes y normas.",
  "<b>Cinco componentes:</b> <b>ambiente de control</b> (la base: integridad, valores, estructura, «el tono desde arriba»), <b>evaluación de riesgos</b> (identificar y analizar lo que puede impedir los objetivos), <b>actividades de control</b> (autorizaciones, segregación, conciliaciones), <b>información y comunicación</b> (datos útiles que llegan a quien los necesita) y <b>supervisión o monitoreo</b> (revisar que todo siga funcionando).",
  "<b>El ambiente de control es el cimiento:</b> si la dirección no da el ejemplo, los demás controles se debilitan.",
  "<b>El cubo COSO:</b> una cara muestra los objetivos, otra los componentes y otra las unidades de la organización (entidad, divisiones, actividades). Significa que cada componente apoya a cada objetivo en cada área.",
  "<b>Responsables:</b> la dirección diseña el control, la junta lo vigila, los auditores internos lo evalúan y todo el personal lo aplica."
 ],
 acts: [
  { t: "pareo", tit: "Cada componente con su ejemplo", min: 10, pares: [
   ["Ambiente de control", "El gerente cumple las mismas reglas que exige y hay un código de ética."], ["Evaluación de riesgos", "La empresa analiza qué pasaría si sube el tipo de cambio."],
   ["Actividades de control", "Toda compra mayor a ₡500 000 la aprueba el gerente."], ["Información y comunicación", "El reporte diario de ventas llega a tiempo a la gerencia."],
   ["Supervisión", "La auditoría interna revisa cada trimestre si los controles funcionan."]] },
  { t: "clasifica", tit: "¿A qué objetivo apunta?", min: 10, cats: ["Operaciones", "Información", "Cumplimiento"], items: [
   ["Reducir el tiempo de entrega a los clientes.", 0], ["Conciliar el banco cada mes para que los estados estén correctos.", 1], ["Pagar a tiempo las cuotas de la CCSS.", 2], ["Evitar desperdicio de materia prima.", 0],
   ["Que el informe de ventas tenga cifras exactas.", 1], ["Tener vigente el permiso sanitario.", 2]] },
  { t: "grupo", tit: "Construyamos el cubo", min: 15, txt: "En grupos: dibujen un cubo en un cartel. En la cara de arriba escriban los 3 objetivos, en el frente los 5 componentes y en el costado 3 áreas del colegio (soda, biblioteca, laboratorio). Escojan una casilla (por ejemplo, «actividades de control + cumplimiento + soda») y escriban un control concreto. Presentan en 1 minuto." }
 ],
 cierre: [["¿Cuál es el componente base del COSO I?", "El ambiente de control."], ["¿Cuáles son los tres objetivos del COSO I?", "Operaciones, información y cumplimiento."]]
},
{
 id: "m3", tit: "COSO II (2004): gestión de riesgos empresariales (ERM)", min: 60,
 ind: "Aplica los componentes del COSO ERM y las respuestas al riesgo al analizar riesgos de una empresa costarricense.",
 niveles: ["Menciona componentes sin aplicarlos a riesgos.", "Identifica riesgos y propone respuestas, con algunos errores de clasificación.", "Identifica riesgos, los evalúa y propone la respuesta adecuada justificando con el COSO ERM."],
 guion: [["Activación", 5], ["Exposición paso a paso", 15], ["Actividad: ordenar", 8], ["Actividad: respuestas al riesgo", 12], ["Actividad en grupo: matriz", 15], ["Cierre", 5]],
 act: "Antes de un paseo a la playa, ¿qué puede salir mal? Para cada riesgo, ¿lo evita, lo reduce, lo comparte o lo acepta?",
 teoria: [
  "<b>COSO II o COSO ERM</b> (2004, <i>Enterprise Risk Management—Integrated Framework</i>) amplía el COSO I: ya no solo controla, sino que <b>gestiona los riesgos</b> de toda la empresa.",
  "<b>Contexto:</b> surge después de los escándalos de Enron y WorldCom (2001-2002) y de la Ley Sarbanes-Oxley en EE. UU.",
  "<b>Cuatro objetivos:</b> agrega los <b>estratégicos</b> a los de operaciones, información (reporte) y cumplimiento.",
  "<b>Ocho componentes:</b> 1) ambiente interno, 2) establecimiento de objetivos, 3) identificación de eventos, 4) evaluación de riesgos, 5) respuesta a los riesgos, 6) actividades de control, 7) información y comunicación, 8) supervisión.",
  "<b>Apetito de riesgo:</b> cuánto riesgo está dispuesta a asumir la empresa para lograr sus metas. <b>Tolerancia:</b> la variación aceptable alrededor de un objetivo.",
  "<b>Eventos:</b> pueden ser negativos (riesgos) o positivos (oportunidades).",
  "<b>Riesgo inherente y residual:</b> el inherente existe antes de actuar; el residual es el que queda después de la respuesta.",
  "<b>Cuatro respuestas al riesgo:</b> <b>evitar</b> (no hacer la actividad), <b>reducir</b> (controles), <b>compartir</b> (seguros, subcontratar) y <b>aceptar</b> (asumirlo si es bajo).",
  "<b>Actualización:</b> en 2017 COSO publicó una nueva versión del ERM, ligada a la estrategia y el desempeño, con 5 componentes y 20 principios."
 ],
 acts: [
  { t: "ordena", tit: "Ordene los 8 componentes del COSO ERM", min: 8, items: ["Ambiente interno", "Establecimiento de objetivos", "Identificación de eventos", "Evaluación de riesgos", "Respuesta a los riesgos", "Actividades de control", "Información y comunicación", "Supervisión"] },
  { t: "clasifica", tit: "¿Qué respuesta al riesgo es?", min: 12, cats: ["Evitar", "Reducir", "Compartir", "Aceptar"], items: [
   ["Una empresa contrata un seguro contra incendio con el INS.", 2], ["Una cooperativa decide no prestar a clientes sin historial.", 0], ["Se instalan cámaras y arqueos sorpresa en caja.", 1], ["Una soda asume que algún día se rompa un vaso.", 3],
   ["Se subcontrata el transporte de valores a una empresa especializada.", 2], ["Se capacita al personal para reducir errores en planillas.", 1], ["Una empresa no entra a un mercado con mucha inestabilidad.", 0], ["Un riesgo muy bajo y barato se deja como está.", 3]] },
  { t: "grupo", tit: "Matriz de riesgos de una ferretería", min: 15, txt: "En parejas: «Ferretería El Clavo» vende al contado y a crédito, importa herramientas y tiene una bodega. Identifiquen 4 riesgos (por ejemplo, robo en bodega, clientes morosos, alza del dólar, incendio). Para cada uno califiquen probabilidad e impacto (alto, medio, bajo) y escojan la respuesta: evitar, reducir, compartir o aceptar." }
 ],
 cierre: [["¿Qué objetivo agrega el COSO ERM?", "El estratégico."], ["Mencione las cuatro respuestas al riesgo.", "Evitar, reducir, compartir y aceptar."]]
},
{
 id: "m4", tit: "COSO III (2013): 5 componentes y 17 principios", min: 60,
 ind: "Clasifica los 17 principios del COSO 2013 en sus cinco componentes y los aplica a situaciones de control.",
 niveles: ["Menciona algunos principios sin ubicarlos en su componente.", "Ubica la mayoría de los principios en su componente y aplica algunos.", "Ubica los 17 principios y los aplica correctamente a situaciones concretas."],
 guion: [["Activación", 5], ["Exposición paso a paso", 15], ["Actividad: clasificar principios", 12], ["Actividad: ruleta", 8], ["Actividad en grupo: auditores del colegio", 15], ["Cierre", 5]],
 act: "Si una regla dice «sea honesto», ¿cómo se nota en la práctica que alguien la cumple? Den tres señales.",
 teoria: [
  "<b>COSO III</b> (mayo de 2013) actualizó el marco de 1992. Mantiene los <b>5 componentes</b> y los explica con <b>17 principios</b>.",
  "<b>Ambiente de control (principios 1 a 5):</b> 1 compromiso con la integridad y los valores éticos · 2 supervisión independiente de la junta · 3 estructura, autoridad y responsabilidad · 4 compromiso con la competencia del personal · 5 rendición de cuentas.",
  "<b>Evaluación de riesgos (6 a 9):</b> 6 objetivos claros · 7 identificar y analizar riesgos · 8 considerar el <b>riesgo de fraude</b> · 9 identificar y evaluar cambios importantes.",
  "<b>Actividades de control (10 a 12):</b> 10 seleccionar y desarrollar controles · 11 controles generales sobre la <b>tecnología</b> · 12 desplegar controles mediante políticas y procedimientos.",
  "<b>Información y comunicación (13 a 15):</b> 13 información relevante y de calidad · 14 comunicación interna · 15 comunicación externa.",
  "<b>Actividades de supervisión (16 y 17):</b> 16 evaluaciones continuas o independientes · 17 evaluar y comunicar deficiencias.",
  "<b>Regla de eficacia:</b> un sistema de control interno es eficaz cuando los 5 componentes y los 17 principios están <b>presentes y funcionando</b> de forma integrada.",
  "<b>Novedades frente a 1992:</b> más peso a la tecnología, al fraude, a la gobernanza y a los servicios subcontratados."
 ],
 acts: [
  { t: "clasifica", tit: "¿A qué componente pertenece el principio?", min: 12, cats: ["Ambiente de control", "Evaluación de riesgos", "Actividades de control", "Información y comunicación", "Supervisión"], items: [
   ["Compromiso con la integridad y los valores éticos", 0], ["Considerar el riesgo de fraude", 1], ["Controles generales sobre la tecnología", 2], ["Comunicación externa", 3], ["Evaluar y comunicar deficiencias", 4],
   ["Compromiso con la competencia del personal", 0], ["Identificar y evaluar cambios importantes", 1], ["Políticas y procedimientos", 2], ["Información relevante y de calidad", 3], ["Evaluaciones continuas o independientes", 4],
   ["Rendición de cuentas", 0], ["Objetivos claros", 1]] },
  { t: "ruleta", tit: "Ruleta de principios", min: 8, txt: "Gire la ruleta: sale un principio. Quien tenga la palabra da un ejemplo de cómo se cumple en el colegio o en una empresa.", items: ["1 Integridad y valores éticos", "2 Supervisión de la junta", "3 Estructura y autoridad", "4 Competencia del personal", "5 Rendición de cuentas", "6 Objetivos claros", "7 Identificar riesgos", "8 Riesgo de fraude", "9 Cambios importantes", "10 Actividades de control", "11 Controles de tecnología", "12 Políticas y procedimientos", "13 Información de calidad", "14 Comunicación interna", "15 Comunicación externa", "16 Evaluaciones", "17 Comunicar deficiencias"] },
  { t: "grupo", tit: "Auditores del colegio", min: 15, txt: "En grupos, cada uno recibe un componente. Recorran mentalmente un proceso del colegio (préstamo de libros, giras, venta de la soda) y encuentren un principio que sí se cumple y otro que falla. Escriban la falla como hallazgo: condición, criterio (el principio), efecto y recomendación." }
 ],
 cierre: [["¿Cuántos principios tiene el COSO 2013 y cuántos componentes?", "17 principios y 5 componentes."], ["¿Qué principio trata el fraude y en qué componente está?", "El 8, en evaluación de riesgos."]]
},
{
 id: "m5", tit: "Ley 8292 (I): ámbito, conceptos, objetivos y responsables", min: 60,
 ind: "Explica el ámbito, los objetivos y los responsables del sistema de control interno según la Ley 8292, al analizar casos del sector público.",
 niveles: ["Menciona la ley sin explicar objetivos ni responsables.", "Explica objetivos y responsables con imprecisiones.", "Explica ámbito, objetivos (art. 8), órganos (art. 9) y responsables (arts. 10 y 12) aplicándolos a casos."],
 guion: [["Activación", 5], ["Exposición paso a paso", 18], ["Actividad: falso o verdadero", 8], ["Actividad: pareo de artículos", 9], ["Caso", 15], ["Cierre", 5]],
 act: "Cada colón que pagan sus papás en impuestos llega al Estado. ¿Quién debe cuidar que ese dinero se use bien dentro de un ministerio o una municipalidad?",
 teoria: [
  "<b>La ley:</b> Ley General de Control Interno n.° 8292, del 31 de julio de 2002, publicada en La Gaceta n.° 169 del 4 de setiembre de 2002.",
  "<b>Ámbito (art. 1):</b> establece los criterios mínimos que deben cumplir la Contraloría General y los entes y órganos sujetos a su fiscalización en el sistema de control interno.",
  "<b>Definiciones (art. 2):</b> <b>administración activa</b> (los órganos que deciden y ejecutan, incluido el jerarca), <b>jerarca</b> (superior máximo, unipersonal o colegiado) y <b>titular subordinado</b> (funcionario a cargo de un proceso, con autoridad para ordenar y tomar decisiones).",
  "<b>La Contraloría (art. 3)</b> dicta la normativa técnica de control interno; por eso existen las <b>Normas de control interno para el Sector Público</b> (N-2-2009-CO-DFOE).",
  "<b>Obligación (art. 7):</b> todos los entes y órganos sujetos deben tener un sistema de control interno aplicable, completo, razonable, integrado y congruente con sus competencias.",
  "<b>Objetivos (art. 8):</b> a) proteger y conservar el patrimonio público contra pérdida, despilfarro, uso indebido, irregularidad o acto ilegal; b) exigir confiabilidad y oportunidad de la información; c) garantizar eficiencia y eficacia de las operaciones; d) cumplir el ordenamiento jurídico y técnico.",
  "<b>Órganos (art. 9):</b> la <b>administración activa</b> y la <b>auditoría interna</b> son los componentes orgánicos del sistema.",
  "<b>Responsables (art. 10):</b> el jerarca y los titulares subordinados deben <b>establecer, mantener, perfeccionar y evaluar</b> el sistema de control interno.",
  "<b>Deberes (art. 12):</b> velar por el desarrollo de la actividad a su cargo, tomar medidas correctivas ante desviaciones, analizar e implantar las recomendaciones de la auditoría interna y de la Contraloría, y asegurar que el sistema funcione."
 ],
 acts: [
  { t: "vf", tit: "Falso o verdadero de la Ley 8292", min: 8, q: [
   ["La Ley 8292 es de 2002.", true, ""], ["La auditoría interna y la administración activa son los órganos del sistema de control interno.", true, ""],
   ["Solo el auditor interno es responsable del control interno.", false, "Son responsables el jerarca y los titulares subordinados (art. 10)."], ["Proteger el patrimonio público es un objetivo del sistema (art. 8).", true, ""],
   ["La Contraloría no puede emitir normas de control interno.", false, "El art. 3 le da esa facultad."], ["El jerarca debe analizar e implantar las recomendaciones de la auditoría interna.", true, ""]] },
  { t: "pareo", tit: "Cada artículo con su tema", min: 9, pares: [["Artículo 7", "Obligación de tener un sistema de control interno"], ["Artículo 8", "Concepto y objetivos del sistema"], ["Artículo 9", "Órganos del sistema"], ["Artículo 10", "Responsabilidad del jerarca y titulares subordinados"], ["Artículo 12", "Deberes del jerarca y titulares subordinados"]] },
  { t: "caso", tit: "Caso: la municipalidad sin control", min: 15, q: "En una municipalidad, la proveeduría compra sin presupuesto aprobado, nadie concilia las cuentas desde hace 6 meses y el alcalde dice que «eso es asunto de la auditoría». Con base en los artículos 8, 10 y 12, explique qué objetivos se incumplen, quién es responsable y qué debe hacer.", r: "Se incumplen los objetivos del art. 8: proteger el patrimonio (compras sin presupuesto), confiabilidad de la información (sin conciliaciones) y cumplimiento del ordenamiento. El responsable es el jerarca y los titulares subordinados (art. 10), no la auditoría. Según el art. 12 deben tomar medidas correctivas: exigir presupuesto antes de comprar, conciliar mensualmente y analizar las recomendaciones de la auditoría interna." }
 ],
 cierre: [["¿Qué cuatro verbos definen la responsabilidad del jerarca (art. 10)?", "Establecer, mantener, perfeccionar y evaluar."], ["¿Quiénes son los órganos del sistema (art. 9)?", "La administración activa y la auditoría interna."]]
},
{
 id: "m6", tit: "Ley 8292 (II): los 5 componentes, el SEVRI y la comparación con COSO", min: 60,
 ind: "Compara los componentes funcionales de la Ley 8292 con los del COSO, mediante un cuadro comparativo y la aplicación a casos.",
 niveles: ["Enumera componentes de la ley sin compararlos.", "Compara componentes con COSO de forma incompleta.", "Compara todos los componentes, explica el SEVRI y aplica la comparación a un caso."],
 guion: [["Activación", 5], ["Exposición paso a paso", 15], ["Actividad: pareo ley-COSO", 8], ["Actividad: clasificar deberes", 12], ["Actividad en grupo: SEVRI", 15], ["Cierre", 5]],
 act: "Si COSO es «receta internacional» y la Ley 8292 es «receta tica», ¿se parecerán? Adivinen cuántos ingredientes tiene cada una.",
 teoria: [
  "<b>Componentes funcionales de la Ley 8292</b> (arts. 13 a 17): <b>ambiente de control</b>, <b>valoración del riesgo</b>, <b>actividades de control</b>, <b>sistemas de información</b> y <b>seguimiento</b>. Son los mismos cinco del COSO, con nombres parecidos.",
  "<b>Ambiente de control (art. 13):</b> mantener y demostrar integridad y valores éticos, fomentar una actitud de apoyo al control, desarrollar una estructura organizativa adecuada y establecer políticas de personal.",
  "<b>Valoración del riesgo (art. 14):</b> identificar y analizar los riesgos relevantes, adoptar medidas para operar en un nivel de riesgo aceptable y establecer los mecanismos para administrarlo.",
  "<b>Actividades de control (art. 15):</b> documentar, actualizar y divulgar políticas, normas y procedimientos; autorizaciones y aprobaciones, protección de activos, conciliaciones, segregación de funciones y documentación de las transacciones.",
  "<b>Sistemas de información (art. 16):</b> información de calidad que se comunique a tiempo a quien la necesita, archivo institucional y controles sobre la tecnología.",
  "<b>Seguimiento (art. 17):</b> revisar en forma constante el sistema, hacer <b>autoevaluaciones</b> al menos una vez al año y atender las recomendaciones de la auditoría y la Contraloría.",
  "<b>SEVRI (art. 18):</b> el <b>Sistema Específico de Valoración del Riesgo Institucional</b>: cada institución identifica, analiza, evalúa, administra, revisa, documenta y comunica sus riesgos.",
  "<b>Responsabilidad del funcionamiento (art. 19):</b> el jerarca y los titulares subordinados deben velar por que el sistema funcione; los funcionarios que incumplan injustificadamente sus deberes de control pueden ser sancionados."
 ],
 acts: [
  { t: "pareo", tit: "Ley 8292 frente a COSO", min: 8, pares: [["Ambiente de control (art. 13)", "Ambiente de control"], ["Valoración del riesgo (art. 14)", "Evaluación de riesgos"], ["Actividades de control (art. 15)", "Actividades de control"], ["Sistemas de información (art. 16)", "Información y comunicación"], ["Seguimiento (art. 17)", "Supervisión o monitoreo"]] },
  { t: "clasifica", tit: "¿Qué componente de la ley cumple cada acción?", min: 12, cats: ["Ambiente", "Riesgo", "Actividades", "Información", "Seguimiento"], items: [
   ["Aprobar un código de ética institucional.", 0], ["Aplicar el SEVRI para los riesgos de una obra.", 1], ["Conciliar las cuentas bancarias cada mes.", 2], ["Mantener un archivo institucional ordenado.", 3], ["Hacer la autoevaluación anual del control interno.", 4],
   ["Separar quien compra de quien paga.", 2], ["Definir el organigrama y los puestos.", 0], ["Entregar a tiempo los informes al concejo.", 3], ["Dar seguimiento a las recomendaciones de la auditoría.", 4], ["Analizar qué pasa si se atrasa una transferencia del Gobierno.", 1]] },
  { t: "grupo", tit: "Nuestro SEVRI del colegio", min: 15, txt: "En grupos: escojan un proceso del colegio (graduación, giras, comedor). Sigan los pasos del SEVRI: 1) identificar 3 riesgos, 2) analizarlos (probabilidad e impacto), 3) evaluarlos (¿aceptable o no?), 4) proponer cómo administrarlos, 5) decir quién revisa y cómo se comunica." }
 ],
 cierre: [["¿Qué componente de la ley equivale a «supervisión» en COSO?", "El seguimiento (art. 17)."], ["¿Qué es el SEVRI?", "El Sistema Específico de Valoración del Riesgo Institucional (art. 18)."]]
},
{
 id: "m7", tit: "Ley 8292 (III): la auditoría interna, las recomendaciones y las sanciones", min: 60,
 ind: "Explica las funciones de la auditoría interna, los plazos para atender sus recomendaciones y las responsabilidades por incumplimiento según la Ley 8292, al resolver casos.",
 niveles: ["Describe la auditoría interna sin relacionarla con la ley.", "Explica funciones o plazos con errores.", "Explica funciones, independencia, plazos y sanciones, y los aplica a casos."],
 guion: [["Activación", 5], ["Exposición paso a paso", 15], ["Actividad: ordenar el trámite", 8], ["Actividad: marque con X", 10], ["Debate", 17], ["Cierre", 5]],
 act: "Si el árbitro de un partido fuera empleado de uno de los equipos, ¿confiaría en él? ¿Qué necesita un auditor interno para ser creíble?",
 teoria: [
  "<b>Obligación (art. 20):</b> todos los entes y órganos sujetos deben tener auditoría interna, salvo los que la Contraloría exima.",
  "<b>Concepto (art. 21):</b> actividad independiente, objetiva y asesora que da seguridad al ente porque valida y mejora sus operaciones; evalúa el control interno, la gestión de riesgos y la dirección.",
  "<b>Competencias (art. 22):</b> realizar auditorías, verificar el cumplimiento y la eficacia del control interno, asesorar y <b>advertir</b> al jerarca, autorizar libros y dar seguimiento a las recomendaciones.",
  "<b>Independencia (art. 25):</b> los funcionarios de la auditoría interna ejercen sus funciones con independencia funcional y de criterio respecto del jerarca y de los demás órganos de la administración activa.",
  "<b>Plazos para las recomendaciones:</b> el titular subordinado tiene <b>10 días hábiles</b> para ordenar implantar las recomendaciones o, si discrepa, elevarlas al jerarca (art. 36); el jerarca resuelve en <b>30 días hábiles</b> (art. 37); si las rechaza, la auditoría puede acudir a la Contraloría.",
  "<b>Responsabilidades y sanciones (arts. 39 a 41):</b> el jerarca y los titulares subordinados incurren en responsabilidad administrativa y civil si debilitan el sistema de control interno o no adoptan las acciones para establecerlo, mantenerlo, perfeccionarlo y evaluarlo. Las sanciones (art. 41) van desde la amonestación escrita y la suspensión sin goce de salario hasta la separación del cargo sin responsabilidad patronal.",
  "<b>Actualidad (2026):</b> la Ley n.° 10881, publicada el 20 de abril de 2026, reformó artículos de la Ley 8292 sobre las auditorías internas. La Contraloría presentó una acción de inconstitucionalidad que la Sala Constitucional admitió en junio de 2026. Antes de dar la clase, verifique en qué estado está."
 ],
 acts: [
  { t: "ordena", tit: "El trámite de una recomendación de auditoría", min: 8, items: ["La auditoría interna emite su informe con recomendaciones", "El titular subordinado lo recibe", "En 10 días hábiles ordena implantar las recomendaciones o eleva su discrepancia al jerarca", "El jerarca resuelve en 30 días hábiles", "La auditoría da seguimiento a la implantación"] },
  { t: "x", tit: "Marque con X", min: 10, q: [
   ["La auditoría interna es una actividad:", ["Dependiente del tesorero", "Independiente, objetiva y asesora", "Del Ministerio de Hacienda", "Optativa siempre"], 1, "Art. 21."],
   ["El plazo del titular subordinado para atender recomendaciones es:", ["10 días hábiles", "1 año", "3 días naturales", "No hay plazo"], 0, "Art. 36."],
   ["El jerarca resuelve las discrepancias en:", ["30 días hábiles", "5 días", "6 meses", "Cuando quiera"], 0, "Art. 37."],
   ["Debilitar con acciones u omisiones el sistema de control interno genera:", ["Un premio", "Responsabilidad administrativa y civil", "Nada", "Solo una conversación"], 1, "Art. 39."],
   ["La sanción más grave prevista en el art. 41 es:", ["Amonestación escrita", "Separación del cargo sin responsabilidad patronal", "Un llamado verbal", "Cambio de oficina"], 1, "Art. 41."]] },
  { t: "grupo", tit: "Debate: ¿quién controla al controlador?", min: 17, txt: "Dos bandos. Bando A: «La auditoría interna necesita total independencia del jerarca». Bando B: «El jerarca debe poder dirigir a la auditoría interna». Cada bando tiene 3 minutos para argumentar, 2 para responder y 1 para cerrar. Usen el art. 25 y la discusión actual sobre la Ley 10881. Al final, el grupo vota y el docente resume." }
 ],
 cierre: [["¿Qué artículo garantiza la independencia de la auditoría interna?", "El artículo 25."], ["¿Cuántos días tiene el jerarca para resolver?", "30 días hábiles (art. 37)."]]
},
{
 id: "m8", tit: "Taller integrador: evaluemos un sistema de control interno", min: 60,
 ind: "Evalúa el sistema de control interno de un caso con base en la Ley 8292 y el COSO 2013, mediante hallazgos y recomendaciones.",
 niveles: ["Identifica debilidades sin relacionarlas con la ley ni con COSO.", "Redacta hallazgos con base en la ley o COSO, con partes incompletas.", "Redacta hallazgos completos (condición, criterio, efecto, recomendación) citando artículo y principio."],
 guion: [["Activación", 5], ["Repaso con ruleta", 10], ["Lectura del caso", 10], ["Trabajo en grupo: hallazgos", 20], ["Prueba corta", 10], ["Cierre", 5]],
 act: "Repaso relámpago: en 30 segundos, digan los 5 componentes. ¿Cambian entre COSO y la Ley 8292?",
 teoria: [
  "<b>Hallazgo de auditoría:</b> <b>condición</b> (lo que pasa) · <b>criterio</b> (lo que debería pasar: artículo de la ley, principio COSO o norma) · <b>efecto</b> (riesgo o daño) · <b>recomendación</b> (qué hacer).",
  "<b>Caso «Junta de Educación Escuela Las Brisas»:</b> administra ₡45 millones al año. La tesorera cobra, deposita y registra. No hay conciliaciones desde marzo. Las compras se hacen sin cotizaciones. No hay código de ética ni autoevaluación anual. El presidente firma cheques en blanco. La información a la comunidad no se publica.",
  "<b>Pistas:</b> busque fallas en cada componente: ambiente (ética, estructura), riesgo (nadie analiza riesgos), actividades (segregación, conciliaciones, cheques), información (rendición de cuentas) y seguimiento (autoevaluación).",
  "<b>Recuerde:</b> cite el artículo de la Ley 8292 (13 a 17) y el principio COSO (1 a 17) en el criterio."
 ],
 acts: [
  { t: "ruleta", tit: "Ruleta de repaso", min: 10, txt: "Gire y responda en voz alta.", items: ["Objetivos del COSO I", "Componentes del COSO ERM", "Respuestas al riesgo", "Principio 8 del COSO 2013", "Artículo 8 de la Ley 8292", "Órganos del sistema (art. 9)", "¿Qué es el SEVRI?", "Plazo del art. 36", "Independencia de la auditoría interna", "Limitaciones del control interno", "Apetito de riesgo", "Componentes de la Ley 8292"] },
  { t: "caso", tit: "Hallazgos del caso Las Brisas", min: 20, q: "En grupos, redacten 3 hallazgos completos del caso «Junta de Educación Escuela Las Brisas» (condición, criterio con artículo y principio, efecto y recomendación).", r: "Ejemplo 1: Condición: la tesorera cobra, deposita y registra. Criterio: art. 15 de la Ley 8292 (segregación de funciones) y principio 10 del COSO. Efecto: faltantes o desvíos que nadie detecta. Recomendación: separar funciones y que otra persona revise cada depósito. Ejemplo 2: Condición: no hay conciliaciones desde marzo. Criterio: art. 15 y principio 12. Efecto: errores sin detectar. Recomendación: conciliar cada mes y firmar la revisión. Ejemplo 3: Condición: no existe código de ética ni autoevaluación anual. Criterio: arts. 13 y 17, principios 1 y 16. Efecto: cultura de control débil. Recomendación: aprobar un código y hacer la autoevaluación anual." },
  { t: "x", tit: "Prueba corta final", min: 10, q: [
   ["¿Cuántos componentes tiene el COSO ERM 2004?", ["5", "8", "17", "3"], 1, "Ocho componentes."],
   ["¿Cuántos principios tiene el COSO 2013?", ["17", "20", "5", "8"], 0, "17 principios en 5 componentes."],
   ["El objetivo agregado por el COSO ERM es:", ["Estratégico", "Contable", "Tributario", "Social"], 0, "Se suma a operaciones, información y cumplimiento."],
   ["El artículo 18 de la Ley 8292 trata:", ["El SEVRI", "La auditoría interna", "Las sanciones", "El presupuesto"], 0, "Sistema Específico de Valoración del Riesgo Institucional."],
   ["«Que la tesorera cobre, deposite y registre» incumple:", ["La segregación de funciones", "El apetito de riesgo", "La comunicación externa", "Ninguna norma"], 0, "Actividades de control (art. 15)."],
   ["Los responsables de establecer el sistema de control interno son:", ["El jerarca y los titulares subordinados", "Los estudiantes", "La Contraloría", "El auditor externo"], 0, "Art. 10."]] }
 ],
 cierre: [["¿Cuáles son las 4 partes de un hallazgo?", "Condición, criterio, efecto y recomendación."], ["¿Qué tienen en común COSO y la Ley 8292?", "Los mismos cinco componentes del control interno."]]
}
];
