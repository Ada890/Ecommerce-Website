import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiEye, FiEyeOff } from 'react-icons/fi';
import logo from '@assets/logo.png'; // Adjust the path as needed
import bgImage from '@assets/bg_login.jpg'; // Background image

const Signup: React.FC = () => {
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    // One toggle for both password fields
    const [showPassword, setShowPassword] = useState(false);

    const togglePasswordVisibility = () => {
        setShowPassword((prev) => !prev);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // // TODO: Implement signup logic here
        // console.log('Signing up with:', { name, phone, email, password, confirmPassword });
    };

    return (
        <div
            className="min-h-screen flex items-center justify-center p-4"
            style={{
                backgroundImage: `url(${bgImage})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center'
            }}
        >
            <div className="w-full max-w-md bg-blue-950/70 p-6 rounded shadow-md backdrop-blur-md">
                {/* Logo */}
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
                    {/* Phone Number */}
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
                    <div className="relative">
                        <label htmlFor="password" className="block text-gray-300 mb-2">Password</label>
                        <input
                            type={showPassword ? 'text' : 'password'}
                            id="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter your password"
                            className="w-full p-3 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-black pr-12"
                            required
                        />
                        <button
                            type="button"
                            onClick={togglePasswordVisibility}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 focus:outline-none"
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                            {showPassword ? (
                                <FiEyeOff className="h-6 w-6 text-gray-600" />
                            ) : (
                                <FiEye className="h-6 w-6 text-gray-600" />
                            )}
                        </button>
                    </div>
                    {/* Confirm Password */}
                    <div className="relative">
                        <label htmlFor="confirmPassword" className="block text-gray-300 mb-2">Confirm Password</label>
                        <input
                            type={showPassword ? 'text' : 'password'}
                            id="confirmPassword"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Confirm your password"
                            className="w-full p-3 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-black pr-12"
                            required
                        />
                        <button
                            type="button"
                            onClick={togglePasswordVisibility}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 focus:outline-none"
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                            {showPassword ? (
                                <FiEyeOff className="h-6 w-6 text-gray-600" />
                            ) : (
                                <FiEye className="h-6 w-6 text-gray-600" />
                            )}
                        </button>
                    </div>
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
