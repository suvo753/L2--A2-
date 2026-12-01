import { Router } from "express";
import { booking_controller } from "./booking.controller";
import auth from "../../middleware/auth";

const router = Router();

router.post('/bookings',auth("organizer","attendee"), booking_controller.create_booking);
router.get('/bookings', auth("organizer","attendee"), booking_controller.get_booking_data)
router.patch("/bookings/:id/cancel", auth("organizer","attendee"), booking_controller.cancel_booking);


export const booking_router = router 