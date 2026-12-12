// Lectura completa de cada NIA · Lote 3: NIA 530, 600, 610, 700 y NIA para EMC.
window.NIA_LECT = window.NIA_LECT || {};
Object.assign(window.NIA_LECT, {
"530": {
 rel: "AU1.5",
 deque: [
  "Para saber si una olla de arroz quedó bien, nadie se la come toda: se revuelve y se prueba una cucharada. Si la cucharada sabe bien, probablemente toda la olla también. Eso es muestrear, y en auditoría lo regula la NIA 530.",
  "En lenguaje NIA: «Muestreo de auditoría». En lenguaje real: <b>el auditor revisa una parte representativa de los documentos y, con los resultados, saca conclusiones sobre el total</b>.",
  "La clave es que la muestra represente bien a toda la población y que el auditor calcule cuánto error podría haber en lo que no revisó."
 ],
 caract: [
  ["Definición", "Aplicar procedimientos a menos del 100 % de los elementos de una población, de forma que todas las unidades de muestreo tengan posibilidad de ser seleccionadas."],
  ["Estadístico y no estadístico", "El estadístico usa selección aleatoria y probabilidades para medir el riesgo; el no estadístico se basa en el juicio del auditor. En ambos existe riesgo de muestreo."],
  ["Riesgo de muestreo", "Que la conclusión obtenida con la muestra sea distinta de la que se obtendría revisando toda la población. El riesgo ajeno al muestreo, en cambio, viene de errores del auditor (por ejemplo, aplicar mal un procedimiento)."],
  ["Métodos de selección", "Aleatoria (números al azar), sistemática (intervalo = población ÷ muestra, con inicio al azar), por unidad monetaria (favorece partidas grandes) y al azar sin sesgo consciente. La selección en bloque (todas las de un mes) rara vez es apropiada."],
  ["Estratificación y elementos clave", "Dividir la población en grupos similares (por ejemplo, por montos). Las partidas muy grandes o inusuales se revisan al 100 % y no forman parte del muestreo."],
  ["Conceptos de evaluación", "Desviación = falla de un control. Incorrección tolerable = máximo error aceptable. Anomalía = error comprobado que no representa a la población."],
  ["Proyección", "Los errores encontrados en la muestra se extrapolan para estimar el error total de la población."]
 ],
 caso: { emp: "«TicketFest», app de venta de entradas a conciertos", txt: [
  "TicketFest vendió 2 400 entradas con descuento estudiantil en el año. El descuento solo aplica si el comprador sube su carné. El auditor quiere probar ese control.",
  "<b>Selección sistemática:</b> muestra de 60 entradas. Intervalo = 2 400 ÷ 60 = 40. Inicio al azar: 13. Se revisan las entradas 13, 53, 93, 133… hasta completar 60.",
  "🕵️ <b>Hallazgo:</b> en 6 de las 60 entradas (10 %) no hay carné. Tasa de desviación de la muestra = 10 %. El auditor había fijado una desviación tolerable del 5 %.",
  "<b>Resolución del detective:</b> como la desviación supera lo tolerable, el control no es confiable. El auditor proyecta que cerca de 240 entradas tendrían descuento indebido, amplía las pruebas sustantivas sobre los ingresos y comunica la deficiencia a la gerencia."
 ]},
 imp_nia: [
  "Revisar el 100 % de miles de facturas sería lento y costoso. El muestreo permite sacar conclusiones confiables revisando una parte, siempre que la muestra sea representativa y bien evaluada.",
  "La NIA 530 da reglas para que las conclusiones sean defendibles: cómo elegir, cuántos elementos revisar y cómo proyectar los errores."
 ],
 imp_conta: [
  "El contador ve el muestreo en acción cuando el auditor le pide «las facturas 13, 53, 93…». Entender la lógica le ayuda a tener los documentos ordenados por número y disponibles.",
  "Además, las herramientas de análisis de datos de hoy permiten revisar el 100 % de algunas transacciones electrónicas, pero el muestreo sigue siendo indispensable para documentos físicos y pruebas que requieren juicio."
 ],
 vocab: [["Muestreo", "Revisar menos del 100 % de la población para concluir sobre ella."], ["Población", "Conjunto completo de elementos."], ["Unidad de muestreo", "Cada elemento de la población."], ["Muestra", "Parte de la población que se revisa."], ["Selección sistemática", "Elegir con un intervalo fijo desde un inicio al azar."], ["Estratificación", "Dividir la población en grupos similares."], ["Riesgo de muestreo", "Que la muestra lleve a una conclusión distinta de la real."], ["Desviación", "Falla en un control."], ["Incorrección tolerable", "Máximo error aceptable en la población."], ["Proyección", "Extrapolar los errores de la muestra al total."]],
 mitos: [["«El muestreo estadístico elimina el riesgo».", "Lo mide, pero no lo elimina."], ["«Revisar todo un mes es una buena muestra del año».", "La selección en bloque rara vez representa al año completo."], ["«A más seguridad, menor muestra».", "A más seguridad buscada, mayor muestra."]],
 recordar: ["Muestra representativa → conclusión sobre el total.", "Intervalo = población ÷ muestra.", "Partidas clave al 100 %.", "Los errores se proyectan."],
 preguntas: ["¿Qué es el riesgo de muestreo?", "Calcule el intervalo para una población de 1 500 y una muestra de 50.", "¿Por qué el control de TicketFest no es confiable?", "¿Qué diferencia hay entre desviación y anomalía?", "¿Qué partidas se revisan al 100 %?"]
},
"600": {
 rel: "AU1.6",
 deque: [
  "Una cadena de restaurantes tiene locales en Costa Rica y Panamá. En Panamá la audita otra firma. ¿Puede el auditor de la casa matriz firmar la opinión de todo el grupo sin saber cómo trabajó esa otra firma? La NIA 600 responde que no.",
  "En lenguaje NIA: «Consideraciones especiales: auditorías de estados financieros de grupos (incluido el trabajo de los auditores de componentes)». En lenguaje real: <b>cuando una empresa tiene subsidiarias o sucursales, el auditor del grupo puede usar el trabajo de otros auditores, pero debe dirigirlos, revisarlos y asumir toda la responsabilidad</b>.",
  "El programa del MEP la llama «uso del trabajo de otro auditor». La versión revisada se aplica a auditorías de grupos de periodos que inician desde el 15 de diciembre de 2023 y tiene un enfoque basado en riesgos."
 ],
 caract: [
  ["Grupo y componente", "Grupo = entidad que consolida la información de varias unidades (matriz y subsidiarias). Componente = cada entidad, sucursal o unidad incluida en los estados del grupo."],
  ["Responsabilidad", "El socio del encargo del grupo responde por la dirección, supervisión y revisión de toda la auditoría y por la opinión consolidada. El informe no reparte la responsabilidad con otros auditores."],
  ["Auditores de componentes", "Se evalúan su competencia, su capacidad y su independencia. Si no son independientes, su trabajo no se puede usar."],
  ["Enfoque basado en riesgos", "El equipo del grupo decide qué trabajo hacer en cada componente según los riesgos de incorrección material de los estados consolidados."],
  ["Comunicación en ambas direcciones", "El equipo del grupo envía instrucciones claras (materialidad, riesgos, plazos) y recibe informes de los hallazgos de cada componente."],
  ["Materialidad del componente", "Es menor que la del grupo para considerar el riesgo de agregación: errores pequeños en varios componentes pueden sumar un error material."],
  ["Consolidación", "El equipo del grupo evalúa el proceso de consolidación, incluidas las eliminaciones de transacciones entre compañías."]
 ],
 caso: { emp: "«Urban Fit Group», cadena de gimnasios con sucursal en Panamá", txt: [
  "Urban Fit Group S.A. (San José) tiene 5 gimnasios en Costa Rica y una subsidiaria con 2 gimnasios en Panamá, auditada por la firma panameña «Auditores del Istmo».",
  "🕵️ <b>Pista 1:</b> la subsidiaria de Panamá representa el 30 % de los ingresos del grupo. 🕵️ <b>Pista 2:</b> la matriz le vende equipos a la subsidiaria (transacciones entre compañías). 🕵️ <b>Pista 3:</b> la materialidad del grupo es ₡15 millones.",
  "<b>Acciones del auditor del grupo:</b> confirma la independencia y la competencia de Auditores del Istmo; les envía instrucciones con una materialidad del componente de ₡9 millones y les pide atender los ingresos por membresías y el tipo de cambio; revisa sus papeles sobre ingresos; y verifica que la venta de equipos entre compañías se elimine en el consolidado.",
  "<b>Resolución del detective:</b> la opinión sobre los estados consolidados la firma solo el auditor del grupo, después de revisar lo necesario del trabajo panameño."
 ]},
 imp_nia: [
  "Muchas empresas costarricenses tienen subsidiarias en otros países o forman parte de grupos internacionales. La NIA 600 asegura que la opinión sobre todo el grupo sea confiable, aunque intervengan varios auditores.",
  "El riesgo de agregación es un aporte clave: obliga a pensar que muchos errores pequeños dispersos pueden formar uno grande."
 ],
 imp_conta: [
  "El contador del grupo prepara los estados consolidados: suma las cifras de la matriz y de las subsidiarias y elimina las transacciones entre ellas. La NIA 600 explica por qué el auditor revisa con tanto detalle esas eliminaciones.",
  "También le recuerda que las subsidiarias deben usar políticas contables uniformes y entregar su información a tiempo para el cierre del grupo."
 ],
 vocab: [["Grupo", "Conjunto de matriz y subsidiarias."], ["Componente", "Entidad o unidad incluida en el grupo."], ["Estados consolidados", "Estados que integran a todo el grupo como si fuera una sola entidad."], ["Auditor del grupo", "Responsable de la opinión consolidada."], ["Auditor del componente", "Auditor que trabaja sobre un componente a pedido del grupo."], ["Riesgo de agregación", "Que errores pequeños en varios componentes sumen uno material."], ["Materialidad del componente", "Cifra menor que la del grupo, para cada componente."], ["Eliminaciones", "Ajustes que quitan las transacciones entre compañías del grupo."], ["Subsidiaria", "Empresa controlada por otra."], ["Matriz", "Empresa que controla al grupo."]],
 mitos: [["«Si otra firma auditó la subsidiaria, ya no es mi responsabilidad».", "El auditor del grupo responde por toda la opinión."], ["«La comunicación es solo del componente al grupo».", "Es en ambas direcciones."], ["«La materialidad del componente es igual a la del grupo».", "Suele ser menor por el riesgo de agregación."]],
 recordar: ["El auditor del grupo firma y responde.", "Competencia e independencia del auditor del componente.", "Enfoque basado en riesgos (vigente desde el 15/12/2023).", "Riesgo de agregación y eliminaciones."],
 preguntas: ["¿Qué es un componente?", "¿Quién responde por la opinión consolidada?", "¿Qué instrucciones envió el auditor de Urban Fit a Panamá?", "Explique el riesgo de agregación con un ejemplo.", "¿Qué hace el contador del grupo al consolidar?"]
},
"610": {
 rel: "AU1.6",
 deque: [
  "Muchas instituciones tienen su propio equipo de auditores trabajando todo el año: la auditoría interna. Cuando llega el auditor externo, ¿puede aprovechar lo que ellos ya revisaron? La NIA 610 dice que sí, pero con condiciones.",
  "En lenguaje NIA: «Utilización del trabajo de los auditores internos». En lenguaje real: <b>el auditor externo puede usar el trabajo de la auditoría interna si comprueba que es objetiva, competente y ordenada, pero la opinión sigue siendo responsabilidad solo suya</b>.",
  "En Costa Rica, en el sector público, la auditoría interna está regulada por la Ley General de Control Interno n.° 8292 y la normativa de la Contraloría. A nivel internacional, el Instituto de Auditores Internos (IIA) publicó las Normas Globales de Auditoría Interna, vigentes desde el 9 de enero de 2025."
 ],
 caract: [
  ["Interna frente a externa", "La auditoría interna es parte de la entidad y evalúa riesgos, control y gobierno durante todo el año. La externa es independiente y opina sobre los estados financieros."],
  ["Tres aspectos que se evalúan", "Objetividad (a quién reporta: si reporta a quien audita, se debilita), competencia (formación y experiencia) y enfoque sistemático y disciplinado (planificación, supervisión, documentación y calidad)."],
  ["Cuánto se puede usar", "Menos en áreas de mucho juicio o alto riesgo (por ejemplo, estimaciones complejas); más en tareas rutinarias (arqueos, conciliaciones simples)."],
  ["Comprobación", "El auditor externo reejecuta parte del trabajo de los auditores internos para confirmar que es adecuado."],
  ["Asistencia directa", "Que los auditores internos trabajen bajo la dirección del externo; solo se permite si la ley lo autoriza y con salvaguardas."],
  ["Responsabilidad", "Usar el trabajo interno no reduce la responsabilidad del auditor externo por su opinión."],
  ["Sector público costarricense", "La auditoría interna depende orgánicamente del jerarca y tiene independencia funcional y de criterio (Ley 8292). La Ley 10881 de 2026 reformó varios artículos y su constitucionalidad está en discusión."]
 ],
 caso: { emp: "«Universidad Técnica del Pacífico» (ficticia)", txt: [
  "La universidad tiene una auditoría interna de 5 personas que reporta al Consejo Universitario. Durante el año hicieron 40 arqueos de cajas chicas y revisaron las becas estudiantiles.",
  "🕵️ <b>Pista 1:</b> la auditoría interna reporta al máximo órgano, no a la tesorería (objetividad adecuada). 🕵️ <b>Pista 2:</b> el equipo tiene contadores públicos con experiencia (competencia). 🕵️ <b>Pista 3:</b> sus papeles están planificados, supervisados y documentados (enfoque sistemático).",
  "<b>Decisión del auditor externo:</b> usa los arqueos de caja chica después de reejecutar 5 de ellos y comprobar que los resultados coinciden. Para la estimación de cuentas incobrables (mucho juicio), hace su propio trabajo.",
  "<b>Resolución del detective:</b> el auditor externo aprovecha el trabajo interno en lo rutinario, ahorra tiempo y mantiene su propio trabajo en lo que requiere más juicio. La opinión la firma solo él."
 ]},
 imp_nia: [
  "La NIA 610 permite que la auditoría externa sea más eficiente sin perder calidad: se evita duplicar trabajo que ya se hizo bien.",
  "También fortalece la relación entre auditoría interna y externa: ambas buscan que la entidad tenga buen control y que su información sea confiable."
 ],
 imp_conta: [
  "El contador trabaja con los dos tipos de auditores: la interna revisa sus procesos durante el año y la externa al cierre. Conocer la NIA 610 le ayuda a entender qué revisa cada uno y por qué.",
  "Muchos contadores trabajan en auditorías internas, especialmente en el sector público. Allí aplican la Ley 8292 y las normas del IIA, y su trabajo puede ser usado por el auditor externo si es objetivo y bien documentado."
 ],
 vocab: [["Auditoría interna", "Actividad independiente y objetiva dentro de la entidad."], ["Auditoría externa", "Auditoría independiente que emite la opinión."], ["Objetividad", "Actuar sin sesgos ni conflictos de interés."], ["Competencia", "Formación y experiencia."], ["Enfoque sistemático y disciplinado", "Trabajo planificado, supervisado y documentado."], ["Reejecución", "Volver a hacer parte del trabajo para comprobarlo."], ["Asistencia directa", "Internos trabajando bajo dirección del externo."], ["Jerarca", "Máximo órgano o superior de una institución pública."], ["Ley 8292", "Ley General de Control Interno."], ["IIA", "Instituto de Auditores Internos."]],
 mitos: [["«Si uso el trabajo interno, la responsabilidad es compartida».", "La responsabilidad sigue siendo solo del auditor externo."], ["«En áreas de mucho juicio conviene usar más el trabajo interno».", "Se usa menos."], ["«La asistencia directa siempre está permitida».", "Solo si la ley lo permite."]],
 recordar: ["Objetividad, competencia y enfoque sistemático.", "Reejecutar para comprobar.", "Menos uso donde hay más juicio.", "La firma es del externo."],
 preguntas: ["¿Qué tres aspectos evalúa el auditor externo de la auditoría interna?", "¿Qué trabajo interno usó el auditor de la universidad y cuál no?", "¿Qué es la asistencia directa?", "¿Qué ley regula la auditoría interna pública en Costa Rica?", "¿Cómo cambia la responsabilidad del auditor externo al usar trabajo interno?"]
},
"700": {
 rel: "AU1.6",
 deque: [
  "Al final del período, el profe entrega una nota con un comentario. Al final de la auditoría, el auditor entrega su «nota» sobre los estados financieros: el <b>informe o dictamen</b>. La NIA 700 regula cómo se forma la opinión y cómo se escribe el informe.",
  "En lenguaje NIA: «Formación de la opinión y emisión del informe de auditoría sobre los estados financieros» (NIA 700 Revisada), junto con la NIA 705 (opiniones modificadas) y la NIA 706 (párrafos de énfasis). En lenguaje real: <b>el auditor dice si los estados financieros se presentan razonablemente y, si no, por qué y qué tan grave es</b>.",
  "Existen cuatro tipos de opinión, y para escoger la correcta basta con responder tres preguntas: ¿hay un problema?, ¿es material?, ¿es generalizado?"
 ],
 caract: [
  ["Opinión no modificada (limpia)", "Los estados financieros se presentan razonablemente, en todos los aspectos materiales, conforme al marco aplicable. No significa que no exista ningún error pequeño."],
  ["Con salvedades", "Hay una incorrección material, o no se obtuvo evidencia de un área material, pero el efecto no es generalizado."],
  ["Desfavorable (adversa)", "Las incorrecciones son materiales y generalizadas."],
  ["Denegación (abstención)", "El auditor no pudo obtener evidencia suficiente y el posible efecto es material y generalizado."],
  ["Párrafo de énfasis (NIA 706)", "Destaca un asunto bien revelado en las notas que es fundamental para entender los estados, sin modificar la opinión."],
  ["Estructura del informe", "Título, destinatario, sección de opinión (va primero), fundamento de la opinión (se hizo según las NIA y el auditor es independiente), responsabilidades de la dirección y del auditor, firma, lugar y fecha."],
  ["Otras secciones", "Empresa en funcionamiento (NIA 570): si hay incertidumbre material bien revelada, se incluye una sección separada. Cuestiones clave de la auditoría (NIA 701): obligatorias para entidades cotizadas. En Costa Rica, el informe lo firma un Contador Público Autorizado."]
 ],
 caso: { emp: "«Vibe Studio», productora de videos para redes sociales", txt: [
  "Vibe Studio produce contenido para marcas en TikTok e Instagram. Al terminar su auditoría, el auditor analiza cuatro escenarios posibles:",
  "🕵️ <b>Escenario A:</b> todo está razonable → <b>opinión limpia</b>. 🕵️ <b>Escenario B:</b> no registraron una demanda de un cliente por ₡18 millones que probablemente perderán; solo afecta los pasivos → material, no generalizado → <b>con salvedades</b>.",
  "🕵️ <b>Escenario C:</b> ingresos, cuentas por cobrar y gastos están mal en casi todo el año → material y generalizado → <b>desfavorable</b>. 🕵️ <b>Escenario D:</b> un ciberataque borró la contabilidad y no hay respaldo → sin evidencia, efecto material y generalizado → <b>denegación</b>.",
  "<b>Escenario E:</b> todo está razonable, pero la empresa perdió a su principal cliente y lo explica bien en las notas → opinión limpia con <b>párrafo de énfasis</b> (o sección sobre empresa en funcionamiento si hay incertidumbre material)."
 ]},
 imp_nia: [
  "El informe es el producto final que ven los usuarios. Bancos, inversionistas, Hacienda y proveedores lo leen para decidir si confían en la empresa. Por eso su formato está estandarizado: así cualquier usuario del mundo lo entiende.",
  "La NIA 700 pone la opinión al inicio, para que el usuario vea de inmediato la conclusión, y obliga a explicar las responsabilidades de cada parte."
 ],
 imp_conta: [
  "Para el contador, el informe es la «calificación» de su trabajo. Una opinión limpia demuestra que la contabilidad se llevó bien; una opinión con salvedades o desfavorable puede afectar créditos, inversiones y la reputación de la empresa.",
  "Además, el contador prepara las notas a los estados financieros. Si las revelaciones son completas (juicios, contingencias, empresa en funcionamiento), se evitan opiniones modificadas y el auditor puede usar un párrafo de énfasis en lugar de una salvedad."
 ],
 vocab: [["Dictamen o informe", "Documento con la opinión del auditor."], ["Opinión no modificada", "Opinión limpia: razonabilidad en lo material."], ["Opinión con salvedades", "Problema material, pero no generalizado."], ["Opinión desfavorable", "Incorrecciones materiales y generalizadas."], ["Denegación de opinión", "Abstención por falta de evidencia con efecto material y generalizado."], ["Generalizado", "Que afecta gran parte de los estados o es fundamental."], ["Párrafo de énfasis", "Destaca un asunto revelado sin modificar la opinión."], ["Fundamento de la opinión", "Sección que explica la base de la conclusión."], ["Cuestiones clave de la auditoría", "Asuntos más importantes, obligatorios en cotizadas (NIA 701)."], ["CPA", "Contador Público Autorizado, quien firma en Costa Rica."]],
 mitos: [["«Opinión limpia significa cero errores».", "Significa que no hay incorrecciones materiales."], ["«El párrafo de énfasis es una salvedad».", "No modifica la opinión."], ["«El informe se puede fechar antes de terminar».", "No antes de tener evidencia suficiente."]],
 recordar: ["¿Problema? ¿Material? ¿Generalizado?", "Limpia, con salvedades, desfavorable, denegada.", "La opinión va primero.", "Énfasis ≠ modificación."],
 preguntas: ["¿Qué tres preguntas llevan al tipo de opinión?", "¿Qué opinión corresponde al escenario B de Vibe Studio y por qué?", "Diferencie opinión desfavorable y denegación.", "¿Qué es un párrafo de énfasis?", "¿Quién firma el informe en Costa Rica?"]
},
"emc": {
 rel: "AU1.6",
 deque: [
  "¿Es justo auditar una soda de barrio con las mismas reglas que a un banco con miles de clientes? Durante años, se usaban las mismas NIA para todos, con algunas guías para negocios pequeños (la «Declaración 5» que menciona el programa del MEP). Hoy existe una norma especial: la NIA para Entidades Menos Complejas.",
  "En lenguaje NIA: «Norma Internacional de Auditoría para Auditorías de Estados Financieros de Entidades Menos Complejas» (NIA para EMC). En lenguaje real: <b>es un libro de reglas completo, más corto y sencillo, para auditar empresas simples, que da la misma seguridad razonable que las NIA</b>.",
  "La emitió el IAASB y aplica a periodos que inician desde el 15 de diciembre de 2025, en los países que la adopten. En Costa Rica, la decisión de adoptarla corresponde al Colegio de Contadores Públicos: conviene verificar si ya lo hizo."
 ],
 caract: [
  ["Norma autónoma", "Se aplica completa y sola: no se mezcla con las NIA completas ni se usa «a medias»."],
  ["Misma seguridad", "Da seguridad razonable, igual que las NIA. Lo que cambia es que los requisitos son proporcionales a la sencillez de la entidad."],
  ["Entidades excluidas", "Las entidades cotizadas en bolsa, las que la ley o el regulador excluyan y aquellas con asuntos complejos (por ejemplo, instrumentos financieros complejos)."],
  ["Características de una EMC", "Propiedad concentrada en pocas personas que también administran, operaciones y transacciones sencillas, sistemas contables simples, pocas líneas de negocio y pocos niveles de control."],
  ["Transición", "Si durante la auditoría aparece una complejidad que no se esperaba, puede ser necesario pasar a las NIA completas."],
  ["Informe", "Indica que la auditoría se realizó con la NIA para EMC."],
  ["Actualización", "El IAASB prepara su primera revisión para incorporar los cambios de la NIA 240 (Revisada) y de la NIA 570 (Revisada 2024)."]
 ],
 caso: { emp: "Tres negocios que piden auditoría", txt: [
  "<b>«Tacos Doña Lupe»</b>: taquería familiar, la dueña administra, 5 empleados, ventas de contado y un sistema contable sencillo. 🕵️ Pocas personas, operaciones simples → <b>podría usar la NIA para EMC</b> (si está adoptada).",
  "<b>«CryptoPay CR»</b>: plataforma de pagos con criptomonedas, miles de usuarios y productos financieros complejos. 🕵️ Instrumentos complejos y regulación especial → <b>no aplica</b>; se usan las NIA completas.",
  "<b>«Electro Max S.A.»</b>: cadena de electrodomésticos que cotiza acciones en la Bolsa Nacional de Valores. 🕵️ Entidad cotizada → <b>excluida</b>.",
  "<b>Resolución del detective:</b> el auditor revisa la propiedad, la complejidad de las transacciones, los sistemas y la regulación de cada cliente antes de decidir qué norma usar. Si en Tacos Doña Lupe apareciera, por ejemplo, un contrato financiero complejo, tendría que pasar a las NIA completas."
 ]},
 imp_nia: [
  "La mayoría de las empresas de Costa Rica son micro, pequeñas o medianas. Una norma proporcional hace que auditarlas sea más eficiente y comprensible, sin bajar la calidad.",
  "Para la profesión, la NIA para EMC reconoce que «una talla no les queda a todos»: aplicar las mismas reglas a una soda y a un banco generaba trabajo innecesario."
 ],
 imp_conta: [
  "Muchos contadores trabajan con pymes, que son justamente las entidades menos complejas. Conocer esta norma les ayuda a entender qué pedirá el auditor y a preparar a sus clientes.",
  "También refuerza que, aunque la empresa sea pequeña, sus registros deben estar ordenados y preparados con un marco aceptable (normalmente la NIIF para las PYMES)."
 ],
 vocab: [["NIA para EMC", "Norma de auditoría para entidades menos complejas."], ["Entidad menos compleja", "Empresa sencilla en propiedad, operaciones y sistemas."], ["Norma autónoma", "Norma que se aplica completa y sola."], ["Proporcionalidad", "Requisitos ajustados al tamaño y la complejidad."], ["Entidad cotizada", "Empresa que negocia acciones en bolsa."], ["Transición", "Paso a las NIA completas si aparece complejidad."], ["Seguridad razonable", "Alta seguridad, no absoluta."], ["Adopción", "Decisión de un país o colegio profesional de aplicar una norma."], ["IAASB", "Consejo que emite las NIA."], ["Pyme", "Pequeña y mediana empresa."]],
 mitos: [["«La NIA para EMC da menos seguridad».", "Da seguridad razonable, igual que las NIA."], ["«Se puede combinar con las NIA completas».", "Es autónoma y se aplica sola."], ["«Es obligatoria para todas las empresas de Costa Rica».", "Depende de su adopción y no aplica a todas."]],
 recordar: ["Empresa sencilla, norma sencilla, misma seguridad.", "Autónoma: completa y sola.", "Excluidas: cotizadas y complejas.", "Vigente desde el 15/12/2025 donde se adopte."],
 preguntas: ["¿Qué reemplaza la NIA para EMC en el programa?", "Mencione tres características de una entidad menos compleja.", "¿Por qué CryptoPay CR no puede usar la NIA para EMC?", "¿Qué pasa si aparece complejidad durante la auditoría?", "¿Qué nivel de seguridad da esta norma?"]
}
});
