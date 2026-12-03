
import { pool } from "../../config/db";
import type { create_booking_payload } from "./booking.interface";


// ===================================
// CREATE BOOKING
// ===================================

const create_booking = async (
    payload: create_booking_payload,
    attendee_id: number
) => {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");


        // 1. Validate Tickets

        if (
            !Number.isInteger(Number(payload.tickets_booked)) ||
            Number(payload.tickets_booked) <= 0
        ) {
            throw new Error("Invalid Tickets");
        }


        // 2. Validate Event ID

        if (
            !Number.isInteger(Number(payload.event_id)) ||
            Number(payload.event_id) <= 0
        ) {
            throw new Error("Invalid Event ID");
        }


        // 3. Get Event and Lock Row

        const event = await client.query(`
            SELECT *
            FROM events
            WHERE id = $1
            FOR UPDATE
        `, [payload.event_id]);


        if (event.rows.length === 0) {
            throw new Error("Event Not Found");
        }


        const eventData = event.rows[0];


        // 4. Cannot Book Own Event

        if (Number(eventData.organizer_id) === Number(attendee_id)) {
            throw new Error("You Cannot Book Your Own Event");
        }


        // 5. Check Event Date

        if (new Date(eventData.date).getTime() <= Date.now()) {
            throw new Error("Event Already Passed");
        }


        // 6. Check Available Seats

        if (
            Number(eventData.available_seats) <
            Number(payload.tickets_booked)
        ) {
            throw new Error("Not Enough Seats");
        }


        // 7. Calculate Total Price

        const total_price =
            Number(eventData.price) * Number(payload.tickets_booked);


        // 8. Update Available Seats

        await client.query(`
            UPDATE events
            SET available_seats = available_seats - $1,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $2
        `, [
            payload.tickets_booked,
            payload.event_id
        ]);


        // 9. Insert Booking

        const result = await client.query(`
            INSERT INTO bookings (
                event_id,
                attendee_id,
                tickets_booked,
                total_price,
                status
            )
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *
        `, [
            payload.event_id,
            attendee_id,
            payload.tickets_booked,
            total_price,
            "confirmed"
        ]);


        await client.query("COMMIT");


        return result.rows[0];


    } catch (error) {

        await client.query("ROLLBACK");

        throw error;

    } finally {

        client.release();

    }

};


// ===================================
// GET MY BOOKINGS
// ===================================

const get_booking_data_db = async (attendee_id: number) => {

    const result = await pool.query(`
        SELECT
            b.id,
            json_build_object(
                'id', e.id,
                'title', e.title,
                'date', e.date,
                'location', e.location
            ) AS event,
            b.tickets_booked,
            b.total_price,
            b.status,
            b.created_at

        FROM bookings AS b

        JOIN events AS e
        ON b.event_id = e.id

        WHERE b.attendee_id = $1

        ORDER BY b.created_at DESC
    `, [attendee_id]);


    return result.rows;

};


// ===================================
// CANCEL BOOKING
// ===================================

const cancel_booking_db = async (
    id: string,
    attendee_id: number
) => {

    if (
        !Number.isInteger(Number(id)) ||
        Number(id) <= 0
    ) {
        throw new Error("Invalid Booking ID");
    }


    const client = await pool.connect();

    try {

        await client.query("BEGIN");


        // 1. Find Booking and Lock Row

        const booking = await client.query(`
            SELECT *
            FROM bookings
            WHERE id = $1
            FOR UPDATE
        `, [id]);


        if (booking.rows.length === 0) {
            throw new Error("Booking Not Found");
        }


        const bookingData = booking.rows[0];


        // 2. Check Booking Owner

        if (
            Number(bookingData.attendee_id) !==
            Number(attendee_id)
        ) {
            throw new Error("Forbidden");
        }


        // 3. Check Booking Status

        if (bookingData.status === "cancelled") {
            throw new Error("Already Cancelled");
        }


        // 4. Get Event and Lock Row

        const event = await client.query(`
            SELECT date
            FROM events
            WHERE id = $1
            FOR UPDATE
        `, [bookingData.event_id]);


        if (event.rows.length === 0) {
            throw new Error("Event Not Found");
        }


        // 5. Check Event Date

        if (new Date(event.rows[0].date).getTime() <= Date.now()) {
            throw new Error("Event Already Started");
        }


        // 6. Restore Available Seats

        await client.query(`
            UPDATE events
            SET available_seats = available_seats + $1,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $2
        `, [
            bookingData.tickets_booked,
            bookingData.event_id
        ]);


        // 7. Update Booking Status

        const result = await client.query(`
            UPDATE bookings
            SET status = $1,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $2
            RETURNING *
        `, [
            "cancelled",
            id
        ]);


        await client.query("COMMIT");


        return result.rows[0];


    } catch (error) {

        await client.query("ROLLBACK");

        throw error;

    } finally {

        client.release();

    }

};


export const booking_service = {

    create_booking,
    get_booking_data_db,
    cancel_booking_db

};
