"use client";

import Link from "next/link";
import { ArrowLeftSquareIcon } from "lucide-react";
import ForgotPasswordForm from "@/features/auth/components/ForgotPasswordForm";
import Image from "next/image";

export default function ForgotPasswordPage() {
  return (
    <div className="w-full">
      <main className="flex relative rounded-lg overflow-hidden h-[90dvh] max-h-[100%] min-w-5/6 w-full  bg-white">
        <section className="relative w-1/2 hidden lg:block">
          <Image
            alt="bnc-pic"
            src="/assets/bncPic.JPG"
            fill
            sizes="50vw"
            loading="eager"
            className="object-contain"
          />
        </section>
        <section className=" overflow-auto lg:w-1/2 w-full bg-white flex flex-col justify-center items-center">
          <header className="flex items-center justify-center w-full relative min-h-[40px]">
            <Link href="/auth/login">
              <ArrowLeftSquareIcon className="absolute left-1 top-2 w-6 h-6 md:w-8 md:h-8 " />
            </Link>
            <h1 className=" font-semibold text-lg md:text-xl max-[350px]:text-sm ">
              FORGOT YOUR PASSOWORD
            </h1>
          </header>
          <div className="flex justify-center w-full pt-2">
            <ForgotPasswordForm />
          </div>
          </section>
      </main>
    </div>
  );
}
