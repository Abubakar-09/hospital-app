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

  const handleReset = async () => {
    const confirmReset = confirm("Are you sure you want to delete all tokens?");

    if (!confirmReset) return;

    await fetch("/api/token", {
      method: "DELETE",
    });

    fetchTokens();
  };

  const handlePrint = (token) => {
    const printWindow = window.open("", "", "width=300,height=400");

    printWindow.document.write(`
    <html>
      <head>
        <style>
          @media print {
            @page {
              size: 80mm auto; /* receipt size */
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

  // ✅ fetch tokens from backend
  const fetchTokens = async () => {
    const res = await fetch("/api/token");
    const tokens = await res.json();
    setData(tokens);
  };

  const handleStatus = async (id) => {
    await fetch("/api/token", {
      method: "PUT",
      body: JSON.stringify({ id }),
    });

    fetchTokens(); // refresh
  };

  useEffect(() => {
    fetchTokens();
  }, []);

  // ✅ update current token
  useEffect(() => {
    const item = data.find((e) => e.status === false);
    setCurrentToken(item ? item.tokenNumber : null);
  }, [data]);

  // ✅ handle input
  const handleChange = (e) => {
    setFormData({
      ...formdata,
      [e.target.name]: e.target.value,
    });
  };

  // ✅ CREATE TOKEN (backend based)
  const handleEnter = async () => {
    if (!formdata.name || !formdata.num || !formdata.fees) {
      alert("Please fill all fields");
      return;
    }

    await fetch("/api/token", {
      method: "POST",
      body: JSON.stringify({
        name: formdata.name,
        phone: formdata.num,
        fee: Number(formdata.fees),
      }),
    });

    await fetchTokens(); // ✅ refresh data

    setFormData({
      name: "",
      num: "",
      fees: "",
    });
  };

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

    const encodedUri = encodeURI(csvContent);

    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "tokens.csv");
    document.body.appendChild(link);

    link.click();
  };

  return (
    <>
      <Navbar />
      <div className="flex flex-col items-center gap-7 p-5">

        {/* TITLE */}
        <div className="text-4xl  font-bold">
          TOKEN SYSTEM
        </div>

        {/* CURRENT TOKEN */}
        <div className="w-[80vw] flex max-md:w-[90vw] justify-center text-2xl font-semibold items-center h-20 bg-cyan-400 rounded">
          CURRENT TOKEN = {currentToken ?? "None"}
        </div>

        {/* FORM */}
        <div className="flex gap-2 flex-wrap max-md:w-[90vw]  w-[80vw] justify-center">

          <input
            name="name"
            value={formdata.name}
            onChange={handleChange}
            placeholder="Name"
            className="border p-2 rounded"
          />

          <input
            name="num"
            value={formdata.num}
            onChange={handleChange}
            placeholder="Phone"
            className="border p-2 rounded"
          />

          <input
            name="fees"
            value={formdata.fees}
            onChange={handleChange}
            placeholder="Fee"
            className="border p-2 rounded"
          />

          <button
            onClick={handleEnter}
            className="bg-blue-500 max-md:p-1 max-md:w-[90vw] text-white px-4 rounded"
          >
            Generate
          </button>
          <button
            onClick={handleReset}
            className="bg-red-500 max-md:p-1 max-md:w-[90vw] text-white px-4 rounded"
          >
            Reset All
          </button>
          <button
            onClick={handleDownload}
            className="bg-green-500 max-md:p-1 max-md:w-[90vw] text-white px-4 rounded"
          >
            Download CSV
          </button>
        </div>

        {/* TABLE */}
        <div className="w-[80vw] max-md:w-[90vw]">

          <div className="grid grid-cols-4 font-bold text-center border-b p-2">
            <div>Name</div>
            <div>Phone</div>
            <div>Fee</div>
            <div>Token</div>
          </div>

          {[...data]
            .sort((a, b) => a.status - b.status)
            .map((e) => (
              <div
                key={e._id}
                className={`grid grid-cols-4 text-center wrap-break-word items-center p-2 border-b ${e.status ? "bg-green-500" : ""
                  }`}
              >
                <div>{e.name}</div>
                <div>{e.phone}</div>
                <div>{e.fee}</div>
                <div className="flex justify-center items-center gap-2">
                  {e.tokenNumber}

                  <button
                    onClick={() => handleStatus(e._id)}
                    className="text-green-600"
                  >
                    ✔
                  </button>
                  <button
                    onClick={() => handlePrint(e)}
                    className="text-blue-600"
                  >
                    🖨
                  </button>
                </div>
              </div>
            ))}
        </div>

      </div>
    </>
  );
}