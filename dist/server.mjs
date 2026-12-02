
      import { createRequire } from 'module';
      const require = createRequire(import.meta.url);
    
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};

// src/config/env.ts
import dotenv from "dotenv";
import path from "path";
var config, env_default;
var init_env = __esm({
  "src/config/env.ts"() {
    "use strict";
    dotenv.config({
      path: path.join(process.cwd(), ".env")
    });
    config = {
      port: process.env.PORT,
      connection_string: process.env.DATABASE_URL,
      jwt_secret: process.env.JWT_SECRET
    };
    env_default = config;
  }
});

// src/config/db.ts
import { Pool } from "pg";
var pool, initDB;
var init_db = __esm({
  "src/config/db.ts"() {
    "use strict";
    init_env();
    pool = new Pool({
      connectionString: env_default.connection_string
    });
    initDB = async () => {
      try {
        await pool.query(`

            CREATE TABLE IF NOT EXISTS users(

            id SERIAL PRIMARY KEY, 
            name VARCHAR(100) NOT NULL,
            email VARCHAR(100) UNIQUE NOT NULL,
            password VARCHAR(100) NOT NULL,
            role VARCHAR (30) DEFAULT 'attendee',
            created_at TIMESTAMP DEFAULT NOW(),
            updated_at TIMESTAMP DEFAULT NOW()             
            );
            
            
            `);
        await pool.query(`


                CREATE TABLE IF NOT EXISTS events(
                id SERIAL PRIMARY KEY,
                organizer_id INT REFERENCES users(id) ON DELETE CASCADE,
                title VARCHAR(255) NOT NULL,
                description TEXT NOT NULL,
                category VARCHAR(100) NOT NULL,
                date TIMESTAMP NOT NULL,
                location VARCHAR(255) NOT NULL,
                total_seats INTEGER NOT NULL CHECK (total_seats > 0),
                available_seats INTEGER NOT NULL CHECK (available_seats >= 0 AND available_seats <= total_seats),
                price DECIMAL(10, 2) NOT NULL CHECK (price >= 0),
                created_at TIMESTAMP DEFAULT NOW(),
                updated_at TIMESTAMP DEFAULT NOW()
); 
        
                `);
        await pool.query(`
            
            CREATE TABLE IF NOT EXISTS bookings(
            id SERIAL PRIMARY KEY,
            event_id INT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
            attendee_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE, tickets_booked INT NOT NULL CHECK (tickets_booked > 0),
            total_price DECIMAL(10,2) NOT NULL CHECK (total_price >= 0),
            status VARCHAR(20) NOT NULL DEFAULT 'confirmed'
            CHECK (status IN ('confirmed', 'cancelled')),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

                    
                    
                    
                    `);
        console.log("Database Connection Successfully ");
      } catch (error) {
        console.log(error);
      }
    };
  }
});

// src/modules/auth/auth.service.ts
import Jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
var register_db, Login_db, auth_service;
var init_auth_service = __esm({
  "src/modules/auth/auth.service.ts"() {
    "use strict";
    init_db();
    init_env();
    register_db = async (payload) => {
      const { name, email, password, role } = payload;
      const hash_password = await bcrypt.hash(password, 10);
      const result = await pool.query(`

        INSERT INTO users (name,email,password,role) VALUES ($1,$2,$3,COALESCE($4,'attendee')) RETURNING * 
        
        
        `, [name, email, hash_password, role]);
      delete result.rows[0].password;
      return result;
    };
    Login_db = async (payload) => {
      const { email, password } = payload;
      const user = await pool.query(`

        SELECT * FROM users WHERE email =$1
        
        `, [email]);
      if (!user) {
        throw new Error("invalid User");
      }
      const compare_password = await bcrypt.compare(password, user.rows[0].password);
      if (!compare_password) {
        throw new Error("Invalid Password");
      }
      const user_payload = {
        id: user.rows[0].id,
        name: user.rows[0].name,
        email: user.rows[0].email,
        role: user.rows[0].role
      };
      const token = await Jwt.sign(user_payload, env_default.jwt_secret, { expiresIn: "7d" });
      delete user.rows[0].password;
      return { token, user: user.rows[0] };
    };
    auth_service = {
      register_db,
      Login_db
    };
  }
});

