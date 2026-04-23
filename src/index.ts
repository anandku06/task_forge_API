import { Hono } from "hono";
import { initDatabase } from "./database/db";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { zValidator } from "@hono/zod-validator";
import { registerSchema } from "./schema/registerSchema";
import { loginUser, register } from "./controllers/auth";
import { loginSchema } from "./schema/loginSchema";
import { jwt } from "hono/jwt";
import { taskSchema } from "./schema/taskSchema";
import {
  createTask,
  deleteTask,
  getTaskById,
  getTasks,
  updateTask,
} from "./controllers/task";

const app = new Hono();
const db = initDatabase();

// Middleware, * means it will apply to all routes
app.use("*", cors());
app.use("*", logger());

const auth = jwt({
  secret: Bun.env.JWT_SECRET!,
  alg: "HS256",
});

app.get("/", (c) => {
  return c.text("Hello! Welcome to the Task CRUD API built with Bun and Hono.");
});

// Authentication routes
// validate incoming JSON data against the registerSchema before calling the register controller
app.post("/register", zValidator("json", registerSchema), (c) =>
  register(c, db),
);

app.post("/login", zValidator("json", loginSchema), (c) => loginUser(c, db));

// Protected routes (require authentication)
app.post("/create-task", auth, zValidator("json", taskSchema), (c) =>
  createTask(c, db),
);

app.get("/get-tasks", auth, (c) => getTasks(c, db));

app.get("/get-task/:id", auth, (c) => getTaskById(c, db));

app.put("/update-task/:id", auth, zValidator("json", taskSchema), (c) =>
  updateTask(c, db),
);

app.delete("/delete-task/:id", auth, (c) => deleteTask(c, db));

app.get("/db-test", (c) => {
  const result = db.query("SELECT sqlite_version()").get();

  return c.json({
    message: "Database connection successful!",
    sqlite_version: result,
  });
});

export default app;
