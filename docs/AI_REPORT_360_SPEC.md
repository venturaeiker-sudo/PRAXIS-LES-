# Especificación Técnica: Módulo Informe IA 360 - PraxisLex

Este documento detalla el diseño, arquitectura y plan de implementación del módulo "Informe IA 360".

## 1. Resumen Ejecutivo
El módulo tiene como objetivo ofrecer a los socios directores de bufetes una radiografía instantánea y profunda del estado de su negocio, utilizando IA para diagnosticar problemas y sugerir un plan de acción concreto.

**Valor Clave:** Transformar datos fríos en estrategia accionable con un solo clic.

---

## 2. Diseño de UI/UX (Minimalista & Premium)

### Pantalla Principal: `/ai-report`
*   **Estado Cero (Sin informe reciente):**
    *   Fondo limpio, tipografía elegante.
    *   Texto central: "Diagnóstico de Inteligencia Artificial".
    *   Subtítulo: "Analizando 1,240 puntos de datos de su firma..." (animación sutil).
    *   **Botón Principal (CTA):** "Generar Informe IA 360". Grande, con gradiente dorado/premium.
    *   Historial reciente: Lista discreta de informes previos con fecha y estado (Verde/Rojo).

*   **Estado Cargando:**
    *   Barra de progreso con etapas: "Recopilando métricas...", "Calculando riesgos...", "Consultando motor IA...", "Generando plan de acción...".

*   **Estado Informe Generado (Dashboard del Informe):**
    *   **Header:** Fecha del informe | ID: #AIR-2024-001 | Botón "Exportar PDF".
    *   **Sección 1: Salud General (Hero):**
        *   Semáforo grande (Verde/Amarillo/Rojo).
        *   Texto "Resumen Ejecutivo de la IA": 2-3 párrafos de análisis cualitativo.
    *   **Sección 2: Grid de KPIs (Métricas Duras):**
        *   Tarjetas simples: "Casos Activos", "Casos en Riesgo", "Tasa de Retraso", "Facturación vs Meta", "Eficiencia Operativa (Score)".
    *   **Sección 3: Matrices de Riesgo (Tabla Priorizada):**
        *   Título: "Atención Inmediata Requerida".
        *   Tabla: Caso | Días sin Movimiento | Score de Riesgo (0-100) | Acción Sugerida (IA).
    *   **Sección 4: Plan de Mejora (Acordeón):**
        *   Lista de pasos: "Paso 1: Reasignar carga en Dpto Civil", "Paso 2: Auditar expediente X".
        *   Cada paso muestra: Impacto (Alto/Bajo), Esfuerzo (Alto/Bajo), Responsable Sugerido.

---

## 3. Arquitectura de Base de Datos (Supabase / PostgreSQL)

### Tabla Principal: `ai_reports`

```sql
CREATE TABLE public.ai_reports (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    firm_id UUID NOT NULL REFERENCES public.firms(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    status TEXT CHECK (status IN ('generating', 'completed', 'failed')) DEFAULT 'generating',
    
    -- Resultados del Análisis
    overview_health TEXT CHECK (overview_health IN ('Red', 'Yellow', 'Green')),
    executive_summary TEXT, -- Markdown
    
    -- Datos Estructurados (JSONB para flexibilidad)
    kpis JSONB, -- { active_cases: 10, risk_score: 85, ... }
    risk_analysis JSONB, -- [{ case_id: "...", risk: 90, reason: "..." }, ...]
    improvement_plan JSONB, -- [{ step: 1, action: "...", impact: "High" }, ...]
    
    pdf_url TEXT,
    
    -- Metadatos
    generated_by UUID REFERENCES auth.users(id)
);

-- RLS Policies
ALTER TABLE public.ai_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Firms can view their own reports" ON public.ai_reports
    FOR SELECT USING (auth.uid() IN (SELECT user_id FROM public.firm_members WHERE firm_id = ai_reports.firm_id));

-- Solo admins pueden generar
CREATE POLICY "Admins can create reports" ON public.ai_reports
    FOR INSERT WITH CHECK (
        EXISTS (SELECT 1 FROM public.firm_members WHERE user_id = auth.uid() AND role IN ('admin', 'partner'))
    );
```

