import jwt from "jsonwebtoken";
import { STATUS_CODES } from "../utils/statuscode.js";

const authenticateToken = (req, res, next) => {
    
  const token = req.cookies.token; 

  if (!token) {
      return res.status(STATUS_CODES.UNAUTHORIZED).json({ message: "Access token is missing" });
  }

  try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded; 
      next();
  } catch (error) {
      return res.status(STATUS_CODES.UNAUTHORIZED).json({ message: "Invalid access token" });
  }   
};

export default authenticateToken;