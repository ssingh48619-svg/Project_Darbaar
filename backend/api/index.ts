import dotenv from "dotenv";
dotenv.config();

import { getDefaultApp } from "../src/app";
import { connectDatabase } from "../src/config/database";
import { configureCloudinary } from "../src/config/cloudinary";

configureCloudinary();

export default async function handler(req: any, res: any) {
  const app = getDefaultApp();
  await connectDatabase(process.env.MONGODB_URI);
  return app(req, res);
}