---

## 4. Definición del Score de Riesgo (Lógica Determinística)

El **Risk Score (0-100)** se calcula por caso. Cuanto más alto, mayor urgencia.

**Fórmula Base:**
`Risk Score = (Días Inactivos * 0.5) + (Gravedad del Estado * 10) + (Vencimiento Próximo * 20)`

**Reglas:**
1.  **Inactividad:** > 30 días sin "movimiento" (nota/evento/documento) = +15 puntos. > 60 días = +40 puntos.
2.  **Vencimiento:** Audiencia o Plazo en < 3 días sin preparación marcada = +30 puntos.
3.  **Estado:** "En Proceso" sin actividad reciente es más grave que "En Espera".
4.  **Cliente VIP:** Si el cliente es VIP (flag en DB) = Multiplicador x1.2.
5.  **Tope:** Máximo 100.

---

## 5. Diseño de Edge Function: `generate-ai-report`

**Entorno:** Supabase Edge Functions (Deno/TypeScript).

**Flujo:**
1.  **Trigger:** Cliente llama `supabase.functions.invoke('generate-ai-report', { body: { firmId } })`.
2.  **Paso 1: Validación:** Verificar que el usuario tiene permisos y es del `firmId`.
3.  **Paso 2: Recolección de Datos (SQL Eficiente):**
    *   Ejecutar una consulta SQL optimizada (o llamar a una RPC `get_firm_stats(firm_id)`) que devuelva:
        *   Total casos, desglose por estado.
        *   Casos sin actividad > 30 días.
        *   Tareas vencidas.
        *   Facturación del mes actual vs mes anterior.
4.  **Paso 3: Prompt Engineering (Contexto para IA):**
    *   Construir un JSON limpio con estos datos.
    *   System Prompt: *"Eres un consultor experto en gestión legal. Analiza estos datos de un bufete. Sé crítico pero constructivo. Prioriza la rentabilidad y la mitigación de riesgos."*
    *   User Prompt: *[JSON de Métricas]*
5.  **Paso 4: Llamada a LLM (Gemini Pro / GPT-4):**
    *   Solicitar respuesta en formato JSON estricto (Executive Summary, Risk Items, Improvement Plan).
6.  **Paso 5: Persistencia:**
    *   Guardar el resultado en `ai_reports`.
7.  **Output:** Retornar `reportId`.

---

## 6. Estrategia de Performance

1.  **No procesar texto crudo masivo:** La IA no leerá todos los PDFs de los casos (demasiado lento/caro). Leerá metadatos (fechas, estados, tipos).
2.  **Consultas Agregadas:** Usar `COUNT(*)`, `SUM()`, y `FILTER` en SQL en lugar de traer miles de filas a la Edge Function.
3.  **Cache:** Si se pide un informe y existe uno de hace < 24h, sugerir ver ese primero (UI prompt).

## 7. Estrategia de Seguridad

1.  **RLS Estricto:** La política RLS es la barrera principal. Ningún usuario puede ver informes de otro `firm_id`.
2.  **Ejecución Privilegiada:** La Edge Function usará `service_role_key` para leer todas las tablas necesarias (que podrían tener sus propias RLS complejas), pero validará manualmente que el `auth.uid()` invocador pertenece a la firma.

---

## 8. Checklist de Implementación Paso a Paso

1.  [ ] **DB Schema:** Crear tabla `ai_reports` y habilitar RLS.
2.  [ ] **Backend RPC:** Crear función SQL `get_firm_metrics(firm_uuid)` para extraer datos crudos rápidamente.
3.  [ ] **Edge Function:** Crear `supabase/functions/generate-ai-report/index.ts` con la lógica de orquestación y llamada a LLM.
4.  [ ] **Frontend API:** Crear servicio `AiReportService` en `src/services/` para invocar la función.
5.  [ ] **Frontend UI:**
    *   Construir componente `AiReportDashboard` (vista vacía + botón).
    *   Construir componente `AiReportView` (visualización del reporte).
    *   Integrar chart.js o similar si se requieren gráficos (opcional para V1, usar CSS grid para KPIs).
6.  [ ] **Routing:** Agregar ruta `/ai-report` en `src/routes.tsx`.
