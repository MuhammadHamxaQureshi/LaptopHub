export function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: { message: "Authentication required" } });
    }

    if (!allowedRoles.includes(req.user.accountType)) {
      return res.status(403).json({ error: { message: "You do not have permission to perform this action" } });
    }

    return next();
  };
}
