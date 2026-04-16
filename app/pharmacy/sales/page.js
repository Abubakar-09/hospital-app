"use client";

import Navbar from "@/app/components/Navbar";
import { useEffect, useState } from "react";

export default function SalesPage() {
  const [medicines, setMedicines] = useState([]);
  const [selectedMed, setSelectedMed] = useState(null);

  const [quantity, setQuantity] = useState(1);
  const [discount, setDiscount] = useState(0);

  const [staffList, setStaffList] = useState([]);

  useEffect(() => {
    fetch("/api/staff")
      .then(res => res.json())
      .then(data => setStaffList(data));
  }, []);

  const [cart, setCart] = useState([]);

  const [name, setName] = useState("");
  const [password, setPassword] = useState("");

  // ✅ ONLY set date on client (no hydration issue)
  const [currentDate, setCurrentDate] = useState("");
  const [billNo, setBillNo] = useState(null);

  useEffect(() => {
    setCurrentDate(new Date().toLocaleString());
  }, []);

  // ✅ Fetch medicines
  const fetchMedicines = () => {
    fetch("/api/medicine")
      .then((res) => res.json())
      .then((data) => setMedicines(data));
  };

  useEffect(() => {
    fetchMedicines();
  }, []);

  const addToCart = () => {
    if (!selectedMed) return alert("Select medicine");
    if (quantity <= 0) return alert("Invalid quantity");

    const existingItem = cart.find(
      (item) => item.medicineId === selectedMed._id
    );

    const alreadyAddedQty = existingItem ? existingItem.quantity : 0;
    const remainingStock = selectedMed.stock - alreadyAddedQty;

    if (quantity > remainingStock) {
      return alert(`Only ${remainingStock} left in stock`);
    }

    if (existingItem) {
      const updatedCart = cart.map((item) =>
        item.medicineId === selectedMed._id
          ? {
            ...item,
            quantity: item.quantity + quantity,
            discount: item.discount + discount,
          }
          : item
      );
      setCart(updatedCart);
    } else {
      const item = {
        medicineId: selectedMed._id,
        name: selectedMed.name,
        quantity,
        sellingPrice: selectedMed.sellingPrice,
        costPrice: selectedMed.costPrice,
        discount,
      };

      setCart((prev) => [...prev, item]);
    }

    setQuantity(1);
    setDiscount(0);
  };

  const removeItem = (index) => {
    setCart(cart.filter((_, i) => i !== index));
  };

  const totalAmount = cart.reduce((acc, item) => {
    return acc + (item.sellingPrice * item.quantity - item.discount);
  }, 0);

  const submitSale = async () => {
    if (cart.length === 0) return alert("Cart is empty");
    if (!name || !password) return alert("Enter staff details");

    const res = await fetch("/api/sales", { // ✅ FIXED ROUTE
      method: "POST",
      headers: {
        "Content-Type": "application/json", // ✅ IMPORTANT
      },
      body: JSON.stringify({
        items: cart,
        name,
        password,
      }),
    });

    const data = await res.json();

    if (data.error) {
      alert(data.error);
    } else {
      alert("Sale completed");

      setBillNo(data.billNo); // ✅ FROM BACKEND
      window.print();
      setCart([]);

      fetchMedicines();
    }
  };

  const handlePrint = () => {
    if (cart.length === 0 && !billNo) {
      return alert("Nothing to print");
    }
    window.print();
  };

  return (
    <>
      <Navbar />
      <div className="p-5 flex flex-col gap-6">

        <h1 className="text-3xl font-bold text-center">SALES</h1>

        {/* 🔐 STAFF LOGIN */}
        <div className="flex gap-2 flex-wrap">
          {/* <input
            placeholder="Your Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="border p-2 rounded"
          /> */}
          {/* SELECT STAFF */}
          <select name="name" value={name} onChange={(e) => setName(e.target.value)} className="border p-2 rounded">
            <option value="">Select Name</option>
            {staffList.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>


          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="border p-2 rounded"
          />
        </div>

        {/* 🧾 SELECT MEDICINE */}
        <div className="flex gap-2 flex-wrap items-center">
          <select
            className="border p-2 rounded"
            onChange={(e) => {
              const med = medicines.find((m) => m._id === e.target.value);
              setSelectedMed(med);
            }}
          >
            <option>Select Medicine</option>
            {medicines.map((m) => (
              <option key={m._id} value={m._id}>
                {m.name}
              </option>
            ))}
          </select>

          <input
            type="number"
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
            className="border p-2 rounded w-20"
          />

          <input
            type="number"
            placeholder="Discount"
            value={discount}
            onChange={(e) => setDiscount(Number(e.target.value))}
            className="border p-2 rounded w-24"
          />

          <button
            onClick={addToCart}
            className="bg-black text-white px-4 py-2 rounded"
          >
            Add
          </button>
        </div>

        {/* 🛒 CART */}
        <div className="border rounded p-3">
          <h2 className="font-bold mb-2">Cart</h2>

          {cart.length === 0 ? (
            <p>No items</p>
          ) : (
            <div className="overflow-x-auto">
              <div className="min-w-[600px]">

                <div className="grid grid-cols-6 font-bold border-b pb-2 text-center">
                  <div>Name</div>
                  <div>Qty</div>
                  <div>Price</div>
                  <div>Discount</div>
                  <div>Total</div>
                  <div>Action</div>
                </div>

                {cart.map((item, i) => (
                  <div key={i} className="grid grid-cols-6 py-2 border-b text-center items-center">
                    <div className="break-words">{item.name}</div>
                    <div>{item.quantity}</div>
                    <div>{item.sellingPrice}</div>
                    <div>{item.discount}</div>
                    <div>
                      {item.sellingPrice * item.quantity - item.discount}
                    </div>
                    <button
                      onClick={() => removeItem(i)}
                      className="text-red-500"
                    >
                      ❌
                    </button>
                  </div>
                ))}

              </div>
            </div>
          )}
        </div>

        <div className="text-xl font-bold">
          Total: Rs {totalAmount}
        </div>

        <button
          onClick={submitSale}
          className="bg-green-600 text-white py-3 rounded"
        >
          Complete Sale
        </button>

        <button
          onClick={handlePrint}
          className="bg-black text-white px-4 py-2 rounded"
        >
          Print Receipt
        </button>

        {/* 🧾 PRINT AREA */}
        <div id="print-area" className="hidden print:block text-sm p-2">
          <h2 className="text-center font-bold">My Pharmacy</h2>

          {billNo && <p>Bill #: {billNo}</p>}
          {currentDate && <p>Date: {currentDate}</p>}

          <hr />

          {cart.map((item, i) => (
            <div key={i} className="flex justify-between">
              <span>{item.name} x{item.quantity}</span>
              <span>
                {item.sellingPrice * item.quantity - item.discount}
              </span>
            </div>
          ))}

          <hr />

          <p className="flex justify-between font-bold">
            <span>Total</span>
            <span>Rs {totalAmount}</span>
          </p>

          <p className="text-center mt-2">Thank You!</p>
        </div>

      </div>
    </>
  );
}