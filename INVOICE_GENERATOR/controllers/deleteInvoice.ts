import { Request, Response } from "express";
import invoicesModel from "../models/invoices.model";

const deleteInvoice = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const deletedInvoice = await invoicesModel.findByIdAndDelete(id);

    res.status(200).json({
      message: "Invoice deleted successfully",
      deletedInvoice
    });
  } catch (error) {
    res.status(500).json({
      message: "Error deleting invoice",
      error
    });
  }
};

export default deleteInvoice;
