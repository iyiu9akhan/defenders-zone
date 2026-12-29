import { ShoppingBag, Clock, CheckCircle2, Banknote } from "lucide-react";

const stats = [
  { label: "Total Orders", value: "24", icon: ShoppingBag },
  { label: "Pending", value: "5", icon: Clock },
  { label: "Delivered", value: "17", icon: CheckCircle2 },
  { label: "Total Sales", value: "৳18,450", icon: Banknote },
];

export default function AdminOverviewPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard Overview</h1>
        <p className="text-sm text-gray-500">
          Order summary for today and recent orders at Defenders Zone
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between text-gray-500">
              <span className="text-sm font-medium">{label}</span>
              <Icon className="h-4 w-4" />
            </div>
            <p className="mt-2 text-2xl font-bold text-gray-900">{value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}