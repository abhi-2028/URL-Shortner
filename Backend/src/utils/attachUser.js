import jsonwebtoken from "jsonwebtoken";
import { findUserById } from "../dao/user.dao.js";
import { verifyToken } from "./helper.js";

export const attachUser = async (req, res, next) => {
  const token = req.cookies?.accessToken;
  if (!token) return next();

  try {
    const decoded = verifyToken(token);
    const user = await findUserById(decoded);
    if (user) {
      req.user = user;
    }
    next();
  } catch (error) {
    if (!(error instanceof jsonwebtoken.JsonWebTokenError)) {
      console.error("Error verifying token:", error);
    }
    next();
  }
};
