import * as schema from '../db/schema';
export declare const config: {
    database: {
        host: string;
        port: number;
        user: string;
        password: string;
        database: string;
    };
    jwt: {
        secret: string;
        expiresIn: string;
    };
    redis: {
        host: string;
        port: number;
        password: string | undefined;
    };
};
export declare const db: import("drizzle-orm/mysql2").MySql2Database<typeof schema>;
export declare function testConnection(): Promise<void>;
//# sourceMappingURL=database.d.ts.map