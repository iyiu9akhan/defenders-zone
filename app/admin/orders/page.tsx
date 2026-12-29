"use client";
import React, { useRef, useState } from "react";
import { useReactToPrint } from "react-to-print";
import { toJpeg } from "html-to-image";
import { FileText, Printer, X, Search, Image } from "lucide-react";
import { InvoiceTemplate, OrderData } from "../InvoiceTemplate";

const initialOrders: OrderData[] = [
  {
    orderId: "DZ-1024",
    date: "29 Dec 2026",
    customerName: "Rakib Hasan",
    phone: "01711-000000",
    address: "Hazaribag, Dhaka",
    status: "Pending",
    deliveryCharge: 60,
    discount: 50,
    items: [
      { name: "Nike Crew Performance Socks", size: "Free Size", qty: 2, price: 250 },
      { name: "RedTape Everyday Ankle Socks", size: "Free Size", qty: 1, price: 220 },
    ],
  },
  {
    orderId: "DZ-1023",
    date: "28 Dec 2026",
    customerName: "Tanvir Ahmed",
    phone: "01812-000000",
    address: "Mirpur 10, Dhaka",
    status: "Confirmed",
    deliveryCharge: 60,
    discount: 0,
    items: [
      { name: "RedTape Cotton Crew Socks", size: "Free Size", qty: 3, price: 220 },
    ],
  },
  {
    orderId: "DZ-1022",
    date: "27 Dec 2026",
    customerName: "Sadia Islam",
    phone: "01913-000000",
    address: "Dhanmondi, Dhaka",
    status: "Delivered",
    deliveryCharge: 60,
    discount: 100,
    items: [
      { name: "Nike Cushioned Ankle Socks", size: "Free Size", qty: 4, price: 260 },
    ],
  },
];

const statusColors: Record<OrderData["status"], string> = {
  Pending: "bg-amber-100 text-amber-800",
  Confirmed: "bg-blue-100 text-blue-800",
  Shipped: "bg-purple-100 text-purple-800",
  Delivered: "bg-green-100 text-green-800",
  Cancelled: "bg-red-100 text-red-800",
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderData[]>(initialOrders);
  const [search, setSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<OrderData | null>(null);

  const invoiceRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    contentRef: invoiceRef,
    documentTitle: selectedOrder
      ? `DefendersZone-Invoice-${selectedOrder.orderId}`
      : "DefendersZone-Invoice",
  });

  const [downloadingJpg, setDownloadingJpg] = useState(false);

  const handleDownloadJpg = async () => {
    if (!invoiceRef.current || !selectedOrder) return;
    setDownloadingJpg(true);
    try {
      const node = invoiceRef.current;
      const w = node.offsetWidth;
      const h = node.offsetHeight;
      const scale = Math.max(2, 1600 / w); // high-res, min 2x
      const dataUrl = await toJpeg(node, {
        pixelRatio: scale,
        width: w,
        height: h,
        backgroundColor: "#ffffff",
        cacheBust: true,
        style: {
          boxShadow: "none",
          margin: "0",
        },
      });
      const link = document.createElement("a");
      link.download = `DefendersZone-Invoice-${selectedOrder.orderId}.jpg`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("JPG export failed", err);
    } finally {
      setDownloadingJpg(false);
    }
  };

  const handleStatusChange = (orderId: string, newStatus: OrderData["status"]) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.orderId === orderId ? { ...order, status: newStatus } : order
      )
    );
  };

  const getTotal = (order: OrderData) => {
    const subtotal = order.items.reduce((sum, item) => sum + item.price * item.qty, 0);
    return subtotal + order.deliveryCharge - order.discount;
  };

  const filteredOrders = orders.filter(
    (o) =>
      o.orderId.toLowerCase().includes(search.toLowerCase()) ||
      o.customerName.toLowerCase().includes(search.toLowerCase()) ||
      o.phone.includes(search)
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Orders</h1>
          <p className="text-sm text-gray-500">
            Update order status and download invoices for customers
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Order ID, name or phone..."
            className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-black"
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3">Order ID</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Items</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Invoice</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredOrders.map((order) => (
              <tr key={order.orderId} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-900">
                  #{order.orderId}
                  <p className="text-xs font-normal text-gray-500">{order.date}</p>
                </td>
                <td className="px-4 py-3">
                  <p className="font-medium text-gray-900">{order.customerName}</p>
                  <p className="text-xs text-gray-500">{order.phone}</p>
                </td>
                <td className="px-4 py-3 text-gray-600">
                  {order.items.reduce((sum, i) => sum + i.qty, 0)} pairs
                </td>
                <td className="px-4 py-3 font-semibold text-gray-900">
                  ৳{getTotal(order)}
                </td>
                <td className="px-4 py-3">
                  <select
                    value={order.status}
                    onChange={(e) =>
                      handleStatusChange(
                        order.orderId,
                        e.target.value as OrderData["status"]
                      )
                    }
                    className={`rounded-full px-2.5 py-1 text-xs font-medium outline-none ${
                      statusColors[order.status]
                    }`}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => setSelectedOrder(order)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    Invoice
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Invoice Preview Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl bg-white shadow-xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-gray-200 px-5 py-3">
              <h3 className="font-semibold text-gray-900">
                Invoice Preview — #{selectedOrder.orderId}
              </h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleDownloadJpg}
                  disabled={downloadingJpg}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
                >
                  <Image className="h-3.5 w-3.5" />
                  {downloadingJpg ? "Exporting…" : "Download JPG"}
                </button>
                <button
                  onClick={() => handlePrint()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-black px-3 py-1.5 text-xs font-medium text-white hover:bg-gray-800"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Download PDF
                </button>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="overflow-y-auto bg-gray-100 p-4">
              <InvoiceTemplate ref={invoiceRef} order={selectedOrder} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}