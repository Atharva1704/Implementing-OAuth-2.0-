import jwt from "jsonwebtoken";

const verifyAccessToken = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Access token missing.",
      });
    }

    const accessToken = authHeader.split(" ")[1];
    console.log("accessToken:", accessToken);

    const decoded = jwt.verify(accessToken, process.env.JWT_SECRET);
    console.log("Decoded:", decoded);
    req.user = decoded;

    next();
  } catch (err) {
    return res.status(401).json({
      message: "Invalid or expired access token.",
    });
  }
};

export default verifyAccessToken;
