import type { Context } from "hono";
import { Database } from "bun:sqlite";
import { User } from "../types";
import { password as bunPassword } from "bun";
import { sign } from "hono/jwt";

export async function register(c: Context, db: Database) {
  const { username, password, role = "user" } = await c.req.json();

  if (!username || !password) {
    return c.json({ error: "Username and password are required." }, 400);
  }

  if (role !== "admin" && role !== "user") {
    return c.json({ error: "Invalid role. Must be 'admin' or 'user'." }, 400);
  }

  try {
    const existingUser = db
      .query("SELECT * FROM users WHERE username = ?")
      .get(username) as User | undefined;

    if (existingUser) {
      return c.json({ error: "Username already exists." }, 400);
    }

    // hash the password before storing it in the database
    const hashedPassword = await bunPassword.hash(password);

    db.run(`INSERT INTO users (username, password, role) VALUES (?, ?, ?)`, [
      username,
      hashedPassword,
      role,
    ]);

    return c.json({ message: "User registered successfully." }, 201);
  } catch (error) {
    return c.json(
      { error: "An error occurred while registering the user." },
      500,
    );
  }
}

export async function loginUser(c: Context, db: Database) {
  const { username, password } = await c.req.json();

  if (!username || !password) {
    return c.json({ error: "Username and password are required." }, 400);
  }

  try {
    const user = db
      .query("SELECT * FROM users WHERE username = ?")
      .get(username) as User | undefined;

    if (!user) {
      return c.json({ error: "Invalid username or password." }, 401);
    }

    // verify the provided password against the stored hashed password
    const isPasswordValid = await bunPassword.verify(password, user.password);

    if (!isPasswordValid) {
      return c.json({ error: "Invalid username or password." }, 401);
    }

    const token = await sign(
      {
        userId: user.id,
        role: user.role,
      },
      Bun.env.JWT_SECRET as string,
    );

    return c.json({ token });
  } catch (error) {
    return c.json(
      { error: "An error occurred while logging in the user." },
      500,
    );
  }
}
