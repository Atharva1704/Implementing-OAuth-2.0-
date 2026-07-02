import path from "path";
import bcrypt from "bcrypt";
import { randomUUID } from "crypto";
import { nanoid } from "nanoid";
import { fileURLToPath } from "url";

import Client from "../models/Client.js";
import User from "../models/User.js";
import AuthorisationCode from "../models/AuthorisationCode.js";
import { getExpiryInMilliseconds } from "../utils/token.js";
import RefreshToken from "../models/RefreshToken.js";
import jwt from "jsonwebtoken";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const registerClient = async (req, res) => {
  try {
    const { appName, redirectUri } = req.body;

    if (!appName || !redirectUri) {
      return res.status(400).json({
        message: "appName and redirectUri are required",
      });
    }

    // Check if an existing client of the same name exists
    const existingClient = await Client.findOne({ appName });

    if (existingClient) {
      return res.status(409).json({
        message: "Application name already exists.",
      });
    }

    const clientId = randomUUID();

    const clientSecret = nanoid(48);

    const clientSecretHash = await bcrypt.hash(clientSecret, 10);

    const client = await Client.create({
      appName,
      redirectUri,
      clientId,
      clientSecretHash,
    });

    return res.status(201).json({
      clientId: client.clientId,
      clientSecret,
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

export const authorize = async (req, res) => {
  try {
    const { client_id, redirect_uri, response_type } = req.query;

    if (!client_id || !redirect_uri || !response_type) {
      return res.status(400).json({
        message: "Missing query parameters",
      });
    }

    if (response_type !== "code") {
      return res.status(400).json({
        message: "Invalid response type",
      });
    }

    const client = await Client.findOne({
      clientId: client_id,
    });

    if (!client) {
      return res.status(404).json({
        message: "Client not found",
      });
    }
    console.log("2 redirect uris are:", client.redirectUri, redirect_uri);
    if (client.redirectUri !== redirect_uri) {
      return res.status(400).json({
        message: "Redirect URI mismatch",
      });
    }

    return res.sendFile(path.join(__dirname, "../../public/login.html"));
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

export const login = async (req, res) => {
  try {
    const { username, password, client_id, redirect_uri, scope, state } =
      req.body;

    const user = await User.findOne({ username });

    if (!user) {
      return res.status(401).json({
        message: "Invalid credentials",
      });
    }

    const validPassword = await bcrypt.compare(password, user.password);

    if (!validPassword) {
      return res.status(401).json({
        message: "Invalid credentials",
      });
    }

    return res.redirect(
      `/consent.html?client_id=${encodeURIComponent(client_id)}
            &redirect_uri=${encodeURIComponent(redirect_uri)}
            &scope=${encodeURIComponent(scope)}
            &state=${encodeURIComponent(state)}
            &user_id=${user._id}`.replace(/\s+/g, "")
    );
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

export const consent = async (req, res) => {
  try {
    const { decision, client_id, redirect_uri, scope, state, user_id } =
      req.body;

    if (decision === "deny") {
      return res.redirect(
        `${redirect_uri}?error=access_denied&state=${encodeURIComponent(state)}`
      );
    }

    const code = nanoid(40);

    const expiresAt = new Date(Date.now() + 60 * 1000);

    await AuthorisationCode.create({
      code,

      clientId: client_id,

      userId: user_id,

      redirectUri: redirect_uri,

      // scope, For now the value is hardcoded
      scope: "user:r post:r profile:r",

      expiresAt,

      used: false,
    });

    return res.redirect(
      `${redirect_uri}?code=${encodeURIComponent(
        code
      )}&state=${encodeURIComponent(state)}`
    );
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

export const getTokens = async (req, res) => {
  try {
    const { client_id, client_secret, code, redirect_uri } = req.body;

    if (!client_id || !client_secret || !code || !redirect_uri) {
      return res.status(400).json({
        message: "Missing required fields.",
      });
    }

    // Verify Client
    const client = await Client.findOne({
      clientId: client_id,
    });

    if (!client) {
      return res.status(401).json({
        message: "Invalid client.",
      });
    }

    // Verify Client Secret
    const validSecret = await bcrypt.compare(
      client_secret,
      client.clientSecretHash
    );

    if (!validSecret) {
      return res.status(401).json({
        message: "Invalid client credentials.",
      });
    }

    // Verify Authorization Code
    const authCode = await AuthorisationCode.findOne({
      code,
    });

    if (!authCode) {
      return res.status(400).json({
        message: "Invalid authorization code.",
      });
    }

    if (authCode.used) {
      return res.status(400).json({
        message: "Authorization code already used.",
      });
    }

    if (authCode.expiresAt < new Date()) {
      return res.status(400).json({
        message: "Authorization code expired.",
      });
    }

    if (authCode.clientId !== client_id) {
      return res.status(400).json({
        message: "Authorization code does not belong to this client.",
      });
    }

    if (authCode.redirectUri !== redirect_uri) {
      return res.status(400).json({
        message: "Redirect URI mismatch.",
      });
    }

    // Mark code as used
    authCode.used = true;
    await authCode.save();

    // Generate Access Token
    const accessToken = jwt.sign(
      {
        userId: authCode.userId,
        clientId: client_id,
        scope: authCode.scope,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.ACCESS_TOKEN_EXPIRY,
      }
    );

    // Generate Refresh Token
    const refreshToken = nanoid(64);

    const refreshTokenExpiry = getExpiryInMilliseconds(
      process.env.REFRESH_TOKEN_EXPIRY
    );

    await RefreshToken.create({
      token: refreshToken,
      clientId: client_id,
      userId: authCode.userId,
      expiresAt: new Date(Date.now() + refreshTokenExpiry),
    });

    return res.status(200).json({
      access_token: accessToken,
      refresh_token: refreshToken,
      token_type: "Bearer",
      expires_in: 900,
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};
