import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { CSSProperties } from "react";
import api from "../services/api";
import jsPDF from "jspdf";

interface InvoiceItem {
  item_name: string;
  quantity: number;
  price: number;
}

interface Invoice {
  _id: string;
  customer_name: string;
  invoice_date: string;
  items: InvoiceItem[];
  total: number;
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [userName, setUserName] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      navigate("/login");
      return;
    }
    fetchProfile();
    fetchInvoices();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await api.get("/user/profile");
      setUserName(res.data.user.name);
    } catch (err) {
      console.error("Failed to load profile", err);
    }
  };

  const fetchInvoices = async () => {
    try {
      const res = await api.get("/invoices");
      setInvoices(res.data.data);
    } catch (err) {
      console.error("Failed to load invoices", err);
    } finally {
      setLoading(false);
    }
  };

  const deleteInvoice = async (id: string) => {
    if (!confirm("Are you sure you want to delete this invoice?")) return;
    setDeletingId(id);
    try {
      await api.delete(`/invoices/${id}`);
      setInvoices((prev) => prev.filter((inv) => inv._id !== id));
    } catch {
      alert("Failed to delete invoice.");
    } finally {
      setDeletingId(null);
    }
  };

  const downloadPDF = (invoice: Invoice) => {
    const pdf = new jsPDF();
    const invoiceNumber = `INV-${invoice._id.slice(-6).toUpperCase()}`;

    pdf.setFontSize(20);
    pdf.text("Invoice Generator", 20, 20);

    pdf.setFontSize(12);
    pdf.text(`Invoice No: ${invoiceNumber}`, 140, 20);
    pdf.text(`Date: ${new Date(invoice.invoice_date).toLocaleDateString()}`, 140, 28);
    pdf.text(`Customer: ${invoice.customer_name}`, 140, 36);

    pdf.line(20, 45, 190, 45);

    let y = 55;
    invoice.items.forEach((item) => {
      pdf.text(item.item_name, 20, y);
      pdf.text(String(item.quantity), 110, y);
      pdf.text(`$${item.price}`, 130, y);
      pdf.text(`$${item.quantity * item.price}`, 160, y);
      y += 10;
    });

    y += 10;
    pdf.text(`Grand Total: $${Number(invoice.total).toFixed(2)}`, 130, y);
    pdf.save(`invoice-${invoiceNumber}.pdf`);
  };

  const logout = () => {
    localStorage.removeItem("accessToken");
    navigate("/login");
  };

  return (
    <div style={styles.page}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.headerTitle}>📄 Invoice Dashboard</h1>
          {/* ✅ Greeting message */}
          {userName && (
            <p style={styles.greeting}>Welcome, {userName}! </p>
          )}
        </div>
        <div style={styles.headerActions}>
          <button onClick={() => navigate("/add-invoice")} style={styles.addBtn}>
            + Add Invoice
          </button>
          <button onClick={logout} style={styles.logoutBtn}>
            Logout
          </button>
        </div>
      </div>

      {/* Content */}
      <div style={styles.content}>
        {loading ? (
          <p style={styles.emptyText}>Loading invoices...</p>
        ) : invoices.length === 0 ? (
          <div style={styles.emptyBox}>
            <p style={styles.emptyText}>No invoices yet.</p>
            <button onClick={() => navigate("/add-invoice")} style={styles.addBtn}>
              + Create your first invoice
            </button>
          </div>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Customer</th>
                <th style={styles.th}>Date</th>
                <th style={styles.th}>Items</th>
                <th style={{ ...styles.th, textAlign: "right" }}>Total</th>
                <th style={{ ...styles.th, textAlign: "center" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((invoice) => (
                <tr key={invoice._id} style={styles.tr}>
                  <td style={styles.td}>
                    <strong>{invoice.customer_name}</strong>
                    <br />
                    <span style={styles.invoiceId}>
                      #{invoice._id.slice(-6).toUpperCase()}
                    </span>
                  </td>
                  <td style={styles.td}>
                    {new Date(invoice.invoice_date).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </td>
                  <td style={styles.td}>
                    {invoice.items.map((item, i) => (
                      <span key={i} style={styles.itemTag}>
                        {item.item_name}
                      </span>
                    ))}
                  </td>
                  <td style={{ ...styles.td, textAlign: "right", fontWeight: "700" }}>
                    ${Number(invoice.total).toFixed(2)}
                  </td>
                  <td style={{ ...styles.td, textAlign: "center" }}>
                    <div style={styles.actions}>
                      <button
                        onClick={() => downloadPDF(invoice)}
                        style={styles.pdfBtn}
                      >
                        ↓ PDF
                      </button>
                      <button
                        onClick={() => deleteInvoice(invoice._id)}
                        disabled={deletingId === invoice._id}
                        style={styles.deleteBtn}
                      >
                        {deletingId === invoice._id ? "..." : "Delete"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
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
    margin: "0 0 4px 0",
    fontSize: "22px",
    color: "#3e2723",
  },
  greeting: {
    margin: 0,
    fontSize: "14px",
    color: "#888",
  },
  headerActions: {
    display: "flex",
    gap: "12px",
  },
  addBtn: {
    padding: "9px 18px",
    borderRadius: "8px",
    border: "none",
    background: "#2e7d32",
    color: "white",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "14px",
  },
  logoutBtn: {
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
    maxWidth: "1100px",
    margin: "0 auto",
  },
  emptyBox: {
    textAlign: "center",
    padding: "60px",
  },
  emptyText: {
    color: "#888",
    fontSize: "16px",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    background: "white",
    borderRadius: "12px",
    overflow: "hidden",
    boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
  },
  th: {
    padding: "14px 20px",
    background: "#efebe9",
    color: "#5d4037",
    fontSize: "12px",
    fontWeight: "700",
    textAlign: "left",
    letterSpacing: "0.05em",
    textTransform: "uppercase" as const,
    borderBottom: "1px solid #d7ccc8",
  },
  tr: {
    borderBottom: "1px solid #f5f5f5",
  },
  td: {
    padding: "16px 20px",
    fontSize: "14px",
    color: "#333",
    verticalAlign: "middle" as const,
  },
  invoiceId: {
    fontSize: "11px",
    color: "#aaa",
  },
  itemTag: {
    display: "inline-block",
    background: "#f3e5f5",
    color: "#7b1fa2",
    borderRadius: "4px",
    padding: "2px 8px",
    fontSize: "12px",
    marginRight: "4px",
    marginBottom: "2px",
  },
  actions: {
    display: "flex",
    gap: "8px",
    justifyContent: "center",
  },
  pdfBtn: {
    padding: "6px 12px",
    borderRadius: "6px",
    border: "1px solid #a5d6a7",
    background: "#e8f5e9",
    color: "#2e7d32",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: "600",
  },
  deleteBtn: {
    padding: "6px 12px",
    borderRadius: "6px",
    border: "1px solid #ef9a9a",
    background: "#ffebee",
    color: "#c62828",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: "600",
  },
};
