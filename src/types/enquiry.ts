export type EnquiryType = "general" | "product" | "visit" | "bulk" | "quotation";

export type EnquiryProductContext = {
  name: string;
  category: string;
  finish: string;
  size?: string;
  referenceCode?: string | null;
  url?: string;
};

export type EnquiryQuantityContext = {
  roomArea: string;
  tileSize: string;
  wastagePercent: number;
  estimatedTiles: number;
  productName?: string;
};

export type EnquiryContext = {
  product?: EnquiryProductContext;
  products?: EnquiryProductContext[];
  quantity?: EnquiryQuantityContext;
  roomType?: string;
};

export type EnquiryDetails = {
  name: string;
  phone?: string;
  locality?: string;
  preferredDate?: string;
  projectType?: string;
  approximateArea?: string;
  message?: string;
};
