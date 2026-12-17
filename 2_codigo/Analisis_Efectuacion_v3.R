# =============================================================================
#  ANÁLISIS DE DATOS – "Decisiones de mercadeo emprendedor bajo incertidumbre"
#  Experimento factorial de viñetas (2^4 = 16; dos bloques de 8)
#  Universidad Nacional de Colombia, Sede La Paz
#  Versión 3 – para la encuesta con viñetas reescritas según el plan de mejora
#              (Encuesta_Efectuacion_GoogleForms_v3.gs): 4 historias × 16 combinaciones,
#              16 formularios, chequeos al final, pregunta de atención y perfil al final.
# -----------------------------------------------------------------------------
#  Qué hace este script (pasos 2 a 6 del plan de análisis del artículo):
#    2. Lee las respuestas de Google Forms y aplica las reglas de exclusión
#       (consentimiento F1, filtros F2–F4, duplicados, bloque incompleto).
#    3. Convierte los datos a formato largo (una fila por decisión) y codifica
#       Y = 1 (efectual) / Y = 0 (causal) con la pestaña "Clave".
#    4. Descriptivos: perfil de la muestra (P1–P4, E1–E5), distribución de
#       elecciones, variación individual (H7).
#    5. Modelos logísticos de efectos mixtos (H1–H6, H8), probabilidades
#       predichas por viñeta (Brújula), diagnósticos y robustez.
#    6. Análisis complementarios: confianza, escala combinada elección × confianza,
#       chequeos de manipulación (dinero y tiempo por separado), realismo,
#       explicaciones abiertas (R1) y, en el piloto, la pregunta abierta de
#       comprensión y el realismo de cada situación.
#
#  PILOTO Y ENCUESTA REAL
#    El script reconoce solo si el archivo viene de la hoja [PILOTO] o de la
#    hoja [REAL] (columna "Modo" de la pestaña Clave) y guarda los resultados
#    en carpetas distintas: "resultados_piloto" o "resultados". Nunca mezcles
#    las dos hojas en un mismo archivo.
#
#  Resultados (carpeta de salida):
#    - Tablas_para_el_articulo.docx   tablas en formato APA y figuras
#    - Resultados_completos.xlsx      todas las tablas, datos largos y registro de limpieza
#    - Explicaciones_para_codificar.xlsx   respuestas abiertas para la codificación doble
#    - Figura_*.png (300 dpi), datos_largos.csv, modelos.rds
#
#  CÓMO USARLO
#    1. En la hoja de respuestas de Google: Archivo > Descargar > Microsoft Excel (.xlsx).
#    2. Guarda ese archivo en la misma carpeta que este script.
#    3. Escribe su nombre en ARCHIVO_RESPUESTAS (abajo).
#    4. Abre el script en RStudio y pulsa "Source". La primera vez instala los
#       paquetes que falten.
# =============================================================================

# ---------------------------- CONFIGURACIÓN ----------------------------------
ARCHIVO_RESPUESTAS <- "../3_datos/respuestas_anonimizadas.xlsx"
URL_HOJA           <- ""   # Alternativa: pega aquí la URL de la hoja de Google para leerla
                           # directamente (pedirá iniciar sesión en Google la primera vez).
CARPETA_SALIDA     <- "../4_resultados"    # Vacío = automático: "resultados" (real) o "resultados_piloto"
MIN_DECISIONES     <- 7     # decisiones válidas mínimas por participante (de 8)
N_BOOTSTRAP        <- 500   # réplicas del bootstrap por participante
EJECUTAR_ROBUSTEZ  <- TRUE  # FALSE para una corrida rápida sin bootstrap ni dejar-uno-fuera
UMBRAL_EFECTUAL    <- 0.60  # Brújula: probabilidad predicha >= umbral -> zona efectual
UMBRAL_CAUSAL      <- 0.40  # Brújula: probabilidad predicha <= umbral -> zona causal
SEMILLA            <- 2026
EXCLUIR_SIN_ATENCION <- FALSE  # TRUE = excluir a quien falle la pregunta de atención; FALSE = usarla como prueba de robustez
# -----------------------------------------------------------------------------

paquetes <- c("readxl", "dplyr", "tidyr", "stringr", "stringi", "purrr", "ggplot2",
              "lme4", "marginaleffects", "survival", "openxlsx", "officer", "flextable")
if (nzchar(URL_HOJA)) paquetes <- c(paquetes, "googlesheets4")
faltan <- paquetes[!vapply(paquetes, requireNamespace, logical(1), quietly = TRUE)]
if (length(faltan)) install.packages(faltan)
suppressPackageStartupMessages({
  library(dplyr); library(tidyr); library(stringr); library(purrr); library(ggplot2)
  library(lme4); library(marginaleffects); library(flextable); library(officer); library(survival)
})
set.seed(SEMILLA)
paso <- function(...) cat("\n==>", ..., "\n")

# ---------------------------- utilidades -------------------------------------
norm <- function(x) str_squish(stringi::stri_trans_nfc(as.character(x)))
num  <- function(x) suppressWarnings(as.numeric(str_replace(as.character(x), ",", ".")))
f2   <- function(x, d = 2) ifelse(is.na(x), "—", formatC(x, format = "f", digits = d, decimal.mark = ","))
fp   <- function(p) ifelse(is.na(p), "—", ifelse(p < 0.001, "< 0,001", f2(p, 3)))
fic  <- function(e, lo, hi, d = 2) ifelse(is.na(e), "—", paste0(f2(e, d), " [", f2(lo, d), "; ", f2(hi, d), "]"))
pct  <- function(x, d = 1) paste0(f2(100 * x, d), "%")
es_si <- function(x) !is.na(x) & grepl("^S", x)

NOMBRE <- c(X1c = "Incertidumbre alta (H1)", X2c = "Escasez alta (H2)",
            X3c = "Compromiso presente (H3)", X4c = "Reversibilidad alta (H4)",
            `X1c:X2c` = "Incertidumbre × Escasez (H5)", `X1c:X3c` = "Incertidumbre × Compromiso (H6)")
FACTOR_ETQ <- c(X1 = "Incertidumbre", X2 = "Escasez de recursos", X3 = "Compromiso", X4 = "Reversibilidad")
NIVELES <- list(X1 = c("Baja", "Alta"), X2 = c("Adecuados", "Escasos"),
                X3 = c("Ausente", "Presente"), X4 = c("Baja", "Alta"))
FAMILIAS <- c(A = "A. Predicción vs. experimentación", B = "B. Retorno esperado vs. pérdida asequible",
              C = "C. Planificación vs. co-creación", D = "D. Adherencia al plan vs. contingencias")
# Categorías del perfil en el orden del instrumento (Sección 2)
CAT_EXPERIENCIA <- c("Menos de 1 año", "1 a 3 años", "4 a 7 años", "8 a 15 años", "Más de 15 años")
ORDEN_PERFIL <- list(
  rol = c("Fundador(a)/Propietario(a)", "Socio(a)", "Gerente general", "Responsable comercial/mercadeo", "Otro"),
  experiencia = CAT_EXPERIENCIA,
  autonomia = c("Decido directamente", "Decido en conjunto con socios", "Propongo y ejecuto con aprobación"),
  formacion = c("Ninguna", "Cursos cortos/talleres", "Técnica/tecnológica", "Universitaria o posgrado"),
  antiguedad = c("Menos de 1 año", "1 a 3 años", "4 a 6 años", "7 a 10 años", "Más de 10 años"),
  trabajadores = c("1 (solo fundador)", "2 a 5", "6 a 10", "11 a 50"),
  sector = c("Alimentos/gastronomía", "Confección/moda", "Comercio", "Servicios", "Turismo", "Agroindustria", "Otro"),
  clientes = c("Consumidor final (B2C)", "Otras empresas (B2B)", "Mixto"),
  oferta = c("Producto físico", "Servicio", "Ambos"),
  lanz_producto = c("Sí", "No"), lanz_segmento = c("Sí", "No"))

# =============================================================================
# PASO 2 · LECTURA Y LIMPIEZA
# =============================================================================
paso("Leyendo respuestas")
if (nzchar(URL_HOJA)) {
  googlesheets4::gs4_auth()
  nombres_hojas <- googlesheets4::sheet_names(URL_HOJA)
  hojas <- lapply(nombres_hojas, function(n)
    as.data.frame(googlesheets4::read_sheet(URL_HOJA, sheet = n, col_types = "c"), check.names = FALSE))
} else {
  if (!file.exists(ARCHIVO_RESPUESTAS))
    stop("No encuentro el archivo '", ARCHIVO_RESPUESTAS, "'. Revisa ARCHIVO_RESPUESTAS y la carpeta de trabajo (getwd()).")
  nombres_hojas <- readxl::excel_sheets(ARCHIVO_RESPUESTAS)
  hojas <- lapply(nombres_hojas, function(n)
    as.data.frame(readxl::read_excel(ARCHIVO_RESPUESTAS, sheet = n, col_types = "text"), check.names = FALSE))
}
names(hojas) <- nombres_hojas
if (!"Clave" %in% nombres_hojas) stop("Falta la pestaña 'Clave' que crea el script de Google Forms.")

clave_raw <- hojas[["Clave"]]
if (!all(c("Modo", "Historia", "Repaso_piloto") %in% names(clave_raw)))
  stop("La pestaña 'Clave' no corresponde a la versión 3 de la encuesta. Usa la hoja creada con ",
       "Encuesta_Efectuacion_GoogleForms_v3.gs (o el script de análisis de la versión anterior).")
