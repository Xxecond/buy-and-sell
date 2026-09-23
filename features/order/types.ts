export type OrderData = {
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
  paymentMethod: string;
  totalAmount: number;
  shippingFee: number;
};
