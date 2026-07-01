import express from "express";
import dotenv from "dotenv";

import connectDB from "./src/config/db.js";
import oauthRoutes from "./src/routes/oauthRoutes.js";

dotenv.config();

const app = express();

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

app.use(express.static("public"));

const PORT = process.env.PORT || 3001;

await connectDB();

app.get("/health", (req, res) => {
  res.json({
    message: "OAuth Authorization Server Running",
  });
});

app.use("/oauth", oauthRoutes);

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
