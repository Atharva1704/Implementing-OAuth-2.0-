import { Router } from "express";
import oauthController from "../controllers/OAuthController.js";

class OAuthRoutes {
  constructor() {
    this.router = Router();

    this.initializeRoutes();
  }

  initializeRoutes() {
    this.router.get("/", oauthController.getHome.bind(oauthController));
    this.router.get("/login", oauthController.login.bind(oauthController));
    this.router.get(
      "/callback",
      oauthController.callback.bind(oauthController)
    );
  }

  getRouter() {
    return this.router;
  }
}

export default new OAuthRoutes().getRouter();
