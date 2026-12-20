import wrapAsync from "../utils/tryCatchWrapper.js";
import { registerUserService, loginUserService } from "../services/auth.service.js";
import { cookieOptions } from "../config/config.js";

const formatAuthUser = (user) => ({
    id: user._id,
    name: user.name,
    email: user.email,
});

export const registerUser = wrapAsync(async (req, res) => {
    const { name, email, password } = req.body;
    const { token, user } = await registerUserService(name, email, password);

    req.user = user;
    res.cookie("accessToken", token, cookieOptions);
    res.status(201).json({
        message: "User registered successfully",
        user: formatAuthUser(user),
    });
});

export const loginUser = wrapAsync(async (req, res) => {
    const { email, password } = req.body;
    const { token, user } = await loginUserService(email, password);

    req.user = user;
    res.cookie("accessToken", token, cookieOptions);
    res.status(200).json({
        message: "User logged in successfully",
        user: formatAuthUser(user),
    });
});

export const logoutUser = wrapAsync(async (_req, res) => {
    const { maxAge: _maxAge, ...clearOptions } = cookieOptions;
    res.clearCookie("accessToken", clearOptions);
    res.status(200).json({ message: "User logged out successfully" });
});

export const getCurrentUser = wrapAsync(async (req, res) => {
    if (!req.user) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    res.status(200).json({
        message: "Current user fetched successfully",
        user: formatAuthUser(req.user),
    });
});