// src/utils/sendresponse.ts
var sendResponse, sendresponse_default;
var init_sendresponse = __esm({
  "src/utils/sendresponse.ts"() {
    "use strict";
    sendResponse = (res, data) => {
      res.status(data.statuscode).json({
        success: data.success,
        message: data.message,
        data: data.data,
        error: data.error
      });
    };
    sendresponse_default = sendResponse;
  }
});

// src/modules/auth/auth.controller.ts
var register, login, auth_controller;
var init_auth_controller = __esm({
  "src/modules/auth/auth.controller.ts"() {
    "use strict";
    init_auth_service();
    init_sendresponse();
    register = async (req, res) => {
      try {
        const result = await auth_service.register_db(req.body);
        sendresponse_default(res, {
          statuscode: 201,
          success: true,
          message: "user Register Successfully ",
          data: result.rows[0]
        });
      } catch (error) {
        sendresponse_default(res, {
          statuscode: 500,
          success: false,
          message: error?.message,
          error
        });
      }
    };
    login = async (req, res) => {
      try {
        const result = await auth_service.Login_db(req.body);
        sendresponse_default(res, {
          statuscode: 201,
          success: true,
          message: "Login Successfully",
          data: result
        });
      } catch (error) {
        sendresponse_default(res, {
          statuscode: 500,
          success: false,
          message: error?.message,
          error
        });
      }
    };
    auth_controller = {
      register,
      login
    };
  }
});

// src/modules/auth/auth.route.ts
import { Router } from "express";
var router, auth_router;
var init_auth_route = __esm({
  "src/modules/auth/auth.route.ts"() {
    "use strict";
    init_auth_controller();
    router = Router();
    router.post("/signup", auth_controller.register);
    router.post("/login", auth_controller.login);
    auth_router = router;
  }
});