modos <- unique(norm(clave_raw$Modo))
if (length(modos) != 1) stop("La pestaña 'Clave' mezcla piloto y encuesta real. Analiza cada hoja por separado.")
PILOTO <- modos == "piloto"
ETQ_MODO <- if (PILOTO) "PILOTO" else "ENCUESTA REAL"
if (!nzchar(CARPETA_SALIDA)) CARPETA_SALIDA <- if (PILOTO) "resultados_piloto" else "resultados"
dir.create(CARPETA_SALIDA, showWarnings = FALSE)
salida <- function(x) file.path(CARPETA_SALIDA, x)
cat("   Archivo de: ", ETQ_MODO, " → resultados en la carpeta '", CARPETA_SALIDA, "'\n", sep = "")
if (PILOTO) cat("   (Piloto: chequeos, comprensión y realismo en 4 situaciones por persona; los modelos son solo orientativos.)\n")

clave <- clave_raw %>%
  mutate(across(c(Bloque, Orden, X1_Incertidumbre, X2_Escasez, X3_Compromiso, X4_Reversibilidad,
                  EffectualOptionFirst, Chequeo_manipulacion, Explicacion_abierta, Repaso_piloto, Base), num),
         across(c(Formulario, ID_vineta, Familia, Historia, Texto_opcion_efectual_Y1, Texto_opcion_causal_Y0), norm)) %>%
  mutate(Codigo = ID_vineta) %>%
  rename(formulario = Formulario, orden = Orden, vineta = ID_vineta, familia = Familia, codigo = Codigo, historia = Historia,
         bloque = Bloque, version = Version, X1 = X1_Incertidumbre, X2 = X2_Escasez, X3 = X3_Compromiso,
         X4 = X4_Reversibilidad, ef_primero = EffectualOptionFirst,
         txt_ef = Texto_opcion_efectual_Y1, txt_ca = Texto_opcion_causal_Y0)
# La familia se guarda con su nombre completo; se usa la letra (A–D) como etiqueta corta.
# En la versión 3 cada familia tiene una sola historia, así que familia = historia.
clave <- clave %>% mutate(familia = substr(familia, 1, 1),
                          celda = paste0("U", X1, " E", X2, " C", X3, " R", X4))

PAT_ELECCION <- "PRIMERO\\? \\(Situaci.n ([0-9]+)\\)$"
es_respuestas <- vapply(hojas, function(h) any(grepl(PAT_ELECCION, norm(names(h)))) && nrow(h) > 0, logical(1))
if (!any(es_respuestas)) stop("No encontré pestañas de respuestas de Google Forms en el archivo.")

columna <- function(df, patron) { i <- grep(patron, names(df), perl = TRUE); if (length(i)) names(df)[i[1]] else NA }

procesar_hoja <- function(df) {
  names(df) <- norm(names(df))
  n <- nrow(df)
  g <- function(p) { cc <- columna(df, p); if (is.na(cc)) rep(NA_character_, n) else { v <- norm(df[[cc]]); v[v %in% c("", "NA")] <- NA; v } }
  w <- tibble(
    fila = seq_len(n), marca_tiempo = g("^(Marca temporal|Timestamp)"),
    consentimiento = g("Aceptas participar"),                          # F1
    f_edad = g("18 a.os de edad"),                                     # F2
    f_vinculo = g("vinculado\\(a\\) actualmente"),                     # F3
    f_decision = g("ltimos 12 meses"),                                 # F4
    rol = g("^Rol principal"),                                         # P1
    experiencia = g("^A.os de experiencia"),                           # P2
    autonomia = g("^Nivel de autonom"),                                # P3
    formacion = g("^Formaci.n previa"),                                # P4
    antiguedad = g("^Antig.edad de la empresa"),                       # E1
    trabajadores = g("^N.mero total de trabajadores"),                 # E2
    sector = g("^Sector econ"),                                        # E3
    clientes = g("^Tipo de clientes"), oferta = g("^Tipo de oferta"),  # E4
    lanz_producto = g("lanz. un producto o servicio nuevo"),           # E5a
    lanz_segmento = g("nuevo segmento de clientes"),                   # E5b
    atencion = g("marca la opci.n .Casi siempre"),                     # pregunta de atención
    explicacion = g("^Pensando en la situaci"),                        # R1
    realismo_global = num(g("realistas te parecieron")),               # 6.1
    comentarios = g("^.Deseas agregar"))                               # 6.2
  w$experiencia_ord <- match(w$experiencia, CAT_EXPERIENCIA)
  ks <- sort(unique(as.integer(str_match(names(df), PAT_ELECCION)[, 2])))
  ks <- ks[!is.na(ks)]
  for (k in ks) {
    s <- sprintf("\\(Situaci.n %d\\)$", k)
    w[[paste0("eleccion_", k)]]  <- g(paste0("PRIMERO\\? ", s))
    w[[paste0("confianza_", k)]] <- num(g(paste0("seguro\\(a\\) est.s de que tomar.as.*", s)))
    w[[paste0("chkpred_", k)]]   <- num(g(paste0("predecible era la demanda.*", s)))
    w[[paste0("chkdin_", k)]]    <- num(g(paste0("limitado era el dinero.*", s)))
    w[[paste0("chktie_", k)]]    <- num(g(paste0("limitado era el tiempo.*", s)))
    w[[paste0("chkconc_", k)]]   <- num(g(paste0("concreto era el compromiso.*", s)))
    w[[paste0("chkrev_", k)]]    <- num(g(paste0("evitar los costos de las semanas.*", s)))
    w[[paste0("realsit_", k)]]   <- num(g(paste0("realista te parece esta situaci.n.*", s)))   # solo piloto
    w[[paste0("probe_", k)]]     <- g(paste0("qu. entendiste de esta situaci.n.*", s))          # solo piloto
  }
  w
}

identificar_version <- function(nombre, w) {
  m <- str_extract(nombre, "B[12]-[1-4][ab]")
  if (!is.na(m) && m %in% clave$formulario) return(m)
  r1 <- na.omit(w$eleccion_1)
  c1 <- clave %>% filter(orden == 1)
  puntaje <- vapply(c1$formulario, function(f) { r <- c1[c1$formulario == f, ]; mean(r1 %in% c(r$txt_ef, r$txt_ca)) }, numeric(1))
  # Dentro de un bloque, la situación 1 de v1 y v2 puede tener las mismas opciones: se desempata con todas las situaciones
  if (length(r1) && sum(puntaje == max(puntaje)) > 1) {
    cand <- names(puntaje)[puntaje == max(puntaje)]
    puntaje <- vapply(cand, function(f) mean(vapply(1:8, function(k) {
      r <- clave[clave$formulario == f & clave$orden == k, ]; x <- na.omit(w[[paste0("eleccion_", k)]])
      if (!length(x)) 0 else mean(x %in% c(r$txt_ef, r$txt_ca)) }, numeric(1))), numeric(1))
  }
  if (!length(r1) || max(puntaje) == 0) stop("No pude identificar a qué versión corresponde la pestaña '", nombre, "'.")
  cat("   La pestaña '", nombre, "' se identificó como ", names(which.max(puntaje)), " por sus respuestas.\n", sep = "")
  names(which.max(puntaje))
}

ancho <- imap_dfr(hojas[es_respuestas], function(h, nm) {
  w <- procesar_hoja(h); w$formulario <- identificar_version(nm, w); w$pestana <- nm; w
}) %>% relocate(formulario, pestana)

# --- formato largo de TODAS las filas (para contar decisiones válidas) --------
largo_todo <- ancho %>%
  select(formulario, fila, matches("^(eleccion|confianza|chkpred|chkdin|chktie|chkconc|chkrev|realsit|probe)_[0-9]+$")) %>%
  mutate(across(matches("^(chkpred|chkdin|chktie|chkconc|chkrev|realsit|confianza)_"), as.numeric),
         across(matches("^(eleccion|probe)_"), as.character)) %>%
  pivot_longer(-c(formulario, fila), names_to = c(".value", "orden"), names_pattern = "^(.*)_([0-9]+)$") %>%
  mutate(orden = as.integer(orden)) %>%
  left_join(clave, by = c("formulario", "orden")) %>%
  mutate(Y = case_when(eleccion == txt_ef ~ 1L, eleccion == txt_ca ~ 0L, TRUE ~ NA_integer_),
         no_reconocida = !is.na(eleccion) & is.na(Y))

validas <- largo_todo %>% group_by(formulario, fila) %>%
  summarise(decisiones_validas = sum(!is.na(Y)), no_reconocidas = sum(no_reconocida), .groups = "drop")

claves_dup <- ancho %>% select(-pestana, -fila, -marca_tiempo)
ancho <- ancho %>% left_join(validas, by = c("formulario", "fila")) %>%
  mutate(duplicado = duplicated(claves_dup),
         pasa_atencion = !is.na(atencion) & atencion == "Casi siempre",
         motivo_exclusion = case_when(
           !es_si(consentimiento) ~ "Sin consentimiento (F1)",
           !es_si(f_edad) ~ "Menor de 18 años (F2)",
           !es_si(f_vinculo) ~ "Sin vínculo directivo o comercial con una micro o pequeña empresa activa (F3)",
           !es_si(f_decision) ~ "Sin decisiones comerciales en los últimos 12 meses (F4)",
           duplicado ~ "Respuesta duplicada (idéntica a una anterior)",
           decisiones_validas < MIN_DECISIONES ~ paste0("Bloque incompleto (menos de ", MIN_DECISIONES, " decisiones válidas)"),
           EXCLUIR_SIN_ATENCION & !pasa_atencion ~ "No respondió bien la pregunta de atención",
           TRUE ~ NA_character_),
         incluido = is.na(motivo_exclusion))
