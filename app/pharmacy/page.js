import Link from "next/link"
import Navbar from "../components/Navbar"

const page = () => {
  return (
    <>
    <Navbar />
      <div className="flex w-screen  max-md:flex-col gap-3 h-screen max-md:h-auto max-md:overflow-scroll max-md:overflow-y-scroll justify-center items-center">
        <div className="w-[25vw] flex flex-col justify-around items-center border max-md:w-[90vw] mt-5 h-[50vh] max-md:h-[70vh] rounded p-2">
          <p>Inventory</p>
          <Link href={'/pharmacy/inventory'} className="w-[100%] cursor-pointer">
            <button className="border w-[100%] p-2 rounded text-sm">Go To Inventory</button>
          </Link>
        </div>
        <div className="w-[25vw] flex flex-col justify-around items-center border max-md:w-[90vw] mt-5 h-[50vh] max-md:h-[70vh] rounded p-2">
          <p>Sales</p>
          <Link href={'/pharmacy/sales'} className="w-[100%] cursor-pointer">
            <button className="border w-[100%] p-2 rounded text-sm">Go To Sales</button>
          </Link>        </div>
        <div className="w-[25vw] flex flex-col justify-around items-center border max-md:w-[90vw] mt-5 h-[50vh] max-md:h-[70vh] rounded p-2">
          <p>Reports</p>
          <Link href={'/pharmacy/reports'} className="w-[100%] cursor-pointer">
            <button className="border w-[100%] p-2 rounded text-sm">Go To Reports</button>
          </Link>
        </div>
      </div>
    </>
  )
}

export default page
