import React, { lazy, Suspense, useEffect } from 'react';
import { getStoredUser } from '@/utility/getStoredUser';
import type { CartState } from '@redux/cartSlice';
import {
    BrowserRouter as Router,
    Route,
    Routes,
} from "react-router-dom";
import MyState from "@context/MyState.tsx";
import Home from "./pages/Home.tsx";
import { Toaster } from 'react-hot-toast';
import ProtectedRoute from "@components/ProtectedRoute.tsx";
import ScrollToTop from "@components/ScrollToTop.tsx";
import Loader from "@components/Loader.tsx";
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '@redux/store';
import { doc, onSnapshot } from 'firebase/firestore';
import { fireDB } from '@/firebase/FirebaseConfig';
import { setCart } from '@redux/cartSlice';

// Route-level code splitting — each page ships in its own chunk
const Orders = lazy(() => import("@pages/Orders.tsx"));
const Cart = lazy(() => import("@pages/Cart.tsx"));
const NoPage = lazy(() => import("@pages/NoPage.tsx"));
const AllProducts = lazy(() => import("@pages/AllProducts.tsx"));
const Login = lazy(() => import("@pages/Login.tsx"));
const Signup = lazy(() => import("@pages/Signup.tsx"));
const Dashboard = lazy(() => import("@pages/admin/Dashboard"));
const ProductInfo = lazy(() => import("@pages/ProductInfo.tsx"));
const AddProduct = lazy(() => import("@pages/admin/AddProduct"));
const UpdateProduct = lazy(() => import("@pages/admin/UpdateProduct"));
const WishList = lazy(() => import("@pages/WishList.tsx"));
const Category = lazy(() => import("@pages/Category.tsx"));
const AboutUs = lazy(() => import("@pages/AboutUs.tsx"));
const TermsAndConditions = lazy(() => import("@pages/TermsAndConditions.tsx"));
const CheckoutPage = lazy(() => import("@pages/CheckoutPage.tsx"));



const App: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();
    const user = getStoredUser();
    const uid: string | undefined = user?.uid;

    useEffect(() => {
        if (!uid) return;
        const unsub = onSnapshot(doc(fireDB, 'users', uid), docSnap => {
            if (docSnap.exists()) {
                const serverCart = (docSnap.data().cart as CartState) || [];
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
                <Suspense fallback={<Loader />}>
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
                </Suspense>
            </Router>
        </MyState>
    );
};




export default App;
