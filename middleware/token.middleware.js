const jwt = require("jsonwebtoken");


//ตรวจสอบ token
const verifyToken = (req, res, next) => {
  try {
    const auth = req.headers.authorization;

    if (!auth) {
      return res.status(401).json({ message: "No token provided" });
    }

    if (!auth.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Invalid token format" });
    }
    const token = auth.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = decoded;
    console.log("DECODED:", decoded);

    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

//เช็คสิทธ์ว่า เป็น admin รึปล่าว 
const isAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ message: "Admin only" });
  }
  next();
};

// export 
module.exports = {
  verifyToken,
  isAdmin
};
