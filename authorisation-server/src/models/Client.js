import mongoose from "mongoose";

const clientSchema = new mongoose.Schema(
  {
    appName: {
      type: String,
      required: true,
      unique: true,
    },

    clientId: {
      type: String,
      required: true,
      unique: true,
    },

    clientSecretHash: {
      type: String,
      required: true,
    },

    redirectUri: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Client", clientSchema);
