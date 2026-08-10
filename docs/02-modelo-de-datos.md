# Atalaya — Modelo de datos

> Esquema conceptual. El agente lo implementa con Drizzle. Los nombres de tabla y columna
> se respetan tal cual salvo autorización explícita.

---

## 1. Convenciones

- Nombres de tabla y columna en `snake_case`, en español.
- Llave primaria `id` de tipo `uuid`, generada por la base.
- Toda tabla lleva `creado_en` y `actualizado_en` (`timestamptz`).
- Toda tabla con datos de cliente lleva `tenant_id` **no nulo** y política RLS.
- Nada se borra físicamente: se usa `archivado_en` cuando aplica.
- Los enumerados se implementan como `text` con `CHECK`, no como tipos enum de Postgres
  (agregar un valor a un enum de Postgres es una migración incómoda).

---

## 2. Tablas de cuenta

### `tenants`
La empresa cliente.

| columna | tipo | notas |
|---|---|---|
| `id` | uuid | PK |
| `nombre` | text | Razón social o nombre comercial |
| `nit` | text | Opcional, para facturación |
| `plan` | text | `base` \| `pro` \| `duo` |
| `estado` | text | `prueba` \| `activo` \| `suspendido` \| `cancelado` |
| `prueba_termina_en` | timestamptz | Nulo si ya es de pago |

### `usuarios`
Extiende `auth.users` de Supabase. No duplica la contraseña ni el correo de autenticación.

| columna | tipo | notas |
|---|---|---|
| `id` | uuid | = `auth.users.id` |
| `nombre` | text | |
| `correo_notificaciones` | text | Puede diferir del de acceso |

### `membresias`
Un usuario puede pertenecer a más de un tenant (útil para despachos contables).

| columna | tipo | notas |
|---|---|---|
| `tenant_id` | uuid | FK |
| `usuario_id` | uuid | FK |
| `rol` | text | `propietario` \| `miembro` \| `solo_lectura` |

---

## 3. Tablas de ingesta (sin `tenant_id` — el dato es público y compartido)

### `fuentes`
Catálogo de lo que se monitorea.

| columna | tipo | notas |
|---|---|---|
| `codigo` | text | `guatecompras`, `dca`, `sat`, `igss`, `mintrab` |
| `nombre` | text | |
| `url_base` | text | |
| `activa` | boolean | Permite apagar una fuente sin borrar código |

### `ejecuciones_ingesta`
Bitácora. **Es la tabla que se revisa cuando algo va mal.**

| columna | tipo | notas |
|---|---|---|
| `fuente_codigo` | text | FK |
| `iniciada_en` / `terminada_en` | timestamptz | |
| `estado` | text | `en_curso` \| `exitosa` \| `fallida` \| `parcial` |
| `documentos_encontrados` | int | **Cero dispara alerta al operador** |
| `documentos_nuevos` | int | |
| `error` | text | Nulo si fue exitosa |

### `documentos_crudos`
Lo que se descargó, antes de interpretarlo. Nunca se borra.

| columna | tipo | notas |
|---|---|---|
| `fuente_codigo` | text | FK |
| `ejecucion_id` | uuid | FK |
| `hash_contenido` | text | **Único.** Es el mecanismo de idempotencia |
| `url_origen` | text | |
| `ruta_almacenamiento` | text | Supabase Storage |
| `procesado_en` | timestamptz | Nulo = pendiente de procesar |

### `oportunidades` (Atalaya Compras)
Un concurso de Guatecompras, ya normalizado.

| columna | tipo | notas |
|---|---|---|
| `documento_crudo_id` | uuid | FK — trazabilidad hasta el origen |
| `nog` | text | Único por fuente |
| `entidad_compradora` | text | |
| `titulo` | text | |
| `descripcion` | text | |
| `tipo_concurso` | text | Cotización, licitación, contrato abierto, etc. |
| `monto_estimado` | numeric | Nulo si no se publica |
| `publicado_en` | date | |
| `cierra_en` | timestamptz | **Campo crítico: si sale mal, el producto pierde toda credibilidad** |
| `url_fuente` | text | Enlace oficial, siempre presente |
| `estado` | text | `vigente` \| `cerrado` \| `anulado` \| `adjudicado` |
| `resumen_ia` | text | Una frase: qué se pide |
| `etiquetas` | text[] | Categorías de la capa barata de IA |
| `embedding` | vector(1536) | Índice HNSW |

### `normas` (Atalaya Normativa)

