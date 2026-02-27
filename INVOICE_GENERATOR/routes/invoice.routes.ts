import express from "express";
import authMiddleware from "../middleware/auth.middleware";
import addInvoice from "../controllers/addInvoice";
import getInvoices from "../controllers/getInvoices";
import deleteInvoice from "../controllers/deleteInvoice";

const router = express.Router();

// All invoice routes are protected — must be logged in
router.use(authMiddleware);

router.get("/", getInvoices);
router.post("/", addInvoice);
router.delete("/:id", deleteInvoice);

export default router;