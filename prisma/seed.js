// Seed script — populates the database with all stores, categories, and products.
// Run with: npm run db:seed

const { PrismaClient } = require('@prisma/client');
require('dotenv').config();

const prisma = new PrismaClient();

// ─── Store + category definitions ─────────────────────────────────────────────

const STORES = [
  {
    slug: 'shoppers',
    name: 'Shoppers Drug Mart',
    logoUrl: 'https://logo.clearbit.com/shoppersdrugmart.ca',
    tagline: 'Health, Beauty & Everyday Essentials',
    address: '100 Queens Quay W, Toronto, ON',
    distance: '0.4 km',
    deliveryFee: 3.99,
    freeDeliveryThreshold: 40,
    minOrder: 10,
    rating: 4.6,
    reviewCount: 1240,
    isOpen: true,
    deliveryTimeMin: 25,
    deliveryTimeMax: 35,
    categories: [
      { slug: 'health',        name: 'Health & Medicine',       sortOrder: 0 },
      { slug: 'beauty',        name: 'Beauty & Skincare',       sortOrder: 1 },
      { slug: 'personal_care', name: 'Personal Care',           sortOrder: 2 },
      { slug: 'vitamins',      name: 'Vitamins & Supplements',  sortOrder: 3 },
      { slug: 'household',     name: 'Household',               sortOrder: 4 },
      { slug: 'baby',          name: 'Baby & Family',           sortOrder: 5 },
    ],
  },
  {
    slug: 'ebgames',
    name: 'EB Games',
    logoUrl: 'https://logo.clearbit.com/ebgames.ca',
    tagline: 'Games, Consoles & Collectibles',
    address: '220 Yonge St, Toronto, ON',
    distance: '0.9 km',
    deliveryFee: 4.99,
    freeDeliveryThreshold: 60,
    minOrder: 15,
    rating: 4.4,
    reviewCount: 876,
    isOpen: true,
    deliveryTimeMin: 30,
    deliveryTimeMax: 40,
    categories: [
      { slug: 'ps5',         name: 'PS5 Games',                  sortOrder: 0 },
      { slug: 'xbox',        name: 'Xbox Games',                  sortOrder: 1 },
      { slug: 'switch',      name: 'Nintendo Switch',             sortOrder: 2 },
      { slug: 'controllers', name: 'Controllers & Accessories',   sortOrder: 3 },
      { slug: 'collectibles',name: 'Collectibles & Merch',        sortOrder: 4 },
      { slug: 'headsets',    name: 'Gaming Headsets',             sortOrder: 5 },
    ],
  },
  {
    slug: 'walmart',
    name: 'Walmart',
    logoUrl: 'https://logo.clearbit.com/walmart.com',
    tagline: 'Save Money. Live Better.',
    address: '900 Dufferin St, Toronto, ON',
    distance: '1.2 km',
    deliveryFee: 2.99,
    freeDeliveryThreshold: 35,
    minOrder: 10,
    rating: 4.2,
    reviewCount: 3450,
    isOpen: true,
    deliveryTimeMin: 35,
    deliveryTimeMax: 45,
    categories: [
      { slug: 'electronics', name: 'Electronics',        sortOrder: 0 },
      { slug: 'home',        name: 'Home & Living',      sortOrder: 1 },
      { slug: 'clothing',    name: 'Clothing Basics',    sortOrder: 2 },
      { slug: 'stationery',  name: 'Office & Stationery',sortOrder: 3 },
      { slug: 'toys',        name: 'Toys & Games',       sortOrder: 4 },
      { slug: 'sports',      name: 'Sports & Fitness',   sortOrder: 5 },
    ],
  },
  {
    slug: 'bestbuy',
    name: 'Best Buy',
    logoUrl: 'https://logo.clearbit.com/bestbuy.com',
    tagline: 'Expert Service. Unbeatable Price.',
    address: '2300 Yonge St, Toronto, ON',
    distance: '1.6 km',
    deliveryFee: 4.99,
    freeDeliveryThreshold: 50,
    minOrder: 20,
    rating: 4.5,
    reviewCount: 2100,
    isOpen: true,
    deliveryTimeMin: 30,
    deliveryTimeMax: 45,
    categories: [
      { slug: 'phones',    name: 'Phones & Accessories',    sortOrder: 0 },
      { slug: 'audio',     name: 'Audio & Headphones',      sortOrder: 1 },
      { slug: 'computers', name: 'Computers & Accessories', sortOrder: 2 },
      { slug: 'smarthome', name: 'Smart Home',              sortOrder: 3 },
      { slug: 'cables',    name: 'Cables & Adapters',       sortOrder: 4 },
      { slug: 'gaming',    name: 'PC Gaming',               sortOrder: 5 },
    ],
  },
  {
    slug: 'canadiantire',
    name: 'Canadian Tire',
    logoUrl: 'https://logo.clearbit.com/canadiantire.ca',
    tagline: 'Tools, Auto, Sports & Outdoor',
    address: '839 Wilson Ave, Toronto, ON',
    distance: '2.1 km',
    deliveryFee: 3.99,
    freeDeliveryThreshold: 45,
    minOrder: 15,
    rating: 4.3,
    reviewCount: 1890,
    isOpen: false,
    openTime: 'Opens at 9:00 AM',
    deliveryTimeMin: 35,
    deliveryTimeMax: 45,
    categories: [
      { slug: 'auto',    name: 'Automotive',              sortOrder: 0 },
      { slug: 'tools',   name: 'Tools & Hardware',        sortOrder: 1 },
      { slug: 'sports',  name: 'Sports & Recreation',     sortOrder: 2 },
      { slug: 'outdoor', name: 'Outdoor & Garden',        sortOrder: 3 },
      { slug: 'storage', name: 'Storage & Organization',  sortOrder: 4 },
      { slug: 'lighting',name: 'Lighting & Electrical',   sortOrder: 5 },
    ],
  },
];

