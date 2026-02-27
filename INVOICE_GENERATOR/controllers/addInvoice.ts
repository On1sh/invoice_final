import { Request, Response } from "express";
import invoicesModel from "../models/invoices.model";

const addInvoice = async (req: Request, res: Response) => {
  try {
    const { customer_name, invoice_date, items, total } = req.body;

    if (!customer_name) return res.status(400).json({ error: "Customer name is required" });
    if (!invoice_date) return res.status(400).json({ error: "Invoice date is required" });
    if (!items || items.length === 0) return res.status(400).json({ error: "Items are required" });

    await invoicesModel.create({
      customer_name,
      invoice_date,
      items,
      total,
      user_id: (req as any).userId,
    });

    res.status(201).json({ status: "success", message: "Invoice created successfully" });
  } catch (error) {
    res.status(500).json({ error: "Error creating invoice" });
  }
};

export default addInvoice;