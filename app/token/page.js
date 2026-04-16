"use client";
import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";

export default function TokenPage() {
  const [data, setData] = useState([]);
  const [currentToken, setCurrentToken] = useState(null);

  const [formdata, setFormData] = useState({
    name: "",
    num: "",
    fees: "",
  });

  // ==============================
  // 🔁 FETCH TOKENS (FIFO ORDER)
  // ==============================
  const fetchTokens = async () => {
    const res = await fetch("/api/token");
    const tokens = await res.json();

    // ✅ oldest first (IMPORTANT)
    tokens.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

    setData(tokens);
  };

  useEffect(() => {
    fetchTokens();
  }, []);

  // ==============================
  // 🔥 CURRENT TOKEN (FIRST PENDING)
  // ==============================
  useEffect(() => {
    const item = data.find((e) => e.status === false);
    setCurrentToken(item ? item.tokenNumber : null);
  }, [data]);

  // ==============================
  // ➕ CREATE TOKEN
  // ==============================
  const handleEnter = async () => {
    if (!formdata.name || !formdata.num || !formdata.fees) {
      alert("Please fill all fields");
      return;
    }

    await fetch("/api/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: formdata.name,
        phone: formdata.num,
        fee: Number(formdata.fees),
      }),
    });

    await fetchTokens();

    setFormData({
      name: "",
      num: "",
      fees: "",
    });
  };

  // ==============================
  // ✔ MARK DONE
  // ==============================
  const handleStatus = async (id) => {
    await fetch("/api/token", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ id }),
    });

    fetchTokens();
  };

  // ==============================
  // 🗑 RESET
  // ==============================
  const handleReset = async () => {
    const confirmReset = confirm("Delete all tokens?");
    if (!confirmReset) return;

    await fetch("/api/token", {
      method: "DELETE",
    });

    fetchTokens();
  };

  // ==============================
  // 🖨 PRINT
  // ==============================
  const handlePrint = (token) => {
    const printWindow = window.open("", "", "width=300,height=400");

    printWindow.document.write(`
      <html>
        <head>
          <style>
            @media print {
              @page {
                size: 80mm auto;
                margin: 0;
              }
              body {
                margin: 0;
                font-family: monospace;
                text-align: center;
              }
            }
          </style>
        </head>
        <body>
          <h3>ABC Pharmacy</h3>
          <hr/>
          <p>Token: ${token.tokenNumber}</p>
          <p>Name: ${token.name}</p>
          <p>Fee: ${token.fee}</p>
          <p>${new Date().toLocaleTimeString()}</p>
          <hr/>
        </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  // ==============================
  // 📥 DOWNLOAD CSV
  // ==============================
  const handleDownload = () => {
    if (data.length === 0) return;

    const headers = ["Token", "Name", "Phone", "Fee", "Status"];

    const rows = data.map((e) => [
      e.tokenNumber,
      e.name,
      e.phone,
      e.fee,
      e.status ? "Done" : "Pending",
    ]);

    let csvContent =
      "data:text/csv;charset=utf-8," +
      [headers, ...rows].map((e) => e.join(",")).join("\n");

    const link = document.createElement("a");
    link.href = encodeURI(csvContent);
    link.download = "tokens.csv";
    document.body.appendChild(link);
    link.click();
  };

  return (
    <>
      <Navbar />

      <div className="flex flex-col items-center gap-7 p-5">

        {/* TITLE */}
        <div className="text-4xl font-bold">TOKEN SYSTEM</div>

        {/* CURRENT TOKEN */}
        <div className="w-[80vw] flex justify-center text-2xl font-semibold items-center h-20 bg-cyan-400 rounded">
          CURRENT TOKEN = {currentToken ?? "None"}
        </div>

        {/* FORM */}
        <div className="flex gap-2 flex-wrap w-[80vw] justify-center">

          <input
            name="name"
            value={formdata.name}
            onChange={(e) =>
              setFormData({ ...formdata, name: e.target.value })
            }
            placeholder="Name"
            className="border p-2 rounded"
          />

          <input
            name="num"
            value={formdata.num}
            onChange={(e) =>
              setFormData({ ...formdata, num: e.target.value })
            }
            placeholder="Phone"
            className="border p-2 rounded"
          />

          <input
            name="fees"
            value={formdata.fees}
            onChange={(e) =>
              setFormData({ ...formdata, fees: e.target.value })
            }
            placeholder="Fee"
            className="border p-2 rounded"
          />

          <button
            onClick={handleEnter}
            className="bg-blue-500 text-white px-4 rounded"
          >
            Generate
          </button>

          <button
            onClick={handleReset}
            className="bg-red-500 text-white px-4 rounded"
          >
            Reset All
          </button>

          <button
            onClick={handleDownload}
            className="bg-green-500 text-white px-4 rounded"
          >
            Download CSV
          </button>
        </div>

        {/* TABLE */}
        <div className="w-[80vw] max-md:w-[95vw] overflow-x-auto">

          <div className="min-w-[600px]">

            {/* HEADER */}
            <div className="grid grid-cols-4 font-bold text-center border-b p-2 bg-gray-100">
              <div>Name</div>
              <div>Phone</div>
              <div>Fee</div>
              <div>Token</div>
            </div>

            {/* ROWS */}
            {data.map((e, index) => {
              const isCurrent =
                !e.status && index === data.findIndex((d) => !d.status);

              return (
                <div
                  key={e._id}
                  className={`grid grid-cols-4 text-center items-center p-2 border-b
            ${isCurrent ? "bg-yellow-200 font-bold" : ""}
            ${e.status ? "bg-green-200" : ""}
          `}
                >
                  <div className="truncate px-1">{e.name}</div>
                  <div className="truncate px-1">{e.phone}</div>
                  <div>{e.fee}</div>

                  <div className="flex justify-center items-center gap-2 flex-wrap">
                    {e.tokenNumber}

                    {!e.status && (
                      <button
                        onClick={() => handleStatus(e._id)}
                        className="text-green-600"
                      >
                        ✔
                      </button>
                    )}

                    <button
                      onClick={() => handlePrint(e)}
                      className="text-blue-600"
                    >
                      🖨
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}