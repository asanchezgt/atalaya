# Atalaya — Visión y alcance

> Documento maestro. Todo lo demás (arquitectura, modelo de datos, roadmap) se deriva de aquí.
> Si una decisión técnica contradice este documento, gana este documento.

---

## 1. El problema

En Guatemala hay información pública que cambia todos los días y que tiene consecuencias
económicas directas para las empresas:

- **Guatecompras** publica concursos del Estado. Un proveedor que no se entera a tiempo
  pierde el negocio. No hay segunda oportunidad: la fecha límite pasa.
- **El Diario de Centro América**, la SAT, el IGSS y el MINTRAB publican normativa que
  cambia obligaciones concretas. La empresa se entera cuando ya la multaron o cuando el
  contador lo menciona tarde.

Ambas fuentes son públicas y gratuitas. El problema no es el acceso: es que **nadie tiene
tiempo de revisarlas todos los días y traducirlas a "esto te aplica a ti y tenés que hacer
X antes del día Y"**.

## 2. La tesis del producto

Un solo motor: **extraer fuente pública → normalizar → interpretar con IA → emparejar con
el perfil del cliente → notificar → dejar registro**.

Dos productos comerciales sobre ese motor:

| Producto | Fuente | Pregunta que responde |
|---|---|---|
| **Atalaya Compras** | Guatecompras | "¿Qué se publicó hoy que yo puedo vender?" |
| **Atalaya Normativa** | DCA, SAT, IGSS, MINTRAB | "¿Qué cambió en las reglas que me afecta y qué debo hacer?" |

**Le venden al mismo comprador.** Una empresa que vende al Estado también necesita
monitoreo normativo. Un despacho contable que compra el vigía normativo tiene clientes que
venden al Estado. Cada relación comercial puede sostener dos suscripciones.

## 3. Usuarios

### Atalaya Compras
- **Comprador y usuario:** dueño o gerente comercial de una empresa proveedora del Estado
  (papelerías, ferreterías, distribuidoras de insumos médicos, servicios de limpieza,
  constructoras pequeñas, imprentas).
- **Lo que hace hoy:** entra a Guatecompras "cuando se acuerda", o le pide a un asistente
  que revise. Se entera de concursos por terceros.
- **Lo que quiere:** que le llegue solo lo que le sirve, con la fecha límite clara.

### Atalaya Normativa
- **Comprador:** socio de despacho contable, gerente de RRHH, gerente administrativo,
  abogado de empresa.
- **Lo que hace hoy:** no lee el diario oficial. Depende de boletines de gremiales o del
  contador.
- **Lo que quiere:** saber qué cambió y qué tiene que hacer, sin leer el documento legal.

## 4. Principios de producto (no negociables)

1. **No somos un sistema crítico.** Si Atalaya se cae un día, el cliente sigue operando y
   la fuente oficial sigue existiendo. El producto se posiciona siempre como *asistente*,
   nunca como *única fuente de verdad*. Esto se dice explícitamente en los términos de uso
   y en el material de venta.
2. **Todo es por lotes, nada en tiempo real.** La ingesta corre en ventanas programadas.
   No hay funcionalidad que dependa de latencia baja.
3. **Cero integración con sistemas del cliente.** La fuente de datos es pública. El cliente
   nunca nos da acceso a su ERP, su base de datos ni su red.
4. **Onboarding ≤ 1 hora y autoservicio.** El cliente se registra, describe a qué se dedica
   y empieza a recibir alertas. Si necesita una reunión técnica, el producto falló.
5. **Un artefacto visible cada mes.** Además de las alertas diarias, todo cliente recibe un
   resumen mensual. A ticket bajo, lo que mata no es la venta, es la cancelación silenciosa.
6. **La IA interpreta, no decide.** El sistema nunca afirma que algo "aplica" en términos
   legales definitivos. Resume, prioriza y enlaza a la fuente oficial. La decisión es del
   cliente.
7. **Siempre enlazamos a la fuente original.** Cada alerta lleva el enlace al documento
   público. Esto es a la vez honestidad y protección legal.

## 5. Alcance del MVP

### Atalaya Compras — dentro del MVP
- Ingesta diaria de concursos vigentes de Guatecompras.
- Normalización a un esquema propio (NOG, entidad, descripción, tipo, monto estimado,
  fechas de publicación y cierre, enlace).
- Perfil de interés por cliente: descripción en lenguaje natural de qué vende, más
  palabras clave de inclusión y exclusión.
- Emparejamiento semántico (embeddings) + filtros duros (fecha, tipo de concurso).
- Resumen por IA de cada concurso relevante: qué se pide, en una frase.
- Correo diario con los concursos relevantes, ordenados por fecha de cierre.
- Panel web: bandeja de oportunidades, marcar como "me interesa" / "descartar", calendario
  de cierres.
