import { Injectable } from '@nestjs/common';
import { ExtractionService } from '../extraction.service';

@Injectable()
export class PdfParser {
    constructor(private extractionService: ExtractionService) { }

    async parse(buffer: Buffer) {
        return this.extractionService.extractFromPDF(buffer);
    }
}
