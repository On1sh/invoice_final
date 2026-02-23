import { Request, Response } from "express";
import invoicesModel from "../models/invoices.model";

const getAllInvoice = async (req: Request, res: Response) => {
  try {
    const invoices = await invoicesModel.find();

    res.status(200).json({
      message: "Invoices fetched successfully",
      invoices
    });
  } catch (error) {
    res.status(500).json({
      message: "Error fetching invoices",
      error
    });
  }
};

export default getAllInvoice;
