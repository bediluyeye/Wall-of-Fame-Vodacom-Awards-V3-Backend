import { Router } from "express";
import passport from "passport";

const router = Router();

router.post("/login", (req, res, next) => {
  passport.authenticate("local", (error: Error | null, user: Express.User | false, info?: { message?: string }) => {
    if (error) {
      return next(error);
    }

    if (!user) {
      return res.status(401).json({ message: info?.message ?? "Invalid credentials" });
    }

    req.logIn(user, (loginError) => {
      if (loginError) {
        return next(loginError);
      }

      return res.json({ user });
    });
  })(req, res, next);
});

router.post("/logout", (req, res, next) => {
  req.logout((error) => {
    if (error) {
      return next(error);
    }

    req.session.destroy(() => {
      res.clearCookie("connect.sid");
      res.json({ ok: true });
    });
  });
});

router.get("/me", (req, res) => {
  res.json({ user: req.user ?? null });
});

export default router;
