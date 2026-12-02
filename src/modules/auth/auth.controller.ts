import type { Request, Response } from "express";
import { auth_service } from "./auth.service";
import sendResponse from "../../utils/sendresponse";


const register = async(req: Request , res: Response)=>{


    try {

        const result = await auth_service.register_db(req.body);



        sendResponse(res, {
            statuscode : 201,
            success : true ,
            message : "user Register Successfully ",
            data : result.rows[0]
        })







        
    } catch (error : any ) {

       sendResponse(res, {
        statuscode : 500,
        success : false,
        message : error?.message,
        error : error
       })
        
    }

}




const login = async (req:Request,res:Response)=>{

    try {

        const result = await auth_service.Login_db(req.body) 

        sendResponse(res, {
            statuscode : 201,
            success : true,
            message : "Login Successfully",
            data : result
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


export const auth_controller = { 
    register,
    login
}


