import { Injectable, Logger } from '@nestjs/common';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import * as docx from 'docx';

@Injectable()
export class GenerationService {
    private readonly logger = new Logger(GenerationService.name);

    async generatePDF(htmlContent: string): Promise<Buffer> {
        this.logger.log('Generating PDF from HTML content (Simulated HTML conversion)');
        // Note: robust HTML to PDF in Node usually requires puppeteer. 
        // For this implementation using pdf-lib, we will create a simple PDF with the text content.
        // In a real production env, use puppeteer or chromium-based generator.

        // Extract text from simlulated HTML for basic PDF generation
        const textContent = htmlContent.replace(/<[^>]*>?/gm, '');

        const pdfDoc = await PDFDocument.create();
        const timesRomanFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
        const page = pdfDoc.addPage();
        const { width, height } = page.getSize();
        const fontSize = 12;

        page.drawText(textContent.substring(0, 2000), { // Limit text to fitting on page for demo
            x: 50,
            y: height - 4 * fontSize,
            size: fontSize,
            font: timesRomanFont,
            color: rgb(0, 0, 0),
            maxWidth: width - 100,
            lineHeight: 14,
        });

        const pdfBytes = await pdfDoc.save();
        return Buffer.from(pdfBytes);
    }

    async generateWord(content: string): Promise<Buffer> {
        this.logger.log('Generating Word document');

        const doc = new docx.Document({
            sections: [
                {
                    properties: {},
                    children: [
                        new docx.Paragraph({
                            children: [
                                new docx.TextRun(content),
                            ],
                        }),
                    ],
                },
            ],
        });

        return await docx.Packer.toBuffer(doc);
    }
}
