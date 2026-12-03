export interface register_data {
    name: string;
    email: string;
    password: string;
    role?: "attendee" | "organizer";
}

export interface login_data {
    email: string;
    password: string;
}