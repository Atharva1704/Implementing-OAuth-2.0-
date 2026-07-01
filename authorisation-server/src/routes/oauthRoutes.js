import express from "express";

import {
  registerClient,
  authorize,
  login,
  consent,
  getTokens,
} from "../controllers/oauthController.js";

const router = express.Router();

router.post("/client/register", registerClient);

router.get("/authorize", authorize);

router.post("/login", login);

router.post("/consent", consent);

router.post("/token", getTokens);

export default router;
