import mongoose from "mongoose";

const authorizationCodeSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
    },

    clientId: {
      type: String,
      required: true,
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    redirectUri: String,

    scope: String,

    expiresAt: Date,

    used: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("AuthorizationCode", authorizationCodeSchema);
