import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { FiEye, FiEyeOff } from 'react-icons/fi';
import toast from 'react-hot-toast';
import logo from '@assets/logo.png';
import bgImage from '@assets/bg_2_opt.jpg';
import {auth, fireDB} from '@/firebase/FirebaseConfig.tsx';
import { doc, getDoc } from 'firebase/firestore';
import {setCart} from "@redux/cartSlice.tsx";
import {useDispatch} from "react-redux";
import type {AppDispatch} from "@redux/store.tsx";
import { toCartEntries } from '@utility/cart';
import { Button } from '@/components/ui/Button';
import { Input, FieldLabel } from '@/components/ui/Input';
import { usePageMeta } from '@/hooks/usePageMeta';

const Login: React.FC = () => {
    usePageMeta('Login — NavBharat Khadi', 'Log in to your NavBharat Khadi account.', { noindex: true });
    const [email, setEmail] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [showPassword, setShowPassword] = useState<boolean>(false);
    const [submitting, setSubmitting] = useState(false);
    const navigate = useNavigate();
    const dispatch = useDispatch<AppDispatch>();

    const togglePasswordVisibility = () => {
        setShowPassword(prev => !prev);
    };

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();

        setSubmitting(true);
        try {
            const userCredential = await signInWithEmailAndPassword(auth, email, password);

            const userDocRef = doc(fireDB, "users", userCredential.user.uid);
            const userSnap = await getDoc(userDocRef);
            const data: unknown = userSnap.exists() ? userSnap.data() : null;
            const record =
                data && typeof data === 'object' ? (data as Record<string, unknown>) : {};
            dispatch(setCart(toCartEntries(record.cart)));
            const role = record.role === 'admin' ? 'admin' : 'user';
            const persistedMode = localStorage.getItem('mode') ?? 'light';

            const userData = {
                uid: userCredential.user.uid,
                email: userCredential.user.email,
                name: userCredential.user.displayName,
                role,
                mode: persistedMode,
            };
            localStorage.setItem('user', JSON.stringify(userData));

            setEmail('');
            setPassword('');
            void navigate('/');
        } catch {
            toast.error('Invalid email or password');
        } finally {
            setSubmitting(false);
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
                    <h1 className="font-display text-2xl font-bold text-khadi-50">Welcome back</h1>
                    <p className="mt-1 text-sm text-khadi-400">Log in to continue your khadi journey</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-5" noValidate>
                    <div>
                        <FieldLabel htmlFor="email" className="text-khadi-50">Email</FieldLabel>
                        <Input
                            type="email"
                            id="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@example.com"
                            autoComplete="email"
                            required
                            className="border-white/10 bg-white/95 text-charcoal-950 placeholder:text-charcoal-800/50 dark:bg-white/95"
                        />
                    </div>

                    <div>
                        <FieldLabel htmlFor="password" className="text-khadi-50">Password</FieldLabel>
                        <div className="relative">
                            <Input
                                type={showPassword ? 'text' : 'password'}
                                id="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter your password"
                                autoComplete="current-password"
                                required
                                className="border-white/10 bg-white/95 pr-12 text-charcoal-950 placeholder:text-charcoal-800/50 dark:bg-white/95"
                            />
                            <button
                                type="button"
                                onClick={togglePasswordVisibility}
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                                className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-charcoal-800 transition-colors hover:text-charcoal-950"
                            >
                                {showPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
                            </button>
                        </div>
                    </div>

                    <Button type="submit" loading={submitting} size="lg" className="w-full">
                        Login
                    </Button>
                </form>

                <p className="mt-6 text-center text-sm text-khadi-300">
                    Don&apos;t have an account?{' '}
                    <Link to="/signup" className="font-semibold text-sindoor-400 hover:text-sindoor-300 hover:underline">
                        Sign Up
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default Login;