// ─── Products (keyed by store slug) ───────────────────────────────────────────

const PRODUCTS = {
  shoppers: [
    { categoryId:'health',        name:'Advil Extra Strength',          brand:'Advil',      price:12.99, originalPrice:15.99, unit:'72 caplets',     imageUrl:'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&h=400&fit=crop', badge:'SALE',      rating:4.8, reviews:1230, inStock:true },
    { categoryId:'health',        name:'Tylenol Regular Strength',      brand:'Tylenol',    price:9.99,  originalPrice:null,  unit:'100 tablets',    imageUrl:'https://images.unsplash.com/photo-1626686028559-14d2f680b6e4?w=400&h=400&fit=crop', badge:null,        rating:4.7, reviews:980,  inStock:true },
    { categoryId:'health',        name:'Reactine Allergy Relief',       brand:'Reactine',   price:19.99, originalPrice:24.99, unit:'30 tablets',     imageUrl:'https://images.unsplash.com/photo-1631729371195-03d3e9bfa9ae?w=400&h=400&fit=crop', badge:'SALE',      rating:4.6, reviews:654,  inStock:true },
    { categoryId:'health',        name:"Buckley's Cough Syrup",         brand:"Buckley's",  price:11.49, originalPrice:null,  unit:'150ml',          imageUrl:'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=400&h=400&fit=crop', badge:null,        rating:4.4, reviews:432,  inStock:true },
    { categoryId:'health',        name:'Band-Aid Flexible Fabric',      brand:'Band-Aid',   price:7.99,  originalPrice:null,  unit:'40 count',       imageUrl:'https://images.unsplash.com/photo-1603398938378-e54eab446dde?w=400&h=400&fit=crop', badge:'POPULAR',   rating:4.9, reviews:2100, inStock:true },
    { categoryId:'beauty',        name:'Neutrogena Hydro Boost Gel',    brand:'Neutrogena', price:22.99, originalPrice:28.99, unit:'50ml',           imageUrl:'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400&h=400&fit=crop', badge:'SALE',      rating:4.7, reviews:876,  inStock:true },
    { categoryId:'beauty',        name:'CeraVe Moisturizing Cream',     brand:'CeraVe',     price:18.99, originalPrice:null,  unit:'250ml',          imageUrl:'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400&h=400&fit=crop', badge:'BESTSELLER',rating:4.9, reviews:3200, inStock:true },
    { categoryId:'beauty',        name:'Maybelline Fit Me Foundation',  brand:'Maybelline', price:14.99, originalPrice:null,  unit:'30ml',           imageUrl:'https://images.unsplash.com/photo-1596462502278-27bfdc403816?w=400&h=400&fit=crop', badge:null,        rating:4.5, reviews:1450, inStock:true },
    { categoryId:'beauty',        name:"L'Oreal Revitalift Serum",      brand:"L'Oreal",    price:29.99, originalPrice:38.99, unit:'30ml',           imageUrl:'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=400&h=400&fit=crop', badge:'SALE',      rating:4.6, reviews:765,  inStock:true },
    { categoryId:'beauty',        name:'Nivea Body Lotion',             brand:'Nivea',      price:8.99,  originalPrice:null,  unit:'400ml',          imageUrl:'https://images.unsplash.com/photo-1608248597279-f99d4e31f702?w=400&h=400&fit=crop', badge:null,        rating:4.5, reviews:1890, inStock:true },
    { categoryId:'personal_care', name:'Oral-B Pro 500 Toothbrush',     brand:'Oral-B',     price:34.99, originalPrice:44.99, unit:'1 unit',         imageUrl:'https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?w=400&h=400&fit=crop', badge:'SALE',      rating:4.7, reviews:543,  inStock:true },
    { categoryId:'personal_care', name:'Colgate Total Toothpaste',      brand:'Colgate',    price:5.49,  originalPrice:null,  unit:'130ml',          imageUrl:'https://images.unsplash.com/photo-1625772292890-5f3a75e7bf2c?w=400&h=400&fit=crop', badge:null,        rating:4.6, reviews:2340, inStock:true },
    { categoryId:'personal_care', name:'Gillette Mach3 Razor',          brand:'Gillette',   price:12.99, originalPrice:null,  unit:'1 + 2 cartridges',imageUrl:'https://images.unsplash.com/photo-1621798130205-5cc7a4b63285?w=400&h=400&fit=crop',badge:'POPULAR',  rating:4.5, reviews:987,  inStock:true },
    { categoryId:'personal_care', name:'Dove Sensitive Bar Soap',       brand:'Dove',       price:6.99,  originalPrice:null,  unit:'6 × 90g',        imageUrl:'https://images.unsplash.com/photo-1600857544200-b6b6e5b8c3e7?w=400&h=400&fit=crop', badge:null,        rating:4.7, reviews:1234, inStock:true },
    { categoryId:'vitamins',      name:'Centrum Adult Multivitamin',    brand:'Centrum',    price:24.99, originalPrice:31.99, unit:'90 tablets',     imageUrl:'https://images.unsplash.com/photo-1550572018-4fdd2f37e1a0?w=400&h=400&fit=crop', badge:'SALE',      rating:4.7, reviews:1890, inStock:true },
    { categoryId:'vitamins',      name:'Jamieson Vitamin D3 1000 IU',   brand:'Jamieson',   price:12.99, originalPrice:null,  unit:'150 softgels',   imageUrl:'https://images.unsplash.com/photo-1608247972764-79e7dd854abb?w=400&h=400&fit=crop', badge:null,        rating:4.8, reviews:2300, inStock:true },
    { categoryId:'vitamins',      name:'Omega-3 Fish Oil 1000mg',       brand:'GNC',        price:19.99, originalPrice:null,  unit:'90 softgels',    imageUrl:'https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=400&h=400&fit=crop', badge:null,        rating:4.6, reviews:765,  inStock:true },
    { categoryId:'household',     name:'Tide PODS Original',            brand:'Tide',       price:16.99, originalPrice:21.99, unit:'35 pods',        imageUrl:'https://images.unsplash.com/photo-1582735689369-4fe89db7114c?w=400&h=400&fit=crop', badge:'SALE',      rating:4.8, reviews:3400, inStock:true },
    { categoryId:'household',     name:'Mr. Clean Magic Eraser',        brand:'Mr. Clean',  price:6.99,  originalPrice:null,  unit:'4 pack',         imageUrl:'https://images.unsplash.com/photo-1563453392212-326f5e854473?w=400&h=400&fit=crop', badge:null,        rating:4.7, reviews:1234, inStock:true },
    { categoryId:'baby',          name:'Huggies Little Movers Diapers', brand:'Huggies',    price:29.99, originalPrice:37.99, unit:'Size 4, 64 count',imageUrl:'https://images.unsplash.com/photo-1515488042361-ee0e0194d7ee?w=400&h=400&fit=crop',badge:'SALE',     rating:4.7, reviews:876,  inStock:true },
    { categoryId:'baby',          name:'Pampers Baby Wipes',            brand:'Pampers',    price:9.99,  originalPrice:null,  unit:'216 count',      imageUrl:'https://images.unsplash.com/photo-1625895197185-efcec01cffe0?w=400&h=400&fit=crop', badge:'POPULAR',   rating:4.8, reviews:2100, inStock:true },
  ],
  ebgames: [
    { categoryId:'ps5',         name:'Spider-Man 2',              brand:'Sony',             price:79.99, originalPrice:null,  unit:'PS5',            imageUrl:'https://images.unsplash.com/photo-1612036782180-6b1958e79248?w=400&h=400&fit=crop', badge:'BESTSELLER',rating:4.9, reviews:4500, inStock:true },
    { categoryId:'ps5',         name:'Hogwarts Legacy',           brand:'WB Games',         price:59.99, originalPrice:79.99, unit:'PS5',            imageUrl:'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=400&h=400&fit=crop', badge:'SALE',      rating:4.7, reviews:3200, inStock:true },
    { categoryId:'ps5',         name:'God of War Ragnarök',       brand:'Sony',             price:54.99, originalPrice:79.99, unit:'PS5',            imageUrl:'https://images.unsplash.com/photo-1621963576280-e2c3d2de7636?w=400&h=400&fit=crop', badge:'SALE',      rating:4.9, reviews:5600, inStock:true },
    { categoryId:'ps5',         name:'EA Sports FC 25',           brand:'EA',               price:79.99, originalPrice:null,  unit:'PS5',            imageUrl:'https://images.unsplash.com/photo-1614632537423-1e6c2e7e0aae?w=400&h=400&fit=crop', badge:'NEW',       rating:4.3, reviews:1200, inStock:true },
    { categoryId:'xbox',        name:'Halo Infinite',             brand:'Xbox Game Studios', price:39.99, originalPrice:59.99, unit:'Xbox Series X',  imageUrl:'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=400&h=400&fit=crop', badge:'SALE',      rating:4.5, reviews:2100, inStock:true },
    { categoryId:'xbox',        name:'Forza Horizon 5',           brand:'Xbox Game Studios', price:49.99, originalPrice:null,  unit:'Xbox Series X',  imageUrl:'https://images.unsplash.com/photo-1547086220-67e96bb3aa0f?w=400&h=400&fit=crop', badge:'POPULAR',   rating:4.8, reviews:3400, inStock:true },
    { categoryId:'switch',      name:'Zelda: Tears of the Kingdom',brand:'Nintendo',        price:79.99, originalPrice:null,  unit:'Switch',         imageUrl:'https://images.unsplash.com/photo-1642479755126-5e5e2a27f8f8?w=400&h=400&fit=crop', badge:'BESTSELLER',rating:4.9, reviews:6700, inStock:true },
    { categoryId:'switch',      name:'Mario Kart 8 Deluxe',       brand:'Nintendo',         price:59.99, originalPrice:null,  unit:'Switch',         imageUrl:'https://images.unsplash.com/photo-1511882150785-ba14be5febbe?w=400&h=400&fit=crop', badge:null,        rating:4.9, reviews:8900, inStock:true },
    { categoryId:'switch',      name:'Pokémon Scarlet',           brand:'Nintendo',         price:64.99, originalPrice:null,  unit:'Switch',         imageUrl:'https://images.unsplash.com/photo-1562751362-01596e3ba4e2?w=400&h=400&fit=crop', badge:null,        rating:4.4, reviews:3400, inStock:true },
    { categoryId:'controllers', name:'PS5 DualSense Controller',  brand:'Sony',             price:89.99, originalPrice:null,  unit:'Midnight Black', imageUrl:'https://images.unsplash.com/photo-1592861956120-e524fc739696?w=400&h=400&fit=crop', badge:null,        rating:4.8, reviews:2300, inStock:true },
    { categoryId:'controllers', name:'Xbox Wireless Controller',  brand:'Microsoft',        price:79.99, originalPrice:89.99, unit:'Carbon Black',   imageUrl:'https://images.unsplash.com/photo-1493711662062-fa541adb3fc8?w=400&h=400&fit=crop', badge:'SALE',      rating:4.7, reviews:1870, inStock:true },
    { categoryId:'controllers', name:'Nintendo Pro Controller',   brand:'Nintendo',         price:84.99, originalPrice:null,  unit:'Switch',         imageUrl:'https://images.unsplash.com/photo-1580327932320-8a3c2efdc1fd?w=400&h=400&fit=crop', badge:null,        rating:4.7, reviews:1560, inStock:true },
    { categoryId:'collectibles',name:"Funko Pop! Link (Zelda)",   brand:'Funko',            price:14.99, originalPrice:null,  unit:'Vinyl Figure #21',imageUrl:'https://images.unsplash.com/photo-1608236415113-eca0e80c1b96?w=400&h=400&fit=crop',badge:null,        rating:4.5, reviews:432,  inStock:true },
    { categoryId:'collectibles',name:'EB Games Gift Card $50',    brand:'EB Games',         price:50.00, originalPrice:null,  unit:'$50 value',      imageUrl:'https://images.unsplash.com/photo-1549465030-0ce7ce4d8cbf?w=400&h=400&fit=crop', badge:'POPULAR',   rating:4.9, reviews:5600, inStock:true },
    { categoryId:'headsets',    name:'Turtle Beach Recon 70',     brand:'Turtle Beach',     price:49.99, originalPrice:69.99, unit:'Multi-platform', imageUrl:'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=400&h=400&fit=crop', badge:'SALE',      rating:4.3, reviews:765,  inStock:true },
    { categoryId:'headsets',    name:'SteelSeries Arctis Nova 1', brand:'SteelSeries',      price:79.99, originalPrice:null,  unit:'Multi-platform', imageUrl:'https://images.unsplash.com/photo-1618366712010-f4ae9c647eec?w=400&h=400&fit=crop', badge:null,        rating:4.6, reviews:543,  inStock:true },
  ],
  walmart: [
    { categoryId:'electronics', name:'Anker USB-C Charger 45W',       brand:'Anker',         price:29.99, originalPrice:39.99, unit:'GaN compact',    imageUrl:'https://images.unsplash.com/photo-1620121692628-7d220bb8a4eb?w=400&h=400&fit=crop', badge:'SALE',      rating:4.7, reviews:2340, inStock:true },
    { categoryId:'electronics', name:'JLab Air Wireless Earbuds',      brand:'JLab',          price:24.99, originalPrice:null,  unit:'Bluetooth 5.0',  imageUrl:'https://images.unsplash.com/photo-1590658165737-15a047b7f5f4?w=400&h=400&fit=crop', badge:null,        rating:4.1, reviews:876,  inStock:true },
    { categoryId:'electronics', name:'Onn 10000mAh Power Bank',        brand:'Onn',           price:22.97, originalPrice:null,  unit:'USB-A + USB-C',  imageUrl:'https://images.unsplash.com/photo-1582735639122-4a9b87c5d3e9?w=400&h=400&fit=crop', badge:null,        rating:4.0, reviews:543,  inStock:true },
    { categoryId:'electronics', name:'Roku Streaming Stick 4K',        brand:'Roku',          price:49.99, originalPrice:59.99, unit:'Voice remote',   imageUrl:'https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=400&h=400&fit=crop', badge:'SALE',      rating:4.6, reviews:1230, inStock:true },
    { categoryId:'home',        name:'Yankee Candle Large Jar',        brand:'Yankee Candle', price:19.97, originalPrice:29.99, unit:'623g',           imageUrl:'https://images.unsplash.com/photo-1513201099705-a9746e1e201f?w=400&h=400&fit=crop', badge:'SALE',      rating:4.7, reviews:987,  inStock:true },
    { categoryId:'home',        name:'Febreze Air Freshener Spray',    brand:'Febreze',       price:7.97,  originalPrice:null,  unit:'2 pack',         imageUrl:'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400&h=400&fit=crop', badge:'POPULAR',   rating:4.6, reviews:1890, inStock:true },
    { categoryId:'clothing',    name:"Hanes Men's T-Shirt 3-Pack",     brand:'Hanes',         price:14.97, originalPrice:null,  unit:'Assorted M–XXL', imageUrl:'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=400&fit=crop', badge:null,        rating:4.3, reviews:2100, inStock:true },
    { categoryId:'clothing',    name:'Fruit of the Loom Socks 10-Pack',brand:'Fruit of the Loom',price:12.97,originalPrice:null,unit:'White crew',     imageUrl:'https://images.unsplash.com/photo-1578874691223-64558a3ca096?w=400&h=400&fit=crop', badge:null,        rating:4.5, reviews:3400, inStock:true },
    { categoryId:'stationery',  name:'BIC Cristal Pens 10-Pack',       brand:'BIC',           price:5.97,  originalPrice:null,  unit:'Black medium',   imageUrl:'https://images.unsplash.com/photo-1567016526542-f37fb17e9484?w=400&h=400&fit=crop', badge:null,        rating:4.5, reviews:1234, inStock:true },
    { categoryId:'stationery',  name:'HP Everyday Paper 500-Sheet',    brand:'HP',            price:9.97,  originalPrice:null,  unit:'8.5×11, 20lb',   imageUrl:'https://images.unsplash.com/photo-1531346680769-a1d79b57de5c?w=400&h=400&fit=crop', badge:null,        rating:4.6, reviews:876,  inStock:true },
    { categoryId:'toys',        name:'LEGO Classic Creative Bricks',   brand:'LEGO',          price:34.97, originalPrice:44.99, unit:'484 pcs',        imageUrl:'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=400&h=400&fit=crop', badge:'SALE',      rating:4.8, reviews:2300, inStock:true },
    { categoryId:'toys',        name:'Monopoly Classic Board Game',    brand:'Hasbro',        price:19.97, originalPrice:null,  unit:'2–8 players',    imageUrl:'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=400&fit=crop', badge:null,        rating:4.6, reviews:3400, inStock:true },
    { categoryId:'sports',      name:'Ozark Trail Water Bottle 32oz',  brand:'Ozark Trail',   price:8.97,  originalPrice:null,  unit:'Stainless steel',imageUrl:'https://images.unsplash.com/photo-1553531889-e6cf4d76c0d3?w=400&h=400&fit=crop', badge:null,        rating:4.4, reviews:1560, inStock:true },
    { categoryId:'sports',      name:'Resistance Bands Set 5-Band',    brand:'Athletic Works',price:14.97, originalPrice:19.99, unit:'5-band set',     imageUrl:'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=400&fit=crop', badge:'SALE',      rating:4.3, reviews:654,  inStock:true },
  ],
  bestbuy: [
    { categoryId:'phones',    name:'iPhone 15 Clear Case',          brand:'Apple',        price:49.99, originalPrice:null,  unit:'MagSafe compatible',imageUrl:'https://images.unsplash.com/photo-1612442443556-eedb43a1a611?w=400&h=400&fit=crop',badge:null,        rating:4.5, reviews:876,  inStock:true },
    { categoryId:'phones',    name:'OtterBox Defender Case',        brand:'OtterBox',     price:54.99, originalPrice:69.99, unit:'iPhone 15',          imageUrl:'https://images.unsplash.com/photo-1601784551446-ddc7b6a3ef42?w=400&h=400&fit=crop',badge:'SALE',      rating:4.7, reviews:1230, inStock:true },
    { categoryId:'phones',    name:'Apple MagSafe Charger',         brand:'Apple',        price:45.99, originalPrice:null,  unit:'1m USB-C cable',     imageUrl:'https://images.unsplash.com/photo-1606229365485-9a0e7c4e2d4e?w=400&h=400&fit=crop',badge:'POPULAR',   rating:4.6, reviews:2100, inStock:true },
    { categoryId:'audio',     name:'Sony WH-1000XM5 Headphones',    brand:'Sony',         price:399.99,originalPrice:449.99,unit:'Noise cancelling',   imageUrl:'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop',badge:'SALE',      rating:4.9, reviews:3400, inStock:true },
    { categoryId:'audio',     name:'JBL Clip 4 Bluetooth Speaker',  brand:'JBL',          price:59.99, originalPrice:79.99, unit:'Waterproof, 10hr',   imageUrl:'https://images.unsplash.com/photo-1608043152269-e2f7cc574b5e?w=400&h=400&fit=crop',badge:'SALE',      rating:4.7, reviews:1870, inStock:true },
    { categoryId:'audio',     name:'Apple AirPods 3rd Gen',         brand:'Apple',        price:199.99,originalPrice:229.99,unit:'Lightning case',      imageUrl:'https://images.unsplash.com/photo-1606041008023-472eb99901c6?w=400&h=400&fit=crop',badge:'SALE',      rating:4.7, reviews:5600, inStock:true },
    { categoryId:'computers', name:'Logitech MX Master 3 Mouse',    brand:'Logitech',     price:119.99,originalPrice:null,  unit:'Wireless ergonomic', imageUrl:'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&h=400&fit=crop',badge:'POPULAR',   rating:4.9, reviews:2300, inStock:true },
    { categoryId:'computers', name:'Logitech K380 Keyboard',        brand:'Logitech',     price:49.99, originalPrice:59.99, unit:'Bluetooth multi-device',imageUrl:'https://images.unsplash.com/photo-1547082799-be6e8e4e7ed0?w=400&h=400&fit=crop',badge:'SALE',   rating:4.6, reviews:1560, inStock:true },
    { categoryId:'computers', name:'Anker 7-in-1 USB-C Hub',        brand:'Anker',        price:39.99, originalPrice:null,  unit:'4K HDMI + USB 3.0',  imageUrl:'https://images.unsplash.com/photo-1530893609608-32a9af3aa95c?w=400&h=400&fit=crop',badge:null,        rating:4.7, reviews:987,  inStock:true },
    { categoryId:'smarthome', name:'Philips Hue White Starter Kit',  brand:'Philips Hue', price:79.99, originalPrice:99.99, unit:'2 bulbs + Bridge',   imageUrl:'https://images.unsplash.com/photo-1556909153-a553ad2a0d93?w=400&h=400&fit=crop',badge:'SALE',      rating:4.7, reviews:1230, inStock:true },
    { categoryId:'smarthome', name:'Google Nest Mini (2nd Gen)',     brand:'Google',       price:59.99, originalPrice:null,  unit:'Charcoal',           imageUrl:'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=400&fit=crop',badge:null,        rating:4.5, reviews:876,  inStock:true },
    { categoryId:'smarthome', name:'TP-Link Kasa Smart Plug 4-Pack', brand:'TP-Link',      price:34.99, originalPrice:44.99, unit:'Wi-Fi, works w/ Alexa',imageUrl:'https://images.unsplash.com/photo-1530893609608-32a9af3aa95c?w=400&h=400&fit=crop',badge:'SALE',  rating:4.7, reviews:2100, inStock:true },
    { categoryId:'gaming',    name:'SteelSeries Aerox 3 Mouse',     brand:'SteelSeries',  price:89.99, originalPrice:109.99,unit:'Lightweight 59g',    imageUrl:'https://images.unsplash.com/photo-1541140134-5af2f857b4db?w=400&h=400&fit=crop',badge:'SALE',      rating:4.7, reviews:765,  inStock:true },
    { categoryId:'gaming',    name:'HyperX Alloy Origins Keyboard',  brand:'HyperX',       price:109.99,originalPrice:null,  unit:'Mechanical, RGB',    imageUrl:'https://images.unsplash.com/photo-1618336753974-aae8e04506b3?w=400&h=400&fit=crop',badge:null,        rating:4.8, reviews:1234, inStock:true },
  ],
  canadiantire: [
    { categoryId:'auto',    name:'Castrol GTX Motor Oil 5W-30',      brand:'Castrol',       price:34.99, originalPrice:null,  unit:'5L jug',         imageUrl:'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=400&fit=crop', badge:null,      rating:4.7, reviews:1230, inStock:false },
    { categoryId:'auto',    name:'Rain-X Latitude Wiper Blades',     brand:'Rain-X',        price:19.99, originalPrice:24.99, unit:'Pair 22"+22"',   imageUrl:'https://images.unsplash.com/photo-1547922657-9f1a83aced3d?w=400&h=400&fit=crop', badge:'SALE',    rating:4.6, reviews:876,  inStock:false },
    { categoryId:'auto',    name:'Little Trees Air Freshener 3-Pack',brand:'Little Trees',  price:6.99,  originalPrice:null,  unit:'Black Ice',      imageUrl:'https://images.unsplash.com/photo-1519331379825-f19adbbfef2d?w=400&h=400&fit=crop', badge:'POPULAR', rating:4.7, reviews:4500, inStock:false },
    { categoryId:'tools',   name:'MAXIMUM 30-Pc Socket Set',         brand:'MAXIMUM',       price:49.99, originalPrice:69.99, unit:'Metric + SAE',   imageUrl:'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=400&h=400&fit=crop', badge:'SALE',    rating:4.7, reviews:654,  inStock:false },
    { categoryId:'tools',   name:'Stanley FatMax 25ft Tape Measure', brand:'Stanley',       price:18.99, originalPrice:null,  unit:'Tape measure',   imageUrl:'https://images.unsplash.com/photo-1426927308491-6380b6a9936f?w=400&h=400&fit=crop', badge:null,      rating:4.8, reviews:1890, inStock:false },
    { categoryId:'tools',   name:'Gorilla Heavy-Duty Duct Tape',     brand:'Gorilla',       price:12.99, originalPrice:null,  unit:'12yd black',     imageUrl:'https://images.unsplash.com/photo-1553531889-e6cf4d76c0d3?w=400&h=400&fit=crop', badge:null,      rating:4.6, reviews:765,  inStock:false },
    { categoryId:'sports',  name:'Pro-Fit Adjustable Dumbbells',     brand:'Pro-Fit',       price:59.99, originalPrice:79.99, unit:'5–25 lbs pair',  imageUrl:'https://images.unsplash.com/photo-1574680096145-d05b474e2155?w=400&h=400&fit=crop', badge:'SALE',    rating:4.5, reviews:432,  inStock:false },
    { categoryId:'sports',  name:'Yoga Mat 6mm Non-Slip',            brand:'Fitness Gear',  price:24.99, originalPrice:34.99, unit:'Non-slip',       imageUrl:'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400&h=400&fit=crop', badge:'SALE',    rating:4.6, reviews:876,  inStock:false },
    { categoryId:'outdoor', name:'Energizer 700-Lumen LED Torch',    brand:'Energizer',     price:19.99, originalPrice:null,  unit:'700 lumens',     imageUrl:'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=400&fit=crop', badge:null,      rating:4.6, reviews:543,  inStock:false },
    { categoryId:'outdoor', name:'Duracell AA Batteries 20-Pack',    brand:'Duracell',      price:16.99, originalPrice:null,  unit:'Coppertop AA',   imageUrl:'https://images.unsplash.com/photo-1605087445696-8e1f0040fe67?w=400&h=400&fit=crop', badge:'POPULAR', rating:4.8, reviews:3400, inStock:false },
    { categoryId:'storage', name:'Rubbermaid 18-Gal Storage Tote',   brand:'Rubbermaid',    price:14.99, originalPrice:null,  unit:'With lid, blue', imageUrl:'https://images.unsplash.com/photo-1618221941574-aa9a3dba7a91?w=400&h=400&fit=crop', badge:null,      rating:4.7, reviews:1230, inStock:false },
    { categoryId:'lighting',name:'Feit LED 60W Bulbs 6-Pack',        brand:'Feit Electric', price:11.99, originalPrice:null,  unit:'Soft white A19', imageUrl:'https://images.unsplash.com/photo-1602080858428-57ba89d9d4a4?w=400&h=400&fit=crop', badge:null,      rating:4.7, reviews:876,  inStock:false },
    { categoryId:'lighting',name:'Motion Sensor Night Light 2-Pack', brand:'Maxxima',       price:17.99, originalPrice:null,  unit:'LED plug-in',    imageUrl:'https://images.unsplash.com/photo-1556909153-a553ad2a0d93?w=400&h=400&fit=crop', badge:null,      rating:4.5, reviews:543,  inStock:false },
  ],
};

// ─── Main seed function ────────────────────────────────────────────────────────

async function main() {
  console.log('🌱 Seeding database...\n');

  // Wipe existing data in correct order (respect foreign keys)
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.storeCategory.deleteMany();
  await prisma.store.deleteMany();
  await prisma.user.deleteMany();
  console.log('   ✓ Cleared old data');

  // Seed stores + categories
  for (const { categories, ...storeData } of STORES) {
    const store = await prisma.store.create({
      data: {
        ...storeData,
        categories: {
          create: categories,
        },
      },
    });

    // Seed products for this store
    const products = PRODUCTS[storeData.slug] || [];
    await prisma.product.createMany({
      data: products.map(p => ({ ...p, storeId: store.id })),
    });

    console.log(`   ✓ ${store.name} — ${products.length} products`);
  }

  const totalProducts = await prisma.product.count();
  const totalStores   = await prisma.store.count();
  console.log(`\n✅ Done — ${totalStores} stores, ${totalProducts} products in database\n`);
}

main()
  .catch(e => { console.error('❌ Seed failed:', e); process.exit(1); })
  .finally(() => prisma.$disconnect());
