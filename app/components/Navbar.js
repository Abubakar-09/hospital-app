import Link from "next/link"

const Navbar = () => {
  return (
    <div className="h-10 text-2xl font-bold border-b  flex justify-center items-center">
     <Link href={'/'}>Navbar</Link>
    </div>
  )
}

export default Navbar