ancho$participante <- NA_character_
ancho$participante[ancho$incluido] <- sprintf("P%03d", seq_len(sum(ancho$incluido)))

registro <- ancho %>%
  transmute(Pestaña = pestana, Versión = formulario, Fila = fila, `Marca temporal` = marca_tiempo,
            Participante = participante, `Decisiones válidas` = decisiones_validas,
            `Elecciones no reconocidas` = no_reconocidas, `Pasa atención` = ifelse(pasa_atencion, "Sí", "No"),
            Resultado = ifelse(incluido, "Incluido", paste("Excluido:", motivo_exclusion)))
resumen_limpieza <- ancho %>% count(Resultado = ifelse(incluido, "Incluidos", motivo_exclusion), name = "n") %>%
  arrange(Resultado != "Incluidos", desc(n))
cat("   Envíos recibidos:", nrow(ancho), "| Participantes incluidos:", sum(ancho$incluido), "\n")
if (sum(ancho$no_reconocidas, na.rm = TRUE) > 0)
  warning("Hay elecciones cuyo texto no coincide con la Clave (¿se editó el formulario después de crearlo?). Se tratan como faltantes.")
if (sum(ancho$incluido) == 0) stop("No quedó ningún participante válido después de la limpieza.")

# =============================================================================
# PASO 3 · DATOS LARGOS (una fila por decisión)
# =============================================================================
paso("Construyendo la base de decisiones")
partic <- ancho %>% filter(incluido)
d <- largo_todo %>%
  inner_join(partic %>% select(formulario, fila, participante, experiencia_ord, autonomia, pasa_atencion), by = c("formulario", "fila")) %>%
  filter(!is.na(Y)) %>%
  mutate(participante = factor(participante),
         X1c = 2 * X1 - 1, X2c = 2 * X2 - 1, X3c = 2 * X3 - 1, X4c = 2 * X4 - 1,
         pos_c = 2 * ef_primero - 1, orden_c = orden - 4.5, bloque_c = ifelse(bloque == 1, -1, 1))
fijar_familia <- function(x) { x$familia <- droplevels(factor(x$familia)); contrasts(x$familia) <- contr.sum(nlevels(x$familia)); x }
d <- fijar_familia(d)
tasa_ind <- d %>% group_by(participante) %>% summarise(n = n(), efect = sum(Y), tasa = mean(Y), .groups = "drop")
d <- d %>% left_join(tasa_ind %>% select(participante, tasa), by = "participante")
N <- n_distinct(d$participante); NDEC <- nrow(d)
cat("   ", N, "participantes y", NDEC, "decisiones\n")
if (N < 30) warning("Hay menos de 30 participantes: el artículo fija 30 como mínimo exploratorio. Interpreta con cautela.")

d <- d %>% mutate(comb = ifelse(Y == 1, 7 + confianza, 8 - confianza))   # 1 = causal con total seguridad … 14 = efectual con total seguridad
datos_largos <- d %>% transmute(participante, version = formulario, bloque, orden, vineta, historia = familia, celda,
                                X1_incertidumbre = X1, X2_escasez = X2, X3_compromiso = X3, X4_reversibilidad = X4,
                                efectual_primero = ef_primero, Y, confianza, escala_combinada = comb, pasa_atencion,
                                chk_previsibilidad = chkpred, chk_dinero = chkdin, chk_tiempo = chktie,
                                chk_compromiso = chkconc, chk_reversibilidad = chkrev, realismo_situacion = realsit)
write.csv(datos_largos, salida("datos_largos.csv"), row.names = FALSE, fileEncoding = "UTF-8")

# =============================================================================
# PASO 4 · DESCRIPTIVOS
# =============================================================================
paso("Descriptivos")
perfil_vars <- c(rol = "P1. Rol principal en la empresa", experiencia = "P2. Años de experiencia emprendedora o directiva",
                 autonomia = "P3. Autonomía en decisiones de mercadeo", formacion = "P4. Formación en administración, negocios o mercadeo",
                 antiguedad = "E1. Antigüedad de la empresa", trabajadores = "E2. Número de trabajadores",
                 sector = "E3. Sector económico principal", clientes = "E4. Tipo de clientes principales",
                 oferta = "E4. Tipo de oferta principal", lanz_producto = "E5a. Lanzó un producto o servicio nuevo (último año)",
                 lanz_segmento = "E5b. Empezó a venderle a un nuevo segmento (último año)")
ordenar_cat <- function(x, v) { o <- match(x, ORDEN_PERFIL[[v]]); ifelse(is.na(o), 99, o) }
perfil <- map_dfr(names(perfil_vars), function(v)
  partic %>% count(Categoría = .data[[v]]) %>% mutate(Variable = perfil_vars[[v]], `%` = pct(n / sum(n))) %>%
    arrange(ordenar_cat(Categoría, v), desc(n)) %>%
    transmute(Variable, Categoría = ifelse(is.na(Categoría), "Sin respuesta", Categoría), n, `%`))

desc_por <- function(x, var, etq) x %>% group_by(Nivel = .data[[var]]) %>%
  summarise(Decisiones = n(), Efectuales = sum(Y), .groups = "drop") %>%
  mutate(Variable = etq, `% efectual` = pct(Efectuales / Decisiones), Nivel = as.character(Nivel))
descriptivos <- bind_rows(
  tibble(Variable = "Total", Nivel = "Todas las decisiones", Decisiones = NDEC, Efectuales = sum(d$Y), `% efectual` = pct(mean(d$Y))),
  map_dfr(names(FACTOR_ETQ), function(f) desc_por(d, f, FACTOR_ETQ[[f]]) %>% mutate(Nivel = NIVELES[[f]][as.integer(Nivel) + 1])),
  desc_por(d, "familia", "Historia (familia de decisión)") %>% mutate(Nivel = FAMILIAS[Nivel]),
  desc_por(d %>% mutate(p = ifelse(ef_primero == 1, "Efectual mostrada primero", "Causal mostrada primero")), "p", "Posición de las opciones"),
  desc_por(d, "orden", "Orden de presentación"),
  desc_por(d, "formulario", "Versión del formulario")) %>%
  select(Variable, Nivel, Decisiones, Efectuales, `% efectual`)

# H7: variación intra-emprendedor
tasa_ind <- tasa_ind %>% mutate(categoria = case_when(tasa <= 0.25 ~ "Principalmente causal",
                                                      tasa >= 0.75 ~ "Principalmente efectual",
                                                      TRUE ~ "Mixta"))
alternan <- mean(tasa_ind$efect > 0 & tasa_ind$efect < tasa_ind$n)
h7 <- bind_rows(
  tibble(Indicador = "Participantes que eligieron ambos tipos de acción", Valor = paste0(sum(tasa_ind$efect > 0 & tasa_ind$efect < tasa_ind$n), " de ", N, " (", pct(alternan), ")")),
  tibble(Indicador = "Siempre causal", Valor = paste0(sum(tasa_ind$efect == 0), " (", pct(mean(tasa_ind$efect == 0)), ")")),
  tibble(Indicador = "Siempre efectual", Valor = paste0(sum(tasa_ind$efect == tasa_ind$n), " (", pct(mean(tasa_ind$efect == tasa_ind$n)), ")")),
  tibble(Indicador = "Tasa individual de elección efectual: media (DE)", Valor = paste0(f2(mean(tasa_ind$tasa)), " (", f2(sd(tasa_ind$tasa)), ")")),
  tibble(Indicador = "Tasa individual: mediana [mín.; máx.]", Valor = paste0(f2(median(tasa_ind$tasa)), " [", f2(min(tasa_ind$tasa)), "; ", f2(max(tasa_ind$tasa)), "]")),
  tasa_ind %>% count(categoria) %>% transmute(Indicador = paste0("Patrón: ", categoria, " (tasa ", c(`Mixta` = "entre 0,25 y 0,75", `Principalmente causal` = "≤ 0,25", `Principalmente efectual` = "≥ 0,75")[categoria], ")"),
                                              Valor = paste0(n, " (", pct(n / N), ")")))

# =============================================================================
# PASO 5 · MODELOS LOGÍSTICOS DE EFECTOS MIXTOS
# =============================================================================
paso("Estimando modelos")
CTRL <- glmerControl(optimizer = "bobyqa", optCtrl = list(maxfun = 2e5))
ajustar <- function(f, datos, tipo = "glmer") {
  avisos <- character()
  m <- withCallingHandlers(
    tryCatch(if (tipo == "glmer") glmer(f, data = datos, family = binomial, control = CTRL)
             else lmer(f, data = datos, control = lmerControl(optimizer = "bobyqa")),
             error = function(e) { avisos <<- c(avisos, conditionMessage(e)); NULL }),
    warning = function(w) { avisos <<- c(avisos, conditionMessage(w)); invokeRestart("muffleWarning") },
    message = function(mm) { avisos <<- c(avisos, str_squish(conditionMessage(mm))); invokeRestart("muffleMessage") })
  list(m = m, avisos = unique(avisos), singular = if (!is.null(m)) isSingular(m) else NA)
}
tab_coef <- function(m) { s <- summary(m)$coefficients
  tibble(termino = rownames(s), b = s[, 1], ee = s[, 2], p = if (ncol(s) >= 4) s[, 4] else 2 * pnorm(-abs(s[, 3]))) }
or_alto_bajo <- function(tc, k) { # OR alto vs. bajo con codificación de efectos: exp(k*b), k = 2 (efectos principales) o 4 (interacciones)
  tc %>% mutate(OR = exp(k * b), lo = exp(k * (b - 1.96 * ee)), hi = exp(k * (b + 1.96 * ee))) }

