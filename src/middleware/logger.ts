import type { NextFunction, Request, Response } from "express";
import fs from 'fs'

export const logger =async(req: Request, res: Response , next: NextFunction)=> {


    const log = `\nmethod : ${req.method} | Url : ${req.url} | Time : ${Date.now()} `

    console.log(log);

    fs.appendFile('index.txt', log , (error) => {
        console.log(error);
    })

}  