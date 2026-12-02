import type { NextFunction, Request, Response } from "express";
import fs from "fs";

export const logger = (
    req: Request,
    res: Response,
    next: NextFunction
) => {

    const log = `\nmethod: ${req.method} | URL: ${req.url} | Time: ${Date.now()}`;

    console.log(log);

    fs.appendFile("index.txt", log, (error) => {
        if (error) {
            console.log(error);
        }
    });

    next();
};