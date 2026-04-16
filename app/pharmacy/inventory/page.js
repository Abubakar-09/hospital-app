"use client";
import { useEffect, useState } from "react";
import Navbar from "@/app/components/Navbar";

export default function Page() {
  const [data, setData] = useState([]);
  const [staffList, setStaffList] = useState([]);

  const [form, setForm] = useState({
    name: "",
    supplier: "",
    costPrice: "",
    sellingPrice: "",
    stock: "",
    lastUpdatedBy: "",
    password: "",
  });

  useEffect(() => {
    fetch("/api/staff")
      .then(res => res.json())
      .then(data => setStaffList(data));
  }, []);

  const fetchData = async () => {
    const res = await fetch("/api/medicine");
    const result = await res.json();
    setData(result);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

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

        <div className="text-4xl font-bold">INVENTORY</div>

        {/* FORM */}
        <div className="flex gap-2 flex-wrap w-[80vw] justify-center">
          <input name="name" value={form.name} onChange={handleChange} placeholder="Medicine Name" className="border p-2 rounded" />
          <input name="supplier" value={form.supplier} onChange={handleChange} placeholder="Supplier" className="border p-2 rounded" />
          <input name="costPrice" value={form.costPrice} onChange={handleChange} placeholder="Cost Price" className="border p-2 rounded" />
          <input name="sellingPrice" value={form.sellingPrice} onChange={handleChange} placeholder="Selling Price" className="border p-2 rounded" />
          <input name="stock" value={form.stock} onChange={handleChange} placeholder="Stock" className="border p-2 rounded" />

          <select name="lastUpdatedBy" value={form.lastUpdatedBy} onChange={handleChange} className="border p-2 rounded">
            <option value="">Select Name</option>
            {staffList.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          <input type="password" name="password" value={form.password} onChange={handleChange} placeholder="Password" className="border p-2 rounded" />

          <button onClick={handleSubmit} className="bg-blue-500 text-white px-4 py-2 rounded">
            Add Medicine
          </button>
        </div>

        {/* TABLE */}
        <div className="w-[80vw] overflow-x-auto">
          <div className="min-w-[900px]">

            <div className="grid grid-cols-8 font-bold text-center border-b p-2">
              <div>Name</div>
              <div>Supplier</div>
              <div>Cost</div>
              <div>Selling</div>
              <div>Updated By</div>
              <div>Updated At</div>
              <div>Stock</div>
              <div>Actions</div>
            </div>

            {[...data].map((e) => (
              <div
                key={e._id}
                className={`grid grid-cols-8 text-center p-2 border-b ${e.stock <= 5 ? "bg-red-100 text-red-700 font-semibold" : ""}`}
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

                <div>{e.stock}</div>

                <div className="flex justify-center gap-2">

                  {/* ➕ STOCK */}
                  <button
                    onClick={async () => {
                      const qty = prompt("Quantity to add:");
                      const name = prompt("Your name:");
                      const pass = prompt("Password:");

                      if (!qty || !name || !pass) return;

                      await fetch("/api/medicine/stock", {
                        method: "PUT",
                        body: JSON.stringify({
                          id: e._id,
                          quantity: qty,
                          name,
                          password: pass,
                        }),
                      });

                      fetchData();
                    }}
                  >
                    ➕
                  </button>

                  {/* ✏️ PRICE UPDATE */}
                  <button
                    onClick={async () => {
                      const cost = prompt("New cost price:");
                      const selling = prompt("New selling price:");
                      const name = prompt("Your name:");
                      const pass = prompt("Password:");

                      if (!cost || !selling || !name || !pass) return;

                      const res = await fetch("/api/medicine/price", {
                        method: "PUT",
                        body: JSON.stringify({
                          id: e._id,
                          costPrice: Number(cost),
                          sellingPrice: Number(selling),
                          name,
                          password: pass,
                        }),
                      });

                      const result = await res.json();

                      if (result.error) {
                        alert(result.error);
                      } else {
                        alert("Price updated");
                        fetchData();
                      }
                    }}
                  >
                    ✏️
                  </button>

                  {/* ❌ DELETE */}
                  <button
                    onClick={async () => {
                      const pass = prompt("Admin password:");
                      if (!pass) return;

                      await fetch("/api/medicine/delete", {
                        method: "DELETE",
                        body: JSON.stringify({
                          id: e._id,
                          password: pass,
                        }),
                      });

                      fetchData();
                    }}
                  >
                    ❌
                  </button>

                </div>
              </div>
            ))}

          </div>
        </div>
      </div>
    </>
  );
}