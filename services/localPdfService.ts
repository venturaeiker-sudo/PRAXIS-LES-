
import * as pdfjsLib from 'pdfjs-dist';

// Configurar el worker de PDF.js
// Usamos un CDN compatible con la versión instalada (3.11.174) para evitar problemas de build con Vite
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

export const localPdfService = {
    /**
     * Extrae texto de un archivo PDF directamente en el navegador.
     * No requiere API externa ni subida de archivos sever.
     */
    async processDocument(file: File): Promise<string> {
        try {
            const arrayBuffer = await file.arrayBuffer();
            const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
            const doc = await loadingTask.promise;

            let fullText = '';

            // Iterar sobre todas las páginas
            for (let i = 1; i <= doc.numPages; i++) {
                const page = await doc.getPage(i);
                const textContent = await page.getTextContent();
                const pageText = textContent.items
                    .map((item: any) => item.str)
                    .join(' ');

                fullText += `\n--- Página ${i} ---\n${pageText}\n`;
            }

            return fullText;
        } catch (error) {
            console.error("Error extracting text locally:", error);
            throw new Error(`No se pudo leer el PDF: ${(error as any).message}`);
        }
    }
};
