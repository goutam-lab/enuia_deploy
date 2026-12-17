import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-all duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070b11] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-5 [&_svg]:shrink-0 disabled:cursor-not-allowed",
  {
    variants: {
      variant: {
        default:
          "bg-emerald-400 text-[#051014] hover:bg-emerald-300 shadow-[0_8px_30px_-8px_rgba(52,211,153,0.55)] hover:shadow-[0_12px_36px_-6px_rgba(52,211,153,0.7)]",
        outline:
          "border border-white/15 bg-white/[0.04] text-slate-100 hover:bg-white/[0.1] hover:border-white/25 backdrop-blur-md",
        ghost:
          "text-slate-300 hover:bg-white/[0.08] hover:text-white",
        link: "text-emerald-300 underline-offset-4 hover:underline",
        iconButton:
          "border border-white/15 bg-white/[0.08] hover:bg-white/[0.16] text-white backdrop-blur-md",
      },
      size: {
        sm: "h-8 px-3.5 text-xs",
        default: "h-10 px-5 py-2",
        lg: "h-12 px-8 text-base",
        icon: "size-9",
        "icon-lg": "size-10",
        "icon-xl": "size-11",
      },
      shine: {
        true: "relative overflow-hidden after:absolute after:inset-0 after:bg-gradient-to-r after:from-transparent after:via-white/25 after:to-transparent after:animate-shine after:pointer-events-none",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
      shine: false,
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, shine, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, shine }), className)}
        ref={ref}
        {...props}
      />
    );
  }
);

Button.displayName = "Button";

export { Button, buttonVariants };
