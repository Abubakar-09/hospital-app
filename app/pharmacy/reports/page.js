"use client";

import Navbar from "@/app/components/Navbar";
import { useEffect, useState } from "react";

export default function SalesDashboard() {
  const [sales, setSales] = useState([]);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  // ==============================
  // 🔥 FETCH
  // ==============================
  const fetchSales = () => {
    fetch("/api/sales")
      .then((res) => res.json())
      .then((data) => setSales(data));
  };

  useEffect(() => {
    fetchSales();
  }, []);

  // ==============================
  // 🗑 DELETE SINGLE
  // ==============================
  const deleteSale = async (id) => {
    const pass = prompt("Enter admin password");
    if (!pass) return;

    const res = await fetch("/api/sales/delete", {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ id, password: pass }),
    });

    const data = await res.json();

    if (data.error) {
      alert(data.error);
    } else {
      alert("Sale Cancelled");
      fetchSales();
    }
  };

  // ==============================
  // 🗑 DELETE FILTERED (NEW)
  // ==============================
  const deleteFiltered = async () => {
  if (filteredSales.length === 0) {
    return alert("No data to delete");
  }

  const confirmDelete = confirm(
    `Cancel ${filteredSales.length} sales?`
  );
  if (!confirmDelete) return;

  const pass = prompt("Enter admin password");
  if (!pass) return;

  const ids = filteredSales.map((s) => s._id);

  const res = await fetch("/api/sales/delete-many", {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      ids,
      password: pass,
    }),
  });

  const data = await res.json();

  if (data.error) {
    alert(data.error);
  } else {
    alert("Filtered sales cancelled");
    fetchSales();
  }
};

  // ==============================
  // 📥 DOWNLOAD CSV (NEW)
  // ==============================
  const downloadCSV = () => {
    if (filteredSales.length === 0) {
      return alert("No data to download");
    }

    const headers = [
      "Bill",
      "Date",
      "Items",
      "Total",
      "Profit",
      "Status",
    ];

    const rows = filteredSales.map((sale) => [
      sale.billNo,
      new Date(sale.createdAt).toLocaleDateString(),
      sale.items.map((i) => `${i.name} x${i.quantity}`).join(" | "),
      sale.totalAmount,
      sale.totalProfit || 0,
      sale.isCancelled ? "Cancelled" : "Completed",
    ]);

    let csv =
      "data:text/csv;charset=utf-8," +
      [headers, ...rows].map((e) => e.join(",")).join("\n");

    const link = document.createElement("a");
    link.href = encodeURI(csv);
    link.download = "filtered_sales.csv";
    document.body.appendChild(link);
    link.click();
  };

  // ==============================
  // 📅 FILTER
  // ==============================
  const filteredSales = sales.filter((sale) => {
    if (!fromDate || !toDate) return true;

    const saleDate = new Date(sale.createdAt);

    return (
      saleDate >= new Date(fromDate) &&
      saleDate <= new Date(toDate + "T23:59:59")
    );
  });

  // ==============================
  // 💰 TOTALS
  // ==============================
  const filteredTotalSales = filteredSales
    .filter((s) => !s.isCancelled)
    .reduce((acc, s) => acc + s.totalAmount, 0);

  const filteredTotalProfit = filteredSales
    .filter((s) => !s.isCancelled)
    .reduce((acc, s) => acc + (s.totalProfit || 0), 0);

  return (
    <>
      <Navbar />
      <div className="p-5 flex flex-col gap-6">

        {/* 📅 FILTER */}
        <div className="border p-4 rounded flex gap-3 flex-wrap items-center">

          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="border p-2 rounded"
          />

          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="border p-2 rounded"
          />

          <button
            onClick={() => {
              setFromDate("");
              setToDate("");
            }}
            className="bg-gray-500 text-white px-3 py-2 rounded"
          >
            Reset
          </button>

          {/* 🔥 NEW BUTTONS */}
          <button
            onClick={deleteFiltered}
            className="bg-red-600 text-white px-3 py-2 rounded"
          >
            Delete Filtered
          </button>

          <button
            onClick={downloadCSV}
            className="bg-green-600 text-white px-3 py-2 rounded"
          >
            Download CSV
          </button>

        </div>

        {/* 🔥 SUMMARY */}
        <div className="grid grid-cols-3 gap-4">
          <div className="p-4 border rounded">
            Revenue: Rs {filteredTotalSales}
          </div>
          <div className="p-4 border rounded">
            Profit: Rs {filteredTotalProfit}
          </div>
          <div className="p-4 border rounded">
            Orders: {filteredSales.length}
          </div>
        </div>

        {/* 📋 SALES TABLE */}
        <div className="border p-4 rounded">
          <h2 className="font-bold mb-4">All Sales</h2>

          <div className="overflow-x-auto">
            <div className="min-w-[1000px]">

              {/* HEADER */}
              <div className="grid grid-cols-6 font-bold border-b pb-2 text-center">
                <div>Bill</div>
                <div>Date</div>
                <div>Items</div>
                <div>Total</div>
                <div>Profit</div>
                <div>Action</div>
              </div>

              {/* ROWS */}
              {filteredSales.map((sale) => {

                const isCancelled = sale.isCancelled;

                const hasHighDiscount = sale.items.some((item) => {
                  const original = item.sellingPrice * item.quantity;
                  if (!original) return false;

                  const percent =
                    ((item.discount || 0) / original) * 100;

                  return percent > 3;
                });

                return (
                  <div
                    key={sale._id}
                    className={`grid grid-cols-6 py-3 border-b text-center items-center
                      ${isCancelled ? "bg-gray-300 line-through" : ""}
                      ${!isCancelled && hasHighDiscount ? "bg-red-100 text-red-700 font-semibold" : ""}
                    `}
                  >
                    <div>{sale.billNo}</div>

                    <div>
                      {new Date(sale.createdAt).toLocaleDateString()}
                    </div>

                    <div className="text-left text-sm">
                      {sale.items.map((item, i) => {
                        const original =
                          item.sellingPrice * item.quantity;

                        const percent = original
                          ? (
                              ((item.discount || 0) / original) *
                              100
                            ).toFixed(1)
                          : 0;

                        return (
                          <div key={i}>
                            {item.name} x{item.quantity} ({percent}%)
                          </div>
                        );
                      })}
                    </div>

                    <div>Rs {sale.totalAmount}</div>
                    <div>Rs {sale.totalProfit || 0}</div>

                    <div>
                      {!sale.isCancelled ? (
                        <button
                          onClick={() => deleteSale(sale._id)}
                          className="text-red-500"
                        >
                          ❌
                        </button>
                      ) : (
                        <span className="text-gray-600 text-sm">
                          Cancelled
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}

            </div>
          </div>
        </div>

      </div>
    </>
  );
}