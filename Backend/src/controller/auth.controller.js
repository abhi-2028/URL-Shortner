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
        token,
    });
});
