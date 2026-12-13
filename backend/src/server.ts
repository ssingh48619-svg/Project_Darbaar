import dotenv from "dotenv";
dotenv.config();

import { createApp } from "./app";
import { connectDatabase } from "./config/database";
import { configureCloudinary } from "./config/cloudinary";

const PORT = process.env.PORT || 5000;

async function bootstrap() {
  const app = createApp();

  configureCloudinary();

  if (process.env.MONGODB_URI) {
    await connectDatabase(process.env.MONGODB_URI);
  } else {
    console.warn("[RAVO] MONGODB_URI not set. Running without active database connection.");
  }

  app.listen(PORT, () => {
    console.log(`[RAVO] Core API Service listening on port ${PORT}`);
    console.log(`[RAVO] Brand: RAVO — Where Heritage Meets Rarity`);
  });
}

bootstrap();
