import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import dns from "node:dns/promises";
import cors from "cors";
import authRoutes from "./routes/auth.routes";
import invoiceRoutes from "./routes/invoice.routes";

dns.setServers(["1.1.1.1"]);

dotenv.config();

const app = express();

app.use(cors({
  origin: "http://localhost:5173",
  methods: ["GET", "POST", "DELETE"],
  credentials: true,
}));

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Invoice API Running");
});

// Auth routes — login & register
app.use("/user", authRoutes);

// Invoice routes — protected by auth
app.use("/invoices", invoiceRoutes);

mongoose
  .connect(process.env.MONGO_URL as string)
  .then(() => {
    console.log("Database connected successfully");
  })
  .catch((error) => {
    console.log("Database connection failed", error);
  });

app.listen(process.env.PORT || 8000, () => {
  console.log(`Server running on port ${process.env.PORT || 8000}`);
});