- Resumen mensual: cuántos concursos se detectaron, cuáles se marcaron, próximos cierres.

### Atalaya Normativa — dentro del MVP (fase posterior)
- Ingesta diaria de publicaciones del DCA y de las secciones de novedades de SAT, IGSS y
  MINTRAB.
- Clasificación por materia (tributaria, laboral, sanitaria, municipal, sectorial).
- Perfil de interés por cliente: sector, tamaño, obligaciones aplicables.
- Alerta con tres campos obligatorios: **qué se publicó**, **qué cambia en la práctica**,
  **desde cuándo aplica**.
- Panel con histórico y buscador.
- Resumen mensual de lo publicado que le aplica al cliente.

### Fuera del alcance (explícitamente, y no se negocia en el MVP)
- Preparación, armado o envío de ofertas a Guatecompras.
- Cualquier acción en nombre del cliente sobre un portal del Estado.
- Envío de mensajes por WhatsApp. El canal del MVP es correo electrónico.
- Aplicación móvil nativa.
- Asesoría legal o fiscal personalizada.
- Integración con sistemas del cliente de cualquier tipo.
- Datos históricos previos al inicio del servicio (más allá de lo que ya venga en los
  conjuntos de datos abiertos).

## 6. Modelo comercial

- **Plan Base — Q750/mes:** un producto, un perfil de interés, alertas por correo.
- **Plan Pro — Q1,500/mes:** un producto, hasta 5 perfiles de interés, panel completo,
  hasta 3 usuarios, resumen mensual.
- **Plan Dúo — Q2,000/mes:** los dos productos, todo lo del Pro.

Meta: **20 a 25 cuentas activas**, con al menos un tercio en Plan Dúo.
Cobro mensual o anual con descuento. Prueba gratuita de 14 días sin tarjeta.

## 7. Restricciones del fundador (esto condiciona el diseño, no es un anexo)

- **Disponibilidad: 30 a 45 minutos al día, 5 días a la semana.** Unas 10 a 16 horas
  efectivas al mes. Toda tarea del roadmap debe caber en una sesión.
- **No hay soporte en horario laboral.** El sistema debe fallar de forma silenciosa hacia
  el cliente y ruidosa hacia el operador: si la ingesta falla, el operador se entera antes
  que el cliente.
- **Presupuesto de infraestructura objetivo: menos de US$60/mes** con 20 clientes.
- **Costo de IA objetivo: menos de Q100 por cliente al mes.**

## 8. Métricas de éxito

**Técnicas**
- Ingesta diaria exitosa ≥ 95% de los días del mes.
- Cero alertas enviadas con enlace roto o fecha de cierre equivocada.
- Tiempo entre publicación en la fuente y alerta al cliente: menos de 24 horas.

**De producto**
- ≥ 60% de los clientes abren el correo diario en la primera semana de cada mes.
- ≥ 1 concurso marcado como "me interesa" por cliente por semana (Compras).
- Menos de 15% de alertas marcadas como "no me aplica" (mide la calidad del emparejamiento).

**De negocio**
- 3 clientes pagando al mes 6.
- 10 clientes pagando al mes 12.
- Cancelación mensual bajo 4%.

## 9. Riesgos conocidos

| Riesgo | Impacto | Mitigación |
|---|---|---|
| Guatecompras cambia su HTML y se rompe la extracción | Alto | Extractor aislado, con pruebas contra páginas guardadas. Alerta al operador si la ingesta devuelve cero resultados dos días seguidos. |
| El emparejamiento semántico trae ruido y el cliente pierde confianza | Alto | Botón de "no me aplica" en cada alerta; usar esa retroalimentación para ajustar el perfil. Empezar conservador: mejor pocas alertas buenas que muchas regulares. |
| Competencia establecida en normativa (Infile, vLex) | Medio | No competir como repositorio consultable. El producto es *alerta filtrada y traducida a acción*, no una base de datos que hay que ir a buscar. |
| Costo de IA se dispara | Medio | Dos capas: modelo barato para clasificar volumen, modelo con criterio solo para lo que ya pasó el filtro. |
| El fundador pierde interés antes de tener clientes | **Alto** | Validación comercial intercalada en el roadmap, no al final. Primer contacto con compradores reales antes de la fase 2. |

## 10. Validación previa (antes de escribir código de producto)

Cinco conversaciones con compradores reales de Atalaya Compras. Preguntas:

1. ¿Cómo se entera hoy de los concursos que le interesan?
2. ¿Recuerda algún concurso que se le haya pasado? ¿Cuánto valía?
3. ¿Quién en su empresa revisaría un correo diario con esto?
4. Si esto existiera y le funcionara, ¿qué le parecería justo pagar al mes?
5. ¿Le puedo escribir cuando lo tenga listo?

Si menos de tres de cinco muestran interés genuino, se revisa la tesis antes de seguir.