CONTROLES <- "familia + pos_c + orden_c + bloque_c"
f0 <- as.formula(paste("Y ~", CONTROLES, "+ (1 | participante)"))
f1 <- as.formula(paste("Y ~ X1c + X2c + X3c + X4c +", CONTROLES, "+ (1 | participante)"))
f2m <- update(f1, . ~ . + X1c:X2c + X1c:X3c)
f1sf <- as.formula("Y ~ X1c + X2c + X3c + X4c + pos_c + orden_c + bloque_c + (1 | participante)")
A0 <- ajustar(f0, d); A1 <- ajustar(f1, d); A2 <- ajustar(f2m, d); A1sf <- ajustar(f1sf, d)
if (is.null(A1$m)) stop("El modelo principal no pudo estimarse: ", paste(A1$avisos, collapse = " | "))
m1 <- A1$m; m2 <- A2$m

tc1 <- or_alto_bajo(tab_coef(m1), 2)
tc2 <- if (!is.null(m2)) or_alto_bajo(tab_coef(m2), 4) else NULL
ame <- function(m, v, ...) {
  r <- tryCatch(suppressWarnings(avg_comparisons(m, variables = setNames(list(c(-1, 1)), v), re.form = NA, ...)), error = function(e) NULL)
  if (is.null(r)) c(NA, NA, NA) else 100 * c(r$estimate[1], r$conf.low[1], r$conf.high[1]) }
ame_int <- function(m, v) {
  r <- tryCatch(suppressWarnings(avg_comparisons(m, variables = setNames(list(c(-1, 1)), v), by = "X1c", re.form = NA, hypothesis = "b2 - b1")),
                error = function(e) NULL)
  if (is.null(r)) c(NA, NA, NA) else 100 * c(r$estimate[1], r$conf.low[1], r$conf.high[1]) }

vc <- as.data.frame(VarCorr(m1))$vcov[1]; icc <- vc / (vc + pi^2 / 3)
lrt <- function(a, b) { if (is.null(a) || is.null(b)) return(c(NA, NA, NA)); r <- anova(a, b); c(r$Chisq[2], r$Df[2], r$`Pr(>Chisq)`[2]) }
h8 <- lrt(A1sf$m, m1)

filas_mod <- map_dfr(c("X1c", "X2c", "X3c", "X4c"), function(v) { r <- tc1[tc1$termino == v, ]; a <- ame(m1, v)
  tibble(Término = NOMBRE[[v]], OR = f2(r$OR), `IC 95%` = paste0("[", f2(r$lo), "; ", f2(r$hi), "]"),
         `EMP (pp) [IC 95%]` = fic(a[1], a[2], a[3], 1), p = fp(r$p)) })
if (!is.null(tc2)) filas_mod <- bind_rows(filas_mod, map_dfr(c("X1c:X2c", "X1c:X3c"), function(v) {
  r <- tc2[tc2$termino == v, ]; if (!nrow(r)) return(tibble(Término = NOMBRE[[v]], OR = "No estimable", `IC 95%` = "—", `EMP (pp) [IC 95%]` = "—", p = "—"))
  a <- ame_int(m2, str_remove(v, "X1c:"))
  tibble(Término = NOMBRE[[v]], OR = f2(r$OR), `IC 95%` = paste0("[", f2(r$lo), "; ", f2(r$hi), "]"),
         `EMP (pp) [IC 95%]` = fic(a[1], a[2], a[3], 1), p = fp(r$p)) }))
tabla_modelo <- bind_rows(filas_mod,
  tibble(Término = "Familia (prueba conjunta, H8)", OR = paste0("χ²(", f2(h8[2], 0), ") = ", f2(h8[1])), `IC 95%` = "—", `EMP (pp) [IC 95%]` = "—", p = fp(h8[3])),
  tibble(Término = "σ²u / CCI", OR = paste0(f2(vc), " / ", f2(icc)), `IC 95%` = "—", `EMP (pp) [IC 95%]` = "—", p = "—"),
  tibble(Término = "Participantes / decisiones", OR = paste0(N, " / ", NDEC), `IC 95%` = "—", `EMP (pp) [IC 95%]` = "—", p = "—"))

coef_completos <- bind_rows(
  tab_coef(m1) %>% mutate(Modelo = "1. Efectos principales"),
  if (!is.null(m2)) tab_coef(m2) %>% mutate(Modelo = "2. Con interacciones H5–H6"),
  if (!is.null(A0$m)) tab_coef(A0$m) %>% mutate(Modelo = "0. Solo controles")) %>%
  transmute(Modelo, Término = termino, b = round(b, 4), EE = round(ee, 4), p = signif(p, 3))

comparacion <- map_dfr(list(`0. Solo controles` = A0$m, `1. Efectos principales` = m1, `2. Con interacciones H5–H6` = m2), .id = "Modelo",
  function(m) if (is.null(m)) tibble(`Log-verosimilitud` = NA_real_) else
    tibble(Parámetros = attr(logLik(m), "df"), `Log-verosimilitud` = round(as.numeric(logLik(m)), 2), AIC = round(AIC(m), 2), BIC = round(BIC(m), 2)))
lrt01 <- lrt(A0$m, m1); lrt12 <- lrt(m1, m2)
comparacion$`Prueba LR frente al anterior` <- c("—", paste0("χ²(", f2(lrt01[2], 0), ") = ", f2(lrt01[1]), ", p ", ifelse(!is.na(lrt01[3]) & lrt01[3] < 0.001, "< 0,001", paste("=", fp(lrt01[3])))),
                                               paste0("χ²(", f2(lrt12[2], 0), ") = ", f2(lrt12[1]), ", p ", ifelse(!is.na(lrt12[3]) & lrt12[3] < 0.001, "< 0,001", paste("=", fp(lrt12[3])))))

# --- Probabilidades predichas por combinación de factores (Brújula) -----------
# En la versión 3 cada combinación aparece en las 4 historias: la predicción de cada
# combinación es el promedio de las 4 historias (participante típico, posición y orden medios).
celdas <- clave %>% distinct(celda, bloque, X1, X2, X3, X4)
grilla <- tidyr::crossing(celdas, familia = levels(d$familia)) %>%
  mutate(X1c = 2 * X1 - 1, X2c = 2 * X2 - 1, X3c = 2 * X3 - 1, X4c = 2 * X4 - 1, pos_c = 0, orden_c = 0,
         bloque_c = ifelse(bloque == 1, -1, 1), familia = factor(familia, levels = levels(d$familia)),
         participante = d$participante[1])
pred <- function(m) { r <- tryCatch(avg_predictions(m, newdata = grilla, by = "celda", re.form = NA), error = function(e) NULL)
  if (is.null(r)) tibble(celda = celdas$celda, est = NA, lo = NA, hi = NA) else tibble(celda = r$celda, est = r$estimate, lo = r$conf.low, hi = r$conf.high) }
p1 <- pred(m1); p2 <- if (!is.null(m2)) pred(m2) else p1
obs_v <- d %>% group_by(celda) %>% summarise(obs = mean(Y), n = n(), .groups = "drop")
brujula <- celdas %>% left_join(p2, by = "celda") %>% left_join(p1 %>% rename(est1 = est), by = "celda", suffix = c("", ".m1")) %>%
  left_join(obs_v, by = "celda") %>% arrange(desc(est)) %>%
  mutate(zona = case_when(lo >= 0.5 & est >= UMBRAL_EFECTUAL ~ "Efectual",
                          hi <= 0.5 & est <= UMBRAL_CAUSAL ~ "Causal",
                          est >= UMBRAL_EFECTUAL ~ "Tendencia efectual",
                          est <= UMBRAL_CAUSAL ~ "Tendencia causal",
                          TRUE ~ "Híbrida"))
tabla_brujula <- brujula %>% transmute(Combinación = celda,
  Incertidumbre = NIVELES$X1[X1 + 1], Recursos = NIVELES$X2[X2 + 1], Compromiso = NIVELES$X3[X3 + 1], Reversibilidad = NIVELES$X4[X4 + 1],
  `Observado (n)` = paste0(pct(obs, 0), " (", n, ")"), `Predicha [IC 95%]` = fic(100 * est, 100 * lo, 100 * hi, 0),
  `Predicha sin interacciones` = paste0(f2(100 * est1, 0), "%"), Zona = zona)

# --- Resumen de hipótesis ------------------------------------------------------
concluir <- function(OR, p) ifelse(is.na(p), "No estimable", ifelse(p < 0.05, ifelse(OR > 1, "Apoyada", "Significativa en dirección contraria"), "No apoyada"))
hip <- bind_rows(
  map_dfr(c("X1c", "X2c", "X3c", "X4c"), function(v) { r <- tc1[tc1$termino == v, ]
    tibble(Hipótesis = NOMBRE[[v]], Prueba = "Logit mixto, efecto principal", Estimación = paste0("OR = ", fic(r$OR, r$lo, r$hi)), p = fp(r$p), Conclusión = concluir(r$OR, r$p)) }),
  if (!is.null(tc2)) map_dfr(c("X1c:X2c", "X1c:X3c"), function(v) { r <- tc2[tc2$termino == v, ]
    if (!nrow(r)) return(tibble(Hipótesis = NOMBRE[[v]], Prueba = "Interacción", Estimación = "No estimable", p = "—", Conclusión = "No estimable"))
    tibble(Hipótesis = NOMBRE[[v]], Prueba = "Logit mixto, interacción (razón de OR)", Estimación = paste0("Razón de OR = ", fic(r$OR, r$lo, r$hi)), p = fp(r$p), Conclusión = concluir(r$OR, r$p)) }),
  tibble(Hipótesis = "Variación intra-emprendedor (H7)", Prueba = "Descriptiva", Estimación = paste0(pct(alternan), " de los participantes eligió ambos tipos de acción; CCI = ", f2(icc)), p = "—", Conclusión = "Ver Tabla R6"),
  tibble(Hipótesis = "Diferencias por familia (H8)", Prueba = "Razón de verosimilitud", Estimación = paste0("χ²(", f2(h8[2], 0), ") = ", f2(h8[1])), p = fp(h8[3]), Conclusión = ifelse(is.na(h8[3]), "No estimable", ifelse(h8[3] < 0.05, "Apoyada", "No apoyada"))))

