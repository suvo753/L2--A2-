import { pool } from "../../config/db";

const create_booking = async (payload: any, attendee_id: number) => {

   

    try {

        // await client.query("BEGIN");

  
        const event = await pool.query(`
            SELECT * FROM events
            WHERE id = $1
            FOR UPDATE
        `, [payload.event_id]);

        if (event.rows.length === 0) {
            throw new Error("Event Not Found");
        }

  
        if (event.rows[0].organizer_id === Number(attendee_id)) {
            throw new Error("You Cannot Book Your Own Event");
        }

       
        if (!payload.tickets_booked || payload.tickets_booked <= 0) {
            throw new Error("Invalid Tickets");
        }

     
        if (new Date(event.rows[0].date).getTime() <= Date.now()) {
            throw new Error("Event Already Passed");
        }

      
        if (event.rows[0].available_seats < payload.tickets_booked) {
            throw new Error("Not Enough Seats");
        }

   
        const total_price = Number(event.rows[0].price) * payload.tickets_booked;

     
        await pool.query(`
            UPDATE events
            SET available_seats = available_seats - $1,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $2
        `, [payload.tickets_booked, payload.event_id]);

     
        const result = await pool.query(`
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

        await pool.query("COMMIT");

        return result.rows[0];

    } catch (error) {

        await pool.query("ROLLBACK");

        throw error;

    } finally {


    }

};

const get_booking_data_db= async(attendee_id: number)=>{

    const result = await pool.query(`

        SELECT * FROM bookings WHERE attendee_id = $1
        
        
        `,[attendee_id]);


    const bookingData = [];

    // 3. Get Event Data
    for (const booking of result.rows) {

        const event = await pool.query(`
            SELECT id, title, date, location
            FROM events
            WHERE id = $1
        `, [booking.event_id]);

        // 4. Create Booking Object
        bookingData.push({
            id: booking.id,

            event: event.rows[0],

            tickets_booked: booking.tickets_booked,

            total_price: booking.total_price,

            status: booking.status,

            created_at: booking.created_at
        });

    }

    return bookingData;

}






const cancel_booking_db = async (id: string, attendee_id: number) => {

    if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
        throw new Error("Invalid Booking ID");
    }

    const client = await pool.connect();

    try {

        await client.query("BEGIN");

        // Find booking
        const booking = await client.query(`
            SELECT * FROM bookings
            WHERE id = $1
            FOR UPDATE
        `, [id]);

        if (booking.rows.length === 0) {
            throw new Error("Booking Not Found");
        }

        // Check owner
        if (Number(booking.rows[0].attendee_id) !== Number(attendee_id)) {
            throw new Error("Forbidden");
        }

        // Check status
        if (booking.rows[0].status === "cancelled") {
            throw new Error("Already Cancelled");
        }

        // Find event
        const event = await client.query(`
            SELECT date FROM events
            WHERE id = $1
            FOR UPDATE
        `, [booking.rows[0].event_id]);

        if (event.rows.length === 0) {
            throw new Error("Event Not Found");
        }

        // Check event date
        if (new Date(event.rows[0].date).getTime() <= Date.now()) {
            throw new Error("Event Already Started");
        }

        // Return tickets to event
        await client.query(`
            UPDATE events
            SET available_seats = available_seats + $1,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $2
        `, [
            booking.rows[0].tickets_booked,
            booking.rows[0].event_id
        ]);

        // Cancel booking
        const result = await client.query(`
            UPDATE bookings
            SET status = $1,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $2
            RETURNING *
        `, ["cancelled", id]);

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
    

}
