"use client";

import { useState, useEffect } from "react";
import { Star, Heart, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { getAllProducts } from "@/features/product/services/prod";



const categories = ["All", "T-Shirts", "Jeans", "Sneakers", "Hoodies", "Jackets", "Watches", "Shoes", "Basics"];
const sortOptions = ["Featured", "Price: Low to High", "Price: High to Low", "Rating", "Newest"];

export default function ProductsPage() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("Featured");
  const [liked, setLiked] = useState<number[]>([]);
 const [products, setProducts] = useState([]);
 const [loading, setLoading] = useState(true);
  

 useEffect(()=>{
  const fetchProducts = async ()=>{
    try{
      const data = await getAllProducts();
      setProducts(data);
    } catch (error) {
      console.error("Failed to fetch product", error);
    } finally {
      setLoading(false);
    }
  }
    fetchProducts();
    },[])



  const filteredProducts = products;


  if(loading){
    return(
      <div>
        <p>loading...</p>
      </div>
    )
  }


  if(products.length === 0){
    return(
      <div>
        <p>no Products available</p>
      </div>
    )
  }
  return (
    <div className="px-4 lg:px-20 py-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl lg:text-2xl font-bold text-gray-800">All Products</h1>
        <p className="text-sm text-gray-500"> items</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row gap-4 mb-6">
        {/* Categories */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition ${
                selectedCategory === cat
                  ? "bg-emerald-700 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Sort */}
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="px-4 py-2 border border-gray-200 rounded-xl text-sm outline-none focus:border-emerald-700"
        >
          {sortOptions.map((option) => (
            <option key={option} value={option}>{option}</option>
          ))}
        </select>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        
          <div  className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition group">
            
              <div className="relative bg-gray-100 h-40 lg:h-52 flex items-center justify-center">
                <span className="text-4xl lg:text-5xl">👕</span>
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    
                  }}
                  className="absolute top-2 right-2 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-sm"
                >
                  <Heart size={16}  />
                </button>
              </div>
            
            <div className="p-3 lg:p-4">
                <p className="text-sm lg:text-base font-medium text-gray-800 leading-tight mb-1 hover:text-emerald-700 transition">
                </p>
              <p className="text-base lg:text-lg font-bold text-gray-900 mb-2">₦</p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <Star size={12} className="fill-yellow-400 text-yellow-400" />
                  <span className="text-xs text-gray-500"></span>
                </div>
                <Button size="sm" variant="outline" className="hidden lg:block">
                  View Details
                </Button>
              </div>
            </div>
          </div>
  
      </div>
    </div>
  );
}