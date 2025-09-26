    // PetCatalogPage.tsx
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PlusIcon, HeartIcon } from "@heroicons/react/24/outline";

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  rating: number;
  description: string;
  image?: string;
}

const sampleProducts: Product[] = [
  {
    id: "1",
    name: "Dog Chew Toy",
    category: "Dog",
    price: 12.99,
    rating: 4.5,
    description: "Durable chew toy for dogs",
    image: "/images/dog-toy.jpg",
  },
  {
    id: "2",
    name: "Cat Scratcher",
    category: "Cat",
    price: 22.5,
    rating: 4.7,
    description: "Fun scratcher for cats",
    image: "/images/cat-scratcher.jpg",
  },
  {
    id: "3",
    name: "Bird Cage",
    category: "Bird",
    price: 120,
    rating: 4.2,
    description: "Spacious bird cage for small birds",
    image: "/images/bird-cage.jpg",
  },
  {
    id: "4",
    name: "Pet Collar",
    category: "Accessories",
    price: 15,
    rating: 4.8,
    description: "Comfortable pet collar",
    image: "/images/collar.jpg",
  },
];

const categories = ["All", "Dog", "Cat", "Bird", "Accessories"];

const PetCatalogPage: React.FC = () => {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 200]);
  const [cart, setCart] = useState<Product[]>([]);
  const [wishlist, setWishlist] = useState<Product[]>([]);

  useEffect(() => {
    const storedCart = localStorage.getItem("cart");
    const storedWishlist = localStorage.getItem("wishlist");
    if (storedCart) setCart(JSON.parse(storedCart));
    if (storedWishlist) setWishlist(JSON.parse(storedWishlist));
  }, []);

  const handleAddToCart = (product: Product) => {
    const exists = cart.find((p) => p.id === product.id);
    if (!exists) {
      const newCart = [...cart, { ...product }];
      setCart(newCart);
      localStorage.setItem("cart", JSON.stringify(newCart));
    }
  };

  const handleAddToWishlist = (product: Product) => {
    const exists = wishlist.find((p) => p.id === product.id);
    if (!exists) {
      const newWishlist = [...wishlist, { ...product }];
      setWishlist(newWishlist);
      localStorage.setItem("wishlist", JSON.stringify(newWishlist));
    }
  };

  const filteredProducts = sampleProducts.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) &&
      (selectedCategory === "All" || p.category === selectedCategory) &&
      p.price >= priceRange[0] &&
      p.price <= priceRange[1]
  );

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
      {/* Left Sidebar */}
      <aside className="w-full md:w-1/4 bg-white p-4 shadow-md md:h-screen sticky top-0">
        <h2 className="text-xl font-semibold mb-4">Filters</h2>
        {/* Search */}
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full border border-gray-300 rounded-full px-3 py-2 mb-4 focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
        {/* Categories */}
        <div className="mb-4">
          <h3 className="font-semibold mb-2">Category</h3>
          <div className="flex flex-col gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`text-left px-3 py-1 rounded ${
                  selectedCategory === cat
                    ? "bg-blue-400 text-white"
                    : "bg-gray-100 text-gray-700"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
        {/* Price Range */}
        <div className="mb-4">
          <h3 className="font-semibold mb-2">Price Range</h3>
          <div className="flex items-center gap-2">
            <input
              type="number"
              value={priceRange[0]}
              min={0}
              max={priceRange[1]}
              onChange={(e) =>
                setPriceRange([Number(e.target.value), priceRange[1]])
              }
              className="w-16 border border-gray-300 rounded px-2 py-1"
            />
            <span>-</span>
            <input
              type="number"
              value={priceRange[1]}
              min={priceRange[0]}
              max={500}
              onChange={(e) =>
                setPriceRange([priceRange[0], Number(e.target.value)])
              }
              className="w-16 border border-gray-300 rounded px-2 py-1"
            />
          </div>
        </div>
      </aside>

      {/* Product Grid */}
      <main className="flex-1 p-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        <AnimatePresence>
          {filteredProducts.map((product) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              whileHover={{ scale: 1.05 }}
              className="bg-white rounded-xl shadow-md overflow-hidden flex flex-col justify-between"
            >
              <img
                src={product.image}
                alt={product.name}
                className="h-48 w-full object-cover"
              />
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-semibold">{product.name}</h3>
                  <p className="text-sm text-gray-600">{product.description}</p>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <span className="font-bold text-blue-600">${product.price}</span>
                  <span className="text-yellow-400">
                    {"★".repeat(Math.floor(product.rating))}
                  </span>
                </div>
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => handleAddToCart(product)}
                    className="flex-1 py-2 bg-blue-500 text-white rounded-full flex items-center justify-center gap-1 hover:bg-blue-600 transition"
                  >
                    <PlusIcon className="w-5 h-5" /> Add to Cart
                  </button>
                  <button
                    onClick={() => handleAddToWishlist(product)}
                    className="p-2 bg-pink-500 text-white rounded-full flex items-center justify-center hover:bg-pink-600 transition"
                  >
                    <HeartIcon className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default PetCatalogPage;
