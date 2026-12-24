import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 border border-transparent text-[15px] font-medium whitespace-nowrap transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "button button-primary",
        primary: "button button-primary",
        secondary: "button button-secondary",
        quiet: "button button-quiet",
        text: "rounded-md bg-transparent p-0 text-inherit hover:bg-muted/50",
        outline: "button button-secondary",
        ghost: "button button-quiet",
        destructive: "button button-secondary text-destructive",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "",
        sm: "button-compact",
        lg: "min-h-11 px-5 text-[14px]",
        icon: "button-icon",
      },
      compact: {
        true: "button-compact",
        false: "",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
      compact: false,
    },
  },
);

type ButtonProps = Omit<ButtonPrimitive.Props, "className"> &
  Omit<VariantProps<typeof buttonVariants>, "compact"> & {
    className?: string;
    compact?: boolean;
  };

function Button({
  className,
  compact = false,
  size = "default",
  variant = "primary",
  ...props
}: ButtonProps) {
  return (
    <ButtonPrimitive
      className={cn(buttonVariants({ variant, size, compact }), className)}
      data-slot="button"
      {...props}
    />
  );
}

export { Button, buttonVariants };
