declare namespace NodeJS {
    export interface ProcessEnv {
        // Database Connection
        DB_HOST: string;
        DB_PASSWORD: string;
        DB_PORT: number;
        DB_SSL: string;
        DB_TABLE: string;
        DB_USERNAME: string;
        // Queue Connection (Redis)
        DB_QUEUE_HOST: string;
        DB_QUEUE_PASSWORD: string;
        DB_QUEUE_PORT: number;
        DB_QUEUE_PREFIX: string;
        // Email Transport
        EMAIL_HOST: string;
        EMAIL_PORT: number;
        EMAIL_USERNAME: string;
        EMAIL_PASSWORD: string;
        EMAIL_FROM: string;
        EMAIL_FROM_ADDRESS: string;
        // JWTs
        JWT_ENCRYPTION_KEY: string;
        JWT_TOKEN_ACCESS_EXPIRES_IN: string;
        JWT_TOKEN_ACCESS_SECRET: string;
        JWT_TOKEN_EMAIL_VERIFY_EXPIRES_IN: string;
        JWT_TOKEN_EMAIL_VERIFY_SECRET: string;
        JWT_TOKEN_INVITATION_SECRET: string;
        JWT_TOKEN_MFA_CHALLENGE_EXPIRES_IN: string;
        JWT_TOKEN_MFA_CHALLENGE_SECRET: string;
        JWT_TOKEN_PASSWORD_RESET_EXPIRES_IN: string;
        JWT_TOKEN_PASSWORD_RESET_SECRET: string;
        // MFA
        MFA_REVALIDATION_DAYS: string;
        // Portal
        PORTAL_URL: string;
        // Storage
        STORAGE_ACCESS_KEY_ID: string;
        STORAGE_BUCKET: string;
        STORAGE_ENDPOINT: string;
        STORAGE_REGION: string;
        STORAGE_SECRET_ACCESS_KEY: string;
    }
}
