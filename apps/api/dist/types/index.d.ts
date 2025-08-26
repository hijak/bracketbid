export interface ApiResponse<T = any> {
    success: boolean;
    message?: string;
    data?: T;
    error?: string;
}
export interface PaginatedResponse<T> extends ApiResponse<T[]> {
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}
export interface User {
    id: string;
    email: string;
    name: string;
    avatar?: string;
    createdAt: Date;
    updatedAt: Date;
}
export interface Organization {
    id: string;
    name: string;
    slug: string;
    plan: 'free' | 'pro';
    ownerId: string;
    memberCount: number;
    eventsCount: number;
    activeEvents: number;
    createdAt: Date;
    updatedAt: Date;
}
export interface Event {
    id: string;
    name: string;
    description?: string;
    venue?: string;
    startDate: Date;
    endDate?: Date;
    code: string;
    status: 'draft' | 'active' | 'completed' | 'cancelled';
    organizationId: string;
    createdAt: Date;
    updatedAt: Date;
}
//# sourceMappingURL=index.d.ts.map