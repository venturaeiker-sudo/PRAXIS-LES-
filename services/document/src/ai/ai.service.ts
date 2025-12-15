import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OpenAI } from 'openai';
import { ChatOpenAI } from '@langchain/openai';
import { PromptTemplate } from '@langchain/core/prompts';
import { StringOutputParser } from '@langchain/core/output_parsers';
import { PrismaService } from '../prisma/prisma.service';
import { DocumentType } from '@prisma/client';
import { REPLICA_PROMPT, DEMANDA_PROMPT, CONTESTACION_PROMPT } from './prompts';

@Injectable()
export class AIService {
    private readonly logger = new Logger(AIService.name);
    private openai: OpenAI;
    private llm: ChatOpenAI;

    constructor(
        private configService: ConfigService,
        private prisma: PrismaService,
    ) {
        this.openai = new OpenAI({
            apiKey: this.configService.get('OPENAI_API_KEY'),
        });

        this.llm = new ChatOpenAI({
            modelName: 'gpt-4-turbo-preview',
            temperature: 0.2,
            maxTokens: 16000,
        });
    }

    async generateDocument(
        type: DocumentType,
        context: Record<string, any>,
        customInstructions?: string,
    ): Promise<{ content: string; htmlContent: string; qualityScore: number }> {
        this.logger.log(`Generating document of type: ${type}`);

        // Seleccionar prompt según tipo de documento
        let promptTemplate: string;
        switch (type) {
            case DocumentType.REPLICA:
                promptTemplate = REPLICA_PROMPT;
                break;
            case DocumentType.DEMANDA:
                promptTemplate = DEMANDA_PROMPT;
                break;
            case DocumentType.CONTESTACION:
                promptTemplate = CONTESTACION_PROMPT;
                break;
            default:
                throw new BadRequestException(`Document type ${type} not supported for AI generation`);
        }

        // Agregar instrucciones personalizadas si existen
        if (customInstructions) {
            promptTemplate += `\n\nINSTRUCCIONES ADICIONALES DEL USUARIO:\n${customInstructions}`;
        }

        // Crear chain de LangChain
        const prompt = PromptTemplate.fromTemplate(promptTemplate);
        const chain = prompt.pipe(this.llm).pipe(new StringOutputParser());

        // Generar documento
        const startTime = Date.now();
        const content = await chain.invoke(context);
        const duration = Date.now() - startTime;

        this.logger.log(`Document generated in ${duration}ms`);

        // Convertir Markdown a HTML
        const htmlContent = this.markdownToHTML(content);

        // Calcular score de calidad
        const qualityScore = await this.calculateQualityScore(content, type);

        return {
            content,
            htmlContent,
            qualityScore,
        };
    }

    async analyzeDocuments(documentIds: string[]): Promise<any> {
        this.logger.log(`Analyzing ${documentIds.length} documents`);

        // Obtener documentos
        const documents = await this.prisma.document.findMany({
            where: {
                id: { in: documentIds },
                deletedAt: null,
            },
            select: {
                id: true,
                title: true,
                type: true,
                content: true,
            },
        });

        // Extraer texto de todos los documentos
        const combinedText = documents
            .map((doc) => `### ${doc.title} (${doc.type})\n\n${doc.content}`)
            .join('\n\n---\n\n');

        // Analizar con GPT-4
        const analysis = await this.openai.chat.completions.create({
            model: 'gpt-4-turbo-preview',
            messages: [
                {
                    role: 'system',
                    content: `Eres un asistente legal experto. Analiza los siguientes documentos jurídicos y extrae:
1. Partes involucradas (demandante, demandado, etc.)
2. Hechos principales
3. Argumentos legales presentados
4. Normativa citada
5. Jurisprudencia citada
6. Petitorio o solicitudes
7. Fechas relevantes
8. Montos económicos (si aplica)

Responde en formato JSON estructurado.`,
                },
                {
                    role: 'user',
                    content: combinedText,
                },
            ],
            response_format: { type: 'json_object' },
            temperature: 0.1,
        });

        const content = analysis.choices[0].message.content;
        if (!content) throw new Error('Failed to analyze documents');
        const result = JSON.parse(content);

        this.logger.log('Document analysis completed');

        return result;
    }

    async extractEntities(text: string): Promise<any> {
        this.logger.log('Extracting entities from text');

        const response = await this.openai.chat.completions.create({
            model: 'gpt-4-turbo-preview',
            messages: [
                {
                    role: 'system',
                    content: `Extrae las siguientes entidades del texto legal:
- PERSONAS: Nombres de personas físicas
- EMPRESAS: Nombres de empresas o personas jurídicas
- LUGARES: Ciudades, países, direcciones
- FECHAS: Fechas mencionadas
- MONTOS: Cantidades de dinero
- LEYES: Referencias a leyes, códigos, artículos
- TRIBUNALES: Nombres de tribunales o juzgados
- CASOS: Números de casos o expedientes

Responde en formato JSON con arrays para cada categoría.`,
                },
                {
                    role: 'user',
                    content: text,
                },
            ],
            response_format: { type: 'json_object' },
            temperature: 0.1,
        });

        const content = response.choices[0].message.content;
        if (!content) throw new Error('Failed to extract entities');
        return JSON.parse(content);
    }

