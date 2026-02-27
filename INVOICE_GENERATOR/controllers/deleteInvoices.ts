import { Request, Response } from "express";
import invoicesModel from "../models/invoices.model";

const deleteInvoice = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const invoice = await invoicesModel.findOne({
      _id: id,
      user_id: (req as any).userId,
    });

    if (!invoice) {
      return res.status(404).json({ error: "Invoice not found" });
    }

    await invoicesModel.findByIdAndDelete(id);
    res.status(200).json({ status: "success", message: "Invoice deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Error deleting invoice" });
  }
};

export default deleteInvoice;