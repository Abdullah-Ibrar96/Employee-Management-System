/**
 * Role-Based Access Control middleware.
 * Usage: router.get("/admin", protect, authorize("admin"), handler)
 * Must run AFTER `protect` since it relies on req.user.
 */
export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Not authorized" });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Access denied. Requires role: ${allowedRoles.join(" or ")}`,
      });
    }

    next();
  };
};