// src/modules/event/event.service.ts
var create_event_db, get_all_event_db, get_single_data, update_db, delete_db, event_service;
var init_event_service = __esm({
  "src/modules/event/event.service.ts"() {
    "use strict";
    init_db();
    init_sendresponse();
    create_event_db = async (payload) => {
      const {
        organizer_id,
        title,
        description,
        category,
        date,
        location,
        total_seats,
        price
      } = payload;
      const result = await pool.query(
        `
        INSERT INTO events ( organizer_id, title, description,category, date,location,total_seats,available_seats, price) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *
        `,
        [payload.organizer_id, title, description, category, date, location, total_seats, total_seats, price]
      );
      return result.rows[0];
    };
    get_all_event_db = async () => {
      const result = await pool.query(`

        SELECT * FROM events 
        
        
        `);
      return result;
    };
    get_single_data = async (id) => {
      const result = await pool.query(`


        SELECT * FROM events WHERE id = $1
        
        
        `, [id]);
      const organizer = await pool.query(`

            SELECT * FROM users WHERE id = $1
            
            `, [result.rows[0].organizer_id]);
      delete organizer.rows[0].password;
      return {
        ...result.rows[0],
        organizer: organizer.rows[0]
      };
    };
    update_db = async (payload, id, organizer_id) => {
      const event = await pool.query(`
        SELECT * FROM events WHERE id = $1
    `, [id]);
      if (event.rows.length === 0) {
        throw new Error("Not Found");
      }
      if (event.rows[0].organizer_id !== organizer_id) {
        throw new Error("User Not Found");
      }
      if (Object.keys(payload).length === 0) {
        throw new Error("No Data Provided");
      }
      const updateData = {};
      if (payload.title !== void 0) {
        updateData.title = payload.title;
      }
      if (payload.description !== void 0) {
        updateData.description = payload.description;
      }
      if (payload.category !== void 0) {
        updateData.category = payload.category;
      }
      if (payload.date !== void 0) {
        updateData.date = payload.date;
      }
      if (payload.location !== void 0) {
        updateData.location = payload.location;
      }
      if (payload.total_seats !== void 0) {
        updateData.total_seats = payload.total_seats;
      }
      if (payload.price !== void 0) {
        updateData.price = payload.price;
      }
      if (Object.keys(updateData).length === 0) {
        throw new Error("Invalid Update Data");
      }
      if (updateData.total_seats !== void 0) {
        if (updateData.total_seats <= 0) {
          throw new Error("Invalid Total Seats");
        }
        if (!Number.isInteger(updateData.total_seats)) {
          throw new Error("Invalid Total Seats");
        }
        const booked = await pool.query(`
            SELECT COALESCE(SUM(tickets_booked), 0) AS total
            FROM bookings
            WHERE event_id = $1 AND status = 'confirmed'
        `, [id]);
        const total_booked = Number(booked.rows[0].total);
        const available_seats = updateData.total_seats - total_booked;
        if (available_seats < 0) {
          throw new Error("Not Enough Seats");
        }
        updateData.available_seats = available_seats;
      }
      if (updateData.price !== void 0) {
        if (updateData.price < 0) {
          throw new Error("Invalid Price");
        }
      }
      const result = await pool.query(`
        UPDATE events
        SET
            title = COALESCE($1, title),
            description = COALESCE($2, description),
            category = COALESCE($3, category),
            date = COALESCE($4, date),
            location = COALESCE($5, location),
            total_seats = COALESCE($6, total_seats),
            price = COALESCE($7, price),
            available_seats = COALESCE($8, available_seats),
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $9
        RETURNING *
    `, [
        updateData.title ?? null,
        updateData.description ?? null,
        updateData.category ?? null,
        updateData.date ?? null,
        updateData.location ?? null,
        updateData.total_seats ?? null,
        updateData.price ?? null,
        updateData.available_seats ?? null,
        id
      ]);
      return result.rows[0];
    };
    delete_db = async (id, organizer_id) => {
      const event = await pool.query(`
        SELECT * FROM events WHERE id = $1
    `, [id]);
      if (event.rows.length === 0) {
        throw new Error("Event Not Found");
      }
      if (event.rows[0].organizer_id !== organizer_id) {
        throw new Error("User Not Found");
      }
      const bookings = await pool.query(`
        SELECT * FROM bookings
        WHERE event_id = $1 AND status = 'confirmed'
    `, [id]);
      if (bookings.rows.length > 0) {
        throw new Error("Event Has Confirmed Bookings");
      }
      await pool.query(`
        DELETE FROM events WHERE id = $1
    `, [id]);
      return null;
    };
    event_service = {
      create_event_db,
      get_all_event_db,
      get_single_data,
      update_db,
      delete_db
    };
  }
});

// src/modules/event/event.controller.ts
var create_event, get_all_event, get_single_data2, update_data, delete_event, event_controller;
var init_event_controller = __esm({
  "src/modules/event/event.controller.ts"() {
    "use strict";
    init_event_service();
    init_sendresponse();
    create_event = async (req, res) => {
      try {
        const event_data = {
          ...req.body,
          organizer_id: req.user?.id
        };
        const result = await event_service.create_event_db(event_data);
        sendresponse_default(res, {
          statuscode: 201,
          success: true,
          message: "Event created successfully",
          data: { result }
        });
      } catch (error) {
        sendresponse_default(res, {
          statuscode: 500,
          success: false,
          message: error?.message,
          error
        });
      }
    };
    get_all_event = async (req, res) => {
      try {
        const result = await event_service.get_all_event_db();
        sendresponse_default(res, {
          statuscode: 200,
          success: true,
          message: "Events retrieved successfully",
          data: result.rows
        });
      } catch (error) {
        sendresponse_default(res, {
          statuscode: 500,
          success: false,
          message: error?.message,
          error
        });
      }
    };
    get_single_data2 = async (req, res) => {
      try {
        const { id } = req.params;
        const result = await event_service.get_single_data(id);
        sendresponse_default(res, {
          statuscode: 200,
          success: true,
          message: "Events retrieved successfully",
          data: result
        });
      } catch (error) {
        sendresponse_default(res, {
          statuscode: 500,
          success: false,
          message: error?.message,
          error
        });
      }
    };
    update_data = async (req, res) => {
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
          id,
          req.user.id
        );
        return res.status(200).json({
          success: true,
          message: "Event updated successfully",
          data: result
        });
      } catch (error) {
        sendresponse_default(res, {
          statuscode: 401,
          success: false,
          message: error.message,
          error
        });
      }
    };
    delete_event = async (req, res) => {
      try {
        if (!req.user) {
          return res.status(401).json({
            success: false,
            message: "Unauthorized User"
          });
        }
        const { id } = req.params;
        await event_service.delete_db(
          id,
          req.user.id
        );
        return res.status(200).json({
          success: true,
          message: "Event deleted successfully",
          data: null
        });
      } catch (error) {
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
    event_controller = {
      create_event,
      get_all_event,
      get_single_data: get_single_data2,
      update_data,
      delete_event
    };
  }
});

