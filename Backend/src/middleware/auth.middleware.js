import { findUserById } from "../dao/user.dao.js";
import { verifyToken } from "../utils/helper.js";
import jsonwebtoken from "jsonwebtoken";

export const authMiddleware = async (req, res, next) => {
    const token = req.cookies?.accessToken;
    if (!token) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    let decoded;
    try {
        decoded = verifyToken(token);
    } catch (error) {
        if (error instanceof jsonwebtoken.JsonWebTokenError) {
            return res.status(401).json({ message: "Unauthorized" });
        }
        return next(error);
    }

    let user;
    try {
        user = await findUserById(decoded);
    } catch (error) {
        return next(error);
    }

    if (!user) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    req.user = user;
    return next();
}