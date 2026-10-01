import api from "@/lib/api";
import { Products } from "../type";
import { ProductData } from "../type";

export const createProduct = async (productData: ProductData) => {
  console.log("PRODUCTDATA:", productData)
  const response = await api.post("/api/products", productData);
  return response.data;
};

export const getAllProducts = async () => {
  const response = await api.get("/api/products");
  return response.data;
};

export const getProductById = async (id: number) => {
  const response = await api.get(`/api/products/${id}`);
  return response.data;
};

export const getMyProducts = async () => {
  const response = await api.get<Products[]>("/api/products/my-products");
  return response.data;
};

export const updateProduct = async (id: number, product: ProductData) => {
  const response = await api.put(`/api/products/${id}`, product);

  return response.data;
};
export const deleteProduct = async (id: number) => {
  const response = await api.delete(`/api/products/${id}`);
  return response.data;
};
