
import type { Request, Response } from "express";
import { booking_service } from "./booking.service";
import sendResponse from "../../utils/sendresponse";


// ===================================
// CREATE BOOKING
// ===================================

const create_booking = async (
    req: Request,
    res: Response
) => {

    try {

        if (!req.user) {

            return sendResponse(res, {
                statuscode: 401,
                success: false,
                message: "Unauthorized User"
            });

        }


        const result = await booking_service.create_booking(
            req.body,
            req.user.id
        );


        return sendResponse(res, {
            statuscode: 201,
            success: true,
            message: "Tickets booked successfully",
            data: result
        });


    } catch (error: any) {

        if (error.message === "Invalid Tickets" ||
            error.message === "Invalid Event ID") {

            return sendResponse(res, {
                statuscode: 400,
                success: false,
                message: error.message
            });

        }


        if (error.message === "Event Not Found") {

            return sendResponse(res, {
                statuscode: 404,
                success: false,
                message: error.message
            });

        }


        if (error.message === "You Cannot Book Your Own Event") {

            return sendResponse(res, {
                statuscode: 403,
                success: false,
                message: error.message
            });

        }


        if (
            error.message === "Event Already Passed" ||
            error.message === "Not Enough Seats"
        ) {

            return sendResponse(res, {
                statuscode: 400,
                success: false,
                message: error.message
            });

        }


        return sendResponse(res, {
            statuscode: 500,
            success: false,
            message: "Something went wrong"
        });

    }

};


// ===================================
// GET MY BOOKINGS
// ===================================

const get_booking_data = async (
    req: Request,
    res: Response
) => {

    try {

        if (!req.user) {

            return sendResponse(res, {
                statuscode: 401,
                success: false,
                message: "Unauthorized User"
            });

        }


        const result = await booking_service.get_booking_data_db(
            req.user.id
        );


        return sendResponse(res, {
            statuscode: 200,
            success: true,
            message: "Bookings retrieved successfully",
            data: result
        });


    } catch (error: any) {

        return sendResponse(res, {
            statuscode: 500,
            success: false,
            message: "Something went wrong"
        });

    }

};


// ===================================
// CANCEL BOOKING
// ===================================

const cancel_booking = async (
    req: Request,
    res: Response
) => {

    try {

        if (!req.user) {

            return sendResponse(res, {
                statuscode: 401,
                success: false,
                message: "Unauthorized User"
            });

        }


        const { id } = req.params;


        const result = await booking_service.cancel_booking_db(
            id as string,
            req.user.id
        );


        return sendResponse(res, {
            statuscode: 200,
            success: true,
            message: "Booking cancelled successfully",
            data: result
        });


    } catch (error: any) {

        if (error.message === "Invalid Booking ID") {

            return sendResponse(res, {
                statuscode: 400,
                success: false,
                message: error.message
            });

        }


        if (
            error.message === "Booking Not Found" ||
            error.message === "Event Not Found"
        ) {

            return sendResponse(res, {
                statuscode: 404,
                success: false,
                message: error.message
            });

        }


        if (error.message === "Forbidden") {

            return sendResponse(res, {
                statuscode: 403,
                success: false,
                message: "You cannot cancel another user's booking"
            });

        }


        if (error.message === "Already Cancelled") {

            return sendResponse(res, {
                statuscode: 409,
                success: false,
                message: error.message
            });

        }


        if (error.message === "Event Already Started") {

            return sendResponse(res, {
                statuscode: 400,
                success: false,
                message: error.message
            });

        }


        return sendResponse(res, {
            statuscode: 500,
            success: false,
            message: "Something went wrong"
        });

    }

};


export const booking_controller = {

    create_booking,
    get_booking_data,
    cancel_booking

};
