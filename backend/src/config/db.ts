import mongoose from "mongoose";
import { env } from "./env";

export const connectDB = async () => {
  const uri = env.mongoUri;
  if (!uri) {
    throw new Error("MONGO_URI not configured");
  }
  await mongoose.connect(uri, {
    // options left default for mongoose 6+
  });
  console.log("MongoDB connected");
};