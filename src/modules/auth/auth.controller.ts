import type { Request, Response } from "express";
import { auth_service } from "./auth.service";
import sendResponse from "../../utils/sendresponse";


const register = async (req: Request, res: Response) => {

    try {

        const result = await auth_service.register_db(req.body);

        sendResponse(res, {
            statuscode: 201,
            success: true,
            message: "User Registered Successfully",
            data: result
        });

    } catch (error: any) {

        sendResponse(res, {
            statuscode:
                error.message === "Invalid Role" ? 400 :
                error.code === "23505" ? 409 : 500,
            success: false,
            message:
                error.message === "Invalid Role" ? "Invalid Role" :
                error.code === "23505" ? "Email Already Exists" :
                "Something went wrong"
        });

    }

};


const login = async (req: Request, res: Response) => {

    try {

        const result = await auth_service.Login_db(req.body);

        sendResponse(res, {
            statuscode: 200,
            success: true,
            message: "Login Successfully",
            data: result
        });

    } catch (error: any) {

        sendResponse(res, {
            statuscode:
                error.message === "Invalid email or password" ? 401 : 500,
            success: false,
            message:
                error.message === "Invalid email or password"
                    ? "Invalid email or password"
                    : "Something went wrong"
        });

    }

};


export const auth_controller = {
    register,
    login
};