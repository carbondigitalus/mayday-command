// NPM Modules
import { GetObjectCommand, ListObjectsV2Command, S3Client } from '@aws-sdk/client-s3';

/** Reads what is stored under `key` in the test bucket, for a test that has to check the bytes the API stored.
 * @returns The file's bytes, or nothing when no file is stored under `key`. */
export async function readStoredObject(key: string): Promise<Buffer | undefined> {
    const storage = new S3Client({
        credentials: {
            accessKeyId: process.env.STORAGE_ACCESS_KEY_ID,
            secretAccessKey: process.env.STORAGE_SECRET_ACCESS_KEY
        },
        endpoint: process.env.STORAGE_ENDPOINT,
        forcePathStyle: true,
        region: process.env.STORAGE_REGION
    });

    try {
        const object = await storage.send(new GetObjectCommand({ Bucket: process.env.STORAGE_BUCKET, Key: key }));

        return Buffer.from(await object.Body.transformToByteArray());
    } catch (error) {
        if (error instanceof Error && error.name === 'NoSuchKey') {
            return undefined;
        }

        throw error;
    } finally {
        storage.destroy();
    }
}

/** The keys of every file in the test bucket, sorted, for a test that has to prove the API left nothing behind. */
export async function listStoredKeys(): Promise<string[]> {
    const storage = new S3Client({
        credentials: {
            accessKeyId: process.env.STORAGE_ACCESS_KEY_ID,
            secretAccessKey: process.env.STORAGE_SECRET_ACCESS_KEY
        },
        endpoint: process.env.STORAGE_ENDPOINT,
        forcePathStyle: true,
        region: process.env.STORAGE_REGION
    });

    try {
        const keys: string[] = [];
        let token: string | undefined;

        do {
            const page = await storage.send(
                new ListObjectsV2Command({ Bucket: process.env.STORAGE_BUCKET, ContinuationToken: token })
            );

            keys.push(...(page.Contents ?? []).map(({ Key }) => Key));
            token = page.NextContinuationToken;
        } while (token);

        return keys.sort();
    } finally {
        storage.destroy();
    }
}