# --- Diagnósticos --------------------------------------------------------------
paso("Diagnósticos")
balance <- d %>% distinct(participante, formulario, bloque) %>% count(Bloque = bloque, Versión = formulario, name = "Participantes")
sep <- bind_rows(map_dfr(names(FACTOR_ETQ), function(f) d %>% count(n0 = .data[[f]], Y) %>% mutate(Grupo = paste(FACTOR_ETQ[[f]], NIVELES[[f]][n0 + 1]))),
                 d %>% count(familia, Y) %>% mutate(Grupo = paste("Familia", familia))) %>%
  group_by(Grupo) %>% summarise(sep = n() < 2 || any(n == 0), .groups = "drop")
calib <- tibble(p = fitted(m1), Y = d$Y) %>% mutate(Quintil = ntile(p, 5)) %>% group_by(Quintil) %>%
  summarise(`Predicha media` = round(mean(p), 3), `Observada` = round(mean(Y), 3), n = n(), .groups = "drop")
Apend <- ajustar(update(f1, . ~ . - (1 | participante) + (1 + X1c | participante)), d)
lrt_pend <- lrt(m1, Apend$m)
# P2 se mide en categorías: se usa su posición ordinal (1 = menos de 1 año … 5 = más de 15 años), estandarizada
d$exp_z <- as.numeric(scale(d$experiencia_ord))
Aexp <- if (sum(!is.na(d$exp_z)) > 0 && isTRUE(sd(d$experiencia_ord, na.rm = TRUE) > 0))
  ajustar(update(f1, . ~ . + exp_z + X1c:exp_z), d %>% filter(!is.na(exp_z))) else list(m = NULL, avisos = "Sin variación en la experiencia")
exp_txt <- if (!is.null(Aexp$m)) { r <- tab_coef(Aexp$m) %>% filter(termino == "X1c:exp_z")
  paste0("Razón de OR del efecto de incertidumbre por cada DE del nivel de experiencia (P2, escala ordinal 1–5) = ", f2(exp(2 * r$b)), " [", f2(exp(2 * (r$b - 1.96 * r$ee))), "; ",
         f2(exp(2 * (r$b + 1.96 * r$ee))), "], p = ", fp(r$p), " (exploratorio)") } else paste("No estimado:", paste(Aexp$avisos, collapse = "; "))
# Heterogeneidad: ¿el efecto de cada factor cambia según la historia? (identificable en v3 porque cada historia pasa por las 16 combinaciones)
Ahet <- ajustar(update(f1, . ~ . + X1c:familia + X2c:familia + X3c:familia + X4c:familia), d)
lrt_het <- lrt(m1, Ahet$m)
het_txt <- if (is.null(Ahet$m)) paste("No estimable:", paste(Ahet$avisos, collapse = "; ")) else
  paste0("LR χ²(", f2(lrt_het[2], 0), ") = ", f2(lrt_het[1]), ", p = ", fp(lrt_het[3]),
         ifelse(!is.na(lrt_het[3]) & lrt_het[3] < 0.05, " · el efecto de algún factor difiere entre historias: ver hoja «Efectos por historia»", " · sin evidencia de que los efectos difieran entre historias"))
efectos_historia <- if (!is.null(Ahet$m)) map_dfr(levels(d$familia), function(fa) {
  dd <- d %>% filter(familia == fa); dd$familia <- droplevels(factor(dd$familia))
  A <- ajustar(as.formula("Y ~ X1c + X2c + X3c + X4c + pos_c + orden_c + bloque_c + (1 | participante)"), dd)
  if (is.null(A$m)) return(tibble(Historia = FAMILIAS[fa]))
  o <- or_alto_bajo(tab_coef(A$m), 2) %>% filter(termino %in% c("X1c", "X2c", "X3c", "X4c"))
  tibble(Historia = FAMILIAS[fa], Decisiones = nrow(dd), !!!setNames(as.list(fic(o$OR, o$lo, o$hi)), NOMBRE[o$termino])) }) else NULL
estado <- function(A) if (is.null(A$m)) paste("No convergió:", paste(A$avisos, collapse = "; ")) else
  paste0(ifelse(length(A$avisos), paste("Avisos:", paste(A$avisos, collapse = "; ")), "Sin avisos de convergencia"), ifelse(isTRUE(A$singular), " · Ajuste singular", ""))
diagnosticos <- tibble(Diagnóstico = c(
  "Modelo 0 (solo controles)", "Modelo 1 (efectos principales)", "Modelo 2 (interacciones H5–H6)",
  "Separación (algún nivel con todas las elecciones iguales)", "Participantes por bloque",
  "Pendiente aleatoria de incertidumbre", "Moderador individual: experiencia × incertidumbre",
  "Heterogeneidad del efecto de los factores entre historias",
  "Tiempo de respuesta y respuestas automatizadas"),
  Resultado = c(estado(A0), estado(A1), estado(A2),
    ifelse(any(sep$sep), paste("Sí en:", paste(sep$Grupo[sep$sep], collapse = ", ")), "No se detectó separación"),
    paste(paste0("Bloque ", balance %>% group_by(Bloque) %>% summarise(n = sum(Participantes)) %>% pull(Bloque), ": ",
                 balance %>% group_by(Bloque) %>% summarise(n = sum(Participantes)) %>% pull(n)), collapse = " · "),
    if (is.null(Apend$m)) paste("No estimable:", paste(Apend$avisos, collapse = "; ")) else
      paste0("Varianza de la pendiente = ", f2(as.data.frame(VarCorr(Apend$m))$vcov[2], 3), "; LR χ²(", f2(lrt_pend[2], 0), ") = ", f2(lrt_pend[1]), ", p = ", fp(lrt_pend[3]),
             ifelse(isTRUE(Apend$singular), " · ajuste singular: se mantiene solo el intercepto aleatorio", "")),
    exp_txt, het_txt,
    "Google Forms solo registra la hora de envío, no la de inicio: no es posible aplicar el criterio de respuestas implausiblemente rápidas. Se controlan duplicados, bloques incompletos, la pregunta de atención y patrones invariables (robustez)."))

