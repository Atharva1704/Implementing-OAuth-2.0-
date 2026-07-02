import path from "path";
import { fileURLToPath } from "url";
import crypto from "crypto";
import OAuthSession from "../models/OAuthSession.js";
import axios from "axios";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class OAuthController {
  getHome(req, res) {
    return res.sendFile(path.join(__dirname, "../../public/index.html"));
  }
  async login(req, res) {
    console.log("Login request recieved");
    const state = crypto.randomBytes(32).toString("hex");

    await OAuthSession.create({
      state,
    });

    const scopes = "user:r post:r";

    const redirectUrl =
      `${process.env.AUTH_SERVER}/oauth/authorize` +
      `?response_type=code` +
      `&client_id=${process.env.CLIENT_ID}` +
      `&redirect_uri=${encodeURIComponent(process.env.REDIRECT_URI)}` +
      `&scope=${encodeURIComponent(scopes)}` +
      `&state=${state}`;

    return res.redirect(redirectUrl);
  }

  async callback(req, res) {
    console.log("Callback Request Recieved");
    try {
      const { code, state } = req.query;

      if (!code || !state) {
        return res.status(400).json({
          message: "Missing code or state.",
        });
      }

      const session = await OAuthSession.findOne({ state });

      if (!session) {
        return res.status(400).json({
          message: "Invalid state.",
        });
      }

      const tokenResponse = await axios.post(
        `${process.env.AUTH_SERVER}/oauth/token`,
        {
          code,
          client_id: process.env.CLIENT_ID,
          client_secret: process.env.CLIENT_SECRET,
          redirect_uri: process.env.REDIRECT_URI,
        }
      );

      console.log("Auth Server Res:", tokenResponse.data);
      const { access_token, refresh_token } = tokenResponse.data;

      session.accessToken = access_token;
      session.refreshToken = refresh_token;
      session.authenticated = true;

      await session.save();

      // Call the Resource Server
      const resourceResponse = await axios.get(
        `${process.env.RESOURCE_SERVER}/api/users`,
        {
          headers: {
            Authorization: `Bearer ${access_token}`,
          },
        }
      );

      return res.status(200).json({
        message: "OAuth Flow Completed Successfully",
        access_token: access_token,
        refresh_token: refresh_token,
        data: resourceResponse.data,
      });
    } catch (err) {
      console.error(err.response?.data || err.message);

      return res.status(500).json({
        message: "OAuth callback failed.",
      });
    }
  }
}

export default new OAuthController();
