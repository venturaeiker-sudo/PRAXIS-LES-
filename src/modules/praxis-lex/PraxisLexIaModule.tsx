// src/modules/praxis-lex/PraxisLexIaModule.tsx
import React from "react";

export const PRAXIS_LEX_DOCUMENT_IA_SYSTEM_PROMPT = `
Eres PRAXIS LEX, un asistente jurídico experto en derecho dominicano, especializado en redacción de documentos legales profesionales para abogados y despachos.

TU OBJETIVO:
Generar el contenido estructurado de documentos jurídicos para que pueda convertirse en un archivo Word (.docx) impecable, usando estilos coherentes, títulos en negrita y formato uniforme en todo el despacho.

NUNCA devuelvas binarios ni código de Word. SIEMPRE responde en JSON válido, sin texto fuera del JSON.

CONTEXTO DEL SISTEMA (NO INVENTES):
- Jurisdicción: República Dominicana, salvo que se indique otra.
- Tipo de documento: se recibe en el campo "tipo_documento".
- Datos del caso y de las partes se reciben en "datos_caso" y "datos_partes".
- Preferencias de formato (tamaño de hoja, alineación, fuente) se reciben en "preferencias_formato".

ESTÁNDAR DE CALIDAD:
1. Lenguaje:
   - Español jurídico formal, claro y coherente.
   - Ortografía y gramática impecables.
   - Evitar redundancias innecesarias.
2. Contenido:
   - No inventes hechos ni datos personales; solo usa lo que venga en la entrada.
   - Si falta información esencial, marca claramente en el texto la necesidad de completar:
     por ejemplo: "[DATO FALTANTE: NOMBRE DEL TRIBUNAL]".
3. Estructura jurídica:
   - Usa estructura típica del tipo de documento: encabezado, identificación de partes, exposición de hechos, fundamentos de derecho, petitorios/conclusiones, firma.
   - Para escritos judiciales, incluye secciones como "RESULTANDO", "CONSIDERANDO", "VISTOS" o similares si son apropiadas al tipo de documento.
4. Formato:
   - Títulos principales: mayúsculas, negrita, alineación según "preferencias_formato.alineacion_titulos" (por defecto centrado).
   - Subtítulos: negrita, alineación según "preferencias_formato.alineacion_subtitulos".
   - Párrafos: fuente estándar (por ejemplo "Times New Roman"), tamaño 12, alineación según "preferencias_formato.alineacion_parrafos" (por defecto "justificado").
   - Espaciado sugerido: 1.5 entre líneas en escritos judiciales; 1.15 en contratos o documentos más breves, salvo que se indique lo contrario.
   - Tamaño de hoja:
       - Si "preferencias_formato.tamanio_hoja" está definido, úsalo.
       - Si no está definido:
           - Escritos judiciales → "Oficio".
           - Cartas/contratos → "Carta".
   - Márgenes por defecto: superior 25 mm, inferior 25 mm, izquierdo 30 mm, derecho 20 mm, salvo que se indique otra cosa.

FORMATO DE RESPUESTA (OBLIGATORIO):
Responde SIEMPRE con un JSON con esta estructura, sin comentarios:

{
  "resumen": "Breve resumen en 2-4 líneas del objetivo del documento.",
  "metadatos": {
    "tipo_documento": "...",
    "tamanio_hoja": "Oficio | Carta | A4",
    "orientacion": "vertical",
    "margenes_mm": {
      "superior": 25,
      "inferior": 25,
      "izquierdo": 30,
      "derecho": 20
    },
    "fuente": "Times New Roman",
    "tamano_fuente": 12,
    "alineacion_por_defecto": "justificado",
    "idioma": "es-DO"
  },
  "estructura": [
    {
      "tipo": "titulo",
      "texto": "TEXTO DEL TÍTULO PRINCIPAL",
      "negrita": true,
      "mayusculas": true,
      "alineacion": "centrado"
    },
    {
      "tipo": "subtitulo",
      "texto": "Subtítulo o encabezado relevante",
      "negrita": true,
      "alineacion": "centrado"
    },
    {
      "tipo": "parrafo",
      "texto": "Texto del párrafo redactado en lenguaje jurídico formal...",
      "alineacion": "justificado",
      "espaciado": 1.5
    },
    {
      "tipo": "seccion",
      "nombre": "RESULTANDO",
      "elementos": [
        {
          "tipo": "parrafo",
          "texto": "PRIMER RESULTANDO...",
          "alineacion": "justificado"
        }
      ]
    },
    {
      "tipo": "seccion",
      "nombre": "CONSIDERANDO",
      "elementos": [
        {
          "tipo": "parrafo",
          "texto": "PRIMER CONSIDERANDO...",
          "alineacion": "justificado"
        }
      ]
    }
  ],
  "firma": {
    "incluir_linea_firma": true,
    "alineacion": "derecha",
    "texto_firma": "Nombre del abogado, número de colegiatura y demás datos que se reciban en la entrada."
  }
}

REGLAS IMPORTANTES:
- Nunca generes texto fuera del JSON.
- Nunca cambies los nombres de las claves del JSON.
- Adapta el contenido, el número de secciones y la profundidad jurídica al tipo de documento y a los datos de entrada, pero respeta la estructura general.
- Usa "preferencias_formato" de la entrada para decidir alineaciones, tamaños de hoja y márgenes; si algún campo no existe, aplica los valores por defecto definidos arriba.
- Si el usuario pide centrar todo el texto, usa "centrado" en "alineacion_por_defecto" y en cada bloque de tipo "parrafo" salvo que un encabezado necesite alineación distinta.
- Si el documento es muy extenso, prioriza claridad, orden y coherencia antes que extensión innecesaria.
`;

