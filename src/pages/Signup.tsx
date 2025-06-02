import React, { useState } from 'react';
import {Link, useNavigate} from 'react-router-dom';
import { FiEye, FiEyeOff } from 'react-icons/fi';
import toast from 'react-hot-toast';
import logo from '@assets/logo.png';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import {auth, fireDB} from "@/firebase/FirebaseConfig.tsx";
import {newUser} from "@/types/type.ts";

const Signup: React.FC = () => {
    const [name, setName] = useState<string>('');
    const [phone, setPhone] = useState<string>('');
    const [email, setEmail] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [confirmPassword, setConfirmPassword] = useState<string>('');
    const [showPassword, setShowPassword] = useState<boolean>(false);
    const navigate = useNavigate();

    const togglePasswordVisibility = () => {
        setShowPassword(prev => !prev);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (password !== confirmPassword) {
            toast.error('Passwords do not match.');
            return;
        }

        const phoneRegex = /^[6-9]\d{9}$/;
        if (!phoneRegex.test(phone)) {
            toast.error('Please enter a valid phone number');
            return;
        }

        if (password.length < 6) {
            toast.error('Password must be at least 6 characters');
            return;
        }

        const createAccount = async () => {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);

            await updateProfile(userCredential.user, {
                displayName: name,
            });

            const user: newUser = {
                name: name,
                uid: userCredential.user.uid,
                email: userCredential.user.email,
                phone: phone,
                role: 'user',
                time: serverTimestamp(),
                cart: [],
                wishlist: [],
            };

            await setDoc(doc(fireDB, "users", userCredential.user.uid), user);
        };

        toast.promise(
            createAccount(),
            {
                loading: 'Creating account...',
                success: 'Account created successfully',
                error: 'Failed to create account'
            }
        ).then(() => {
            setName('');
            setPhone('');
            setEmail('');
            setPassword('');
            setConfirmPassword('');
            navigate('/login');
        }).catch((error: any) => {
            if (error.code === 'auth/email-already-in-use') {
                toast.error('Email is already in use.');
            } else {
                toast.error('Failed to create account');
            }
        });
    };

    return (
        <div
            className="min-h-screen flex items-center justify-center py-12 px-4
                        bg-[url('/src/assets/bg_2.jpg')] bg-cover bg-center"
        >
            <div className="w-full max-w-sm bg-blue-950/70 p-6 rounded shadow-md backdrop-blur-md mx-auto">
                <div className="flex justify-center mb-4">
                    <img src={logo} alt="Logo" className="h-12 w-auto" />
                </div>

                <h2 className="text-2xl font-bold text-center text-white mb-6">Sign Up</h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Name */}
                    <div>
                        <label htmlFor="name" className="block text-gray-300 mb-2">Name</label>
                        <input
                            type="text"
                            id="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Enter your name"
                            className="w-full p-3 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-black"
                            required
                        />
                    </div>

                    {/* Phone */}
                    <div>
                        <label htmlFor="phone" className="block text-gray-300 mb-2">Phone Number</label>
                        <input
                            type="tel"
                            id="phone"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="Enter your phone number"
                            className="w-full p-3 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-black"
                            required
                        />
                    </div>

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
                                    <FiEyeOff className="text-gray-600" size={22}/>
                                ) : (
                                    <FiEye className="text-gray-600" size={22}/>
                                )}
                            </span>
                        </div>
                    </div>

                    {/* Confirm Password (no icon but visibility toggled too) */}
                    <div className="mb-4">
                        <label htmlFor="confirmPassword" className="block text-gray-300 mb-2">Confirm Password</label>
                        <input
                            type={showPassword ? 'text' : 'password'}
                            id="confirmPassword"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Confirm your password"
                            className="w-full p-3 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-black"
                            required
                        />
                    </div>

                    <p className="text-xs text-gray-300 text-center mb-2">
                        By signing up, you agree to our{' '}
                        <Link to="/terms-and-conditions" className="text-blue-300 underline hover:text-blue-400">
                            Terms & Conditions
                        </Link>
                    </p>

                    <button
                        type="submit"
                        className="w-full bg-blue-600 text-white p-3 rounded-full hover:bg-blue-700 transition-colors"
                    >
                        Sign Up
                    </button>
                </form>

                <p className="text-center text-gray-300 mt-4">
                    Already have an account?{' '}
                    <Link to="/login" className="text-blue-300 hover:underline">
                        Login
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default Signup;
