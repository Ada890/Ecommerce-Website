import {
    type TestimonialItem, type TnCSection,
    type QuickLink, type Section, type CoreValue, type TeamMember,
} from "@/types/type.ts";
import {
    FaMedal,
    FaGem,
    FaHandshake,
    FaLeaf,
    FaCheckCircle,
    FaUsers,
    FaShieldAlt,
    FaLightbulb,
    FaSmile,
    FaInfoCircle,
    FaGlobe,
    FaUserShield,
    FaBoxOpen,
    FaMoneyCheckAlt,
    FaTruck,
    FaUndoAlt,
    FaCopyright,
    FaExclamationTriangle,
    FaGavel,
    FaEnvelope,
} from 'react-icons/fa';

export const STORE_NAME = "NavBharat Khadi"

export const SUPPORT = {
    email: "navbharatkhadibhandar@gmail.com",
    phone: "+91 90601 50042",
    address: "Lakkam building, Mudhol, Karnataka 587313",
    addressURL: "https://www.google.com/maps/place/NAV+BHARAT+KHADI+BHANDAR/@16.3255774,75.2909779,17z/data=!3m1!4b1!4m6!3m5!1s0x3bc7414ba68a4ef3:0xd300391e1ee79bc5!8m2!3d16.3255774!4d75.2909779!16s%2Fg%2F11t_ph8m2y?entry=ttu&g_ep=EgoyMDI1MDMyNS4wIKXMDSoJLDEwMjExNDUzSAFQAw%3D%3D",
    coreValues: "We have 25+ years of experience, premium quality, and customer trust at the core of our mission."
};


export const DEVELOPER = {
    name: 'Dev',
    portfolio: 'https://adarsh-dino.netlify.app/'
}

export const sections: Section[] = [
    { title: 'Top Collection', tag: 'top-collection' },
    { title: 'Shirts', tag: 'shirt' },
    { title: 'Pants', tag: 'pant' },
    { title: 'Kurtas', tag: 'kurta' },
];


export const testimonials: TestimonialItem[] = [
    {
        icon: FaMedal,
        title: '25+ Experience',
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
        description: 'Lakhs of happy customers.',
    },
];

export const quickLinks: QuickLink[] = [
    { label: 'Home',        to: '/' },
    { label: 'Careers',     to: '/careers' },
    { label: 'FAQ',         to: '/faq' },
    { label: 'Terms & Conditions',  to: '/terms-and-conditions' },
    { label: 'About Us',    to: '/about-us' },
    // { label: 'Products',    to: '/products' },
];

export const coreValues: CoreValue[] = [
    {
        id: 'sustainability',
        icon: FaLeaf,
        title: 'Sustainability',
        description:
            'We prioritize eco-friendly materials and processes to minimize our environmental footprint.',
        colorClass: 'text-green-500',
    },
    {
        id: 'authenticity',
        icon: FaCheckCircle,
        title: 'Authenticity',
        description:
            'Each piece in our collection is 100% genuine, handwoven, and ethically produced by local artisans.',
        colorClass: 'text-blue-500',
    },
    {
        id: 'community',
        icon: FaUsers,
        title: 'Community',
        description:
            'We believe in fair wages and empowering rural craftsmen, fostering social well-being and economic growth.',
        colorClass: 'text-purple-500',
    },
    {
        id: 'quality',
        icon: FaShieldAlt,
        title: 'Quality',
        description:
            'Our products go through rigorous quality checks to ensure you receive only the best.',
        colorClass: 'text-red-500',
    },
    {
        id: 'innovation',
        icon: FaLightbulb,
        title: 'Innovation',
        description:
            'While honoring tradition, we also embrace new techniques to bring you modern, durable designs.',
        colorClass: 'text-yellow-500',
    },
    {
        id: 'customerFirst',
        icon: FaSmile,
        title: 'Customer First',
        description:
            'Your satisfaction drives everything we do—responsive support, easy returns, and transparent policies.',
        colorClass: 'text-indigo-500',
    },
];

export const teamMembers: TeamMember[] = [
    {
        id: 'adarsh',
        name: 'Adarsh Choudhary',
        role: 'Tech Titan',
        imgUrl: 'https://via.placeholder.com/150',
    },
    {
        id: 'gautam',
        name: 'Gautam Choudhary',
        role: 'Hero Heralal',
        imgUrl: 'https://via.placeholder.com/150',
    },
    {
        id: 'dino',
        name: 'Dino@rmy',
        role: 'Ereneist',
        imgUrl: 'https://via.placeholder.com/150',
    },
    {
        id: 'lala',
        name: 'Lala',
        role: 'Head of Design',
        imgUrl: 'https://via.placeholder.com/150',
    },
];


