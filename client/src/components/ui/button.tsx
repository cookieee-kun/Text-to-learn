import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const styles = cva(
  "action inline-flex items-center justify-center gap-2 rounded-xl px-4 min-h-11 font-semibold text-sm disabled:opacity-60",
  {
    variants: {
      variant: {
        default: "bg-[#126356] text-white hover:bg-[#0b4b41]",
        light: "bg-[#ffdf99] text-[#183c37] hover:bg-[#ffecc1]",
        ghost: "hover:bg-black/5",
      },
    },
    defaultVariants: { variant: "default" },
  },
);
export function Button({
  asChild,
  variant,
  className,
  ...props
}: ComponentProps<"button"> &
  VariantProps<typeof styles> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(styles({ variant }), className)} {...props} />;
}
