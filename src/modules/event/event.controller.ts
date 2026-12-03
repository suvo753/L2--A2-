
import type { Request, Response } from "express";
import { event_service } from "./event.service";
import sendResponse from "../../utils/sendresponse";


// ================= CREATE EVENT =================

const create_event = async (req: Request, res: Response) => {

    try {

        if (!req.user) {
            return sendResponse(res, {
                statuscode: 401,
                success: false,
                message: "Unauthorized"
            });
        }

        const event_data = {
            ...req.body,
            organizer_id: req.user.id
        };

        const result = await event_service.create_event_db(event_data);

        return sendResponse(res, {
            statuscode: 201,
            success: true,
            message: "Event created successfully",
            data: result
        });

    } catch (error: any) {

        return sendResponse(res, {
            statuscode: 400,
            success: false,
            message: "Invalid event data"
        });

    }

};


// ================= GET ALL EVENTS =================

const get_all_event = async (req: Request, res: Response) => {

    try {

        const search =
            typeof req.query.search === "string"
                ? req.query.search
                : undefined;

        const result = await event_service.get_all_event_db(search);

        return sendResponse(res, {
            statuscode: 200,
            success: true,
            message: "Events retrieved successfully",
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


// ================= GET SINGLE EVENT =================

const get_single_data = async (req: Request, res: Response) => {

    try {

        const { id } = req.params;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {

            return sendResponse(res, {
                statuscode: 400,
                success: false,
                message: "Invalid Event ID"
            });

        }

        const result = await event_service.get_single_data(id as string);

        return sendResponse(res, {
            statuscode: 200,
            success: true,
            message: "Event retrieved successfully",
            data: result
        });

    } catch (error: any) {

        if (error.message === "Event Not Found") {

            return sendResponse(res, {
                statuscode: 404,
                success: false,
                message: "Event Not Found"
            });

        }

        return sendResponse(res, {
            statuscode: 500,
            success: false,
            message: "Something went wrong"
        });

    }

};


// ================= UPDATE EVENT =================

const update_data = async (req: Request, res: Response) => {

    try {

        if (!req.user) {
            return sendResponse(res, {
                statuscode: 401,
                success: false,
                message: "Unauthorized"
            });
        }

        const { id } = req.params;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {

            return sendResponse(res, {
                statuscode: 400,
                success: false,
                message: "Invalid Event ID"
            });

        }

        const result = await event_service.update_db(
            req.body,
            id as string,
            req.user.id
        );

        return sendResponse(res, {
            statuscode: 200,
            success: true,
            message: "Event updated successfully",
            data: result
        });

    } catch (error: any) {

        if (error.message === "Event Not Found") {
            return sendResponse(res, {
                statuscode: 404,
                success: false,
                message: "Event Not Found"
            });
        }

        if (error.message === "Forbidden") {
            return sendResponse(res, {
                statuscode: 403,
                success: false,
                message: "Forbidden"
            });
        }

        if (
            error.message === "No Data Provided" ||
            error.message === "Invalid Update Data" ||
            error.message === "Invalid Total Seats" ||
            error.message === "Not Enough Seats" ||
            error.message === "Invalid Price"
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


// ================= DELETE EVENT =================

const delete_event = async (req: Request, res: Response) => {

    try {

        if (!req.user) {
            return sendResponse(res, {
                statuscode: 401,
                success: false,
                message: "Unauthorized"
            });
        }

        const { id } = req.params;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {

            return sendResponse(res, {
                statuscode: 400,
                success: false,
                message: "Invalid Event ID"
            });

        }

        await event_service.delete_db(
            id as string,
            req.user.id
        );

        return sendResponse(res, {
            statuscode: 200,
            success: true,
            message: "Event deleted successfully",
            data: null
        });

    } catch (error: any) {

        if (error.message === "Event Not Found") {
            return sendResponse(res, {
                statuscode: 404,
                success: false,
                message: "Event Not Found"
            });
        }

        if (error.message === "Forbidden") {
            return sendResponse(res, {
                statuscode: 403,
                success: false,
                message: "Forbidden"
            });
        }

        if (error.message === "Event Has Confirmed Bookings") {
            return sendResponse(res, {
                statuscode: 400,
                success: false,
                message: "Event Has Confirmed Bookings"
            });
        }

        return sendResponse(res, {
            statuscode: 500,
            success: false,
            message: "Something went wrong"
        });

    }

};


// ================= EXPORT =================

export const event_controller = {
    create_event,
    get_all_event,
    get_single_data,
    update_data,
    delete_event
};