# --- Robustez -------------------------------------------------------------------
or_spec <- function(m, k = 2, vars = c("X1c", "X2c", "X3c", "X4c"), clog = FALSE) {
  if (is.null(m)) return(setNames(rep(NA_character_, length(vars)), vars))
  s <- if (clog) { cf <- summary(m)$coefficients; tibble(termino = rownames(cf), b = cf[, "coef"], ee = cf[, "se(coef)"]) } else tab_coef(m)
  vapply(vars, function(v) { r <- s[s$termino == v, ]; if (!nrow(r)) "—" else fic(exp(k * r$b), exp(k * (r$b - 1.96 * r$ee)), exp(k * (r$b + 1.96 * r$ee))) }, character(1))
}
robustez <- NULL; influencia <- NULL
if (EJECUTAR_ROBUSTEZ) {
  paso("Robustez (puede tardar algunos minutos)")
  specs <- list()
  add <- function(nombre, m, datos, k = 2, clog = FALSE) specs[[length(specs) + 1]] <<-
    c(Especificación = nombre, Participantes = n_distinct(datos$participante), Decisiones = nrow(datos), or_spec(m, k, clog = clog))
  add("Modelo principal (codificación de efectos)", m1, d)
  # Codificación binaria (0/1): el OR es exp(b) en lugar de exp(2b)
  mbin <- ajustar(update(f1, . ~ . - X1c - X2c - X3c - X4c + X1 + X2 + X3 + X4), d)$m
  if (!is.null(mbin)) { s <- tab_coef(mbin); specs[[length(specs) + 1]] <- c(Especificación = "Codificación binaria (0/1)", Participantes = N, Decisiones = NDEC,
      vapply(1:4, function(i) { r <- s[s$termino == paste0("X", i), ]; fic(exp(r$b), exp(r$b - 1.96 * r$ee), exp(r$b + 1.96 * r$ee)) }, character(1)) %>% setNames(c("X1c", "X2c", "X3c", "X4c"))) }
  add("Sin controles de orden, posición y bloque", ajustar(as.formula("Y ~ X1c + X2c + X3c + X4c + familia + (1 | participante)"), d)$m, d)
  da <- d %>% filter(autonomia %in% c("Decido directamente", "Decido en conjunto con socios"))
  if (n_distinct(da$participante) >= 10 && n_distinct(da$participante) < N)
    add("Solo quienes deciden directamente o con socios (P3)", ajustar(f1, fijar_familia(da))$m, da)
  dat <- d %>% filter(pasa_atencion)
  if (!EXCLUIR_SIN_ATENCION && n_distinct(dat$participante) >= 10 && n_distinct(dat$participante) < N)
    add("Solo quienes responden bien la pregunta de atención", ajustar(f1, fijar_familia(dat))$m, dat)
  dx <- d %>% filter(tasa > 0, tasa < 1); add("Sin participantes siempre causales o siempre efectuales", ajustar(f1, fijar_familia(dx))$m, dx)
  for (fa in sort(unique(as.character(d$familia)))) { df_ <- fijar_familia(d %>% filter(familia != fa)); add(paste("Excluyendo la historia", fa), ajustar(f1, df_)$m, df_) }
  mcl <- tryCatch(survival::clogit(Y ~ X1c + X2c + X3c + X4c + familia + pos_c + orden_c + strata(participante), data = dx), error = function(e) NULL)
  add("Logit condicional de efectos fijos por participante", mcl, dx, clog = TRUE)
  # Bootstrap por participante
  ids <- levels(d$participante); bs <- matrix(NA, N_BOOTSTRAP, 4, dimnames = list(NULL, c("X1c", "X2c", "X3c", "X4c")))
  partes <- split(d, d$participante)
  for (b in seq_len(N_BOOTSTRAP)) {
    mu <- sample(ids, length(ids), replace = TRUE)
    db <- bind_rows(lapply(seq_along(mu), function(j) { x <- partes[[mu[j]]]; x$participante <- paste0(mu[j], "_", j); x }))
    db$participante <- factor(db$participante); db <- fijar_familia(db)
    mb <- suppressWarnings(suppressMessages(tryCatch(glmer(f1, data = db, family = binomial, control = CTRL), error = function(e) NULL)))
    if (!is.null(mb)) bs[b, ] <- fixef(mb)[colnames(bs)]
    if (b %% 50 == 0) cat("   bootstrap", b, "de", N_BOOTSTRAP, "\n")
  }
  ok <- complete.cases(bs)
  if (sum(ok) >= 20) specs[[length(specs) + 1]] <- c(Especificación = paste0("Bootstrap por participante (", sum(ok), " réplicas válidas; IC percentil)"), Participantes = N, Decisiones = NDEC,
    vapply(colnames(bs), function(v) fic(exp(2 * fixef(m1)[[v]]), exp(2 * quantile(bs[ok, v], .025)), exp(2 * quantile(bs[ok, v], .975))), character(1)))
  robustez <- bind_rows(lapply(specs, function(x) as_tibble(as.list(x)))) %>%
    rename(!!NOMBRE[["X1c"]] := X1c, !!NOMBRE[["X2c"]] := X2c, !!NOMBRE[["X3c"]] := X3c, !!NOMBRE[["X4c"]] := X4c)
  # Dejar un participante fuera
  loo <- map_dfr(ids, function(i) { di <- fijar_familia(d %>% filter(participante != i) %>% mutate(participante = droplevels(participante)))
    mi <- suppressWarnings(suppressMessages(tryCatch(glmer(f1, data = di, family = binomial, control = CTRL), error = function(e) NULL)))
    if (is.null(mi)) NULL else tibble(excluido = i, !!!as.list(exp(2 * fixef(mi)[c("X1c", "X2c", "X3c", "X4c")]))) })
  if (nrow(loo)) influencia <- map_dfr(c("X1c", "X2c", "X3c", "X4c"), function(v) { o <- exp(2 * fixef(m1)[[v]]); x <- loo[[v]]
    tibble(Factor = NOMBRE[[v]], `OR completo` = f2(o), `OR mínimo` = f2(min(x)), `OR máximo` = f2(max(x)),
           `Participante más influyente` = loo$excluido[which.max(abs(log(x) - log(o)))],
           `Cambia la dirección` = ifelse(any(sign(log(x)) != sign(log(o))), "Sí", "No")) })
}

# =============================================================================
# PASO 6 · ANÁLISIS COMPLEMENTARIOS
# =============================================================================
paso("Análisis complementarios")
# Confianza (4.3)
Aconf <- ajustar(as.formula(paste("confianza ~ X1c + X2c + X3c + X4c +", CONTROLES, "+ (1 | participante)")), d %>% filter(!is.na(confianza)), tipo = "lmer")
tabla_conf <- if (!is.null(Aconf$m)) tab_coef(Aconf$m) %>% filter(termino %in% c("X1c", "X2c", "X3c", "X4c")) %>%
  transmute(Factor = str_remove(NOMBRE[termino], " \\(H[0-9]\\)"), `Diferencia alto − bajo [IC 95%]` = fic(2 * b, 2 * (b - 1.96 * ee), 2 * (b + 1.96 * ee)), p = fp(p)) else NULL
conf_media <- paste0(f2(mean(d$confianza, na.rm = TRUE)), " (DE ", f2(sd(d$confianza, na.rm = TRUE)), ")")
conf_por_y <- d %>% group_by(Elección = ifelse(Y == 1, "Efectual", "Causal")) %>% summarise(`Confianza media` = f2(mean(confianza, na.rm = TRUE)), n = n(), .groups = "drop")

# Escala combinada elección × confianza (1 = causal con total seguridad … 14 = efectual con total seguridad)
Acomb <- ajustar(as.formula(paste("comb ~ X1c + X2c + X3c + X4c +", CONTROLES, "+ (1 | participante)")), d %>% filter(!is.na(comb)), tipo = "lmer")
tabla_comb <- if (!is.null(Acomb$m)) tab_coef(Acomb$m) %>% filter(termino %in% c("X1c", "X2c", "X3c", "X4c")) %>%
  transmute(Factor = str_remove(NOMBRE[termino], " \\(H[0-9]\\)"), `Diferencia alto − bajo [IC 95%]` = fic(2 * b, 2 * (b - 1.96 * ee), 2 * (b + 1.96 * ee)), p = fp(p)) else NULL

# Chequeos de manipulación (4.4). La previsibilidad se invierte (8 − x) para que un valor alto = más incertidumbre.
chk <- d %>% filter(!is.na(chkpred) | !is.na(chkdin) | !is.na(chktie) | !is.na(chkconc) | !is.na(chkrev)) %>% mutate(chkinc = 8 - chkpred)
items <- list(c("chkinc", "Incertidumbre percibida (8 − previsibilidad de la demanda)", "X1", "X1c"),
              c("chkdin", "Limitación percibida del dinero", "X2", "X2c"),
              c("chktie", "Limitación percibida del tiempo", "X2", "X2c"),
              c("chkconc", "Concreción del compromiso del aliado", "X3", "X3c"),
              c("chkrev", "Facilidad para evitar los costos de las semanas restantes", "X4", "X4c"))
tabla_chk <- if (nrow(chk) >= 10) map_dfr(items, function(it) {
  v <- it[4]; dd <- chk %>% filter(!is.na(.data[[it[1]]]))
  A <- ajustar(as.formula(paste(it[1], "~ X1c + X2c + X3c + X4c + (1 | participante)")), dd, tipo = "lmer")
  m <- if (is.null(A$m)) lm(as.formula(paste(it[1], "~ X1c + X2c + X3c + X4c")), dd) else A$m
  s <- if (is.null(A$m)) { cf <- summary(m)$coefficients; tibble(termino = rownames(cf), b = cf[, 1], ee = cf[, 2], p = cf[, 4]) } else tab_coef(m)
  r <- s[s$termino == v, ]; otros <- s %>% filter(termino %in% setdiff(c("X1c", "X2c", "X3c", "X4c"), v))
  if (!nrow(r)) r <- tibble(termino = v, b = NA_real_, ee = NA_real_, p = NA_real_)  # factor no separable con las viñetas evaluadas
  if (!nrow(otros)) otros <- tibble(b = NA_real_)
  medias <- dd %>% group_by(n = .data[[it[3]]]) %>% summarise(m = mean(.data[[it[1]]]), .groups = "drop")
  tibble(`Chequeo` = it[2], `Factor objetivo` = FACTOR_ETQ[[it[3]]],
         `Media nivel bajo / alto` = paste0(f2(medias$m[medias$n == 0]), " / ", f2(medias$m[medias$n == 1])),
         `Diferencia [IC 95%]` = fic(2 * r$b, 2 * (r$b - 1.96 * r$ee), 2 * (r$b + 1.96 * r$ee)), p = fp(r$p),
         `Mayor efecto de otro factor` = f2(max(abs(2 * otros$b))), Observaciones = nrow(dd))
}) else NULL
# Medias de los chequeos por situación (útil sobre todo en el piloto, que los tiene en las 8 situaciones)
chk_vineta <- if (nrow(chk)) chk %>% group_by(Historia = familia, Combinación = celda) %>%
  summarise(n = n(), `Previsibilidad` = f2(mean(chkpred, na.rm = TRUE)), `Dinero limitado` = f2(mean(chkdin, na.rm = TRUE)),
            `Tiempo limitado` = f2(mean(chktie, na.rm = TRUE)), `Compromiso` = f2(mean(chkconc, na.rm = TRUE)),
            `Reversibilidad` = f2(mean(chkrev, na.rm = TRUE)),
            `Realismo (piloto)` = f2(mean(realsit, na.rm = TRUE)), .groups = "drop") else NULL
realismo_historia <- if (PILOTO && any(!is.na(d$realsit))) d %>% filter(!is.na(realsit)) %>% group_by(Historia = FAMILIAS[as.character(familia)]) %>%
  summarise(`Media (DE)` = paste0(f2(mean(realsit)), " (", f2(sd(realsit)), ")"), `% con 5 o más` = pct(mean(realsit >= 5)), n = n(), .groups = "drop") else NULL
