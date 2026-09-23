export type Products ={
 id:string;
 title:string;
 description: string;
 price:string;
 available:boolean;
 sellerid:boolean;
 imageUrl: string;
 stock: number;   
}

export type CreateProduct ={
  title: string;
  description: string;
  price: number;
  available: boolean;
  categoryId: number;
  imageUrl: string;
  stock: number;

}