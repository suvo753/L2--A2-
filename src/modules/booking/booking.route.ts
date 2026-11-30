import { Router } from "express";
import { booking_controller } from "./booking.controller";
import auth from "../../middleware/auth";

const router = Router();

router.post('/bookings',auth("organizer","attendee"), booking_controller.create_booking);
router.get('/bookings', auth("organizer","attendee"), booking_controller.get_booking_data)


export const booking_router = router 