import React from 'react';
import Layout from "./Layout.tsx";
import HeroSection from "./HeroSection.tsx";
import ProductCard from "./ProductCard.tsx";
import Testimonial from "./Testimonial.tsx";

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
