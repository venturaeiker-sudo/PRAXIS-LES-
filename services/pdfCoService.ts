
import axios from 'axios';

const API_KEY = 'arlologistic@gmail.com_U7prsFMZT4QJEdPzsbAjYDJGsFHBw41G1dSlCEdM0osRK6Jo2hbGWq5XxRKIWeJC';
const BASE_URL = 'https://api.pdf.co/v1';

export const pdfCoService = {
    /**
     * Uploads a file to PDF.co temporary storage and returns the URL.
     */
    async uploadFile(file: File): Promise<string> {
        try {
            const formData = new FormData();
            formData.append('file', file);

            const response = await axios.post(`${BASE_URL}/file/upload`, formData, {
                headers: {
                    'x-api-key': API_KEY,
                    'Content-Type': 'multipart/form-data',
                },
            });

            if (response.data.error) {
                throw new Error(response.data.message);
            }

            return response.data.url;
        } catch (error) {
            console.error('Error uploading file to PDF.co:', error);
            throw error;
        }
    },

    /**
     * Extracts text from a PDF file using its URL (from PDF.co storage).
     */
    async extractText(fileUrl: string): Promise<string> {
        try {
            const response = await axios.post(
                `${BASE_URL}/pdf/convert/to/text`,
                {
                    url: fileUrl,
                    inline: true,
                    async: false,
                },
                {
                    headers: {
                        'x-api-key': API_KEY,
                        'Content-Type': 'application/json',
                    },
                }
            );

            if (response.data.error) {
                throw new Error(response.data.message);
            }

            return response.data.body;
        } catch (error) {
            console.error('Error extracting text via PDF.co:', error);
            throw error;
        }
    },

    /**
     * Orchestrates the upload and extraction process for a single file.
     */
    async processDocument(file: File): Promise<string> {
        const url = await this.uploadFile(file);
        const text = await this.extractText(url);
        return text;
    }
};
