import { Request, Response } from "express";
import invoicesModel from "../models/invoices.model";

const getInvoices = async (req: Request, res: Response) => {
  try {
    const data = await invoicesModel
      .find({ user_id: (req as any).userId })
      .sort({ createdAt: -1 });

    res.status(200).json({ status: "success", data });
  } catch (error) {
    res.status(500).json({ error: "Error fetching invoices" });
  }
};

export default getInvoices;