# ¿Efectuación o planificación? Experimento factorial de viñetas sobre decisiones de marketing emprendedor

Materiales, datos anonimizados y código del artículo:

> Hernández-Davila, J. M., Romero-Larramendia, G.-D., & Oviedo Samudio, J. L. (en revisión). ¿Efectuación o planificación? Un experimento factorial de viñetas sobre decisiones de marketing emprendedor bajo incertidumbre. *DecisionTech Review*.
> *Effectuation or Planning? A Factorial Vignette Experiment on Entrepreneurial Marketing Decisions under Uncertainty.*

## Resumen del estudio

El experimento examina qué acción eligen primero los fundadores y responsables comerciales de micro y pequeñas empresas de Valledupar y municipios cercanos (Cesar, Colombia) cuando cambian las condiciones de una decisión de mercadeo. Se manipulan cuatro factores binarios:

| Factor | Nivel 0 | Nivel 1 |
|---|---|---|
| X1 Incertidumbre del mercado | Rango de ventas estrecho (±15–17 %) | Rango de ventas amplio (±58–60 %) |
| X2 Escasez de recursos | Recursos adecuados | Poco dinero y pocas horas semanales |
| X3 Compromiso de un aliado | Contacto sin compromiso | Aliado comprometido con un aporte concreto |
| X4 Reversibilidad | Promoción pagada por adelantado | Promoción semanal cancelable |

Las 16 combinaciones (2⁴) se redactaron en cuatro historias comerciales, una por familia de decisión, lo que da 64 viñetas:

- **A.** Predicción vs. experimentación (cajas de dulces típicos)
- **B.** Retorno esperado vs. pérdida asequible (guayaberas)
- **C.** Planificación vs. co-creación (café de la Sierra Nevada)
- **D.** Adherencia al plan vs. contingencias (almuerzos para oficinas)

Cada participante evaluó ocho viñetas, dos de cada historia, y eligió qué acción ejecutaría primero: una causal (Y = 0) o una efectual (Y = 1). El diseño usa dos bloques (fracción I = X1X2X3X4), ocho versiones base y 16 formularios. La asignación se hizo por aleatorización en bloques permutados de 16. La muestra analítica fue de 27 participantes (216 decisiones).

## Contenido

```
1_instrumento/
  vinetas_64.xlsx            Las 64 viñetas completas, con niveles, bloque, palabras y las dos opciones de respuesta
  diseno_formularios.csv     Viñetas de cada uno de los 16 formularios: orden, posición de la opción efectual,
                             viñeta con explicación abierta y viñetas repasadas en los chequeos
  cuestionario_completo.pdf  Consentimiento, filtros F1–F4, instrucciones, preguntas, chequeos, perfil y cierre
  libro_de_codigos.csv       Códigos para clasificar las explicaciones abiertas
2_codigo/
  Encuesta_Efectuacion_GoogleForms_v3.gs   Google Apps Script que crea los 16 formularios y la aplicación web de asignación
  enlace_encuesta.html                     Página de acceso (GitHub Pages) que redirige a un formulario asignado
  diseno_apendiceD.R                       Reproduce el diseño y verifica su ortogonalidad (Apéndice D del artículo)
  Analisis_Efectuacion_v3.R                Análisis completo: limpieza, modelos, tablas y figuras
3_datos/
  respuestas_anonimizadas.xlsx   Exportación de Google Forms sin marca temporal ni comentarios (entrada del análisis)
  datos_decisiones.csv           Una fila por decisión (216 filas): factores, elección, confianza y chequeos
  datos_participantes.csv        Una fila por participante (27 filas): perfil, atención y realismo
  explicaciones_abiertas.csv     Explicación abierta de cada participante en su viñeta asignada
  diccionario_variables.csv      Descripción y valores de cada variable
4_resultados/
  Resultados_completos.xlsx      Todas las tablas del análisis (hipótesis, modelos, robustez, chequeos, perfil, etc.)
  Tablas_para_el_articulo.docx   Tablas y figuras con formato para el artículo
  Figura_efectos.png             Razones de odds de H1–H6 (Figura 3 del artículo)
  Figura_brujula.png             Probabilidad predicha por combinación (Figura 4)
  Figura_variacion_individual.png  Elecciones efectuales por participante (Figura 2)
  Explicaciones_para_codificar.xlsx  Plantilla de codificación doble de las explicaciones
```

## Cómo reproducir el análisis

1. Instala [R](https://cran.r-project.org) (versión 4.3 o posterior) y, si quieres, [RStudio](https://posit.co/download/rstudio-desktop/).
2. Abre `2_codigo/Analisis_Efectuacion_v3.R`. En RStudio, usa **Session → Set Working Directory → To Source File Location**.
3. Ejecuta el script completo (botón **Source**). La primera vez instala los paquetes que necesita (lme4, marginaleffects, dplyr, tidyr, ggplot2, readxl, openxlsx, officer y flextable, entre otros).
4. El script lee `../3_datos/respuestas_anonimizadas.xlsx` y escribe los resultados en `../4_resultados/`. Para una corrida rápida, sin bootstrap ni dejar-uno-fuera, cambia `EJECUTAR_ROBUSTEZ <- FALSE`.

Los archivos de `4_resultados/` son los del análisis reportado en el artículo. Si se vuelve a correr el script con otra versión de R o de lme4, algunos valores pueden cambiar en el tercer decimal; por ejemplo, con R 4.3.3 y lme4 1.1-35 el límite superior del IC de H5 es 9,83 en lugar de 9,89. Las conclusiones no cambian.

Para verificar el diseño experimental, ejecuta `2_codigo/diseno_apendiceD.R`, que no necesita datos.

## Modelo principal

Regresión logística de efectos mixtos con intercepto aleatorio por participante (lme4::glmer), con codificación de efectos (−1, +1) para los cuatro factores y controles de historia, posición de la opción efectual, orden y bloque. El modelo ampliado añade las interacciones Incertidumbre × Escasez (H5) e Incertidumbre × Compromiso (H6). Los efectos marginales se calculan con marginaleffects.

## Ética y privacidad

- Los participantes dieron su consentimiento informado antes de responder. El tratamiento de datos se rige por la Ley 1581 de 2012 de Colombia.
- El cuestionario no pidió nombres, documentos, correos ni datos financieros.
- En los datos publicados se eliminaron la marca temporal de envío y los comentarios opcionales. Los participantes se identifican solo con un código (P001–P027).

## Licencia

- Datos, viñetas y cuestionario: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es).
- Código (`2_codigo/`): licencia MIT (ver `LICENSE`).

## Cómo citar

Si usas estos materiales, cita el artículo y este repositorio:

> Hernández-Davila, J. M., Romero-Larramendia, G.-D., & Oviedo Samudio, J. L. (2026). *Materiales, datos y código: ¿Efectuación o planificación? Experimento factorial de viñetas sobre decisiones de marketing emprendedor* [Conjunto de datos]. [Repositorio]. [DOI o URL]

## Contacto

José Manuel Hernández-Davila, Universidad Nacional de Colombia, Sede La Paz. johernandezd@unal.edu.co · ORCID [0009-0000-7775-1409](https://orcid.org/0009-0000-7775-1409)
