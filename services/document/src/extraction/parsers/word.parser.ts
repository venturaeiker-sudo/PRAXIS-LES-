import { Injectable } from '@nestjs/common';
import { ExtractionService } from '../extraction.service';

@Injectable()
export class WordParser {
    constructor(private extractionService: ExtractionService) { }

    async parse(buffer: Buffer) {
        return this.extractionService.extractFromWord(buffer);
    }
}
