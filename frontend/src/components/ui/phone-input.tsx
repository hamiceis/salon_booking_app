import React from "react";
import Cleave from "cleave.js/react";
import "cleave.js/dist/addons/cleave-phone.br"; // Import phone formatting for BR
import { cn } from "@/lib/utils";

export interface PhoneInputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  value?: string;
  onChange?: React.ChangeEventHandler<HTMLInputElement>;
}

const PhoneInput = React.forwardRef<HTMLInputElement, PhoneInputProps>(
  ({ className, value, onChange, ...props }, ref) => {
    return (
      <Cleave
        className={cn(
          "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
          className
        )}
        options={{
          phone: true,
          phoneRegionCode: "BR",
        }}
        value={value}
        onChange={onChange}
        htmlRef={htmlRef => {
          if (typeof ref === "function") {
            ref(htmlRef);
          } else if (ref) {
            ref.current = htmlRef;
          }
        }}
        {...props}
      />
    );
  }
);

PhoneInput.displayName = "PhoneInput";

export { PhoneInput };