realismo <- tibble(Medida = "Realismo global de las situaciones (6.1; 1–7)",
                   `Media (DE)` = paste0(f2(mean(partic$realismo_global, na.rm = TRUE)), " (", f2(sd(partic$realismo_global, na.rm = TRUE)), ")"),
                   Mediana = f2(median(partic$realismo_global, na.rm = TRUE)),
                   `% con 5 o más` = pct(mean(partic$realismo_global >= 5, na.rm = TRUE)),
                   n = sum(!is.na(partic$realismo_global)))

# Explicaciones abiertas (R1) para codificación doble
vin_expl <- clave %>% filter(Explicacion_abierta == 1) %>% select(formulario, vineta_expl = vineta)
explicaciones <- partic %>% select(participante, formulario, explicacion) %>% left_join(vin_expl, by = "formulario") %>%
  left_join(d %>% transmute(participante = as.character(participante), vineta_expl = vineta, familia, Y), by = c("participante", "vineta_expl")) %>%
  transmute(Participante = participante, Versión = formulario, Viñeta = vineta_expl, Familia = familia,
            `Elección en esa viñeta` = case_when(Y == 1 ~ "Efectual", Y == 0 ~ "Causal", TRUE ~ "Sin dato"),
            Explicación = explicacion, `Código 1 (codificador A)` = "", `Código 2 (codificador A)` = "",
            `Código 1 (codificador B)` = "", `Código 2 (codificador B)` = "", `Racionalidad híbrida (sí/no)` = "", Notas = "")
libro_codigos <- tibble(Código = c("PRED", "PLAN", "RET", "PERD", "EXP", "COMP", "ADAP", "RIESGO", "OTRO"),
  Categoría = c("Predicción", "Planificación", "Retorno esperado", "Pérdida asequible", "Experimentación", "Compromiso con otros actores", "Adaptación a lo inesperado", "Evitación del riesgo", "Otro"),
  Lógica = c("Causal", "Causal", "Causal", "Efectual", "Efectual", "Efectual", "Efectual", "Ambas", "—"),
  Definición = c("Necesidad de saber, estimar o investigar antes de actuar", "Fijar metas, secuencias o planes antes de ejecutar",
                 "Elegir según ganancia, margen o rentabilidad esperada", "Limitar lo que se puede perder; arriesgar solo lo tolerable",
                 "Probar en pequeño, aprender de la respuesta y ajustar", "Apoyarse en lo que ofrece un cliente, aliado o socio",
                 "Aprovechar sorpresas o pedidos inesperados", "Evitar comprometer recursos por temor a perder", "No encaja en las anteriores"))

# Solo piloto: pregunta abierta neutral de comprensión ("¿qué entendiste de esta situación?"),
# con columnas para codificar si la persona menciona cada uno de los cuatro factores y en qué nivel.
comprension <- NULL
if (PILOTO) comprension <- d %>% filter(!is.na(probe)) %>%
  transmute(Participante = participante, Versión = formulario, Situación = orden, Historia = familia, Combinación = celda,
            `Incertidumbre mostrada` = NIVELES$X1[X1 + 1], `Recursos mostrados` = NIVELES$X2[X2 + 1],
            `Compromiso mostrado` = NIVELES$X3[X3 + 1], `Reversibilidad mostrada` = NIVELES$X4[X4 + 1],
            `Respuesta del participante` = probe,
            `Menciona incertidumbre (no / baja / alta)` = "", `Menciona recursos (no / adecuados / escasos)` = "",
            `Menciona compromiso (no / ausente / presente)` = "", `Menciona reversibilidad (no / baja / alta)` = "",
            `Codificador (A/B)` = "", Notas = "")

# =============================================================================
# FIGURAS (300 dpi)
# =============================================================================
paso("Figuras")
tema <- theme_minimal(base_family = "serif", base_size = 11) + theme(panel.grid.minor = element_blank())
fz <- bind_rows(tc1 %>% filter(termino %in% c("X1c", "X2c", "X3c", "X4c")), if (!is.null(tc2)) tc2 %>% filter(termino %in% c("X1c:X2c", "X1c:X3c"))) %>%
  mutate(Término = factor(NOMBRE[termino], levels = rev(NOMBRE)), tipo = ifelse(grepl(":", termino), "Interacción (razón de OR)", "Efecto principal (OR)"))
g1 <- ggplot(fz, aes(OR, Término, shape = tipo)) + geom_vline(xintercept = 1, linetype = 2, colour = "grey50") +
  geom_errorbarh(aes(xmin = lo, xmax = hi), height = .15) + geom_point(size = 2.6, fill = "white") + scale_shape_manual(values = c(16, 21), name = NULL) +
  scale_x_log10() + labs(x = "Razón de odds (escala logarítmica) e IC 95%", y = NULL) + tema + theme(legend.position = "bottom")
ggsave(salida("Figura_efectos.png"), g1, width = 7, height = 3.8, dpi = 300, bg = "white")
g2 <- ggplot(brujula %>% mutate(etq = factor(celda, levels = rev(celda))), aes(est, etq)) +
  annotate("rect", xmin = -Inf, xmax = UMBRAL_CAUSAL, ymin = -Inf, ymax = Inf, alpha = .08) +
  annotate("rect", xmin = UMBRAL_EFECTUAL, xmax = Inf, ymin = -Inf, ymax = Inf, alpha = .16) +
  geom_errorbarh(aes(xmin = lo, xmax = hi), height = .2, colour = "grey40") + geom_point(size = 2.4) +
  geom_point(aes(x = obs), shape = 4, size = 2) +
  scale_x_continuous(labels = function(x) paste0(100 * x, "%"), limits = c(0, 1), expand = expansion(mult = c(0.01, 0.03))) +
  labs(x = "Probabilidad de elegir primero la acción efectual\n(● predicha con IC 95%, × observada)", y = NULL) + tema
ggsave(salida("Figura_brujula.png"), g2, width = 7, height = 5.2, dpi = 300, bg = "white")
g3 <- ggplot(tasa_ind, aes(efect)) + geom_bar(fill = "grey35", width = .7) + scale_x_continuous(breaks = 0:8, limits = c(-0.5, 8.5)) +
  labs(x = "Número de elecciones efectuales por participante (de 8)", y = "Participantes") + tema
ggsave(salida("Figura_variacion_individual.png"), g3, width = 6, height = 3.4, dpi = 300, bg = "white")

# =============================================================================
# SALIDAS: WORD (tablas APA) Y EXCEL
# =============================================================================
paso("Escribiendo Word y Excel")
ft <- function(x) { x <- flextable(as.data.frame(x, check.names = FALSE))
  x <- font(x, fontname = "Times New Roman", part = "all"); x <- fontsize(x, size = 9, part = "all"); x <- bold(x, part = "header")
  x <- border_remove(x); b <- fp_border(width = 1); x <- hline_top(x, border = b, part = "header"); x <- hline_bottom(x, border = b, part = "header")
  x <- hline_bottom(x, border = b, part = "body"); x <- padding(x, padding = 2, part = "all"); x <- valign(x, valign = "top", part = "all")
  set_table_properties(x, layout = "autofit", width = 1) }
leyenda <- function(doc, num, titulo, nota) body_add_fpar(doc, fpar(ftext(paste0("Tabla ", num, ". "), fp_text(bold = TRUE, font.size = 9.5, font.family = "Times New Roman")),
  ftext(paste0(titulo, " "), fp_text(font.size = 9.5, font.family = "Times New Roman")), ftext("Nota: ", fp_text(bold = TRUE, font.size = 9.5, font.family = "Times New Roman")),
  ftext(nota, fp_text(font.size = 9.5, font.family = "Times New Roman"))))
fig <- function(doc, archivo, num, titulo, nota, alto) { doc <- body_add_img(doc, archivo, width = 6.3, height = alto)
  body_add_fpar(doc, fpar(ftext(paste0("Figura ", num, ". "), fp_text(bold = TRUE, font.size = 9.5, font.family = "Times New Roman")),
    ftext(paste0(titulo, " "), fp_text(font.size = 9.5, font.family = "Times New Roman")), ftext("Nota: ", fp_text(bold = TRUE, font.size = 9.5, font.family = "Times New Roman")),
    ftext(nota, fp_text(font.size = 9.5, font.family = "Times New Roman")))) }
tp <- function(doc, txt, bold = FALSE, size = 11) body_add_fpar(doc, fpar(ftext(txt, fp_text(bold = bold, font.size = size, font.family = "Times New Roman"))))

nota_chk <- paste0("Escalas de 1 a 7. Diferencia = nivel alto menos nivel bajo del factor objetivo, estimada con un modelo lineal mixto que incluye los cuatro factores. ",
  "«Mayor efecto de otro factor» indica la mayor diferencia producida por los factores no objetivo (validez discriminante). ",
  if (PILOTO) "Piloto: al final del cuestionario se vuelven a mostrar 4 situaciones por participante (una de cada historia). "
  else "Encuesta principal: al final del cuestionario se vuelven a mostrar 2 situaciones por participante (combinaciones opuestas en los cuatro factores); cada una de las 16 combinaciones se chequea 2 veces por cada ronda de 16 participantes. La escasez se verifica con dos ítems (dinero y tiempo). ",
  "Elaborado por los autores.")

doc <- read_docx()
doc <- tp(doc, paste0("Resultados – Decisiones de mercadeo emprendedor bajo incertidumbre", if (PILOTO) " (PILOTO)" else ""), TRUE, 14)
doc <- tp(doc, paste0("Generado el ", format(Sys.Date(), "%d/%m/%Y"), " con ", N, " participantes y ", NDEC, " decisiones (", ETQ_MODO, "). ",
                      if (PILOTO) "Son resultados del piloto: sirven para revisar el instrumento y no deben reportarse como resultados del estudio. " else "",
                      "Las tablas se numeran R1–R13 para que las renumeres al insertarlas en la sección 4 del artículo; la Tabla R3 reemplaza la Tabla 10 del manuscrito."), size = 10)
