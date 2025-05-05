import React, { useEffect } from 'react';
import Layout from "@components/Layout.tsx";
import HeroSection from "@components/HeroSection";
import Testimonial from "@components/Testimonial";
import { useDispatch, useSelector } from "react-redux";
import { addToCart, removeFromCart } from "@redux/cartSlice";
import { AppDispatch, RootState } from "@redux/store";
import { CartItem, Product } from "../types/type";
import ProductList from "@components/ProductList";

const Home: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();
    const cartItems = useSelector((state: RootState) => state.cart);

    useEffect(() => {
        console.log('Cart Items:', cartItems);
    }, [cartItems]);

    const addCart = () => {
        const sampleProduct: Product = {
            category: "",
            date: "",
            time: "",
            id: "1",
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
            <ProductList />
            <Testimonial />
            <button onClick={addCart}>Add Cart</button>
            <button onClick={removeCart}>Remove Cart</button>
        </Layout>
    );
};

export default Home;
