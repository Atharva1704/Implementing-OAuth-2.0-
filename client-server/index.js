import express from "express";
import dotenv from "dotenv";

import database from "./src/config/db.js";
import oauthRoutes from "./src/routes/OAuthRoutes.js";

dotenv.config();

const app = express();

app.use(express.static("public"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

await database.connect();

app.use("/", oauthRoutes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Client running on http://localhost:${PORT}`);
});
