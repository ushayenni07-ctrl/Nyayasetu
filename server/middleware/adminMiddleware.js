import jwt from "jsonwebtoken";

export function adminMiddleware(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const [scheme, token] = header.split(" ");

    if (scheme !== "Bearer" || !token) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({ error: "JWT_SECRET not configured" });
    }

    const decoded = jwt.verify(token, secret);

    req.user = {
      userId: decoded.userId,
      role: decoded.role,
      name: decoded.name,
      email: decoded.email,
    };

    if (req.user.role !== "Admin") {
      return res.status(403).json({ error: "Forbidden" });
    }

    return next();
  } catch (err) {
    return res.status(401).json({ error: "Unauthorized" });
  }
}

