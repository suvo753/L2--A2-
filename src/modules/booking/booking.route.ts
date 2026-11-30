import { Router } from "express";
import { booking_controller } from "./booking.controller";
import auth from "../../middleware/auth";

const router = Router();

router.post('/bookings',auth("organizer","attendee"), booking_controller.create_booking);


export const booking_router = router 