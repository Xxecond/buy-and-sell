"use client";
import Link from "next/link";
import { ArrowLeftSquareIcon } from "lucide-react";
import { FaFacebook } from "react-icons/fa6";
import { FaXTwitter } from "react-icons/fa6";
import { FcGoogle } from "react-icons/fc";

import Image from "next/image";

import { SignupForm } from "@/features/auth/components";

export default function signUpPage() {
  return (
    <div className="w-full">
      <main className="flex relative rounded-lg overflow-hidden h-[90dvh] max-h-[100%] min-w-5/6 w-full bg-white">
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
          <header className=" flex items-center justify-center w-full relative min-h-[40px]">
            <Link href="/">
              <ArrowLeftSquareIcon className="absolute left-1 top-2 w-6 h-6 md:w-8 md:h-8 " />
            </Link>
            <h1 className="font-semibold text-lg md:text-xl max-[350px]:text-sm">
              SETUP YOUR ACCOUNT
            </h1>
          </header>
          <div className="w-full mx-auto flex flex-col items-center space-y-4 pt-2  ">
            <SignupForm />
          </div>
          <div className="pt-2  flex flex-col space-y-6 items-center w-full">
            <div className="flex items-center justify-end w-5/6 max-[350px]:w-[78%] ">
              <span className="flex-1 bg-emerald-600 h-[2px]  "></span>
              <span className="text-sm whitespace-nowrap">OR LOGIN WITH</span>

              <span className="flex-1 bg-emerald-600 h-[2px]"></span>
            </div>

            <nav className="py-2 flex items-center justify-evenly w-5/6 max-[350px]:w-[78%]">
              {/* GOOGLE */}
              <a
                href={`${process.env.NEXT_PUBLIC_API_URL}/api/auth/google`}
                aria-label="Continue with Google"
              >
                <div className="cursor-pointer flex flex-col items-center justify-center">
                  <div className="w-15 h-10 md:w-18 md:h-12 bg-white border border-gray-400 rounded-lg flex justify-center items-center max-[350px]:h-8 max-[350px]:w-12">
                    <FcGoogle className="w-6 h-6 md:w-8 md:h-8" />
                  </div>

                  <p className="text-sm md:text-base">GOOGLE</p>
                </div>
              </a>

              {/* X (TWITTER) */}
              <a
                href={`${process.env.NEXT_PUBLIC_API_URL}/api/auth/twitter`}
                aria-label="Continue with X"
              >
                <div className="cursor-pointer flex flex-col items-center justify-center">
                  <div className="w-15 h-10 md:w-18 md:h-12 bg-black text-white rounded-lg flex justify-center items-center max-[350px]:h-8 max-[350px]:w-12">
                    <FaXTwitter className="w-6 h-6 md:w-8 md:h-8" />
                  </div>

                  <p className="text-sm md:text-base">X</p>
                </div>
              </a>

              {/* FACEBOOK */}
              <a
                href={`${process.env.NEXT_PUBLIC_API_URL}/api/auth/facebook`}
                aria-label="Continue with Facebook"
              >
                <div className="cursor-pointer flex flex-col items-center justify-center">
                  <div className="w-15 h-10 md:w-18 md:h-12 bg-blue-600 text-white rounded-lg flex justify-center items-center max-[350px]:h-8 max-[350px]:w-12">
                    <FaFacebook className="w-6 h-6 md:w-8 md:h-8" />
                  </div>
                  <p className="text-sm md:text-base">FACEBOOK</p>
                </div>
              </a>
            </nav>
          </div>
        </section>
      </main>
    </div>
  );
}
