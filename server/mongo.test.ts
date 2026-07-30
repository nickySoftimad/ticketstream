import { describe, it, expect, afterAll } from "vitest";
import mongoose from "mongoose";

describe("MongoDB Atlas connection", () => {
  afterAll(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  });

  it("should connect to MongoDB Atlas using MONGODB_URI", async () => {
    let uri = process.env.MONGODB_URI;
    expect(uri, "MONGODB_URI must be set").toBeTruthy();

    // Strip retryWrites param which causes parse errors in some driver versions
    uri = uri!.replace(/[?&]retryWrites=[^&]*/g, "").replace(/\?$/, "");

    await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
    expect(mongoose.connection.readyState).toBe(1); // 1 = connected
  }, 15000);
});
