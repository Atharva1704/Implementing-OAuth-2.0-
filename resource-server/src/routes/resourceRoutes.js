import { Router } from "express";

import verifyAccessToken from "../middlewares/verifyAccessToken.js";
import requireScope from "../middlewares/requireScope.js";
import rateLimiter from "../middlewares/rateLimiter.js";

import resourceController from "../controllers/resourceController.js";

class ResourceRoutes {
  constructor() {
    this.router = Router();
    this.initializeRoutes();
  }

  initializeRoutes() {
    this.router.get(
      "/users",
      verifyAccessToken,
      rateLimiter,
      requireScope("user:r"),
      resourceController.getUsers.bind(resourceController)
    );

    this.router.get(
      "/posts",
      verifyAccessToken,
      rateLimiter,
      requireScope("post:r"),
      resourceController.getUsers.bind(resourceController)
    );
  }

  getRouter() {
    return this.router;
  }
}

export default new ResourceRoutes().getRouter();
