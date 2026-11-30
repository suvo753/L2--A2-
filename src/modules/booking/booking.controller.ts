import type { Request, Response } from "express";
import { booking_service } from "./booking.service";
import sendResponse from "../../utils/sendresponse";

const create_booking = async (req: Request, res: Response) => {

    try {

        if (!req.user) {
    
            return sendResponse(res,{
                statuscode : 401,
                success : false ,
                message :"Unauthorized User" 
            })
        }

        const result = await booking_service.create_booking(
            req.body,
            req.user.id
        );

        return sendResponse(res,{
            statuscode : 201,
            success : true ,
            message : result
        })

    } catch (error: any) {

       sendResponse(error, {
        statuscode: 404,
        success :false ,
        message : error.message,
        error : error
       })

    }

};



const get_booking_data = async (req: Request, res: Response) => {

    try {

        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized User"
            });
        }

        const result = await booking_service.get_booking_data_db(
            req.user.id 
        );

        return res.status(200).json({
            success: true,
            message: "Bookings retrieved successfully",
            data: result
        });

    } catch (error: any) {

        console.log(error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong"
        });

    }

};



export const booking_controller = {
    create_booking,
    get_booking_data
    
} 
