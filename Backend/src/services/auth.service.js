import { findUserByEmail, createUser } from "../dao/user.dao.js";
import { ConflictError, UnauthorizedError } from "../utils/errorHandler.js";
import { signToken } from "../utils/helper.js";
import { hashPassword, comparePassword } from "../utils/password.js";

export const registerUserService = async (name, email, password) => {
    const user = await findUserByEmail(email);
    if (user) {
        throw new ConflictError("User already exists");
    }
    const hashedPassword = await hashPassword(password);
    const newUser = await createUser(name, email, hashedPassword);
    const token = signToken({ id: newUser._id, email: newUser.email });
    return { token, user: newUser };
};

export const loginUserService = async (email, password) => {
    const user = await findUserByEmail(email);
    if (!user) {
        throw new UnauthorizedError("Invalid credentials");
    }
    const isPasswordValid = await comparePassword(password, user.password);
    if (!isPasswordValid) {
        throw new UnauthorizedError("Invalid credentials");
    }
    const token = signToken({ id: user._id, email: user.email });
    return { token, user };
};
