import express from "express";
import dotenv from "dotenv";
import resourceRoutes from "./src/routes/resourceRoutes.js";
dotenv.config();

import httpLogger from "./src/middlewares/httpLogger.js";

const app = express();

app.use(express.json());

app.use(httpLogger);

const PORT = process.env.PORT || 3002;

app.get("/health", (req, res) => {
  res.json({
    message: "OAuth Resource Server Running",
  });
});

app.use("/api", resourceRoutes);

app.listen(PORT, () => {
  console.log(`🚀 Resource Server running on http://localhost:${PORT}`);
});
