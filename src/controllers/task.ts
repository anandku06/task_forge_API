import type { Context } from "hono";
import { Database } from "bun:sqlite";
import { JwtPayload, Task } from "../types";

export async function createTask(c: Context, db: Database) {
  const payload = c.get("jwtPayload") as JwtPayload;

  const { title, description } = await c.req.json();

//   if (payload.role !== "admin") {
//     return c.json(
//       { error: "Unauthorized! Only admins can create tasks." },
//       403,
//     );
//   }

  try {
    const result = db
      .query(`INSERT INTO tasks (user_id, title, description) VALUES (?, ?, ?)`)
      .get(payload.userId, title, description) as Task;

    return c.json(
      { message: "Task created successfully!", taskId: result },
      201,
    );
  } catch (error) {
    return c.json({ error: "An error occurred while creating the task." }, 500);
  }
}

export async function getTasks(c: Context, db: Database) {
  const payload = c.get("jwtPayload") as JwtPayload;

  try {
    if (payload.role === "admin") {
      const tasks = db.query(`SELECT * FROM tasks`).all() as Task[];
      return c.json({ tasks }, 200);
    } else {
      return c.json(
        { error: "Unauthorized! Only admins can view all tasks." },
        403,
      );
    }
  } catch (error) {
    return c.json({ error: "An error occurred while fetching tasks." }, 500);
  }
}

export async function getTaskById(c: Context, db: Database) {
  const payload = c.get("jwtPayload") as JwtPayload;

  // Get the task ID from the URL parameters, converting it to a number
  const taskId = Number(c.req.param("id"));

  try {
    const task = db
      .query(`SELECT * FROM tasks WHERE id = ? AND user_id = ?`)
      .get(taskId, payload.userId) as Task | undefined;

    if (!task) {
      return c.json({ error: "Task not found." }, 404);
    }

    return c.json({ task }, 200);
  } catch (error) {
    return c.json({ error: "An error occurred while fetching the task." }, 500);
  }
}

export async function updateTask(c: Context, db: Database) {
  const payload = c.get("jwtPayload") as JwtPayload;

  // Get the task ID from the URL parameters, converting it to a number
  const taskId = Number(c.req.param("id"));

  const { title, description } = await c.req.json();

  try {
    const task = db
      .query(`SELECT * FROM tasks WHERE id = ? AND user_id = ?`)
      .get(taskId, payload.userId) as Task | undefined;

    if (!task) {
      return c.json({ error: "Task not found." }, 404);
    }

    db.run(
      `UPDATE tasks SET title = ?, description = ? WHERE id = ? AND user_id = ?`,
      [
        title || task.title,
        description || task.description,
        taskId,
        payload.userId,
      ],
    );
    return c.json({ message: "Task updated successfully!" }, 200);
  } catch (error) {
    return c.json({ error: "An error occurred while updating the task." }, 500);
  }
}

export async function deleteTask(c: Context, db: Database) {
  const payload = c.get("jwtPayload") as JwtPayload;

  // Get the task ID from the URL parameters, converting it to a number
  const taskId = Number(c.req.param("id"));

  try {
    const task = db
      .query(`SELECT * FROM tasks WHERE id = ? AND user_id = ?`)
      .get(taskId, payload.userId) as Task | undefined;

    if (!task) {
      return c.json({ error: "Task not found." }, 404);
    }

    db.run(`DELETE FROM tasks WHERE id = ? AND user_id = ?`, [
      taskId,
      payload.userId,
    ]);
    return c.json({ message: "Task deleted successfully!" }, 200);
  } catch (error) {
    return c.json({ error: "An error occurred while deleting the task." }, 500);
  }
}
