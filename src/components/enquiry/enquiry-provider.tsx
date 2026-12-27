"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { EnquiryKind, MessageInput, ProductLine } from "@/lib/whatsapp/messages";
import dynamic from "next/dynamic";

// The form and its validation load the first time someone opens it, not with every page
const EnquiryDialog = dynamic(() => import("./enquiry-dialog").then((m) => m.EnquiryDialog), { ssr: false });

export type EnquiryRequest = {
  /** Omit to let the visitor choose the enquiry type */
  kind?: EnquiryKind;
  product?: ProductLine;
  productSlug?: string;
  products?: ProductLine[];
  quantity?: MessageInput["quantity"];
  roomType?: string;
};

type EnquiryContextValue = {
  openEnquiry: (request?: EnquiryRequest) => void;
};

const EnquiryContext = createContext<EnquiryContextValue | null>(null);

export function EnquiryProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<EnquiryRequest | null>(null);
  // Bumped on every open so the dialog's internal state resets
  const [session, setSession] = useState(0);

  const openEnquiry = useCallback((next: EnquiryRequest = {}) => {
    setRequest(next);
    setSession((s) => s + 1);
  }, []);

  const value = useMemo(() => ({ openEnquiry }), [openEnquiry]);

  return (
    <EnquiryContext.Provider value={value}>
      {children}
      {session > 0 && <EnquiryDialog key={session} request={request} onClose={() => setRequest(null)} />}
    </EnquiryContext.Provider>
  );
}

export function useEnquiry(): EnquiryContextValue {
  const ctx = useContext(EnquiryContext);
  if (!ctx) throw new Error("useEnquiry must be used inside <EnquiryProvider>");
  return ctx;
}
