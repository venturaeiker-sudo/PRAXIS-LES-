import { Injectable, Logger } from '@nestjs/common';
const pdfParse = require('pdf-parse');
import * as mammoth from 'mammoth';

@Injectable()
export class ExtractionService {
    private readonly logger = new Logger(ExtractionService.name);

    async extractFromPDF(buffer: Buffer): Promise<string> {
        this.logger.log('Extracting text from PDF');
        try {
            const data = await pdfParse(buffer);
            return data.text;
        } catch (error) {
            this.logger.error(`Error extracting PDF: ${error.message}`);
            throw error;
        }
    }

    async extractFromWord(buffer: Buffer): Promise<string> {
        this.logger.log('Extracting text from Word');
        try {
            const result = await mammoth.extractRawText({ buffer });
            return result.value;
        } catch (error) {
            this.logger.error(`Error extracting Word: ${error.message}`);
            throw error;
        }
    }
}