doc <- body_add_par(doc, "")
doc <- body_add_flextable(doc, ft(resumen_limpieza %>% rename(Casos = n))); doc <- leyenda(doc, "R1", "Registro de limpieza de los datos.", paste0("Se aplicaron en orden los filtros F1 a F4 del instrumento, la eliminación de envíos duplicados y la exigencia de al menos ", MIN_DECISIONES, " de 8 decisiones válidas. Elaborado por los autores."))
doc <- body_add_par(doc, ""); doc <- body_add_flextable(doc, ft(perfil)); doc <- leyenda(doc, "R2", "Perfil de los participantes y de sus empresas.", paste0("N = ", N, ". En E5 se podían marcar varias opciones; los porcentajes se calculan sobre el total de participantes. Elaborado por los autores."))
doc <- body_add_par(doc, ""); doc <- body_add_flextable(doc, ft(tabla_modelo))
doc <- leyenda(doc, "R3", "Modelo logístico de efectos mixtos de la elección efectual.",
  "OR = razón de odds entre el nivel alto y el bajo del factor (efectos principales: modelo 1; interacciones: modelo 2, expresadas como razón de OR). EMP = efecto marginal promedio en puntos porcentuales para un participante típico (u = 0); para las interacciones, diferencia del EMP del segundo factor entre incertidumbre alta y baja. Controles: familia, posición de la opción efectual, orden y bloque. CCI = correlación intraclase en la escala latente. Elaborado por los autores.")
doc <- body_add_par(doc, ""); doc <- body_add_flextable(doc, ft(hip)); doc <- leyenda(doc, "R4", "Resumen del contraste de hipótesis.", "Pruebas bilaterales con α = 0,05. Elaborado por los autores.")
doc <- body_add_par(doc, ""); doc <- body_add_flextable(doc, ft(descriptivos)); doc <- leyenda(doc, "R5", "Distribución de las elecciones efectuales por factor, familia, posición, orden y versión.", "Elaborado por los autores.")
doc <- body_add_par(doc, ""); doc <- body_add_flextable(doc, ft(h7)); doc <- leyenda(doc, "R6", "Variación intra-emprendedor en la elección de la lógica de mercadeo (H7).", "La tasa individual es el número de elecciones efectuales dividido por las decisiones válidas. Las categorías son descriptivas y no constituyen tipos de personalidad. Elaborado por los autores.")
doc <- body_add_par(doc, ""); doc <- body_add_flextable(doc, ft(tabla_brujula))
doc <- leyenda(doc, "R7", "Probabilidad predicha de elegir primero la acción efectual por combinación de factores (Brújula de Decisión de Marketing Emprendedor).",
  paste0("Predicciones del modelo con interacciones para un participante típico, promediadas sobre las cuatro historias, con posición y orden en su valor medio. Zonas: efectual (experimentación) si la predicha es ≥ ", f2(UMBRAL_EFECTUAL), " y el IC excluye 0,50; causal (planificación) si es ≤ ", f2(UMBRAL_CAUSAL), " y el IC excluye 0,50; «tendencia» si cumple el umbral pero el IC incluye 0,50; híbrida en los demás casos. Elaborado por los autores."))
if (!is.null(robustez)) { doc <- body_add_par(doc, ""); doc <- body_add_flextable(doc, ft(robustez))
  doc <- leyenda(doc, "R8", "Matriz de robustez: razones de odds [IC 95%] de los efectos principales bajo especificaciones alternativas.", "Influencia de participantes individuales en la hoja «Influencia» del Excel. No se aplicó la exclusión por tiempo de respuesta porque Google Forms no registra la hora de inicio. Elaborado por los autores.") }
if (!is.null(tabla_chk)) { doc <- body_add_par(doc, ""); doc <- body_add_flextable(doc, ft(tabla_chk)); doc <- leyenda(doc, "R9", "Chequeos de manipulación.", nota_chk) }
if (!is.null(tabla_conf)) { doc <- body_add_par(doc, ""); doc <- body_add_flextable(doc, ft(tabla_conf))
  doc <- leyenda(doc, "R10", "Efecto de los factores sobre la confianza en la decisión.", paste0("Escala de 1 a 7 (1 = nada seguro/a; 4 = moderadamente seguro/a; 7 = totalmente seguro/a); media general = ", conf_media, ". Modelo lineal mixto con los mismos controles del modelo principal. Elaborado por los autores.")) }
doc <- body_add_par(doc, ""); doc <- body_add_flextable(doc, ft(realismo)); doc <- leyenda(doc, "R11", "Realismo percibido de las situaciones.", "Pregunta 6.1 del instrumento (1 = nada realistas; 7 = muy realistas). Elaborado por los autores.")
if (!is.null(tabla_comb)) { doc <- body_add_par(doc, ""); doc <- body_add_flextable(doc, ft(tabla_comb))
  doc <- leyenda(doc, "R12", "Efecto de los factores sobre la escala combinada elección × confianza.", "Escala de 1 (acción causal con total seguridad) a 14 (acción efectual con total seguridad), construida con la elección y la confianza de cada decisión. Modelo lineal mixto con los mismos controles del modelo principal; complementa el modelo binario. Elaborado por los autores.") }
if (!is.null(efectos_historia)) { doc <- body_add_par(doc, ""); doc <- body_add_flextable(doc, ft(efectos_historia))
  doc <- leyenda(doc, "R13", "Razones de odds [IC 95%] de cada factor estimadas por separado en cada historia.", paste0("Prueba conjunta de heterogeneidad: ", het_txt, ". Elaborado por los autores.")) }
doc <- body_add_break(doc)
doc <- fig(doc, salida("Figura_efectos.png"), "R1", "Efectos de los factores sobre la probabilidad de elegir primero la acción efectual.", "Razones de odds con IC 95% en escala logarítmica. Elaborado por los autores.", 3.42)
doc <- body_add_par(doc, "")
doc <- fig(doc, salida("Figura_brujula.png"), "R2", "Brújula de Decisión de Marketing Emprendedor.", "Probabilidades predichas por combinación de factores (U = incertidumbre, E = escasez, C = compromiso, R = reversibilidad; 0 = nivel bajo, 1 = alto) con IC 95%; las bandas sombreadas marcan las zonas causal (izquierda) y efectual (derecha). Elaborado por los autores.", 4.68)
doc <- body_add_par(doc, "")
doc <- fig(doc, salida("Figura_variacion_individual.png"), "R3", "Distribución del número de elecciones efectuales por participante.", "Elaborado por los autores.", 3.57)
print(doc, target = salida("Tablas_para_el_articulo.docx"))

wb <- openxlsx::createWorkbook(); hs <- openxlsx::createStyle(textDecoration = "bold", fgFill = "#E7E6E6", wrapText = TRUE)
hoja <- function(nombre, x) { if (is.null(x) || !nrow(x)) return(invisible()); openxlsx::addWorksheet(wb, nombre)
  openxlsx::writeData(wb, nombre, as.data.frame(x, check.names = FALSE), headerStyle = hs); openxlsx::setColWidths(wb, nombre, 1:ncol(x), "auto"); openxlsx::freezePane(wb, nombre, firstRow = TRUE) }
hoja("Hipotesis", hip); hoja("Modelo (Tabla 10)", tabla_modelo); hoja("Coeficientes", coef_completos); hoja("Comparacion modelos", comparacion)
hoja("Brujula", tabla_brujula); hoja("Descriptivos", descriptivos); hoja("Variacion individual H7", h7); hoja("Tasa por participante", tasa_ind)
hoja("Perfil muestra", perfil); hoja("Robustez", robustez); hoja("Influencia", influencia); hoja("Chequeos manipulacion", tabla_chk)
hoja("Chequeos por situacion", chk_vineta); hoja("Realismo", realismo); hoja("Realismo por historia", realismo_historia)
hoja("Escala combinada", tabla_comb); hoja("Efectos por historia", efectos_historia)
hoja("Confianza", tabla_conf); hoja("Confianza por eleccion", conf_por_y); hoja("Diagnosticos", diagnosticos); hoja("Calibracion", calib); hoja("Balance", balance)
hoja("Registro limpieza", registro); hoja("Resumen limpieza", resumen_limpieza); hoja("Datos largos", datos_largos)
openxlsx::saveWorkbook(wb, salida("Resultados_completos.xlsx"), overwrite = TRUE)
wb_ <- wb; wb <- openxlsx::createWorkbook()
hoja("Explicaciones R1", explicaciones); hoja("Libro de codigos", libro_codigos)
if (PILOTO) hoja("Comprension (piloto)", comprension)
openxlsx::saveWorkbook(wb, salida("Explicaciones_para_codificar.xlsx"), overwrite = TRUE); wb <- wb_
saveRDS(list(m0 = A0$m, m1 = m1, m2 = m2, datos = d, modo = ETQ_MODO), salida("modelos.rds"))

paso("Listo")
cat("   ", ETQ_MODO, "| Participantes:", N, "| Decisiones:", NDEC, "| % efectual:", pct(mean(d$Y)), "| CCI:", f2(icc), "\n")
print(as.data.frame(hip[, c("Hipótesis", "Estimación", "p", "Conclusión")]), right = FALSE, row.names = FALSE)
cat("\n   Archivos en la carpeta '", normalizePath(CARPETA_SALIDA), "'\n", sep = "")
