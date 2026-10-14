export type WishlistItem = {
  id: number;
  product: {
    id: number;
    title: string;
    price: number | string;
    stock: number;
    imageUrl: string;
  };
};
