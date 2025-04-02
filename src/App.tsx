import React from 'react';
import Home from "./pages/Home.tsx";

import {
    BrowserRouter as Router,
    Route,
    Routes,
} from "react-router-dom";
import Orders from "./components/Orders.tsx";
import Cart from "./components/Cart.tsx";
import DashBoard from "./components/DashBoard.tsx";
import NoPage from "./pages/NoPage.tsx";
import MyState from "./context/MyState.tsx";
import AllProducts from "./components/AllProducts.tsx";
import Login from "./pages/Login.tsx";
import Signup from "./pages/Signup.tsx";
import ProductInfo from "@pages/ProductInfo.tsx";
// import Layout from "./components/Layout.tsx";


const App: React.FC = () => {
    return (
        <MyState>
            <Router>
                <Routes>
                    <Route path="/" element={<Home  />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/signup" element={<Signup />} />
                    <Route path="/allproducts" element={<AllProducts />} />
                    <Route path="/productInfo/:id" element={<ProductInfo />} />
                    <Route path="/orders" element={<Orders />} />
                    <Route path="/cart" element={<Cart />} />
                    <Route path="/dashboard" element={<DashBoard />} />
                    <Route path="/*" element={<NoPage />} />
                </Routes>
            </Router>
        </MyState>
    );
};

export default App;
