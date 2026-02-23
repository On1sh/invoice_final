import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import dns from "node:dns/promises";
import addInvoice from "./controllers/addInvoice";
import getAllInvoice from "./controllers/getAllInvoice";
import deleteInvoice from "./controllers/deleteInvoice";
import cors from "cors";

dns.setServers(["1.1.1.1"]);

dotenv.config();

const app = express();

/* ✅ Enable CORS FIRST */
app.use(cors({
  origin: "http://localhost:5173",
  methods: ["GET", "POST", "DELETE"],
  credentials: true
}));

/* ✅ Parse JSON */
app.use(express.json());

/* ✅ Test route */
app.get("/", (req, res) => {
  res.send("Invoice API Running");
});

/* ✅ Routes */
app.post("/invoice", addInvoice);
app.get("/invoice", getAllInvoice);
app.delete("/invoice/:id", deleteInvoice);

/* ✅ Database connection */
mongoose
  .connect(process.env.MONGO_URL as string)
  .then(() => {
    console.log("Database connected successfully");
  })
  .catch((error) => {
    console.log("Database connection failed", error);
  });

/* ✅ Start server */
app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});