# Contexto MVP Certia — Para construir versión No-Code

## Qué es Certia
Plataforma que conecta clientes en Trujillo, Perú con técnicos de cómputo verificados (laptops, PCs, redes, software). El técnico va a domicilio.

---

## Identidad visual
- **Color principal**: Azul marino oscuro `#1e3a5f` (navy)
- **Color secundario**: Azul claro / gris azulado para fondos `#f0f4f8`
- **Verde verificado**: Para badges de técnico verificado
- **Tipografía**: Inter (sans-serif), pesos 400/600/700/900
- **Estilo**: Minimalista, desaturado, tarjetas blancas con sombra suave, bordes redondeados grandes (rounded-2xl)
- **Tono**: Confianza, seguridad, profesional

---

## Flujo principal del cliente

```
Landing → Lista de técnicos → Perfil del técnico → Formulario de reserva → Confirmación → Ver mis solicitudes
```

---

## PANTALLA 1 — Landing / Home

### Qué muestra
- Header con logo "Certia" + tagline "Técnicos de cómputo verificados en Trujillo"
- Barra de búsqueda o filtro por especialidad
- Lista de tarjetas de técnicos disponibles
- Barra de navegación inferior: Inicio / Mis Servicios / Perfil

### Filtros de especialidad (tabs horizontales)
- Todos
- 💻 Laptops
- 🖥️ PCs y Ensamblado
- 📡 Redes y WiFi
- 🛠️ Software y Formateo

### Tarjeta de técnico (TechnicianCard)
Muestra por cada técnico:
- Foto de perfil (circular o redondeada)
- Nombre
- Especialidad con emoji
- Calificación promedio con estrellas ⭐ y número
- Badge "✓ Verificado" en color verde si está verificado
- Disponibilidad: "Disponible hoy" o texto de disponibilidad
- Botón o toda la tarjeta es tappable → va al perfil

### Datos de Airtable: tabla `tecnicos`
| Campo | Tipo | Descripción |
|---|---|---|
| Nombre | Text | Nombre completo |
| Especialidad | Single select | Laptops / PCs y Ensamblado / Redes y WiFi / Software y Formateo |
| CalificacionPromedio | Number | 1-5 |
| Verificacion | Single select | Verificado / En proceso |
| Disponibilidad | Text | "Disponible hoy", "Mañana", etc. |
| Foto | Attachment | Foto de perfil |
| Descripcion | Long text | Bio del técnico |
| Antecedentes | Checkbox | Antecedentes policiales verificados |
| RUC | Checkbox | RUC verificado |

---

## PANTALLA 2 — Perfil del técnico

### Qué muestra
- Header azul marino con foto grande, nombre, especialidad, estrellas
- Badge "Identidad Verificada" si aplica
- Sección "Disponibilidad": punto verde animado + texto
- Sección "Verificación de identidad":
  - ✓ Antecedentes policiales
  - ✓ RUC / Emisión de boleta
  - ✓ DNI verificado
- Sección "Sobre el técnico": descripción/bio
- Sección "Reseñas recientes": lista de calificaciones con nombre cliente, estrellas, comentario, fecha
- Botón fijo abajo: "Reservar técnico" → va al formulario

---

## PANTALLA 3 — Formulario de reserva

### Qué muestra
- Header azul: "Reservar técnico" + nombre del técnico seleccionado
- Sección "¿Qué necesitas reparar?": botones/chips para elegir tipo de avería
- Sección "Fecha y hora": selector de fecha + selector de hora (8:00 a 18:00)
- Sección "Tus datos": Nombre, Celular, Dirección
- Botón "Confirmar reserva" → crea registro en Airtable

### Tipos de avería por especialidad

**Laptops**: Laptop no enciende / Pantalla rota o sin imagen / Teclado o touchpad dañado / Batería no carga / Laptop lenta o con virus / Bisagra o chasis roto / Otro

**PCs y Ensamblado**: PC no enciende / Pantalla sin señal / Ensamblado de PC nueva / Cambio de disco duro SSD / Ampliación de RAM / Limpieza y mantenimiento preventivo / Otro

**Redes y WiFi**: WiFi lento o sin señal / Configuración de router / Instalación de repetidor WiFi / Red no conecta a internet / Instalación de cámaras IP / Cableado de red en casa / Otro

