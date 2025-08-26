export interface OAuthProfile {
    id: string;
    provider: string;
    email: string;
    name: string;
    avatar?: string | null;
    accessToken: string;
    refreshToken?: string | null;
}
export interface AuthUser {
    id: string;
    email: string;
    name: string;
    avatar?: string | null;
}
export declare function initializeAuth(): void;
export declare function handleOAuthLogin(profile: OAuthProfile): Promise<AuthUser>;
export declare function registerWithEmail(email: string, password: string, name: string): Promise<AuthUser>;
export declare function loginWithEmail(email: string, password: string): Promise<AuthUser>;
export declare function generateTokens(user: AuthUser): {
    accessToken: string;
    refreshToken: string;
};
export declare function verifyToken(token: string): any;
export declare function refreshAccessToken(refreshToken: string): Promise<{
    accessToken: string;
}>;
//# sourceMappingURL=auth.d.ts.map