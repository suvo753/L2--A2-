import { Router } from "express";
import { event_controller } from "./event.controller";
import auth from "../../middleware/auth";

const router = Router();

router.post('/events', auth("organizer") , event_controller.create_event);
router.get('/events', event_controller.get_all_event);
router.get('/events/:id',event_controller.get_single_data)
router.patch('/events/:id', auth("organizer"), event_controller.update_data)
router.delete('/events/:id', auth("organizer"), event_controller.delete_event)

export  const event_route = router ;