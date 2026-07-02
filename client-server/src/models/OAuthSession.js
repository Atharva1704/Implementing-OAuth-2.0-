import mongoose from "mongoose";

const oauthSessionSchema = new mongoose.Schema(
  {
    state: {
      type: String,
      required: true,
      unique: true,
    },

    accessToken: {
      type: String,
      default: null,
    },

    refreshToken: {
      type: String,
      default: null,
    },

    authenticated: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("OAuthSession", oauthSessionSchema);
