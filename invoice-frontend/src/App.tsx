import { useState, useRef } from "react";
import api from "./services/api";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

function App() {
  const invoiceRef = useRef<HTMLDivElement>(null);

  const [customer, setCustomer] = useState("");
  const [date, setDate] = useState("");
  const [items, setItems] = useState([
    { description: "", quantity: 1, price: 0 }
  ]);

  const addItem = () => {
    setItems([...items, { description: "", quantity: 1, price: 0 }]);
  };

  const updateItem = (index: number, field: string, value: any) => {
    const updated = [...items];
    updated[index] = { ...updated[index], [field]: value };
    setItems(updated);
  };

  const total = items.reduce(
    (sum, item) => sum + item.quantity * item.price,
    0
  );

  const saveInvoice = async () => {
    try {
      const response = await api.post("/invoice", {
        customer,
        date,
        items,
        total
      });

      console.log("Invoice saved:", response.data);
      alert("Invoice Saved Successfully!");
    } catch (error) {
      console.error("Error saving invoice:", error);
    }
  };

  const downloadPDF = () => {
  const pdf = new jsPDF();
  const invoiceNumber = `INV-${Date.now()}`;

  pdf.setFontSize(20);
  pdf.text("OnO Invoice Generator", 20, 20);

  pdf.setFontSize(12);
  pdf.text(`Invoice No: ${invoiceNumber}`, 140, 20);
  pdf.text(`Date: ${date}`, 140, 28);
  pdf.text(`Customer: ${customer}`, 140, 36);

  pdf.line(20, 45, 190, 45);

  let y = 55;

  items.forEach((item) => {
    pdf.text(item.description, 20, y);
    pdf.text(String(item.quantity), 110, y);
    pdf.text(`$${item.price}`, 130, y);
    pdf.text(`$${item.quantity * item.price}`, 160, y);
    y += 10;
  });

  y += 10;
  pdf.text(`Grand Total: $${total.toFixed(2)}`, 130, y);

  pdf.save("invoice.pdf");
};

  return (
    <div
      ref={invoiceRef}
      style={{ padding: "40px", maxWidth: "800px", margin: "auto" }}
    >
      <h1>Invoice Generator</h1>

      <input
        placeholder="Customer Name"
        value={customer}
        onChange={(e) => setCustomer(e.target.value)}
        style={{ display: "block", marginBottom: "10px" }}
      />

      <input
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        style={{ display: "block", marginBottom: "20px" }}
      />

      {items.map((item, index) => (
        <div key={index} style={{ marginBottom: "10px" }}>
          <input
            placeholder="Description"
            value={item.description}
            onChange={(e) =>
              updateItem(index, "description", e.target.value)
            }
          />
          <input
            type="number"
            value={item.quantity}
            onChange={(e) =>
              updateItem(index, "quantity", Number(e.target.value))
            }
            style={{ width: "80px", marginLeft: "10px" }}
          />
          <input
            type="number"
            value={item.price}
            onChange={(e) =>
              updateItem(index, "price", Number(e.target.value))
            }
            style={{ width: "100px", marginLeft: "10px" }}
          />
        </div>
      ))}

      <button onClick={addItem}>Add Item</button>

      <button onClick={saveInvoice} style={{ marginLeft: "10px" }}>
        Save Invoice
      </button>

      <button onClick={downloadPDF} style={{ marginLeft: "10px" }}>
        Download PDF
      </button>

      <h2>Total: ${total.toFixed(2)}</h2>
    </div>
  );
}

export default App;