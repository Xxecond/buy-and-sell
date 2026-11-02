import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive:
          "bg-destructive text-white dark:text-slate-100 hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60",
        outline:
          "w-full border-emerald-600 border-2 text-emerald-600 hover:border-0 hover:text-white rounded-lg bg-transparent shadow-xs hover:bg-emerald-500 hover:text-white dark:bg-transparent text dark:hover:bg-emerald-900 text-sm md:text-base xl:text-lg",
        secondary:
          "w-full bg-white dark:bg-black dark:hover:bg-emerald-100 hover:bg-emerald-50 text-emerald-500 dark:text-green-100 rounded-lg text-sm md:text-base xl:text-lg ",
           secOutline:
          "w-full border-white border-2 text-white hover:border-0 hover:text-emerald-500 rounded-lg bg-transparent shadow-xs hover:bg-emerald-50 dark:bg-transparent text dark:hover:bg-emerald-900 text-sm md:text-base xl:text-lg",
        special:
          "w-full bg-emerald-600 dark:bg-emerald-950 dark:hover:bg-emerald-900 hover:bg-emerald-500 text-white dark:text-slate-100 rounded-lg text-sm md:text-base xl:text-lg ",
        ghost:
          "hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        sm: "h-8 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5",
        lg: "h-10 rounded-md px-6 has-[>svg]:px-4",
        icon: "size-9",
        "icon-sm": "size-8",
        "icon-lg": "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
