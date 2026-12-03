import express, { type Application, type Request, type Response } from "express"
import { auth_router } from "./modules/auth/auth.route";
import { event_route } from "./modules/event/event.route";
import { logger } from "./middleware/logger";
import { booking_router } from "./modules/booking/booking.route";
import globalErrorHandler from "./middleware/error.middleware";
const app : Application = express();


app.use(logger);

app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({extended:true}))

// app.use(logger)



app.use('/api/v1/auth',auth_router)
app.use('/api/v1', event_route);
app.use('/api/v1/',booking_router)


app.get("/", (req:Request, res:Response)=> {
    res.status(200).json({
        success: true,
        message: "Welcome to Event Management API",
        data: null
    });
});



app.use(globalErrorHandler)


export default app