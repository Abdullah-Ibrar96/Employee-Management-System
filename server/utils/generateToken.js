import jwt from "jsonwebtoken";

/**
 * Signs a JWT for a given user id and sends it as an httpOnly cookie.
 * httpOnly cookies can't be read by client-side JS, which protects
 * the token from XSS-based theft (better than localStorage for session use).
 */
const generateTokenAndSetCookie = (res, userId) => {
  const token = jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1d",
  });

  const cookieExpiresDays = Number(process.env.COOKIE_EXPIRES_DAYS) || 1;

  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production", // HTTPS only in prod
    sameSite: "lax",
    maxAge: cookieExpiresDays * 24 * 60 * 60 * 1000,
  });

  return token;
};

export default generateTokenAndSetCookie;
