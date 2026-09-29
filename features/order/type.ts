export type CreateOrderData = {
  items: {
    productId: number;
    name: string;
    price: number;
    quantity: number;
    size?: string;
    color?: string;
    image?: string;
  }[];
  deliveryAddress: {
    fullName: string;
    phone: string;
    address: string;
    city: string;
    state: string;
  };
  PaymentMethod: PaymentMethod;
  totalAmount: number;
  shippingFee: number;
};

export type OrderData = {
  recipientName: string;
  phone: string;
  address: string;
  region: string;
  city: string;
  paymentMethod: PaymentMethod;
};

export type PaymentMethod = "MOBILE_MONEY" | "CARD" | "BANK_TRANSFER";