    async researchLegalConcept(concept: string, jurisdiction: string = 'DO'): Promise<string> {
        this.logger.log(`Researching legal concept: ${concept} (${jurisdiction})`);

        // Buscar en knowledge base
        const knowledgeResults = await this.prisma.knowledgeBase.findMany({
            where: {
                jurisdiction,
                OR: [
                    { title: { contains: concept, mode: 'insensitive' } },
                    { content: { contains: concept, mode: 'insensitive' } },
                ],
            },
            take: 5,
        });

        // Combinar resultados
        const context = knowledgeResults
            .map((kb) => `### ${kb.title}\n\n${kb.content}`)
            .join('\n\n---\n\n');

        // Generar explicación con GPT-4
        const response = await this.openai.chat.completions.create({
            model: 'gpt-4-turbo-preview',
            messages: [
                {
                    role: 'system',
                    content: `Eres un experto en derecho de ${jurisdiction}. Explica el concepto legal solicitado de manera clara y precisa, citando normativa y jurisprudencia relevante.`,
                },
                {
                    role: 'user',
                    content: `Concepto a investigar: ${concept}\n\nContexto de la base de conocimiento:\n\n${context}`,
                },
            ],
            temperature: 0.2,
            max_tokens: 2000,
        });

        return response.choices[0].message.content || '';
    }

    private async calculateQualityScore(content: string, type: DocumentType): Promise<number> {
        let score = 0;
        const maxScore = 100;

        // 1. Extensión (20 puntos)
        const wordCount = content.split(/\s+/).length;
        if (wordCount >= 5000) score += 20;
        else if (wordCount >= 3000) score += 15;
        else if (wordCount >= 1500) score += 10;
        else if (wordCount >= 500) score += 5;

        // 2. Estructura (20 puntos)
        const hasIntroduction = /INTRODUCCIÓN|ANTECEDENTES|HECHOS/i.test(content);
        const hasDevelopment = /FUNDAMENTOS|ARGUMENTOS|CONSIDERACIONES/i.test(content);
        const hasConclusion = /CONCLUSIÓN|PETITORIO|SOLICITA/i.test(content);

        if (hasIntroduction) score += 7;
        if (hasDevelopment) score += 7;
        if (hasConclusion) score += 6;

        // 3. Citas normativas (20 puntos)
        const lawReferences = content.match(/Ley\s+\d+[-\/]\d+|Artículo\s+\d+|Art\.\s+\d+/gi) || [];
        if (lawReferences.length >= 10) score += 20;
        else if (lawReferences.length >= 5) score += 15;
        else if (lawReferences.length >= 3) score += 10;
        else if (lawReferences.length >= 1) score += 5;

        // 4. Jurisprudencia (15 puntos)
        const caseReferences = content.match(/Sentencia|TC\/\d+\/\d+|Expediente/gi) || [];
        if (caseReferences.length >= 5) score += 15;
        else if (caseReferences.length >= 3) score += 10;
        else if (caseReferences.length >= 1) score += 5;

        // 5. Doctrina (15 puntos)
        const doctrineReferences = content.match(/según\s+\w+\s+\w+|conforme\s+a\s+\w+|como\s+señala/gi) || [];
        if (doctrineReferences.length >= 5) score += 15;
        else if (doctrineReferences.length >= 3) score += 10;
        else if (doctrineReferences.length >= 1) score += 5;

        // 6. Lenguaje técnico (10 puntos)
        const technicalTerms = content.match(/jurisdicción|competencia|legitimación|procedencia|improcedencia|prescripción|caducidad/gi) || [];
        if (technicalTerms.length >= 10) score += 10;
        else if (technicalTerms.length >= 5) score += 7;
        else if (technicalTerms.length >= 3) score += 5;

        this.logger.log(`Quality score calculated: ${score}/${maxScore}`);

        return score;
    }

    private markdownToHTML(markdown: string): string {
        let html = markdown;

        // Headers
        html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
        html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
        html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');

        // Bold
        html = html.replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>');

        // Italic
        html = html.replace(/\*(.*?)\*/gim, '<em>$1</em>');

        // Blockquotes
        html = html.replace(/^> (.*$)/gim, '<blockquote>$1</blockquote>');

        // Lists
        html = html.replace(/^\* (.*$)/gim, '<li>$1</li>');
        html = html.replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>');

        // Paragraphs
        html = html.replace(/\n\n/g, '</p><p>');
        html = `<p>${html}</p>`;

        // Wrap in HTML document
        html = `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body {
      font-family: 'Times New Roman', serif;
      font-size: 12pt;
      line-height: 1.6;
      max-width: 8.5in;
      margin: 0 auto;
      padding: 1in;
    }
    h1 {
      font-size: 16pt;
      font-weight: bold;
      text-align: center;
      margin-bottom: 20px;
    }
    h2 {
      font-size: 14pt;
      font-weight: bold;
      margin-top: 20px;
      margin-bottom: 10px;
    }
    h3 {
      font-size: 13pt;
      font-weight: bold;
      margin-top: 15px;
      margin-bottom: 8px;
    }
    p {
      text-align: justify;
      margin-bottom: 10px;
    }
    blockquote {
      margin-left: 40px;
      font-style: italic;
      border-left: 3px solid #ccc;
      padding-left: 15px;
    }
    ul {
      margin-left: 40px;
    }
    li {
      margin-bottom: 5px;
    }
  </style>
</head>
<body>
  ${html}
</body>
</html>
    `;

        return html;
    }
}
