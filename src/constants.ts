import {
    Product,
    TestimonialItem,
    QuickLink,
} from "./types/type.ts";
import Product1 from "@assets/Product1.jpg";
import DummyProduct from "@assets/DummyProduct.png";
import {
    FaMedal,
    FaGem,
    FaHandshake
} from 'react-icons/fa';

export const STORE_NAME = "NavBharat Khadi"

export const SUPPORT = {
    email: "navbharat123@gmail.com",
    phone: "+91 93535 71832",
    address: "Lakkam building, Mudhol, Karnataka 587313",
    addressURL: "https://www.google.com/maps/place/NAV+BHARAT+KHADI+BHANDAR/@16.3255774,75.2909779,17z/data=!3m1!4b1!4m6!3m5!1s0x3bc7414ba68a4ef3:0xd300391e1ee79bc5!8m2!3d16.3255774!4d75.2909779!16s%2Fg%2F11t_ph8m2y?entry=ttu&g_ep=EgoyMDI1MDMyNS4wIKXMDSoJLDEwMjExNDUzSAFQAw%3D%3D",
    coreValues: "We have 20+ years of experience, premium quality, and customer trust at the core of our mission."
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


export const testimonials: TestimonialItem[] = [
    {
        icon: FaMedal,
        title: '20+ Experience',
        description: 'Years of expertise in the industry.',
    },
    {
        icon: FaGem,
        title: 'Premium Product',
        description: 'Top-quality materials for best comfort.',
    },
    {
        icon: FaHandshake,
        title: 'Customer Trust',
        description: 'Thousands of happy customers.',
    },
];

export const quickLinks: QuickLink[] = [
    { label: 'Home',        to: '/' },
    { label: 'Careers',     to: '/careers' },
    { label: 'FAQ',         to: '/faq' },
    { label: 'Price Plan',  to: '/price-plan' },
    { label: 'Features',    to: '/features' },
    { label: 'Products',    to: '/products' },
];


export const users = [
    {
        id: 1,
        name: 'John Doe',
        address: '123 Main St, City A',
        pincode: '123456',
        phone: '+911234567890',
    },
    {
        id: 2,
        name: 'Jane Smith',
        address: '456 Park Ave, City B',
        pincode: '654321',
        phone: '+919876543210',
    },
    {
        id: 3,
        name: 'Alice Johnson',
        address: '789 Broadway, City C',
        pincode: '112233',
        phone: '+911112223334',
    },
];

export const orders = [
    {
        id: 101,
        user: 'John Doe',
        total: 8999,
        date: '2023-04-01',
    },
    {
        id: 102,
        user: 'Jane Smith',
        total: 12999,
        date: '2023-04-03',
    },
    {
        id: 103,
        user: 'Alice Johnson',
        total: 6999,
        date: '2023-04-05',
    },
];
