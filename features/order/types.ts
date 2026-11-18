export type PaymentMethod =
  | "MOBILE_MONEY"
  | "CARD"
  | "BANK_TRANSFER"
  | "CASH_ON_DELIVERY";

export type OrderItemStatus =
  | "PENDING"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export type PaymentStatus = "PENDING" | "PAID" | "FAILED";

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

  paymentMethod: PaymentMethod;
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

export type OrderProduct = {
  id: number;
  title: string;
  imageUrl: string;
  seller?: {
    name: string;
  };
};

export type OrderItem = {
  id: number;
  productId: number;
  quantity: number;
  price: number | string;
  status: OrderItemStatus;
  product: OrderProduct;
};

export type Order = {
  id: number;
  buyerId: number;

  recipientName: string;
  phone: string;
  address: string;
  city: string;
  region: string;

  totalPrice: number | string;
  shippingFee: number | string;

  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;

  status: OrderItemStatus;

  createdAt: string;
  updatedAt: string;

  items: OrderItem[];
};

export type AdminOrder = Order & {
  buyer: {
    id: number;
    name: string;
    email?: string;
  };
};
