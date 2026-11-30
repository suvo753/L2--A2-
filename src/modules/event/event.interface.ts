export interface create_event {
    organizer_id: number;
    title: string;
    description: string;
    category: string;
    date: string;
    location: string;
    total_seats: number;
    available_seats: number;
    price: number;
}