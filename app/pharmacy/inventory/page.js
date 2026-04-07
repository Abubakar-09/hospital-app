"use client";
import { useEffect, useState } from "react";
import Navbar from "@/app/components/Navbar";

export default function Page() {
  const [data, setData] = useState([]);

  const [form, setForm] = useState({
    name: "",
    supplier: "",
    costPrice: "",
    sellingPrice: "",
    stock: "",
    lastUpdatedBy: "",
    password: "",
  });

  const staffList = ["Ali", "Ahmed", "Sara"];

  // ✅ fetch data
  const fetchData = async () => {
    const res = await fetch("/api/medicine");
    const result = await res.json();
    setData(result);
  };

  useEffect(() => {
    fetchData();
  }, []);

  // ✅ handle input
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // ✅ submit form
  const handleSubmit = async () => {
    if (
      !form.name ||
      !form.supplier ||
      !form.costPrice ||
      !form.sellingPrice ||
      !form.stock ||
      !form.lastUpdatedBy ||
      !form.password
    ) {
      alert("Fill all fields");
      return;
    }

    const res = await fetch("/api/medicine", {
      method: "POST",
      body: JSON.stringify(form),
    });

    const result = await res.json();

    if (result.error) {
      alert(result.error);
      return;
    }

    fetchData();

    setForm({
      name: "",
      supplier: "",
      costPrice: "",
      sellingPrice: "",
      stock: "",
      lastUpdatedBy: "",
      password: "",
    });
  };

  return (
    <>
      <Navbar />

      <div className="flex flex-col items-center gap-7 p-5">

        {/* TITLE */}
        <div className="text-4xl font-bold">INVENTORY</div>

        {/* FORM */}
        <div className="flex gap-2 flex-wrap w-[80vw] justify-center">

          <input name="name" value={form.name} onChange={handleChange} placeholder="Medicine Name" className="border p-2 rounded" />
          <input name="supplier" value={form.supplier} onChange={handleChange} placeholder="Supplier" className="border p-2 rounded" />
          <input name="costPrice" value={form.costPrice} onChange={handleChange} placeholder="Cost Price" className="border p-2 rounded" />
          <input name="sellingPrice" value={form.sellingPrice} onChange={handleChange} placeholder="Selling Price" className="border p-2 rounded" />
          <input name="stock" value={form.stock} onChange={handleChange} placeholder="Stock" className="border p-2 rounded" />

          {/* SELECT STAFF */}
          <select name="lastUpdatedBy" value={form.lastUpdatedBy} onChange={handleChange} className="border p-2 rounded">
            <option value="">Select Name</option>
            {staffList.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          {/* PASSWORD */}
          <input type="password" name="password" value={form.password} onChange={handleChange} placeholder="Password" className="border p-2 rounded" />

          <button onClick={handleSubmit} className="bg-blue-500 text-white px-4 py-2 rounded">
            Add Medicine
          </button>
        </div>

        {/* TABLE */}
        <div className="w-[80vw] overflow-x-auto">

          <div className="min-w-[750px]">

            {/* HEADER */}
            <div className="grid grid-cols-7 font-bold text-center border-b p-2">
              <div>Name</div>
              <div>Supplier</div>
              <div>Cost</div>
              <div>Selling</div>
              <div>Updated By</div>
              <div>Updated At</div>
              <div>Stock</div>
            </div>

            {/* ROWS */}
            {[...data]
              .sort((a, b) => {
                // 🔴 Step 1: low stock first
                if (a.stock <= 5 && b.stock > 5) return -1;
                if (a.stock > 5 && b.stock <= 5) return 1;

                // 🔢 Step 2: if BOTH are low stock → sort by stock ascending
                if (a.stock <= 5 && b.stock <= 5) {
                  return a.stock - b.stock; // smaller first
                }

                // 🔤 Step 3: normal items → alphabetical
                return a.name.localeCompare(b.name);
              })
              .map((e) => (
                <div
                  key={e._id}
                  className={`grid grid-cols-7 text-center p-2 border-b ${e.stock <= 5 ? "bg-red-100 text-red-700 font-semibold" : ""
                    }`}
                >
                  <div>{e.name}</div>
                  <div>{e.supplier}</div>
                  <div>{e.costPrice}</div>
                  <div>{e.sellingPrice}</div>
                  <div>{e.lastUpdatedBy}</div>

                  <div>
                    {e.lastUpdatedAt
                      ? new Date(e.lastUpdatedAt).toLocaleString()
                      : "-"}
                  </div>

                  <div className="flex justify-center items-center gap-2">
                    {e.stock}

                    {/* adding  */}
                    <button className="cursor-pointer"
                      onClick={async () => {
                        const qty = prompt("Enter quantity to add:");
                        const name = prompt("Enter your name:");
                        const pass = prompt("Enter your password:");

                        if (!qty || !name || !pass) return;

                        const res = await fetch("/api/medicine/stock", {
                          method: "PUT",
                          body: JSON.stringify({
                            id: e._id,
                            quantity: qty,
                            name,
                            password: pass,
                          }),
                        });

                        const result = await res.json();

                        if (result.error) {
                          alert(result.error);
                        } else {
                          alert("Stock updated");
                          fetchData();
                        }
                      }}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 -960 960 960" width="20px" fill="#000000"><path d="M444-444H240v-72h204v-204h72v204h204v72H516v204h-72v-204Z"/></svg>
                    </button>

                    {/* DELETE  */}
                    <button className="cursor-pointer"
                      onClick={async () => {
                        const pass = prompt("Enter admin password:");

                        if (!pass) return;

                        const res = await fetch("/api/medicine/delete", {
                          method: "DELETE",
                          body: JSON.stringify({
                            id: e._id,
                            password: pass,
                          }),
                        });

                        const result = await res.json();

                        if (result.error) {
                          alert(result.error);
                        } else {
                          alert("Deleted");
                          fetchData();
                        }
                      }}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 -960 960 960" width="20px" fill="#000000"><path d="M312-144q-29.7 0-50.85-21.15Q240-186.3 240-216v-480h-48v-72h192v-48h192v48h192v72h-48v479.57Q720-186 698.85-165T648-144H312Zm336-552H312v480h336v-480ZM384-288h72v-336h-72v336Zm120 0h72v-336h-72v336ZM312-696v480-480Z"/></svg>
                    </button>

                    {/* LOW STOCK BADGE */}
                    {e.stock <= 5 && (
                      <span className="text-xs bg-red-600 text-white px-2 rounded">
                        LOW
                      </span>
                    )}
                  </div>
                </div>
              ))}

          </div>
        </div>

      </div>
    </>
  );
}