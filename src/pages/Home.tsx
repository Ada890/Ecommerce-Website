import React from 'react';
import Layout from "@components/Layout.tsx";
import HeroSection from "@components/HeroSection";
import Testimonial from "@components/Testimonial";
import ProductList from "@components/ProductList";

const Home: React.FC = () => {
    return (
        <Layout>
            <HeroSection />
            <ProductList />
            <Testimonial />
        </Layout>
    );
};

export default Home;
