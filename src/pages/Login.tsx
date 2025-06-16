import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { FiEye, FiEyeOff } from 'react-icons/fi';
import toast from 'react-hot-toast';
import logo from '@assets/logo.png';
import {auth, fireDB} from '@/firebase/FirebaseConfig.tsx';
import { doc, getDoc } from 'firebase/firestore';
import {setCart} from "@redux/cartSlice.tsx";
import {useDispatch} from "react-redux";
import type {AppDispatch} from "@redux/store.tsx";

const Login: React.FC = () => {
    const [email, setEmail] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [showPassword, setShowPassword] = useState<boolean>(false);
    const navigate = useNavigate();
    const dispatch = useDispatch<AppDispatch>();

    useEffect(() => {
        const user = localStorage.getItem('user');
        if (user) {
            navigate('/');
        }
    }, []);

    const togglePasswordVisibility = () => {
        setShowPassword(prev => !prev);
    };

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();

        toast.promise(
            signInWithEmailAndPassword(auth, email, password),
            {
                loading: 'Logging in...',
                success: 'Logged in successfully',
                error: (err: any) => 'Invalid credentials',
            }
        ).then(async (userCredential) => {
            const userDocRef = doc(fireDB, "users", userCredential.user.uid);
            const userSnap = await getDoc(userDocRef);
            const serverCart = userSnap.exists() && Array.isArray(userSnap.data().cart)
                ? userSnap.data().cart : [];
            dispatch(setCart(serverCart));
            const role = userSnap.exists() && userSnap.data().role ? userSnap.data().role : 'user';
            const persistedMode = localStorage.getItem('mode') ?? 'light';

            const userData = {
                uid: userCredential.user.uid,
                email: userCredential.user.email,
                name: userCredential.user.displayName,
                role,
                mode: persistedMode,
            };
            localStorage.setItem('user', JSON.stringify(userData));
            // console.log(userData);

            setEmail('');
            setPassword('');
            navigate('/');
        }).catch((error: any) => {
            console.log('Login Error:', error);
        });
    };


    return (
        <div className="min-h-screen flex items-center justify-center py-12 px-4
                        bg-[url('/src/assets/bg_2.jpg')] bg-cover bg-center">
            <div className="w-full max-w-sm bg-blue-950/70 p-6 rounded shadow-md backdrop-blur-md mx-auto">
                <div className="flex justify-center mb-4">
                    <img src={logo} alt="Logo" className="h-12 w-auto" />
                </div>

                <h2 className="text-2xl font-bold text-center text-white mb-6">Login</h2>

                <form onSubmit={handleLogin} className="space-y-4">
                    {/* Email */}
                    <div>
                        <label htmlFor="email" className="block text-gray-300 mb-2">Email</label>
                        <input
                            type="email"
                            id="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Enter your email"
                            className="w-full p-3 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-black"
                            required
                        />
                    </div>

                    {/* Password */}
                    <div className="relative mb-4">
                        <label htmlFor="password" className="block text-gray-300 mb-2">Password</label>
                        <div className="flex items-center relative">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                id="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter your password"
                                className="w-full p-3 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-black pr-12"
                                required
                            />
                            <span
                                className="absolute right-3 cursor-pointer flex items-center justify-center h-full"
                                onClick={togglePasswordVisibility}
                            >
                                {showPassword ? (
                                    <FiEyeOff className="text-gray-600" size={22} />
                                ) : (
                                    <FiEye className="text-gray-600" size={22} />
                                )}
                            </span>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="w-full bg-blue-600 text-white p-3 rounded-full hover:bg-blue-700 transition-colors"
                    >
                        Login
                    </button>
                </form>

                <p className="text-center text-gray-300 mt-4">
                    Don't have an account?{' '}
                    <Link to="/signup" className="text-blue-300 hover:underline">
                        Sign Up
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default Login;