export const tncSections: TnCSection[] = [
    {
        id: 'introduction',
        icon: FaInfoCircle,
        title: '1. Introduction',
        content: [
            'Welcome to Nav Bharat Khadi Store. By accessing or using our website, you agree to comply with and be bound by these Terms & Conditions. Please read them carefully before using our services.',
        ],
        color: 'text-blue-600',
    },
    {
        id: 'use-of-site',
        icon: FaGlobe,
        title: '2. Use of the Site',
        content: [
            'You agree to use this website only for lawful purposes. You must not use the site in any way that violates any applicable local, national, or international law or regulation.',
            'We reserve the right to suspend or terminate your access if you violate these terms.',
        ],
        color: 'text-green-600',
    },
    {
        id: 'accounts',
        icon: FaUserShield,
        title: '3. Accounts & Registration',
        content: [
            'Certain sections of this site require you to register an account. You agree to provide accurate and complete information when registering. You are solely responsible for maintaining the confidentiality of your login credentials.',
            'You must notify us immediately of any unauthorized use of your account.',
        ],
        color: 'text-purple-600',
    },
    {
        id: 'products-orders',
        icon: FaBoxOpen,
        title: '4. Products & Orders',
        content: [
            'All product descriptions and images are provided for illustrative purposes. We strive to display accurate colors and specifications, but we cannot guarantee exact representation.',
            'When you place an order, you will receive an order confirmation via email. Acceptance of your order occurs when we ship the product to you.',
        ],
        color: 'text-yellow-600',
    },
    {
        id: 'pricing-payment',
        icon: FaMoneyCheckAlt,
        title: '5. Pricing & Payment',
        content: [
            'Prices listed on the site are in Indian Rupees (₹) and include applicable taxes unless stated otherwise. We reserve the right to change prices at any time without prior notice.',
            'All payments must be made at the time of purchase via the payment methods we provide. You authorize us to charge your chosen payment method for the total amount due.',
        ],
        color: 'text-rose-600',
    },
    {
        id: 'shipping-delivery',
        icon: FaTruck,
        title: '6. Shipping & Delivery',
        content: [
            'We aim to ship products within 2–3 business days of order confirmation. Delivery times may vary depending on your location. Any delivery estimates provided are approximate.',
            'You are responsible for providing accurate shipping information. We are not liable for delays or losses caused by incorrect addresses.',
        ],
        color: 'text-indigo-600',
    },
    {
        id: 'returns-refunds',
        icon: FaUndoAlt,
        title: '7. Returns & Refunds',
        content: [
            'We accept returns within 10 days of delivery for defective or damaged items only. To initiate a return, please contact our support team with order details and photos of damage.',
            'Refunds will be issued to the original payment method within 7–10 business days after we receive the returned item and verify its condition.',
        ],
        color: 'text-orange-600',
    },
    {
        id: 'intellectual-property',
        icon: FaCopyright,
        title: '8. Intellectual Property',
        content: [
            'All content on this website, including text, graphics, logos, images, and software, is our property or licensed to us and is protected by copyright and trademark laws.',
            'You may not reproduce, distribute, modify, or create derivative works from any content without our prior written consent.',
        ],
        color: 'text-orange-600',
    },
    {
        id: 'limitation-liability',
        icon: FaExclamationTriangle,
        title: '9. Limitation of Liability',
        content: [
            'To the fullest extent permitted by law, we are not liable for any indirect, incidental, special, or consequential damages arising out of or related to your use of the site or products.',
            'In no event shall our total liability exceed the amount paid by you for the product in question.',
        ],
        color: 'text-red-600',
    },
    {
        id: 'governing-law',
        icon: FaGavel,
        title: '10. Governing Law',
        content: [
            'These Terms & Conditions shall be governed by and construed in accordance with the laws of India. Any disputes arising under these terms will be subject to the exclusive jurisdiction of the courts in your locality.',
        ],
        color: 'text-teal-600',
    },
    {
        id: 'contact',
        icon: FaEnvelope,
        title: '11. Contact Us',
        content: [
            'If you have any questions or concerns about these Terms & Conditions, please reach out to us:',
            'Email: support@navbharatkhadi.com',
            'Phone: +91-12345-67890',
            'Address: 123 Khadi Lane, Handloom City, India',
        ],
        color: 'text-cyan-600',
    },
]
