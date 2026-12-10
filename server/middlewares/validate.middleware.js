import { sendError } from "../utils/response.js";

export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const firstMsg = result.error.issues?.[0]?.message || "Validation failed";
    return sendError(res, 400, firstMsg, result.error.issues);
  }
  req.validatedBody = result.data;
  next();
};