| columna | tipo | notas |
|---|---|---|
| `documento_crudo_id` | uuid | FK |
| `fuente_codigo` | text | FK |
| `identificador` | text | Ej. "Acuerdo Gubernativo 113-2026" |
| `titulo` | text | |
| `publicado_en` | date | |
| `vigente_desde` | date | Puede diferir de la publicación |
| `materia` | text | `tributaria` \| `laboral` \| `sanitaria` \| `municipal` \| `sectorial` \| `otra` |
| `url_fuente` | text | |
| `resumen_ia` | text | Qué se publicó |
| `impacto_practico_ia` | text | **Qué cambia en la práctica.** El valor del producto está aquí |
| `etiquetas` | text[] | |
| `embedding` | vector(1536) | |

---

## 4. Tablas de emparejamiento (con `tenant_id` y RLS)

### `perfiles_interes`
Lo que le importa a cada cliente. El Plan Base permite 1; el Pro hasta 5.

| columna | tipo | notas |
|---|---|---|
| `tenant_id` | uuid | FK |
| `nombre` | text | Ej. "Insumos de oficina" |
| `producto` | text | `compras` \| `normativa` |
| `descripcion` | text | Lenguaje natural: a qué se dedica. Es lo que se convierte en embedding |
| `palabras_incluir` | text[] | Filtro duro de inclusión |
| `palabras_excluir` | text[] | Filtro duro de exclusión — reduce ruido más que cualquier otra cosa |
| `monto_minimo` / `monto_maximo` | numeric | Opcionales |
| `embedding` | vector(1536) | Del campo `descripcion` |
| `activo` | boolean | |

### `coincidencias`
El cruce entre un perfil y un elemento. **Es el corazón del producto.**

| columna | tipo | notas |
|---|---|---|
| `tenant_id` | uuid | FK |
| `perfil_id` | uuid | FK |
| `oportunidad_id` | uuid | FK, nulo si es normativa |
| `norma_id` | uuid | FK, nulo si es compras |
| `puntaje` | real | Similitud del coseno |
| `motivo_ia` | text | Por qué se considera relevante. Se muestra al cliente |
| `estado` | text | `nueva` \| `vista` \| `interesa` \| `descartada` \| `no_aplica` |
| `marcada_en` | timestamptz | |

`no_aplica` es distinto de `descartada`: el primero significa "el emparejamiento estuvo
mal" y es la señal para ajustar el perfil. Es la métrica de calidad del motor.

**Restricción:** único por (`perfil_id`, `oportunidad_id`) y por (`perfil_id`, `norma_id`).
Impide notificar dos veces lo mismo.

### `notificaciones`
Registro de todo lo enviado.

| columna | tipo | notas |
|---|---|---|
| `tenant_id` | uuid | FK |
| `usuario_id` | uuid | FK |
| `tipo` | text | `diaria` \| `mensual` \| `sistema` |
| `canal` | text | `correo` (único en el MVP) |
| `asunto` | text | |
| `coincidencia_ids` | uuid[] | Qué incluía |
| `estado` | text | `pendiente` \| `enviada` \| `fallida` |
| `enviada_en` | timestamptz | |
| `error` | text | |

### `eventos_auditoria`
Quién hizo qué. Necesario para responder reclamos sin adivinar.

| columna | tipo | notas |
|---|---|---|
| `tenant_id` | uuid | FK |
| `usuario_id` | uuid | Nulo si fue el sistema |
| `accion` | text | |
| `entidad` / `entidad_id` | text / uuid | |
| `detalle` | jsonb | |

---

## 5. Política de RLS (patrón único)

Toda tabla con `tenant_id` usa la misma forma:

```sql
alter table <tabla> enable row level security;

create policy "aislamiento_por_tenant" on <tabla>
  for all
  using (
    tenant_id in (
      select tenant_id from membresias where usuario_id = auth.uid()
    )
  );
```

Las tablas de ingesta (`fuentes`, `ejecuciones_ingesta`, `documentos_crudos`,
`oportunidades`, `normas`) **no llevan RLS de tenant** porque el dato es público, pero solo
son accesibles a través de `coincidencias`, que sí la lleva. El panel nunca consulta
`oportunidades` directamente sin pasar por `coincidencias`.

## 6. Índices que no se pueden olvidar

- `documentos_crudos.hash_contenido` — único.
- `oportunidades.cierra_en` — se ordena por esto en cada correo.
- `oportunidades.estado` combinado con `cierra_en`.
- `coincidencias (tenant_id, estado, creado_en desc)` — es la consulta del panel.
- Índices HNSW sobre las tres columnas `embedding`.

## 7. Reglas de datos

1. Un documento crudo nunca se borra ni se modifica.
2. Una coincidencia notificada nunca se borra; se cambia de estado.
3. `cierra_en` se valida contra la fuente antes de notificar. Si viene ambiguo, se marca
   la oportunidad como `requiere_revision` y **no se notifica**. Es preferible callar a
   dar una fecha equivocada.
4. Los embeddings se regeneran cuando cambia el texto de origen, nunca "por si acaso".
