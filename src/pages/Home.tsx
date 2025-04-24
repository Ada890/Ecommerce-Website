import React, { useEffect } from 'react';
import Layout from "@components/Layout.tsx";
import HeroSection from "@components/HeroSection.tsx";
import ProductCard from "@components/ProductCard.tsx";
import Testimonial from "@components/Testimonial.tsx";
import { useDispatch, useSelector } from "react-redux";
import { addToCart, removeFromCart } from "@redux/cartSlice.tsx";
import { AppDispatch, RootState } from "@redux/store";
import { CartItem, Product } from "../types/type";

const Home: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();
    const cartItems = useSelector((state: RootState) => state.cart);

    useEffect(() => {
        console.log('Cart Items:', cartItems);
    }, [cartItems]);

    const addCart = () => {
        const sampleProduct: Product = {
            id: 1,
            title: "Sample Product",
            description: "A sample product for testing purposes.",
            tags: ["sample", "test"],
            price: 100,
            imageUrl: ["https://example.com/sample.jpg"]
        };

        const sampleCartItem: CartItem = {
            product: sampleProduct,
            quantity: 1
        };

        dispatch(addToCart(sampleCartItem));
    };

    const removeCart = () => {
        dispatch(removeFromCart({ productId: 1 }));
    };

    return (
        <Layout>
            <HeroSection />
            <ProductCard />
            <Testimonial />
            <button onClick={addCart}>Add Cart</button>
            <button onClick={removeCart}>Remove Cart</button>
        </Layout>
    );
};

export default Home;
