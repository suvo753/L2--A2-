import type { NextFunction, Request, Response } from "express";
import sendResponse from "../utils/sendresponse";
import Jwt, { type JwtPayload } from 'jsonwebtoken';
import config from "../config/env";
import { pool } from "../config/db";


const auth = (...role : string[])=>{
    return async (req: Request , res : Response , next: NextFunction)=> {


        // console.log(role);


    try {
        const token = req.headers.authorization;

         if (!token) {
          return sendResponse(res, {
          statuscode: 401,
          success: false,
          message: "Unauthorized User"
        });
}


        const decode = Jwt.verify(token as string,config.jwt_secret) as JwtPayload ;

        // console.log(decode);


        const user = await pool.query(`

            SELECT * FROM users WHERE email = $1        
            `,[decode.email]);


            if(!user){

               sendResponse(res,{
                statuscode : 401,
                success : false,
                message : "User Not Found"
            })

            }


            if(role.length && !role.includes(user.rows[0].role)){


            sendResponse(res,{
                statuscode : 401,
                success : false,
                message : "Unauthorized User"
            })

            }

            req.user = {
                id : user.rows[0].id,
                name : user.rows[0].name,
                email : user.rows[0].email,   
                role : user.rows[0].role
            
            
            }

            // console.log(req.user);

            


        next();

        
    } catch (error) {

         return sendResponse(res, {
                statuscode: 401,
                success: false,
                message: "Invalid or Expired Token"
            });


        
        
    }



}
}

export default auth