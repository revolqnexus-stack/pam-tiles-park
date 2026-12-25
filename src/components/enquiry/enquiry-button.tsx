"use client";

import type { ReactNode } from "react";
import { buttonClass } from "@/components/ui/button";
import { useEnquiry, type EnquiryRequest } from "./enquiry-provider";

type Variant = Parameters<typeof buttonClass>[0];

/** Opens the enquiry dialog. Safe to render from Server Components. */
export function EnquiryButton({
  request,
  children,
  variant = "solid",
  className = "",
  icon,
  unstyled = false,
}: {
  request?: EnquiryRequest;
  children: ReactNode;
  variant?: Variant;
  className?: string;
  icon?: ReactNode;
  unstyled?: boolean;
}) {
  const { openEnquiry } = useEnquiry();
  return (
    <button
      type="button"
      onClick={() => openEnquiry(request)}
      className={unstyled ? className : buttonClass(variant, className)}
    >
      {children}
      {icon}
    </button>
  );
}
