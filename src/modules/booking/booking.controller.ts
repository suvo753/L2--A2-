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


export const booking_controller = {
    create_booking,
    
} 
