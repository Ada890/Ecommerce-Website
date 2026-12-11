import React, { useState } from 'react';
import {Link, useNavigate} from 'react-router-dom';
import { FiEye, FiEyeOff } from 'react-icons/fi';
import toast from 'react-hot-toast';
import logo from '@assets/logo.png';
import bgImage from '@assets/bg_2_opt.jpg';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import {auth, fireDB} from "@/firebase/FirebaseConfig.tsx";
import {type NewUser} from "@/types/type.ts";
import { Button } from '@/components/ui/Button';
import { Input, FieldLabel } from '@/components/ui/Input';
import { usePageMeta } from '@/hooks/usePageMeta';

const Signup: React.FC = () => {
    usePageMeta('Sign Up — NavBharat Khadi', 'Create your NavBharat Khadi account.', { noindex: true });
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

            const user: NewUser = {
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

        try {
            await createAccount();
            setName('');
            setPhone('');
            setEmail('');
            setPassword('');
            setConfirmPassword('');
            void navigate('/login');
        } catch (error) {
            if ((error as { code?: string }).code === 'auth/email-already-in-use') {
                toast.error('Email is already in use.');
            } else if ((error as { code?: string }).code === 'auth/weak-password') {
                toast.error('Password must be at least 6 characters');
            } else {
                toast.error('Failed to create account');
            }
        }
    };

    return (
        <div className="relative flex min-h-screen items-center justify-center bg-charcoal-950 px-4 py-12">
            {/* Backdrop */}
            <img
                src={bgImage}
                alt=""
                aria-hidden
                className="absolute inset-0 h-full w-full object-cover opacity-30"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-charcoal-950/60 via-charcoal-950/40 to-charcoal-950/80" />

            <div className="relative mx-auto w-full max-w-md rounded-card border border-white/10 bg-charcoal-900/80 p-8 shadow-2xl backdrop-blur-xl">
                <div className="mb-6 flex flex-col items-center">
                    <span className="mb-3 flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-khadi-100 ring-2 ring-sindoor-500/70">
                        <img src={logo} alt="" width={64} height={64} className="h-full w-full object-cover" />
                    </span>
                    <h1 className="font-display text-2xl font-bold text-khadi-50">Create your account</h1>
                    <p className="mt-1 text-sm text-khadi-400">Join thousands who wear handwoven pride</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                    <div>
                        <FieldLabel htmlFor="name">Name</FieldLabel>
                        <Input type="text" id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your name" autoComplete="name" required className="border-white/10 bg-white/95 text-charcoal-950 placeholder:text-charcoal-800/50 dark:bg-white/95" />
                    </div>

                    <div>
                        <FieldLabel htmlFor="phone">Phone Number</FieldLabel>
                        <Input type="tel" id="phone" inputMode="numeric" maxLength={10} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="10-digit mobile number" autoComplete="tel-national" required className="border-white/10 bg-white/95 text-charcoal-950 placeholder:text-charcoal-800/50 dark:bg-white/95" />
                    </div>

                    <div>
                        <FieldLabel htmlFor="email">Email</FieldLabel>
                        <Input type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" required className="border-white/10 bg-white/95 text-charcoal-950 placeholder:text-charcoal-800/50 dark:bg-white/95" />
                    </div>

                    <div>
                        <FieldLabel htmlFor="password">Password</FieldLabel>
                        <div className="relative">
                            <Input
                                type={showPassword ? 'text' : 'password'}
                                id="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="At least 6 characters"
                                autoComplete="new-password"
                                minLength={6}
                                required
                                className="border-white/10 bg-white/95 pr-12 text-charcoal-950 placeholder:text-charcoal-800/50 dark:bg-white/95"
                            />
                            <button
                                type="button"
                                onClick={togglePasswordVisibility}
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                                className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-charcoal-800 transition-colors hover:text-charcoal-950"
                            >
                                {showPassword ? <FiEyeOff size={20}/> : <FiEye size={20}/>}
                            </button>
                        </div>
                    </div>

                    <div>
                        <FieldLabel htmlFor="confirmPassword">Confirm Password</FieldLabel>
                        <Input
                            type={showPassword ? 'text' : 'password'}
                            id="confirmPassword"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Re-enter your password"
                            autoComplete="new-password"
                            required
                            className="border-white/10 bg-white/95 text-charcoal-950 placeholder:text-charcoal-800/50 dark:bg-white/95"
                        />
                    </div>

                    <p className="text-center text-xs text-khadi-400">
                        By signing up, you agree to our{' '}
                        <Link to="/terms-and-conditions" className="text-indigo-dye-300 underline hover:text-indigo-dye-200">
                            Terms &amp; Conditions
                        </Link>
                    </p>

                    <Button type="submit" size="lg" className="w-full">
                        Sign Up
                    </Button>
                </form>

                <p className="mt-6 text-center text-sm text-khadi-300">
                    Already have an account?{' '}
                    <Link to="/login" className="font-semibold text-sindoor-400 hover:text-sindoor-300 hover:underline">
                        Login
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default Signup;




