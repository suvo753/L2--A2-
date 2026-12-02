import Jwt  from 'jsonwebtoken'
import bcrypt from "bcryptjs";
import { pool } from "../../config/db";
import type { login_data, register_data } from "./auth.interface";
import config from '../../config/env';

const register_db = async (payload : register_data ) => {


    const {name , email, password, role } = payload
    const hash_password = await bcrypt.hash(password, 10) 


    const result = await pool.query(`

        INSERT INTO users (name,email,password,role) VALUES ($1,$2,$3,COALESCE($4,'attendee')) RETURNING * 
        
        
        ` , [name,email,hash_password,role]) ;

        delete result.rows[0].password ;

        return result;
}


const Login_db = async (payload :login_data)=> {

    const {email,password} = payload;


    const user = await pool.query(`

        SELECT * FROM users WHERE email =$1
        
        `, [email])


        if(!user){

            throw new Error("invalid User")

        }


        const compare_password = await bcrypt.compare(password, user.rows[0].password);

        if(!compare_password){

        throw new Error("Invalid Password")




        }


        const user_payload = {
            id: user.rows[0].id,
            name : user.rows[0].name,
            email : user.rows[0].email,
            role : user.rows[0].role
        }


        const token = await Jwt.sign(user_payload,config.jwt_secret, {expiresIn : "7d" })
        delete user.rows[0].password;

        return {token, user: user.rows[0]}

}




export const auth_service = {
    register_db,
    Login_db

}