
export interface PartyInfo {
  title: string;
  subtitle: string;
  companyName: string;
  address: string;
  phone: string;
  taxCode: string;
  account: string;
  representative: string;
  position: string;
  businessLicense: string;
}

export interface ServiceItem {
  id: number;
  description: string;
  unit: string;
  quantity: number;
  unitPrice: number;
  total: number;
}
