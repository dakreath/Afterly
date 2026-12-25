import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";

/** The one send control used everywhere: a round mint icon button with the arrow. */
export function SendButton({ label, ...props }: { label: string } & Omit<React.ComponentProps<typeof Button>, "children" | "size">) {
  return (
    <Button aria-label={label} size="icon" title={props.type === "button" ? label : `${label} (⌘ or Ctrl + Enter)`} type="submit" {...props}>
      <ArrowUpRight size={18} />
    </Button>
  );
}
