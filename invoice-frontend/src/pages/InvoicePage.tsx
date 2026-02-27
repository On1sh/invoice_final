import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import type { CSSProperties } from "react";
import api from "../services/api";

interface Item {
  item_name: string;
  quantity: number;
  price: number;
}

export default function AddInvoice() {
  const navigate = useNavigate();
  const [customerName, setCustomerName] = useState("");
  const [invoiceDate, setInvoiceDate] = useState("");
  const [items, setItems] = useState<Item[]>([
    { item_name: "", quantity: 1, price: 0 },
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ✅ Auth guard
  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    if (!token) navigate("/login");
  }, []);

  const addItem = () => {
    setItems([...items, { item_name: "", quantity: 1, price: 0 }]);
  };

  const removeItem = (index: number) => {
    if (items.length === 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

  const updateItem = (index: number, field: keyof Item, value: string | number) => {
    const updated = [...items];
    updated[index] = { ...updated[index], [field]: value };
    setItems(updated);
  };

  const total = items.reduce((sum, item) => sum + item.quantity * item.price, 0);

  const handleSave = async () => {
    setError("");
    if (!customerName) { setError("Customer name is required"); return; }
    if (!invoiceDate) { setError("Invoice date is required"); return; }
    if (items.some((i) => !i.item_name)) { setError("All items need a name"); return; }

    setLoading(true);
    try {
      // ✅ Fixed: correct endpoint /invoices
      // ✅ Fixed: correct field names (customer_name, invoice_date, item_name)
      // ✅ Token is auto-attached by api.ts interceptor
      await api.post("/invoices", {
        customer_name: customerName,
        invoice_date: invoiceDate,
        items,
        total,
      });
      navigate("/");
    } catch (err: any) {
      setError(err.response?.data?.message ?? "Failed to save invoice");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      {/* Header */}
      <div style={styles.header}>
        <h1 style={styles.headerTitle}>📝 New Invoice</h1>
        <button onClick={() => navigate("/")} style={styles.backBtn}>
          ← Back to Dashboard
        </button>
      </div>

      <div style={styles.content}>
        <div style={styles.form}>
          {error && <p style={styles.error}>{error}</p>}

          {/* Customer & Date */}
          <div style={styles.row}>
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Customer Name</label>
              <input
                type="text"
                placeholder="Customer or company name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                style={styles.input}
              />
            </div>
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Invoice Date</label>
              <input
                type="date"
                value={invoiceDate}
                onChange={(e) => setInvoiceDate(e.target.value)}
                style={styles.input}
              />
            </div>
          </div>

          {/* Items */}
          <div style={styles.itemsSection}>
            <div style={styles.itemsHeader}>
              <label style={styles.label}>Line Items</label>
              <button onClick={addItem} style={styles.addItemBtn}>
                + Add Item
              </button>
            </div>

            {/* Column labels */}
            <div style={styles.itemColumnHeaders}>
              <span style={{ flex: 3 }}>Item Name</span>
              <span style={{ flex: 1 }}>Qty</span>
              <span style={{ flex: 1 }}>Price ($)</span>
              <span style={{ flex: 1, textAlign: "right" }}>Subtotal</span>
              <span style={{ width: "32px" }}></span>
            </div>

            {items.map((item, index) => (
              <div key={index} style={styles.itemRow}>
                <input
                  type="text"
                  placeholder="Item name"
                  value={item.item_name}
                  onChange={(e) => updateItem(index, "item_name", e.target.value)}
                  style={{ ...styles.input, flex: 3 }}
                />
                <input
                  type="number"
                  min={1}
                  value={item.quantity}
                  onChange={(e) => updateItem(index, "quantity", Number(e.target.value))}
                  style={{ ...styles.input, flex: 1 }}
                />
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={item.price}
                  onChange={(e) => updateItem(index, "price", Number(e.target.value))}
                  style={{ ...styles.input, flex: 1 }}
                />
                <span style={{ flex: 1, textAlign: "right", paddingTop: "10px", fontWeight: "600", color: "#2e7d32" }}>
                  ${(item.quantity * item.price).toFixed(2)}
                </span>
                <button
                  onClick={() => removeItem(index)}
                  disabled={items.length === 1}
                  style={styles.removeBtn}
                >
                  ✕
                </button>
              </div>
            ))}

            {/* Total */}
            <div style={styles.totalRow}>
              <span style={{ color: "#888", fontSize: "14px" }}>TOTAL</span>
              <span style={styles.totalValue}>${total.toFixed(2)}</span>
            </div>
          </div>

          {/* Buttons */}
          <div style={styles.formActions}>
            <button onClick={() => navigate("/")} style={styles.cancelBtn}>
              Cancel
            </button>
            <button onClick={handleSave} disabled={loading} style={styles.saveBtn}>
              {loading ? "Saving..." : "Save Invoice"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles: { [key: string]: CSSProperties } = {
  page: {
    minHeight: "100vh",
    background: "#f5f3f0",
    fontFamily: "system-ui, sans-serif",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "20px 40px",
    background: "white",
    borderBottom: "1px solid #e0e0e0",
    boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
    position: "sticky" as const,
    top: 0,
    zIndex: 10,
  },
  headerTitle: {
    margin: 0,
    fontSize: "22px",
    color: "#3e2723",
  },
  backBtn: {
    padding: "9px 18px",
    borderRadius: "8px",
    border: "1px solid #ccc",
    background: "white",
    color: "#555",
    cursor: "pointer",
    fontSize: "14px",
  },
  content: {
    padding: "32px 40px",
    maxWidth: "900px",
    margin: "0 auto",
  },
  form: {
    background: "white",
    borderRadius: "12px",
    padding: "32px",
    boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
  },
  error: {
    color: "#c62828",
    background: "#ffebee",
    border: "1px solid #ef9a9a",
    borderRadius: "6px",
    padding: "10px",
    fontSize: "13px",
    marginBottom: "20px",
  },
  row: {
    display: "flex",
    gap: "20px",
    marginBottom: "24px",
  },
  fieldGroup: {
    flex: 1,
    display: "flex",
    flexDirection: "column" as const,
    gap: "6px",
  },
  label: {
    fontSize: "13px",
    fontWeight: "600",
    color: "#555",
    letterSpacing: "0.02em",
  },
  input: {
    padding: "10px 12px",
    borderRadius: "6px",
    border: "1px solid #ddd",
    fontSize: "14px",
    outline: "none",
    width: "100%",
    boxSizing: "border-box" as const,
  },
  itemsSection: {
    background: "#fafafa",
    border: "1px solid #eee",
    borderRadius: "8px",
    padding: "20px",
    marginBottom: "24px",
  },
  itemsHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "12px",
  },
  addItemBtn: {
    padding: "6px 14px",
    borderRadius: "6px",
    border: "1px solid #a5d6a7",
    background: "#e8f5e9",
    color: "#2e7d32",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: "600",
  },
  itemColumnHeaders: {
    display: "flex",
    gap: "12px",
    fontSize: "11px",
    color: "#aaa",
    fontWeight: "600",
    textTransform: "uppercase" as const,
    letterSpacing: "0.06em",
    paddingBottom: "8px",
    borderBottom: "1px solid #eee",
    marginBottom: "8px",
  },
  itemRow: {
    display: "flex",
    gap: "12px",
    alignItems: "center",
    marginBottom: "10px",
  },
  removeBtn: {
    width: "32px",
    height: "36px",
    borderRadius: "6px",
    border: "1px solid #ef9a9a",
    background: "#ffebee",
    color: "#c62828",
    cursor: "pointer",
    fontSize: "13px",
    padding: 0,
    flexShrink: 0,
  },
  totalRow: {
    display: "flex",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: "16px",
    marginTop: "16px",
    paddingTop: "16px",
    borderTop: "1px solid #eee",
  },
  totalValue: {
    fontSize: "22px",
    fontWeight: "700",
    color: "#2e7d32",
  },
  formActions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "12px",
  },
  cancelBtn: {
    padding: "10px 24px",
    borderRadius: "8px",
    border: "1px solid #ccc",
    background: "white",
    color: "#555",
    cursor: "pointer",
    fontSize: "14px",
  },
  saveBtn: {
    padding: "10px 24px",
    borderRadius: "8px",
    border: "none",
    background: "#3e2723",
    color: "white",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "600",
  },
};
