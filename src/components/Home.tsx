import React from 'react';
import Layout from "./Layout.tsx";
import HeroSection from "./HeroSection.tsx";
import ProductCard from "./ProductCard.tsx";

const Home: React.FC = () => {

    return (
        <Layout>
            <HeroSection />
            <ProductCard />
        </Layout>
    );
};

export default Home;
