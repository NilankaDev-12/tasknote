import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import connectDB from "./config/connectDB.js";
import { redisClient, connectRedis } from "./config/connectRedis.js";
import v1Routes from "./routes/v1/index.js";
import dotenv from "dotenv";


dotenv.config();

const app = express();

//Middleware
app.use(express.json());
app.use(cookieParser());
app.use(cors(
  {
    origin: process.env.CORS_ORIGIN || "*",
    credentials: true,
  }
));

//Routes
app.use("/api/v1", v1Routes);

//Start the server

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    await connectRedis();
    
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1); 
  }
};

startServer();