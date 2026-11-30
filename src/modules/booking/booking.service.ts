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


export const booking_service = {
    
    create_booking,
    

}
