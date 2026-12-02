import type { Request, Response } from "express";
import { event_service } from "./event.service";
import sendResponse from "../../utils/sendresponse";

const create_event = async (req:Request, res: Response)=> {



    try {

        const event_data = {
            ...req.body,
             organizer_id: req.user?.id
        }


        // console.log(event_data);
        

        const result= await event_service.create_event_db(event_data);
            sendResponse(res, {
            statuscode : 201,
            success : true,
            message : "Event created successfully",
            data : {result}
        })



        

    } catch (error: any ) {


        sendResponse(res, {
        statuscode : 500,
        success : false,
        message : error?.message,
        error : error
       })
        
    }

}




const get_all_event =async(req:Request, res: Response)=> {


    try {

        const result = await event_service.get_all_event_db()

        sendResponse(res, {
            statuscode : 200,
            success : true,
            message : "Events retrieved successfully",
            data : result.rows
        })


        
    } catch (error: any) {



        sendResponse(res, {
        statuscode : 500,
        success : false,
        message : error?.message,
        error : error
       })
        
    }
}


const get_single_data = async(req: Request , res: Response)=> {

    try {

        const {id} = req.params;


        const result = await event_service.get_single_data(id as string)


         sendResponse(res, {
            statuscode : 200,
            success : true,
            message : "Events retrieved successfully",
            data : result
        })


        


        
    } catch (error:any) {


        sendResponse(res, {
        statuscode : 500,
        success : false,
        message : error?.message,
        error : error
       })
        
    }



}



const update_data = async (req: Request, res: Response) => {

    try {

        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized User"
            });
        }

        const { id } = req.params;

        const result = await event_service.update_db(
            req.body,
            id as string,
            req.user.id
        );

        return res.status(200).json({
            success: true,
            message: "Event updated successfully",
            data: result
        });

    } catch (error: any) {

         sendResponse(res, {
            statuscode: 401,
            success : false,
            message : error.message,
            error : error
        })

 
    }
};


const delete_event = async (req: Request, res: Response) => {

    try {

        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized User"
            });
        }

        const { id } = req.params;

        await event_service.delete_db(
            id as string ,
            req.user.id
        );

        return res.status(200).json({
            success: true,
            message: "Event deleted successfully",
            data: null
        });

    } catch (error: any) {

        if (error.message === "Event Not Found") {
            return res.status(404).json({
                success: false,
                message: error.message
            });
        }

        if (error.message === "User Not Found") {
            return res.status(403).json({
                success: false,
                message: error.message
            });
        }

        if (error.message === "Event Has Confirmed Bookings") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        console.log(error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong"
        });

    }
};

















export const event_controller = {
    create_event, 
    get_all_event,
    get_single_data,
    update_data,
    delete_event
}