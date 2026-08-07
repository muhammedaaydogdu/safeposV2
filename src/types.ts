export interface CustomerAddress {
  id: number;
  customer_id: number;
  label: string;
  address: string;
  is_default: boolean;
  created_at: string;
}

export interface Customer {
  id: number;
  phone: string;
  full_name: string;
  address: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  addresses?: CustomerAddress[];
}

export interface Product {
  id: number;
  category: string;
  name: string;
  price: number;
  vat_rate: number; // e.g. 1, 10, 20 or custom percentage
  active: boolean;
  image_url?: string;
}

export interface Payment {
  id: number;
  name: string;
  active: boolean;
}

export interface OrderItem {
  id?: number;
  order_id?: number;
  product_id: number;
  product_name: string;
  quantity: number;
  unit_price: number;
  vat_rate: number;
  total: number;
}

export interface Order {
  id: number;
  customer_id: number;
  customer_name?: string;
  customer_phone?: string;
  payment_id: number;
  payment_name?: string;
  subtotal: number;
  vat_total: number;
  discount: number;
  total: number;
  note?: string;
  delivery_address: string;
  status: 'TAMAMLANDI' | 'HAZIRLANIYOR' | 'YOLDA' | 'İPTAL';
  created_at: string;
  items: OrderItem[];
}

export interface CallLog {
  id: number;
  customer_id?: number;
  phone: string;
  full_name: string;
  call_type: string;
  handled: boolean;
  created_at: string;
  customer?: Customer;
}

export interface Permission {
  pos: boolean;
  orders: boolean;
  customers: boolean;
  calls: boolean;
  products: boolean;
  reports: boolean;
  users: boolean;
  settings: boolean;
  printer: boolean;
  feedback: boolean;
}

export interface Role {
  id: string;
  name: string;
  description: string;
  permissions: Permission;
}

export interface User {
  id: number;
  username: string;
  full_name: string;
  email: string;
  role_id: string;
  active: boolean;
  created_at: string;
  last_login?: string;
}

export interface BusinessSettings {
  business_name: string;
  app_title: string;
  logo_url: string;
  email: string;
  phone: string;
  tax_office: string;
  tax_number: string;
  address: string;
  receipt_footer_note: string;
  currency_symbol: string;
  default_vat_rate: number;
}

export interface PrinterSettings {
  paper_width: '80mm' | '58mm' | 'A4';
  auto_print: boolean;
  show_logo: boolean;
  show_tax_details: boolean;
  show_customer_address: boolean;
  header_text: string;
  footer_text: string;
  font_size: 'normal' | 'large' | 'compact';
}

export interface Feedback {
  id: number;
  user_name: string;
  business_name: string;
  target_email: string;
  subject: string;
  category: 'Hata Bildirimi' | 'Öneri' | 'Teşekkür' | 'Ek İstek';
  message: string;
  status: 'Gönderildi' | 'İnceleniyor' | 'Çözüldü';
  created_at: string;
}

export interface TaxBreakdown {
  vat_1_base: number;
  vat_1_amount: number;
  vat_10_base: number;
  vat_10_amount: number;
  vat_20_base: number;
  vat_20_amount: number;
  custom_vat_base: number;
  custom_vat_amount: number;
  total_vat: number;
  estimated_muhtasar: number; // Withholding tax estimate
  stamp_tax: number; // Damga vergisi
  net_sales_excl_vat: number;
  gross_sales: number;
  total_discounts: number;
  net_profit_est: number;
}
