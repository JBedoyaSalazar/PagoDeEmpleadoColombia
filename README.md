# Calculadora de Costo Laboral Colombia

Aplicacion web en `HTML`, `CSS` y `JavaScript` para estimar cuanto le cuesta a una empresa un empleado en Colombia, incluyendo pagos legales mensuales y una liquidacion aproximada en caso de despido sin justa causa.

## Objetivo

Este proyecto busca mostrar de forma visual y sencilla:

- El costo mensual total de un empleado para la empresa
- El desglose de aportes y prestaciones
- El neto aproximado que recibe el empleado
- El comparativo entre costo mensual y costo anual
- La liquidacion estimada si el trabajador es despedido sin justa causa

## Estructura del proyecto

```txt
proyecto practico/
|-- index.html
|-- styles.css
|-- app.js
|-- README.md
```

## Archivos

- `index.html`: estructura principal de la interfaz
- `styles.css`: estilos visuales en dark mode
- `app.js`: logica de calculo y manipulacion del DOM

## Funcionalidades

- Ingreso de salario mensual
- Seleccion de tipo de contrato
- Tiempo trabajado en meses y dias
- Opcion para incluir parafiscales `SENA` e `ICBF`
- Opcion para indicar si hubo despido sin justa causa
- Calculo de:
  - salario base
  - auxilio de transporte
  - aportes del empleador
  - prestaciones sociales prorrateadas
  - neto aproximado del empleado
  - costo anual estimado
  - liquidacion total estimada

## Supuestos implementados

La calculadora usa una aproximacion basada en reglas generales vigentes al `22 de abril de 2026`:

- Salario minimo: `$1.750.905`
- Auxilio de transporte: `$249.095`
- Salud empleador: `8.5%`
- Pension empleador: `12%`
- ARL clase I: `0.522%`
- Caja de compensacion: `4%`
- SENA: `2%`
- ICBF: `3%`
- Salud empleado: `4%`
- Pension empleado: `4%`

Prestaciones prorrateadas usadas en el costo mensual:

- Cesantias
- Intereses a las cesantias
- Prima
- Vacaciones

Liquidacion estimada:

- Cesantias
- Intereses a las cesantias
- Prima
- Vacaciones
- Indemnizacion por despido sin justa causa

## Como usarlo

1. Abre el archivo `index.html` en tu navegador.
2. Ingresa el salario mensual del empleado.
3. Completa el tiempo trabajado.
4. Selecciona el tipo de contrato.
5. Activa las casillas que correspondan:
   - incluir parafiscales
   - despido sin justa causa
6. Presiona `Calcular costo laboral`.

## Importante

Este proyecto es una herramienta educativa y orientativa.

No reemplaza:

- una liquidacion oficial
- asesoria juridica laboral
- asesoria contable o tributaria

Hay variables que no se contemplan, por ejemplo:

- retencion en la fuente
- horas extra
- recargos nocturnos
- dominicales y festivos
- incapacidades
- bonificaciones
- dotacion
- reglas especiales por sector
- exoneraciones especificas

## Posibles mejoras futuras

- Agregar selector de nivel de riesgo `ARL`
- Incluir retencion en la fuente
- Exportar resultados en `PDF`
- Agregar historial de calculos
- Permitir comparar varios empleados

## Autor

Proyecto practico creado para seguir fortaleciendo logica de programacion, manipulacion del DOM y calculos aplicados a un caso real.
