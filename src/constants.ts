import {
    TestimonialItem,
    QuickLink, Section,
} from "./types/type.ts";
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


export const sections: Section[] = [
    { title: 'Top Collection', tag: 'top-collection' },
    { title: 'Shirts', tag: 'shirt' },
    { title: 'Pants', tag: 'pant' },
    { title: 'Kurtas', tag: 'kurta' },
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


