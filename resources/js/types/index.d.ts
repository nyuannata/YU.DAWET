export interface User {
    id: number;
    name: string;
    email: string;
    email_verified_at?: string;
    role?: string;
    phone?: string | null;
    address?: string | null;
    gender?: 'male' | 'female' | null;
    birth_date?: string | null;
    bio?: string | null;
    avatar?: string | null;
    google_id?: string | null;
    driver_code?: string | null;
    latitude?: number | null;
    longitude?: number | null;
    is_gps_active?: boolean;
    last_location_at?: string | null;
    is_active?: boolean;
}

export type PageProps<
    T extends Record<string, unknown> = Record<string, unknown>,
> = T & {
    auth: {
        user: User | null;
    };
};
