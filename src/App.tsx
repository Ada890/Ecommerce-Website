import React, { lazy, Suspense, useEffect } from 'react';
import { getStoredUser } from '@/utility/getStoredUser';
import { useAuth } from '@/context/AuthContext';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import MyState from '@context/MyState';
import { WishlistProvider } from '@/context/WishlistContext';
import Home from './pages/Home';
import { Toaster } from 'react-hot-toast';
import ProtectedRoute from '@components/ProtectedRoute';
import ScrollToTop from '@components/ScrollToTop';
import Loader from '@components/Loader';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '@redux/store';
import { doc, onSnapshot } from 'firebase/firestore';
import { fireDB } from '@/firebase/FirebaseConfig';
import { setCart } from '@redux/cartSlice';
import { toCartEntries } from '@utility/cart';
import { USER_ROLES } from '@/types/type';

// Route-level code splitting — each page ships in its own chunk
const Orders = lazy(() => import('@pages/Orders'));
const Cart = lazy(() => import('@pages/Cart'));
const NoPage = lazy(() => import('@pages/NoPage'));
const AllProducts = lazy(() => import('@pages/AllProducts'));
const Login = lazy(() => import('@pages/Login'));
const Signup = lazy(() => import('@pages/Signup'));
const Dashboard = lazy(() => import('@pages/admin/Dashboard'));
const ProductInfo = lazy(() => import('@pages/ProductInfo'));
const AddProduct = lazy(() => import('@pages/admin/AddProduct'));
const UpdateProduct = lazy(() => import('@pages/admin/UpdateProduct'));
const CustomPayment = lazy(() => import('@pages/admin/CustomPayment'));
const WishList = lazy(() => import('@pages/WishList'));
const Category = lazy(() => import('@pages/Category'));
const AboutUs = lazy(() => import('@pages/AboutUs'));
const TermsAndConditions = lazy(() => import('@pages/TermsAndConditions'));
const CheckoutPage = lazy(() => import('@pages/CheckoutPage'));

const ADMIN_ONLY_ROLES = ['admin'] as const;

const App: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();
    const { user: authUser } = useAuth();
    const uid = authUser?.uid ?? getStoredUser()?.uid;

    useEffect(() => {
        if (!uid) return () => {};
        const unsub = onSnapshot(doc(fireDB, 'users', uid), docSnap => {
            if (docSnap.exists()) {
                const data: unknown = docSnap.data();
                const rawCart =
                    data && typeof data === 'object'
                        ? (data as Record<string, unknown>).cart
                        : undefined;
                dispatch(setCart(toCartEntries(rawCart)));
            }
        });
        return () => unsub();
    }, [dispatch, uid]);

    return (
        <MyState>
            <WishlistProvider>
            <Router>
                <ScrollToTop />
                <Toaster position="bottom-right" reverseOrder={false} />
                <Suspense fallback={<Loader fullScreen label="Loading NavBharat Khadi" />}>
                    <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/signup" element={<Signup />} />

                        <Route path="/allproducts" element={<AllProducts />} />
                        <Route path="/productInfo/:id" element={<ProductInfo />} />
                        <Route path="/category/:category/:subCategory?" element={<Category />} />

                        <Route element={<ProtectedRoute allowedRoles={USER_ROLES} />}>
                            <Route path="/orders" element={<Orders />} />
                            <Route path="/cart" element={<Cart />} />
                            <Route path="/wishlist" element={<WishList />} />
                            <Route path="/checkout" element={<CheckoutPage />} />
                        </Route>

                        <Route element={<ProtectedRoute allowedRoles={ADMIN_ONLY_ROLES} />}>
                            <Route path="/dashboard" element={<Dashboard />} />
                            <Route path="/add-product" element={<AddProduct />} />
                            <Route path="/update-product/:id" element={<UpdateProduct />} />
                            <Route path="/custom-payment" element={<CustomPayment />} />
                        </Route>

                        <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
                        <Route path="/about-us" element={<AboutUs />} />
                        <Route path="*" element={<NoPage />} />
                    </Routes>
                </Suspense>
            </Router>
            </WishlistProvider>
        </MyState>
    );
};

export default App;