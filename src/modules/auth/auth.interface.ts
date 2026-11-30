export type register_data = {
    name : string  ,
    email : string ,
    password : string ,
    role ? : string 
}


export type login_data = {
    email : string,
    password : string ;
}