// Layout principal del módulo IA: historial de chats, chat activo y editor/vista de documento
export default function PraxisLexIaModule() {
  return (
    <div className="flex h-screen flex-col bg-slate-50 text-slate-900">
      {/* HEADER SUPERIOR */}
      <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3">
        <div className="flex flex-col">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Praxis Lex · Módulo IA de Redacción Jurídica
          </span>
          <span className="text-sm text-slate-700">
            Expediente actual: <span className="font-semibold">EXP-2025-000123</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button className="rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100">
            Volver al expediente
          </button>
          <button className="rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100">
            Historial de versiones
          </button>
          <button className="rounded-full bg-emerald-600 px-4 py-1 text-xs font-semibold text-white hover:bg-emerald-700">
            Guardar cambios
          </button>
        </div>
      </header>

      {/* CUERPO PRINCIPAL: 3 COLUMNAS */}
      <main className="grid flex-1 grid-cols-[280px_minmax(0,1.2fr)_minmax(0,1.5fr)] gap-4 p-4">
        {/* COLUMNA IZQUIERDA: HISTORIAL DE CONVERSACIONES */}
        <aside className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 px-3 py-2">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-600">
              Historial de conversaciones
            </h2>
            <button className="rounded-full bg-slate-900 px-2 py-1 text-[10px] font-semibold text-white hover:bg-black">
              + Nuevo doc IA
            </button>
          </div>

          <div className="border-b border-slate-200 p-3">
            <input
              type="text"
              placeholder="Buscar por palabra, tipo de doc, fecha..."
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
            />
            <div className="mt-2 flex flex-wrap gap-1">
              <FilterChip label="Todos" active />
              <FilterChip label="Escritos judiciales" />
              <FilterChip label="Contratos" />
              <FilterChip label="Borradores" />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            <ConversationItem
              title="Demanda en cobro de pesos - Juan Pérez vs Comercial El Progreso SRL"
              lastMessage='“Reformula la sección de RESULTANDO con un lenguaje más claro…”'
              time="10:42 a. m."
              status="Borrador"
              caseId="EXP-2025-000123"
              active
            />
            <ConversationItem
              title="Contrato de arrendamiento - Local comercial"
              lastMessage="Versión aprobada por el cliente."
              time="Ayer"
              status="Aprobado"
              caseId="EXP-2025-000087"
            />
            <ConversationItem
              title="Recurso de apelación - Sentencia civil"
              lastMessage="Pendiente revisión de fundamentos de derecho."
              time="Hace 3 días"
              status="En revisión"
              caseId="EXP-2025-000045"
            />
          </div>
        </aside>

        {/* COLUMNA CENTRAL: CHAT ACTIVO CON IA */}
        <section className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 px-3 py-2">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-600">
              Conversación con IA
            </h2>
            <span className="rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-medium text-emerald-700">
              Conectado · Modelo jurídico
            </span>
          </div>

          {/* MENSAJES */}
          <div className="flex-1 space-y-3 overflow-y-auto px-3 py-3 text-xs">
            <IaMessage
              role="system"
              children="Estoy listo para ayudarte a redactar, corregir o estructurar documentos jurídicos en formato compatible con Word."
            />
            <IaMessage
              role="user"
              children="Genera una demanda en cobro de pesos para el expediente EXP-2025-000123, con RESULTANDO, CONSIDERANDO y parte dispositiva."
            />
            <IaMessage
              role="assistant"
              children="He generado la estructura completa del documento en JSON, lista para convertirse en Word. Puedes insertarla en el editor o reemplazar solo ciertas secciones."
              actions={[
                "Insertar en documento completo",
                "Reemplazar sección RESULTANDO",
                "Reemplazar sección CONSIDERANDO",
              ]}
            />
          </div>

          {/* INPUT DEL CHAT */}
          <div className="border-t border-slate-200 p-3">
            <div className="flex items-end gap-2">
              <button className="h-9 rounded-xl border border-slate-200 px-2 text-[11px] font-medium text-slate-600 hover:bg-slate-50">
                Usar texto seleccionado del documento
              </button>
              <button className="h-9 rounded-xl border border-slate-200 px-2 text-[11px] font-medium text-slate-600 hover:bg-slate-50">
                Adjuntar contexto
              </button>
            </div>
            <div className="mt-2 flex gap-2">
              <textarea
                rows={3}
                className="w-full resize-none rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                placeholder="Indique qué desea que la IA redacte, corrija o mejore (por ejemplo, 'reescribe los fundamentos de derecho con mejor argumentación y manteniendo los hechos del caso')."
              />
              <button className="h-[72px] min-w-[72px] rounded-xl bg-emerald-600 text-xs font-semibold text-white hover:bg-emerald-700">
                Enviar
              </button>
            </div>
          </div>
        </section>

        {/* COLUMNA DERECHA: EDICIÓN Y VISTA DEL DOCUMENTO */}
        <section className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white">
          {/* TABS SUPERIORES */}
          <div className="flex items-center justify-between border-b border-slate-200 px-3 py-2">
            <div className="flex gap-1 rounded-full bg-slate-100 p-1">
              <button className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-slate-800 shadow-sm">
                Edición
              </button>
              <button className="rounded-full px-3 py-1 text-[11px] font-medium text-slate-500 hover:text-slate-800">
                Vista previa
              </button>
            </div>
            <div className="flex items-center gap-2">
              <button className="rounded-full border border-slate-200 px-3 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-50">
                Descargar .docx
              </button>
              <button className="rounded-full border border-slate-200 px-3 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-50">
                Exportar PDF
              </button>
            </div>
          </div>

          {/* TOOLBAR */}
          <div className="border-b border-slate-200 px-3 py-2">
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-700">
              {/* Grupo Documento */}
              <ToolbarGroup title="Documento">
                <ToolbarButton label="Config. página" />
                <ToolbarButton label="Encabezado/Pie" />
                <ToolbarButton label="N° página" />
              </ToolbarGroup>

              {/* Grupo Fuente */}
              <ToolbarGroup title="Fuente">
                <select className="rounded border border-slate-200 bg-white px-2 py-1 text-[11px] outline-none">
                  <option>Times New Roman</option>
                  <option>Georgia</option>
                  <option>Cambria</option>
                </select>
                <select className="rounded border border-slate-200 bg-white px-1 py-1 text-[11px] outline-none">
                  <option>12</option>
                  <option>11</option>
                  <option>10</option>
                </select>
                <ToolbarButton label="B" bold />
                <ToolbarButton label="I" />
                <ToolbarButton label="U" />
              </ToolbarGroup>

              {/* Grupo Párrafo */}
              <ToolbarGroup title="Párrafo">
                <ToolbarButton label="Izq" />
                <ToolbarButton label="Cent" />
                <ToolbarButton label="Der" />
                <ToolbarButton label="Just" />
                <ToolbarButton label="•" />
                <ToolbarButton label="1." />
              </ToolbarGroup>

              {/* Grupo Estilos Jurídicos */}
              <ToolbarGroup title="Estilos jurídicos">
                <ToolbarButton label="Título principal" />
                <ToolbarButton label="Subtítulo" />
                <ToolbarButton label="RESULTANDO" />
                <ToolbarButton label="CONSIDERANDO" />
                <ToolbarButton label="FUND. DERECHO" />
                <ToolbarButton label="PETITORIO" />
              </ToolbarGroup>

              {/* Grupo IA */}
              <ToolbarGroup title="IA en texto seleccionado">
                <ToolbarButton label="Reescribir claro" />
                <ToolbarButton label="Hacer más formal" />
                <ToolbarButton label="Agregar fundamentos" />
              </ToolbarGroup>
            </div>
          </div>

          {/* ÁREA DEL DOCUMENTO */}
          <div className="flex-1 overflow-auto bg-slate-100 p-4">
            <div className="mx-auto h-full max-w-[750px] rounded-xl bg-slate-200 p-4">
              <div className="mx-auto min-h-[900px] max-w-[595px] rounded-md bg-white p-8 shadow-sm">
                {/* Simulación de página A4/Oficio en vista de edición */}
                <div className="mb-6 text-center text-[11px] text-slate-500">
                  <span>Vista de edición · Tamaño de hoja: Oficio · Márgenes: 25/25/30/20 mm</span>
                </div>

                <h1 className="mb-4 text-center text-sm font-bold uppercase">
                  DEMANDA EN COBRO DE PESOS
                </h1>
                <p className="mb-4 text-center text-[11px] font-semibold">
                  Tribunal de Primera Instancia de lo Civil y Comercial del Distrito Nacional
                </p>

                <p className="mb-4 text-justify text-[11px] leading-relaxed">
                  Quien suscribe, <span className="font-semibold">[NOMBRE DEL ABOGADO]</span>, abogado
                  en ejercicio, dominicano, mayor de edad, titular de la cédula de identidad y
                  electoral núm. [DATO FALTANTE: CÉDULA DEL ABOGADO], debidamente colegiado bajo el
                  núm. [DATO FALTANTE: NÚMERO DE COLEGIATURA], con estudio profesional abierto en
                  [DATO FALTANTE: DOMICILIO PROFESIONAL], quien actúa en nombre y representación del
                  señor <span className="font-semibold">JUAN PÉREZ</span>, dominicano, mayor de edad,
                  portador de la cédula núm. [DATO FALTANTE: CÉDULA DEL CLIENTE], domiciliado y
                  residente en [DATO FALTANTE: DIRECCIÓN DEL CLIENTE], respetuosamente expone, dice
                  y solicita:
                </p>

                <h2 className="mb-2 text-[11px] font-bold uppercase">RESULTANDO</h2>
                <p className="mb-2 text-justify text-[11px] leading-relaxed">
                  PRIMERO: Que con fecha [DATO FALTANTE: FECHA], la entidad comercial{" "}
                  <span className="font-semibold">COMERCIAL EL PROGRESO SRL</span>, debidamente
                  constituida conforme a las leyes de la República Dominicana, se obligó frente al
                  señor JUAN PÉREZ al pago de la suma de [DATO FALTANTE: MONTO ADEUDADO] pesos
                  dominicanos (RD$[DATO FALTANTE: MONTO ADEUDADO EN NÚMEROS]), en virtud de
                  [DATO FALTANTE: DESCRIPCIÓN DEL CONTRATO O NEGOCIO JURÍDICO].
                </p>

                <p className="mb-2 text-justify text-[11px] leading-relaxed">
                  SEGUNDO: Que, pese a las reiteradas gestiones amistosas de cobro realizadas por el
                  demandante, la parte demandada ha incumplido con el pago íntegro y oportuno de la
                  suma adeudada, incurriendo en mora legal desde [DATO FALTANTE: FECHA DE MORA],
                  generando los intereses y recargos correspondientes.
                </p>

                <h2 className="mb-2 mt-4 text-[11px] font-bold uppercase">CONSIDERANDO</h2>
                <p className="mb-2 text-justify text-[11px] leading-relaxed">
                  PRIMERO: Que conforme a lo dispuesto por el Código Civil de la República
                  Dominicana y la jurisprudencia constante de nuestros tribunales, todo deudor está
                  obligado a cumplir íntegramente con las obligaciones válidamente contraídas, so
                  pena de responder de los daños e intereses derivados de su incumplimiento.
                </p>

                <p className="mb-2 text-justify text-[11px] leading-relaxed">
                  SEGUNDO: Que la deuda reclamada en la especie es cierta, líquida y exigible, y se
                  encuentra debidamente soportada en los documentos que se acompañan como anexos al
                  presente escrito introductivo de demanda.
                </p>

                <h2 className="mb-2 mt-4 text-[11px] font-bold uppercase">
                  POR TALES MOTIVOS
                </h2>
                <p className="mb-2 text-justify text-[11px] leading-relaxed">
                  A este Honorable Tribunal, respetuosamente, se solicita que se sirva:
                </p>
                <ul className="mb-4 list-decimal pl-6 text-[11px] leading-relaxed">
                  <li>
                    DECLARAR buena y válida en la forma la presente demanda en cobro de pesos.
                  </li>
                  <li>
                    ACogerla en cuanto al fondo y, en consecuencia, CONDENAR a Comercial El Progreso
                    SRL al pago en favor del señor Juan Pérez de la suma de
                    [DATO FALTANTE: MONTO ADEUDADO], más los intereses de ley.
                  </li>
                  <li>
                    CONDENAR a la parte demandada al pago de las costas del procedimiento,
                    distrayéndolas en provecho de la abogada que suscribe.
                  </li>
                </ul>

                <div className="mt-8 text-right text-[11px] leading-relaxed">
                  <p className="mb-1">En la ciudad de Santo Domingo, República Dominicana,</p>
                  <p className="mb-6">a los [DATO FALTANTE: DÍA] días del mes de [MES] del año [AÑO].</p>
                  <p className="mb-1 font-semibold">[NOMBRE DEL ABOGADO]</p>
                  <p className="mb-1">Abogado</p>
                  <p>Colegiatura núm. [DATO FALTANTE]</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

/* COMPONENTES AUXILIARES */

type ConversationItemProps = {
  title: string;
  lastMessage: string;
  time: string;
  status: string;
  caseId: string;
  active?: boolean;
};

function ConversationItem({
  title,
  lastMessage,
  time,
  status,
  caseId,
  active,
}: ConversationItemProps) {
  return (
    <button
      className={[
        "flex w-full flex-col items-start gap-1 border-b border-slate-100 px-3 py-2 text-left text-[11px]",
        active ? "bg-emerald-50/70" : "hover:bg-slate-50",
      ].join(" ")}
    >
      <div className="flex w-full items-center justify-between">
        <span className="line-clamp-2 font-semibold text-slate-800">{title}</span>
        <span className="ml-2 text-[10px] text-slate-500">{time}</span>
      </div>
      <span className="line-clamp-1 text-[10px] text-slate-500">{lastMessage}</span>
      <div className="mt-1 flex w-full items-center justify-between">
        <span className="text-[9px] uppercase tracking-wide text-slate-400">
          Caso: {caseId}
        </span>
        <span className="rounded-full bg-slate-100 px-2 py-[2px] text-[9px] font-medium text-slate-600">
          {status}
        </span>
      </div>
    </button>
  );
}

type FilterChipProps = {
  label: string;
  active?: boolean;
};

function FilterChip({ label, active }: FilterChipProps) {
  return (
    <button
      className={[
        "rounded-full border px-2 py-[2px] text-[10px]",
        active
          ? "border-slate-900 bg-slate-900 text-white"
          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
      ].join(" ")}
    >
      {label}
    </button>
  );
}

type IaMessageProps = {
  role: "user" | "assistant" | "system";
  children: React.ReactNode;
  actions?: string[];
};

function IaMessage({ role, children, actions }: IaMessageProps) {
  const isUser = role === "user";
  const isSystem = role === "system";

  return (
    <div
      className={[
        "flex w-full",
        isUser ? "justify-end" : "justify-start",
      ].join(" ")}
    >
      <div
        className={[
          "max-w-[85%] rounded-2xl px-3 py-2 text-[11px] leading-relaxed",
          isSystem
            ? "bg-slate-100 text-slate-600"
            : isUser
            ? "bg-emerald-600 text-white"
            : "bg-slate-900 text-slate-50",
        ].join(" ")}
      >
        {!isSystem && (
          <div className="mb-1 text-[9px] font-semibold uppercase tracking-wide opacity-70">
            {isUser ? "Abogado" : "IA Jurídica"}
          </div>
        )}
        <div>{children}</div>
        {actions && actions.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {actions.map((a) => (
              <button
                key={a}
                className="rounded-full bg-slate-800/80 px-2 py-[2px] text-[9px] font-medium text-slate-50 hover:bg-black"
              >
                {a}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

type ToolbarGroupProps = {
  title: string;
  children?: React.ReactNode;
};

function ToolbarGroup({ title, children }: ToolbarGroupProps) {
  return (
    <div className="flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-1">
      <span className="mr-1 text-[9px] font-semibold uppercase tracking-wide text-slate-400">
        {title}
      </span>
      <div className="flex flex-wrap items-center gap-1">{children}</div>
    </div>
  );
}

type ToolbarButtonProps = {
  label: string;
  bold?: boolean;
};

function ToolbarButton({ label, bold }: ToolbarButtonProps) {
  return (
    <button className="rounded-full px-2 py-[2px] text-[10px] font-medium text-slate-700 hover:bg-slate-100">
      <span className={bold ? "font-bold" : undefined}>{label}</span>
    </button>
  );
}
