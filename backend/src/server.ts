import "dotenv/config";
import cors from "cors";
import express from "express";
import session from "express-session";
import morgan from "morgan";
import passport from "./passport.js";
import authRoutes from "./routes/auth.js";
import electionRoutes from "./routes/elections.js";
import employeeRoutes from "./routes/employees.js";
import nominationRoutes from "./routes/nominations.js";

const app = express();
const port = Number(process.env.PORT ?? 4000);
const frontendUrl = process.env.FRONTEND_URL ?? "http://localhost:3000";

app.use(
  cors({
    origin: frontendUrl,
    credentials: true
  })
);
app.use(express.json());
app.use(morgan("dev"));
app.use(
  session({
    secret: process.env.SESSION_SECRET ?? "wall-of-fame-dev-secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
      maxAge: 1000 * 60 * 60 * 8
    }
  })
);
app.use(passport.initialize());
app.use(passport.session());

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "wall-of-fame-api" });
});

app.use("/api/auth", authRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/nominations", nominationRoutes);
app.use("/api/elections", electionRoutes);

app.use((error: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  res.status(500).json({ message: error.message || "Unexpected server error" });
});

app.listen(port, () => {
  console.log(`Wall of Fame API running on http://localhost:${port}`);
});
