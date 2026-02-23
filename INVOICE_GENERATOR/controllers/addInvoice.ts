import { Request, Response } from "express";
import invoicesModel from "../models/invoices.model";

const addInvoice = async (req: Request, res: Response) => {
  try {
    const { customer, date, items, total } = req.body;

    const invoice = await invoicesModel.create({
      customer,
      date,
      items,
      total
    });

    res.status(201).json({
      message: "Invoice created successfully",
      invoice
    });
  } catch (error) {
    res.status(500).json({
      message: "Error creating invoice",
      error
    });
  }
};

export default addInvoice;