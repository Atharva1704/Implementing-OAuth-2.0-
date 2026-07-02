import logger from "../config/logger.js";

class ResourceController {
  getUsers(req, res) {
    logger.info({
      event: "RESOURCE_ACCESS",
      resource: "users",
      userId: req?.user?.userId || "testing",
      clientId: req?.user?.clientId || "testing-client",
      scopes: req?.user?.scope || "testing-scope",
      message: "Users resource accessed successfully.",
    });

    return res.json([
      {
        id: 1,
        name: "Atharva",
      },
      {
        id: 2,
        name: "John",
      },
    ]);
  }

  getPosts(req, res) {
    logger.info({
      event: "RESOURCE_ACCESS",
      resource: "posts",
      userId: req?.user?.userId || "testing",
      clientId: req?.user?.clientId || "testing-client",
      scopes: req?.user?.scope || "testing-scope",
      message: "Posts resource accessed successfully.",
    });

    return res.json([
      {
        id: 101,
        title: "OAuth Explained",
      },
      {
        id: 102,
        title: "JWT Basics",
      },
    ]);
  }
}

export default new ResourceController();
