import bcrypt from "bcryptjs";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { publicUser, users } from "./data.js";

passport.use(
  new LocalStrategy(
    {
      usernameField: "email",
      passwordField: "password"
    },
    (email, password, done) => {
      const user = users.find((item) => item.email.toLowerCase() === email.toLowerCase());

      if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
        return done(null, false, { message: "Invalid email or password" });
      }

      return done(null, publicUser(user));
    }
  )
);

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser((id: string, done) => {
  const user = users.find((item) => item.id === id);

  if (!user) {
    return done(null, false);
  }

  return done(null, publicUser(user));
});

export default passport;
