import { BadRequestError } from "../utils/errorHandler.js";

const formatZodIssue = (issue) => issue?.message || "Invalid request input";

export const validateRequest = (schemas = {}) => (req, _res, next) => {
  try {
    if (schemas.params) {
      const result = schemas.params.safeParse(req.params);
      if (!result.success) {
        return next(new BadRequestError(formatZodIssue(result.error.issues[0])));
      }
      req.params = result.data;
    }

    if (schemas.query) {
      const result = schemas.query.safeParse(req.query);
      if (!result.success) {
        return next(new BadRequestError(formatZodIssue(result.error.issues[0])));
      }
      req.validatedQuery = result.data;
    }

    if (schemas.body) {
      const result = schemas.body.safeParse(req.body ?? {});
      if (!result.success) {
        return next(new BadRequestError(formatZodIssue(result.error.issues[0])));
      }
      req.body = result.data;
    }

    return next();
  } catch (error) {
    return next(error);
  }
};
