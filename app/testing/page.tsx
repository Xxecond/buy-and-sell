"use client";

import { useEffect, useState } from "react";

export default function Testing() {
  const all = [
    "h-[50%] bg-red-900",

    "h-[40%] bg-blue-900",
    "h-[30%] bg-blue-700",
    "h-[25%] bg-blue-500",
    "h-[50%] bg-blue-300",
    "h-[15%] bg-blue-100",
    "h-[20%] bg-yellow-500",
  ];

  const [changes, setChanges] = useState(0);

  const Switch = () => {
    return setChanges((prevIndex) => (prevIndex + 1) % all.length);
  };
  return (
    <div className="w-screen h-[80dvh] bg-black flex flex-col justify-center items-center py-10 gap-5">
      <p className={` ${all[changes]} w-1/3 text-black`}></p>
      <p className="w-1/3 h-1/3 bg-white text-black"></p>
      <button className=" bg-white px-9 rounded-xl text-black" onClick={Switch}>
        hello
      </button>
    </div>
  );
}
