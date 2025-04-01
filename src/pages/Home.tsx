import React from 'react';
import Layout from "../components/Layout.tsx";
import HeroSection from "../components/HeroSection.tsx";
import ProductCard from "../components/ProductCard.tsx";
import Testimonial from "../components/Testimonial.tsx";

const Home: React.FC = () => {

    return (
        <Layout>
            <HeroSection />
            <ProductCard />
            <Testimonial />
        </Layout>
    );
};

export default Home;
