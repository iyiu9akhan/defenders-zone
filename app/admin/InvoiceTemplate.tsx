"use client";
import React, { forwardRef } from "react";
import { Price } from "@/components/ui/Price";

export interface OrderItem {
  name: string;
  size?: string;
  qty: number;
  price: number;
}

export interface OrderData {
  orderId: string;
  date: string;
  customerName: string;
  phone: string;
  address: string;
  status: "Pending" | "Confirmed" | "Shipped" | "Delivered" | "Cancelled";
  deliveryCharge: number;
  discount: number;
  items: OrderItem[];
}

/*
 * Self-contained invoice styles.
 * The rules travel with the element so the invoice renders identically in:
 *  - the on-screen modal preview,
 *  - the react-to-print iframe (no site stylesheets),
 *  - manual @media print, and
 *  - the html-to-image JPG export.
 * var() uses keep exact site values when rendered in-document; the literal
 * fallbacks guarantee no serif fallback and correct colors when the next/font
 * CSS variables are absent (print iframe).
 */
const invoiceCss = `
.dz-inv{max-width:672px;margin:0 auto;background:#fff;color:var(--ink,#17171a);font-family:var(--font-quicksand,"Quicksand",ui-sans-serif,system-ui,sans-serif);font-size:14px;line-height:1.55;padding:40px 44px;box-shadow:0 1px 3px rgba(0,0,0,.08)}
.dz-inv *,.dz-inv *::before,.dz-inv *::after{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.dz-inv h1,.dz-inv p{margin:0}
.dz-inv p{font-family:var(--font-dm-sans,"DM Sans",ui-sans-serif,system-ui,sans-serif)}
.dz-inv-head{display:flex;justify-content:space-between;gap:16px;padding-bottom:20px;border-bottom:2px solid var(--ink,#17171a)}
.dz-inv-logo{font-family:var(--font-barlow,"Barlow Condensed","Arial Narrow",sans-serif);font-size:30px;font-weight:700;line-height:1;letter-spacing:.04em;text-transform:uppercase;color:var(--brand,#c8102e)}
.dz-inv-sub{margin-top:6px;font-size:13px;color:#52525b}
.dz-inv-meta{text-align:right}
.dz-inv-label{font-family:var(--font-quicksand,"Quicksand",ui-sans-serif,system-ui,sans-serif);font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#71717a}
.dz-inv-order-id{margin-top:4px;font-size:14px;font-weight:600}
.dz-inv-date{margin-top:2px;font-size:13px;color:#71717a}
.dz-inv-cust{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:24px 0}
.dz-inv-addr{margin-top:6px;font-size:14px;font-weight:500}
.dz-inv-muted{margin-top:2px;font-size:13px;color:#71717a}
.dz-inv-statuswrap{display:flex;flex-direction:column;align-items:flex-end}
.dz-inv-status{margin-top:6px;padding:3px 10px;border:1px solid #e4e4e7;border-radius:999px;background:#fafafa;font-size:12px;font-weight:600;color:#27272a}
.dz-inv-table{width:100%;border-collapse:collapse;margin-top:4px;table-layout:fixed}
.dz-inv-table .dz-inv-th:nth-child(1),.dz-inv-table .dz-inv-td:nth-child(1){width:44%;min-width:0}
.dz-inv-table .dz-inv-th:nth-child(2),.dz-inv-table .dz-inv-td:nth-child(2){width:12%}
.dz-inv-table .dz-inv-th:nth-child(3),.dz-inv-table .dz-inv-td:nth-child(3){width:22%}
.dz-inv-table .dz-inv-th:nth-child(4),.dz-inv-table .dz-inv-td:nth-child(4){width:22%}
.dz-inv-table th,.dz-inv-table td{min-width:0;overflow-wrap:break-word}
.dz-inv-head>div,.dz-inv-cust>div,.dz-inv-totalrow>span{min-width:0}
.dz-inv-th{border-top:1px solid #e4e4e7;border-bottom:1px solid #e4e4e7;background:#fafafa;padding:10px 8px;font-family:var(--font-quicksand,"Quicksand",ui-sans-serif,system-ui,sans-serif);font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#71717a;text-align:left}
.dz-inv-td{border-bottom:1px solid #f4f4f5;padding:12px 8px;vertical-align:top}
.dz-inv-td-center{text-align:center}
.dz-inv-td-right{text-align:right}
.dz-inv-itemname{font-size:14px;font-weight:600}
.dz-inv-size{margin-top:2px;font-size:12px;color:#a1a1aa}
.dz-inv-totals{margin-top:20px;display:flex;justify-content:flex-end}
.dz-inv-totalrow{display:flex;justify-content:space-between;align-items:center;width:260px;padding:4px 0;font-size:14px;color:#3f3f46}
.dz-inv-grand{border-top:2px solid var(--ink,#17171a);margin-top:8px;padding-top:10px;font-size:15px;font-weight:700;color:var(--ink,#17171a)}
.dz-inv-dash{margin-right:4px}
.dz-inv-foot{margin-top:36px;border-top:1px solid #e4e4e7;padding-top:14px;text-align:center;font-size:12px;color:#a1a1aa}
.dz-inv .font-taka{display:inline-flex;align-items:baseline;gap:.15em;font-family:var(--font-bangla,"Hind Siliguri","Noto Sans Bengali","Nirmala UI",sans-serif);font-weight:700;font-variant-numeric:tabular-nums;color:var(--brand,#c8102e)!important}
.dz-inv .font-taka>span:first-child{font-size:1.25em}
.dz-inv-grand .font-taka{font-size:1.15em}
.dz-inv-grand .font-taka>span:first-child{font-size:1.25em}
@media (max-width:480px){.dz-inv{padding:28px 20px}.dz-inv-cust{grid-template-columns:1fr}.dz-inv-statuswrap{align-items:flex-start}}
@page{size:A4 portrait;margin:12mm}
@media print{.dz-inv{width:100% !important;max-width:100% !important;margin:0 !important;padding:0 !important;box-shadow:none !important;overflow:visible !important}.dz-inv-head{padding-bottom:16px}.dz-inv-foot{margin-top:24px}}
`;

