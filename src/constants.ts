import {Product} from "./types/type.ts";
import Product1 from "@assets/Product1.jpg";
import DummyProduct from "@assets/DummyProduct.png"

export const STORE_NAME = "NavBharat Khadi"

export const SUPPORT = {
    email: "navbharat123@gmail.com",
    phone: "+91 93535 71832",
    address: "Lakkam building, Mudhol, Karnataka 587313",
    addressURL: "https://www.google.com/maps/place/NAV+BHARAT+KHADI+BHANDAR/@16.3255774,75.2909779,17z/data=!3m1!4b1!4m6!3m5!1s0x3bc7414ba68a4ef3:0xd300391e1ee79bc5!8m2!3d16.3255774!4d75.2909779!16s%2Fg%2F11t_ph8m2y?entry=ttu&g_ep=EgoyMDI1MDMyNS4wIKXMDSoJLDEwMjExNDUzSAFQAw%3D%3D"
};


export const products: Product[] = [
    {
        id: 1,
        title: 'Shirt',
        description: 'A stylish, comfortable shirt perfect for casual outings and office wear, crafted with premium fabric.',
        tags: ['New Arrival', 'Limited Edition'],
        price: 2999,
        imageUrl: [Product1, DummyProduct, Product1, Product1],
    },
    {
        id: 2,
        title: 'Pant',
        description: 'Modern pants designed for versatility and durability, offering a sleek look suitable for all occasions.',
        tags: ['Best Seller'],
        price: 3999,
        // imageUrl: 'https://via.placeholder.com/300',
    },
    {
        id: 3,
        title: 'Hoddie',
        description: 'A trendy hoddie that combines comfort with a stylish design, ideal for casual wear in cooler weather.',
        tags: ['Limited Edition'],
        price: 4999,
        // No imageUrl provided to test default image
    },
    {
        id: 4,
        title: 'Kurta',
        description: 'Elegant kurta featuring intricate designs and premium fabric, perfect for traditional and festive occasions.',
        tags: ['Sale', 'Popular'],
        price: 1999,
        // imageUrl: 'https://via.placeholder.com/300',
    },
];
