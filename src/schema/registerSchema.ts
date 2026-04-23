import { z } from "zod";

// input validation schema for user registration
export const registerSchema = z.object({
  username: z.string().min(3).max(20),
  password: z.string().min(6).max(100),
  role: z.enum(["admin", "user"]).optional(),
});
