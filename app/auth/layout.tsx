"use client"
export default function AuthLayout ({ children }: { children: React.ReactNode }){
    return(
        <div className="bg-emerald-600 h-dvh flex items-center justify-center p-4">
            {children}
        </div>
    )
}