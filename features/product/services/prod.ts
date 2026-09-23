import  api  from "@/lib/api";
import { Products } from "../types";
import { CreateProduct } from "../types";

  export const createProduct = async (productData:CreateProduct) => {
  const response = await api.post("/api/products", productData);
  return response.data;
};

export const getAllProducts = async () =>{
    const response = await api.get("/api/products" );
    return response.data;
};


export const getProductById = async (id:Number) =>{
    const response = await api.get(`/api/products/${id}` );
    return response.data;
};


export const getMyProducts = async () =>{
    const response = await api.get<Products[]>("/api/products/my-products");
    return response.data;
};