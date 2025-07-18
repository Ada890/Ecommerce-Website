import React, { useEffect } from 'react';
import Home from "./pages/Home.tsx";
import {
    BrowserRouter as Router,
    Route,
    Routes,
} from "react-router-dom";
import Orders from "@pages/Orders.tsx";
import Cart from "@pages/Cart.tsx";
import NoPage from "@pages/NoPage.tsx";
import MyState from "@context/MyState.tsx";
import AllProducts from "@pages/AllProducts.tsx";
import Login from "@pages/Login.tsx";
import Signup from "@pages/Signup.tsx";
import Dashboard from "@pages/admin/Dashboard";
import ProductInfo from "@pages/ProductInfo.tsx";
import AddProduct from "@pages/admin/AddProduct";
import UpdateProduct from "@pages/admin/UpdateProduct";
import { Toaster } from 'react-hot-toast';
import ProtectedRoute from "@components/ProtectedRoute.tsx";
import WishList from "@pages/WishList.tsx";
import Category from "@pages/Category.tsx";
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '@redux/store';
import { doc, onSnapshot } from 'firebase/firestore';
import { fireDB } from '@/firebase/FirebaseConfig';
import { setCart } from '@redux/cartSlice';
import AboutUs from "@pages/AboutUs.tsx";
import TermsAndConditions from "@pages/TermsAndConditions.tsx";
import ScrollToTop from "@components/ScrollToTop.tsx";
import CheckoutPage from "@pages/CheckoutPage.tsx";



const App: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const uid: string | undefined = user?.uid;

    useEffect(() => {
        if (!uid) return;
        const unsub = onSnapshot(doc(fireDB, 'users', uid), docSnap => {
            if (docSnap.exists()) {
                const serverCart = docSnap.data().cart || [];
                dispatch(setCart(serverCart));
            }
        });
        return () => unsub();
    }, [dispatch, uid]);

    return (
        <MyState>
            <Router>
                <ScrollToTop />
                <Toaster position="top-center" reverseOrder={false} />
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/signup" element={<Signup />} />

                    <Route path="/allproducts" element={<AllProducts />} />
                    <Route path="/productInfo/:id" element={<ProductInfo />} />
                    <Route path="/category/:category/:subCategory?" element={<Category />} />

                    <Route element={<ProtectedRoute allowedRoles={["user", "admin"]} />}>
                        <Route path="/orders" element={<Orders />} />
                        <Route path="/cart" element={<Cart />} />
                        <Route path="/wishlist" element={<WishList />}/>
                        <Route path="/checkout" element={<CheckoutPage />}/>
                    </Route>

                    <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
                        <Route path="/dashboard" element={<Dashboard />} />
                        <Route path="/add-product" element={<AddProduct />} />
                        <Route path="/update-product/:id" element={<UpdateProduct />} />
                    </Route>

                    <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
                    <Route path="/about-us" element={<AboutUs />} />
                    <Route path="*" element={<NoPage />} />
                </Routes>
            </Router>
        </MyState>
    );
};




export default App;
