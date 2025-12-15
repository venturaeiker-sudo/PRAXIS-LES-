import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as AWS from 'aws-sdk';

@Injectable()
export class StorageService {
    private readonly logger = new Logger(StorageService.name);
    private s3: AWS.S3;
    private bucket: string;

    constructor(private configService: ConfigService) {
        this.s3 = new AWS.S3({
            accessKeyId: this.configService.get('AWS_ACCESS_KEY_ID'),
            secretAccessKey: this.configService.get('AWS_SECRET_ACCESS_KEY'),
            region: this.configService.get('AWS_REGION'),
        });
        this.bucket = this.configService.get('AWS_S3_BUCKET') || 'praxislex-documents';
    }

    async uploadFile(buffer: Buffer, key: string, contentType: string): Promise<string> {
        try {
            this.logger.log(`Uploading file to S3: ${key}`);
            const result = await this.s3
                .upload({
                    Bucket: this.bucket,
                    Key: key,
                    Body: buffer,
                    ContentType: contentType,
                    //   ACL: 'public-read', // Assuming public read or pre-signed URLs. Using standard public-read for now.
                })
                .promise();
            return result.Location;
        } catch (error) {
            this.logger.error(`Error uploading file: ${error.message}`);
            throw error;
        }
    }

    async downloadFile(key: string): Promise<Buffer> {
        try {
            const result = await this.s3.getObject({
                Bucket: this.bucket,
                Key: key
            }).promise();
            return result.Body as Buffer;
        } catch (error) {
            this.logger.error(`Error downloading file: ${error.message}`);
            throw error;
        }
    }
}