// src/middleware/auth.ts
import Jwt2 from "jsonwebtoken";
var auth, auth_default;
var init_auth = __esm({
  "src/middleware/auth.ts"() {
    "use strict";
    init_sendresponse();
    init_env();
    init_db();
    auth = (...role) => {
      return async (req, res, next) => {
        try {
          const token = req.headers.authorization;
          if (!token) {
            return sendresponse_default(res, {
              statuscode: 401,
              success: false,
              message: "Unauthorized User"
            });
          }
          const decode = Jwt2.verify(token, env_default.jwt_secret);
          const user = await pool.query(`

            SELECT * FROM users WHERE email = $1        
            `, [decode.email]);
          if (!user) {
            sendresponse_default(res, {
              statuscode: 401,
              success: false,
              message: "User Not Found"
            });
          }
          if (role.length && !role.includes(user.rows[0].role)) {
            sendresponse_default(res, {
              statuscode: 401,
              success: false,
              message: "Unauthorized User"
            });
          }
          req.user = {
            id: user.rows[0].id,
            name: user.rows[0].name,
            email: user.rows[0].email,
            role: user.rows[0].role
          };
          next();
        } catch (error) {
          return sendresponse_default(res, {
            statuscode: 401,
            success: false,
            message: "Invalid or Expired Token"
          });
        }
      };
    };
    auth_default = auth;
  }
});

// src/modules/event/event.route.ts
import { Router as Router2 } from "express";
var router2, event_route;
var init_event_route = __esm({
  "src/modules/event/event.route.ts"() {
    "use strict";
    init_event_controller();
    init_auth();
    router2 = Router2();
    router2.post("/events", auth_default("organizer"), event_controller.create_event);
    router2.get("/events", event_controller.get_all_event);
    router2.get("/events/:id", event_controller.get_single_data);
    router2.patch("/events/:id", auth_default("organizer"), event_controller.update_data);
    router2.delete("/events/:id", auth_default("organizer"), event_controller.delete_event);
    event_route = router2;
  }
});

// src/middleware/logger.ts
import fs from "fs";
var logger;
var init_logger = __esm({
  "src/middleware/logger.ts"() {
    "use strict";
    logger = (req, res, next) => {
      const log = `
method: ${req.method} | URL: ${req.url} | Time: ${Date.now()}`;
      console.log(log);
      fs.appendFile("index.txt", log, (error) => {
        if (error) {
          console.log(error);
        }
      });
      next();
    };
  }
});