export const InvoiceTemplate = forwardRef<HTMLDivElement, { order: OrderData }>(
  ({ order }, ref) => {
    const subtotal = order.items.reduce(
      (sum, item) => sum + item.price * item.qty,
      0
    );
    const total = subtotal + order.deliveryCharge - order.discount;

    return (
      <div className="dz-inv" ref={ref}>
        <style>{invoiceCss}</style>

        {/* Header */}
        <div className="dz-inv-head">
          <div>
            <h1 className="dz-inv-logo">Defenders Zone</h1>
            <p className="dz-inv-sub">
              Everyday &amp; Performance Socks — defenderszone.com
            </p>
          </div>
          <div className="dz-inv-meta">
            <p className="dz-inv-label">Invoice</p>
            <p className="dz-inv-order-id">#{order.orderId}</p>
            <p className="dz-inv-date">{order.date}</p>
          </div>
        </div>

        {/* Customer Info */}
        <div className="dz-inv-cust">
          <div>
            <p className="dz-inv-label">Billed To</p>
            <p className="dz-inv-addr">{order.customerName}</p>
            <p className="dz-inv-muted">{order.phone}</p>
            <p className="dz-inv-muted">{order.address}</p>
          </div>
          <div className="dz-inv-statuswrap">
            <p className="dz-inv-label">Order Status</p>
            <span className="dz-inv-status">{order.status}</span>
          </div>
        </div>

        {/* Items */}
        <table className="dz-inv-table">
          <thead>
            <tr>
              <th className="dz-inv-th">Item</th>
              <th className="dz-inv-th dz-inv-td-center">Qty</th>
              <th className="dz-inv-th dz-inv-td-right">Price</th>
              <th className="dz-inv-th dz-inv-td-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item, idx) => (
              <tr key={idx}>
                <td className="dz-inv-td">
                  <p className="dz-inv-itemname">{item.name}</p>
                  {item.size && (
                    <p className="dz-inv-size">Size: {item.size}</p>
                  )}
                </td>
                <td className="dz-inv-td dz-inv-td-center">{item.qty}</td>
                <td className="dz-inv-td dz-inv-td-right">
                  <Price amount={item.price} />
                </td>
                <td className="dz-inv-td dz-inv-td-right">
                  <Price amount={item.price * item.qty} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totals */}
        <div className="dz-inv-totals">
          <div>
            <div className="dz-inv-totalrow">
              <span>Subtotal</span>
              <Price amount={subtotal} />
            </div>
            <div className="dz-inv-totalrow">
              <span>Delivery Charge</span>
              <Price amount={order.deliveryCharge} />
            </div>
            {order.discount > 0 && (
              <div className="dz-inv-totalrow">
                <span>Discount</span>
                <span>
                  <span className="dz-inv-dash">–</span>
                  <Price amount={order.discount} />
                </span>
              </div>
            )}
            <div className="dz-inv-totalrow dz-inv-grand">
              <span>Total</span>
              <Price amount={total} />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="dz-inv-foot">
          Thank you for shopping with Defenders Zone — defenderszone.com
        </div>
      </div>
    );
  }
);

InvoiceTemplate.displayName = "InvoiceTemplate";
