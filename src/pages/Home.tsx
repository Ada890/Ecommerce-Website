import React from 'react';
import Layout from "@components/Layout.tsx";
import HeroSection from "@components/HeroSection";
import Testimonial from "@components/Testimonial";
import ProductList from "@components/ProductList";
import { usePageMeta } from '@/hooks/usePageMeta';

const Home: React.FC = () => {
    usePageMeta('NavBharat Khadi — Authentic Handwoven Khadi Clothing', 'Shop handwoven khadi kurtas, shirts, pants and fabrics. 25+ years of craftsmanship from Mudhol, Karnataka.');
    return (
        <Layout>
            <HeroSection />
            <ProductList />
            <Testimonial />
        </Layout>
    );
};

export default Home;