// src/modules/booking/booking.service.ts
var create_booking, get_booking_data_db, cancel_booking_db, booking_service;
var init_booking_service = __esm({
  "src/modules/booking/booking.service.ts"() {
    "use strict";
    init_db();
    create_booking = async (payload, attendee_id) => {
      try {
        const event = await pool.query(`
            SELECT * FROM events
            WHERE id = $1
            FOR UPDATE
        `, [payload.event_id]);
        if (event.rows.length === 0) {
          throw new Error("Event Not Found");
        }
        if (event.rows[0].organizer_id === Number(attendee_id)) {
          throw new Error("You Cannot Book Your Own Event");
        }
        if (!payload.tickets_booked || payload.tickets_booked <= 0) {
          throw new Error("Invalid Tickets");
        }
        if (new Date(event.rows[0].date).getTime() <= Date.now()) {
          throw new Error("Event Already Passed");
        }
        if (event.rows[0].available_seats < payload.tickets_booked) {
          throw new Error("Not Enough Seats");
        }
        const total_price = Number(event.rows[0].price) * payload.tickets_booked;
        await pool.query(`
            UPDATE events
            SET available_seats = available_seats - $1,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $2
        `, [payload.tickets_booked, payload.event_id]);
        const result = await pool.query(`
            INSERT INTO bookings (
                event_id,
                attendee_id,
                tickets_booked,
                total_price,
                status
            )
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *
        `, [
          payload.event_id,
          attendee_id,
          payload.tickets_booked,
          total_price,
          "confirmed"
        ]);
        await pool.query("COMMIT");
        return result.rows[0];
      } catch (error) {
        await pool.query("ROLLBACK");
        throw error;
      } finally {
      }
    };
    get_booking_data_db = async (attendee_id) => {
      const result = await pool.query(`

        SELECT * FROM bookings WHERE attendee_id = $1
        
        
        `, [attendee_id]);
      const bookingData = [];
      for (const booking of result.rows) {
        const event = await pool.query(`
            SELECT id, title, date, location
            FROM events
            WHERE id = $1
        `, [booking.event_id]);
        bookingData.push({
          id: booking.id,
          event: event.rows[0],
          tickets_booked: booking.tickets_booked,
          total_price: booking.total_price,
          status: booking.status,
          created_at: booking.created_at
        });
      }
      return bookingData;
    };
    cancel_booking_db = async (id, attendee_id) => {
      if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
        throw new Error("Invalid Booking ID");
      }
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const booking = await client.query(`
            SELECT * FROM bookings
            WHERE id = $1
            FOR UPDATE
        `, [id]);
        if (booking.rows.length === 0) {
          throw new Error("Booking Not Found");
        }
        if (Number(booking.rows[0].attendee_id) !== Number(attendee_id)) {
          throw new Error("Forbidden");
        }
        if (booking.rows[0].status === "cancelled") {
          throw new Error("Already Cancelled");
        }
        const event = await client.query(`
            SELECT date FROM events
            WHERE id = $1
            FOR UPDATE
        `, [booking.rows[0].event_id]);
        if (event.rows.length === 0) {
          throw new Error("Event Not Found");
        }
        if (new Date(event.rows[0].date).getTime() <= Date.now()) {
          throw new Error("Event Already Started");
        }
        await client.query(`
            UPDATE events
            SET available_seats = available_seats + $1,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $2
        `, [
          booking.rows[0].tickets_booked,
          booking.rows[0].event_id
        ]);
        const result = await client.query(`
            UPDATE bookings
            SET status = $1,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $2
            RETURNING *
        `, ["cancelled", id]);
        await client.query("COMMIT");
        return result.rows[0];
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      } finally {
        client.release();
      }
    };
    booking_service = {
      create_booking,
      get_booking_data_db,
      cancel_booking_db
    };
  }
});

