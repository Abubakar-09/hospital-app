"use client"
import { useEffect, useState } from "react"

export default function Home() {

  // ✅ current token being served
  const [currentToken, setcurrentToken] = useState(null)

  // ✅ auto-increment token
  const [generateToken, setgenerateToken] = useState(0)

  // ✅ form state
  const [formdata, setformdata] = useState({
    name: '',
    num: '',
    fees: '',
  })

  // ✅ main data array
  const [data, setdata] = useState([])


  // ✅ initial dummy data
  useEffect(() => {
    setdata([
      { name: "ho", num: "023213", fees: 100, token: 200, status: false },
      { name: "ho", num: "023213", fees: 100, token: 120, status: false },
      { name: "ho", num: "0213", fees: 1020, token: 310, status: false }
    ])
  }, [])


  // ✅ update current token (first non-green one)
  useEffect(() => {
    const item = data.find(e => e.status === false)
    setcurrentToken(item ? item.token : null)
  }, [data])


  // ✅ FIXED: handleChange (no array bug now)
  const handleChange = (e) => {
    setformdata({
      ...formdata,
      [e.target.name]: e.target.value // ✅ correct
    })
  }


  // ✅ add new entry
  const handleEnter = () => {

    // 🚫 prevent empty submission
    if (!formdata.name || !formdata.num || !formdata.fees) {
      alert("Please fill all fields")
      return
    }

    setdata(prev => [
      ...prev,
      {
        ...formdata,
        fees: Number(formdata.fees), // ✅ ensure number
        token: generateToken,
        status: false
      }
    ])

    // ✅ FIXED: safe state update
    setgenerateToken(prev => prev + 1)

    // ✅ reset form
    setformdata({
      name: '',
      num: '',
      fees: ''
    })
  }


  // ✅ reset everything
  const handleReset = () => {
    setdata([])
    setgenerateToken(0)
    setcurrentToken(null)
  }


  // ✅ FIXED: use unique token instead of name+num
  const handleStatus = (token) => {
    const updatedData = data.map((e) => {
      if (e.token === token) {
        return { ...e, status: true }
      }
      return e
    })

    setdata(updatedData)
  }


  // ✅ optional debug logger (correct way)
  useEffect(() => {
    console.log("Updated Data:", data)
  }, [data])


  return (
    <>
      <div className="flex flex-col items-center gap-7">

        {/* title */}
        <div className="text-4xl max-md:text-2xl font-bold w-screen flex justify-center">
          TOKEN SYS
        </div>

        {/* current token display */}
        <div className="w-[80vw] max-md:w-[90vw] flex justify-center max-md:text-xl max-md:h-12 rounded text-3xl font-semibold items-center h-25 bg-cyan-400">
          CURRENT TOKEN = {currentToken ?? "None"}
        </div>


        <div className="w-[80vw] max-md:w-[90vw] max-md:text-sm flex flex-col gap-7">

          {/* ================= FORM ================= */}
          <div className="flex gap-2 flex-wrap w-full max-md:justify-center">

            <input
              type="text"
              name="name"
              value={formdata.name}
              onChange={handleChange}
              placeholder="Enter Your Name"
              className="border p-1 rounded w-[25vw] max-md:w-full"
            />

            <input
              type="text"
              name="num"
              value={formdata.num}
              onChange={handleChange}
              placeholder="Enter Your Number"
              className="border p-1 rounded w-[25vw] max-md:w-full"
            />

            <input
              type="text"
              name="fees"
              value={formdata.fees}
              onChange={handleChange}
              placeholder="Enter Your fees"
              className="border p-1 rounded w-[25vw] max-md:w-full"
            />

            {/* token preview */}
            <input
              type="text"
              value={generateToken}
              readOnly
              className="border p-1 rounded w-[25vw] max-md:w-full"
            />

            {/* buttons */}
            <div className="flex flex-wrap gap-2">
              <div
                className="border p-1 rounded cursor-pointer w-[25vw]"
                onClick={handleEnter}
              >
                Enter
              </div>

              <div
                className="border p-1 rounded cursor-pointer w-[25vw]"
                onClick={handleReset}
              >
                Reset Table
              </div>
            </div>

          </div>


          {/* ================= TABLE ================= */}
          <div className="w-full rounded p-2 h-[40vh] overflow-auto">

            {/* header */}
            <div className="grid grid-cols-4 font-bold p-1 text-center text-sm md:text-base">
              <div>Name</div>
              <div>Number</div>
              <div>Fees</div>
              <div>Token #</div>
            </div>

            {/* rows */}
            {[...data]
              .sort((a, b) => a.status - b.status) // ✅ green goes down
              .map((e) => (
                <div
                  key={e.token}
                  className={`grid grid-cols-4 p-2 ${
                    e.status ? "bg-green-600" : ""
                  } items-center text-center border-t text-xs md:text-sm`}
                >
                  <div className="break-words">{e.name}</div>
                  <div className="break-words">{e.num}</div>
                  <div className="break-words">{e.fees}</div>

                  <div className="break-words flex gap-3 justify-center">
                    {e.token}

                    {/* ✅ FIXED: pass token */}
                    <span onClick={() => handleStatus(e.token)}>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        height="20px"
                        viewBox="0 -960 960 960"
                        className="border rounded-full cursor-pointer"
                        width="20px"
                        fill="#75FB4C"
                      >
                        <path d="M400-304 240-464l56-56 104 104 264-264 56 56-320 320Z" />
                      </svg>
                    </span>

                  </div>
                </div>
              ))}

          </div>

        </div>
      </div>
    </>
  )
}