**Software y Formateo**: Formateo e instalación de Windows / Eliminación de virus y malware / Recuperación de datos perdidos / Instalación de programas / Windows lento o con errores / Configuración de Office correo / Otro

### Datos que se guardan en Airtable: tabla `solicitudes`
| Campo | Valor |
|---|---|
| NombreCliente | Lo que escribe el cliente |
| TelefonoCliente | Lo que escribe el cliente |
| DireccionCliente | Lo que escribe el cliente |
| TipoAveria | La avería seleccionada |
| Fecha | La fecha seleccionada |
| Hora | La hora seleccionada |
| Estado | "Solicitado" (automático al crear) |
| TecnicoNombre | Nombre del técnico que eligió |
| TecnicoId | ID del técnico en Airtable |
| ReporteReparacion | Vacío al crear |
| Calificado | false al crear |

---

## PANTALLA 4 — Mis Servicios

### Qué muestra
- Lista de solicitudes del cliente
- **Servicios activos** (Estado: Solicitado / Confirmado / En camino):
  - Tarjeta tappable que abre un bottom sheet con:
    - Resumen del servicio (técnico, avería, fecha, hora, dirección, estado)
    - Mini mapa con punto del cliente (azul) y punto del técnico (verde)
    - Leyenda: "Tu ubicación" / "Técnico"
- **Historial** (Estado: Completado):
  - Oculto detrás de un botón "Historial" colapsable
  - Tarjetas con reporte de reparación si existe
  - Opción de calificar si no está calificado

### Estados del servicio (en orden)
1. **Solicitado** — amber/naranja
2. **Confirmado** — azul
3. **En camino** — naranja
4. **Completado** — verde

### Barra de progreso visual
Muestra en qué estado está con una línea de 4 pasos: Solicitado → Confirmado → En camino → Completado

---

## PANTALLA 5 — Confirmación de reserva

### Qué muestra
- Ícono de check verde grande
- "¡Solicitud enviada!"
- Resumen: servicio, fecha, hora, dirección
- Texto: "Te confirmaremos por WhatsApp en breve"
- Botón "Ver mis solicitudes" → va a Mis Servicios
- Botón "Volver al inicio"

---

## PANTALLA 6 — Perfil del usuario / Mis datos

### Qué muestra
- Nombre del usuario
- Teléfono
- Dirección guardada
- Opción de cerrar sesión

---

## BACKSTAGE — Panel del equipo (Wizard of Oz)

### Qué hace el equipo internamente
1. Recibe notificación de nueva solicitud en Airtable
2. Revisa la solicitud (tipo de avería, dirección, fecha)
3. Asigna manualmente un técnico (escribe el nombre en `TecnicoNombre`)
4. Cambia el `Estado` a "Confirmado"
5. Contacta al cliente por WhatsApp para confirmar
6. Cuando el técnico va, cambia a "En camino"
7. Al terminar, escribe el `ReporteReparacion` y cambia a "Completado"

### Vista en Airtable (Grid view con filtros)
- Filtrar por Estado para ver pendientes primero
- Campos visibles: NombreCliente, TelefonoCliente, TipoAveria, Fecha, Hora, DireccionCliente, TecnicoNombre, Estado, ReporteReparacion

---

## Airtable — Credenciales y estructura

- **Base ID**: `appXYac9EOupHC4YB`
- **Nombre de la base**: Certia MVP
- **API Key**: `patz8C6VoSjQcHjRm.3e852575eb2be30734d700db478cd80d526375c5baf484bb509d7b737fae9560`

### Tablas
| Nombre | ID |
|---|---|
| tecnicos | tblwYdrRFJPTh8vgR |
| familias (usuarios) | tblfTLRGIi9dS98tB |
| solicitudes | tbltUvwSV0M35qDTV |
| calificaciones | tblG9qMUsrwet1Hkc |

---

## Resumen de lo más importante para el no-code

1. **Mostrar lista de técnicos** desde tabla `tecnicos` → filtrable por Especialidad
2. **Ver perfil de técnico** → detalle de un registro de `tecnicos`
3. **Formulario de reserva** → crea registro en `solicitudes` con Estado="Solicitado"
4. **Ver mis solicitudes** → lista de `solicitudes` filtrada por TelefonoCliente o ClienteId
5. **Backstage** → grid de `solicitudes` con edición de Estado, TecnicoNombre, ReporteReparacion