// src/modules/booking/booking.controller.ts
var create_booking2, get_booking_data, cancel_booking, booking_controller;
var init_booking_controller = __esm({
  "src/modules/booking/booking.controller.ts"() {
    "use strict";
    init_booking_service();
    init_sendresponse();
    create_booking2 = async (req, res) => {
      try {
        if (!req.user) {
          return sendresponse_default(res, {
            statuscode: 401,
            success: false,
            message: "Unauthorized User"
          });
        }
        const result = await booking_service.create_booking(
          req.body,
          req.user.id
        );
        return sendresponse_default(res, {
          statuscode: 201,
          success: true,
          message: result
        });
      } catch (error) {
        return sendresponse_default(error, {
          statuscode: 404,
          success: false,
          message: error.message,
          error
        });
      }
    };
    get_booking_data = async (req, res) => {
      try {
        if (!req.user) {
          return res.status(401).json({
            success: false,
            message: "Unauthorized User"
          });
        }
        const result = await booking_service.get_booking_data_db(
          req.user.id
        );
        return res.status(200).json({
          success: true,
          message: "Bookings retrieved successfully",
          data: result
        });
      } catch (error) {
        console.log(error);
        return res.status(500).json({
          success: false,
          message: "Something went wrong"
        });
      }
    };
    cancel_booking = async (req, res) => {
      try {
        if (!req.user) {
          return res.status(401).json({
            success: false,
            message: "Unauthorized User"
          });
        }
        const { id } = req.params;
        const result = await booking_service.cancel_booking_db(
          id,
          req.user.id
        );
        return res.status(200).json({
          success: true,
          message: "Booking cancelled successfully",
          data: result
        });
      } catch (error) {
        if (error.message === "Invalid Booking ID") {
          return sendresponse_default(error, {
            statuscode: 400,
            success: false,
            message: error.message
          });
        }
        if (error.message === "Event Already Started") {
          return sendresponse_default(error, {
            statuscode: 400,
            success: false,
            message: error.message
          });
        }
        if (error.message === "Booking Not Found") {
          return sendresponse_default(error, {
            statuscode: 404,
            success: false,
            message: error.message
          });
        }
        if (error.message === "Forbidden") {
          return sendresponse_default(res, {
            statuscode: 403,
            success: false,
            message: "You cannot cancel another user's booking"
          });
        }
        if (error.message === "Already Cancelled") {
          return res.status(409).json({
            success: false,
            message: error.message
          });
        }
      }
    };
    booking_controller = {
      create_booking: create_booking2,
      get_booking_data,
      cancel_booking
    };
  }
});

// src/modules/booking/booking.route.ts
import { Router as Router3 } from "express";
var router3, booking_router;
var init_booking_route = __esm({
  "src/modules/booking/booking.route.ts"() {
    "use strict";
    init_booking_controller();
    init_auth();
    router3 = Router3();
    router3.post("/bookings", auth_default("organizer", "attendee"), booking_controller.create_booking);
    router3.get("/bookings", auth_default("organizer", "attendee"), booking_controller.get_booking_data);
    router3.patch("/bookings/:id/cancel", auth_default("organizer", "attendee"), booking_controller.cancel_booking);
    booking_router = router3;
  }
});

// src/middleware/error.middleware.ts
var globalErrorHandler, error_middleware_default;
var init_error_middleware = __esm({
  "src/middleware/error.middleware.ts"() {
    "use strict";
    globalErrorHandler = (err, req, res, next) => {
      console.error(err.stack);
      res.status(500).json({
        success: false,
        message: err.message || "Internal Server Error"
      });
    };
    error_middleware_default = globalErrorHandler;
  }
});

// src/app.ts
import express from "express";
var app, app_default;
var init_app = __esm({
  "src/app.ts"() {
    "use strict";
    init_auth_route();
    init_event_route();
    init_logger();
    init_booking_route();
    init_error_middleware();
    app = express();
    app.use(logger);
    app.use(express.json());
    app.use(express.text());
    app.use(express.urlencoded({ extended: true }));
    app.use("/api/v1/auth", auth_router);
    app.use("/api/v1", event_route);
    app.use("/api/v1/", booking_router);
    app.get("/", (req, res) => {
      res.status(200).json({
        success: true,
        message: "Welcome to Event Management API",
        data: null
      });
    });
    app.use(error_middleware_default);
    app_default = app;
  }
});

// src/server.ts
var require_server = __commonJS({
  "src/server.ts"() {
    init_app();
    init_db();
    init_env();
    var main = () => {
      try {
        initDB();
        app_default.listen(env_default.port, () => {
          console.log(`Example app listening on port ${env_default.port}`);
        });
      } catch (error) {
      }
    };
    main();
  }
});
export default require_server();
//# sourceMappingURL=server.mjs.map