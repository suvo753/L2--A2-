
import { pool } from "../../config/db";
import type { create_event } from "./event.interface";


// ================= CREATE EVENT =================

const create_event_db = async (payload: create_event) => {

    const {
        organizer_id,
        title,
        description,
        category,
        date,
        location,
        total_seats,
        price
    } = payload;

    const result = await pool.query(`
        INSERT INTO events (
            organizer_id,
            title,
            description,
            category,
            date,
            location,
            total_seats,
            available_seats,
            price
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *
    `, [
        organizer_id,
        title,
        description,
        category,
        date,
        location,
        total_seats,
        total_seats,
        price
    ]);

    return result.rows[0];
};


// ================= GET ALL EVENTS =================

const get_all_event_db = async (search?: string) => {

    let result;

    if (search && search.trim() !== "") {

        result = await pool.query(`
            SELECT *
            FROM events
            WHERE title ILIKE $1
               OR description ILIKE $1
            ORDER BY created_at DESC
        `, [`%${search.trim()}%`]);

    } else {

        result = await pool.query(`
            SELECT *
            FROM events
            ORDER BY created_at DESC
        `);

    }

    return result.rows;
};


// ================= GET SINGLE EVENT =================

const get_single_data = async (id: string) => {

    const result = await pool.query(`
        SELECT *
        FROM events
        WHERE id = $1
    `, [id]);

    if (result.rows.length === 0) {
        throw new Error("Event Not Found");
    }

    const organizer = await pool.query(`
        SELECT id, name, email
        FROM users
        WHERE id = $1
    `, [result.rows[0].organizer_id]);

    return {
        ...result.rows[0],
        organizer: organizer.rows[0]
    };

};


// ================= UPDATE EVENT =================

const update_db = async (
    payload: any,
    id: string,
    organizer_id: number
) => {

    const event = await pool.query(`
        SELECT *
        FROM events
        WHERE id = $1
    `, [id]);

    if (event.rows.length === 0) {
        throw new Error("Event Not Found");
    }

    if (Number(event.rows[0].organizer_id) !== Number(organizer_id)) {
        throw new Error("Forbidden");
    }

    if (Object.keys(payload).length === 0) {
        throw new Error("No Data Provided");
    }

    const updateData: any = {};

    if (payload.title !== undefined) {
        updateData.title = payload.title;
    }

    if (payload.description !== undefined) {
        updateData.description = payload.description;
    }

    if (payload.category !== undefined) {
        updateData.category = payload.category;
    }

    if (payload.date !== undefined) {
        updateData.date = payload.date;
    }

    if (payload.location !== undefined) {
        updateData.location = payload.location;
    }

    if (payload.total_seats !== undefined) {
        updateData.total_seats = payload.total_seats;
    }

    if (payload.price !== undefined) {
        updateData.price = payload.price;
    }

    if (Object.keys(updateData).length === 0) {
        throw new Error("Invalid Update Data");
    }

    // Validate total seats and calculate available seats
    if (updateData.total_seats !== undefined) {

        if (
            !Number.isInteger(updateData.total_seats) ||
            updateData.total_seats <= 0
        ) {
            throw new Error("Invalid Total Seats");
        }

        const booked = await pool.query(`
            SELECT COALESCE(SUM(tickets_booked), 0) AS total
            FROM bookings
            WHERE event_id = $1
            AND status = 'confirmed'
        `, [id]);

        const total_booked = Number(booked.rows[0].total);

        const available_seats = updateData.total_seats - total_booked;

        if (available_seats < 0) {
            throw new Error("Not Enough Seats");
        }

        updateData.available_seats = available_seats;
    }

    // Validate price
    if (updateData.price !== undefined) {

        if (
            !Number.isFinite(Number(updateData.price)) ||
            Number(updateData.price) < 0
        ) {
            throw new Error("Invalid Price");
        }

    }

    const result = await pool.query(`
        UPDATE events
        SET
            title = COALESCE($1, title),
            description = COALESCE($2, description),
            category = COALESCE($3, category),
            date = COALESCE($4, date),
            location = COALESCE($5, location),
            total_seats = COALESCE($6, total_seats),
            price = COALESCE($7, price),
            available_seats = COALESCE($8, available_seats),
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $9
        RETURNING *
    `, [
        updateData.title ?? null,
        updateData.description ?? null,
        updateData.category ?? null,
        updateData.date ?? null,
        updateData.location ?? null,
        updateData.total_seats ?? null,
        updateData.price ?? null,
        updateData.available_seats ?? null,
        id
    ]);

    return result.rows[0];

};


// ================= DELETE EVENT =================

const delete_db = async (id: string, organizer_id: number) => {

    const event = await pool.query(`
        SELECT *
        FROM events
        WHERE id = $1
    `, [id]);

    if (event.rows.length === 0) {
        throw new Error("Event Not Found");
    }

    if (Number(event.rows[0].organizer_id) !== Number(organizer_id)) {
        throw new Error("Forbidden");
    }

    const bookings = await pool.query(`
        SELECT id
        FROM bookings
        WHERE event_id = $1
        AND status = 'confirmed'
    `, [id]);

    if (bookings.rows.length > 0) {
        throw new Error("Event Has Confirmed Bookings");
    }

    await pool.query(`
        DELETE FROM events
        WHERE id = $1
    `, [id]);

    return null;

};


// ================= EXPORT =================

export const event_service = {
    create_event_db,
    get_all_event_db,
    get_single_data,
    update_db,
    delete_db
};
