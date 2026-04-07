import Link from "next/link";
import Navbar from "./components/Navbar";

export default function HomePage() {
    return (
        <>
            <Navbar />
            <div className="w-screen h-screen max-md:h-auto py-7 flex gap-5 justify-center items-center max-md:flex-col">
                <div className="w-[30vw] h-[60vh] max-md:py-5 max-md:gap-5 max-md:h-auto max-md:w-[80vw] border rounded flex justify-around items-center flex-col">
                    <div className="text-3xl font-bold">Pharmacy</div>
                    <div className="w-[80%]">Lorem ipsum dolor sit amet consectetur adipisicing elit. Totam, molestias! Tempora iusto corrupti necessitatibus, quae ipsum ullam corporis fuga dolore, veniam voluptas alias? Optio quas sapiente iure sint, quis maxime!</div>
                    <div className="w-[90%] cursor-pointer items-center font-bold text-white bg-sky-300 rounded p-2">
                        <Link href={'/pharmacy'} className="flex justify-between">
                            <div className="">Button</div>
                            <div className="">{`>`}</div>
                        </Link>
                    </div>
                </div>
                <div className="w-[30vw] h-[60vh] max-md:py-5 max-md:gap-5 max-md:h-auto max-md:w-[80vw] border rounded flex justify-around items-center flex-col">
                    <div className="text-3xl font-bold">Token</div>
                    <div className="w-[80%]">Lorem ipsum dolor sit amet consectetur adipisicing elit. Totam, molestias! Tempora iusto corrupti necessitatibus, quae ipsum ullam corporis fuga dolore, veniam voluptas alias? Optio quas sapiente iure sint, quis maxime!</div>
                    <div className="w-[90%] cursor-pointer items-center font-bold text-white bg-sky-300 rounded p-2">
                        <Link href={'/token'} className="flex justify-between">
                            <div className="">Button</div>
                            <div className="">{`>`}</div>
                        </Link>
                    </div>
                </div>
            </div >
        </>
    );
}