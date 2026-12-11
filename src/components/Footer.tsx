import React from 'react';
import { Link } from 'react-router-dom';
import {FaEnvelope, FaPhone, FaMapMarkerAlt, FaDev} from 'react-icons/fa';
import logo from '@assets/logo.png';
import {
    STORE_NAME,
    SUPPORT,
    quickLinks, DEVELOPER,
} from '../constants/constants.ts';

const CURRENT_YEAR = new Date().getFullYear();

const Footer: React.FC = () => {
    return (
        <footer className="border-t border-white/5 bg-charcoal-950 text-khadi-300">
            <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
                    {/* Brand */}
                    <div className="md:col-span-4">
                        <div className="mb-4 flex items-center gap-2.5">
                            <span className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-khadi-100 ring-2 ring-sindoor-500/60">
                                <img src={logo} alt="" width={44} height={44} className="h-full w-full object-cover" />
                            </span>
                            <span className="font-display text-xl font-semibold text-white">{STORE_NAME}</span>
                        </div>
                        <p className="max-w-xs text-sm leading-relaxed text-khadi-400">
                            {SUPPORT.coreValues}
                        </p>
                        <p className="mt-6 font-display text-sm italic text-indigo-dye-300">
                            Handwoven with heritage since 1999.
                        </p>
                    </div>

                    {/* Get In Touch */}
                    <div className="md:col-span-3">
                        <h3 className="mb-4 text-sm font-semibold uppercase tracking-widest text-khadi-200">Get in Touch</h3>
                        <ul className="space-y-3 text-sm">
                            <li>
                                <a href={`mailto:${SUPPORT.email}`} className="group flex items-center gap-2.5 transition-colors hover:text-white">
                                    <FaEnvelope className="text-indigo-dye-400 transition-transform group-hover:scale-110" />
                                    <span className="break-all">{SUPPORT.email}</span>
                                </a>
                            </li>
                            <li>
                                <a href={`tel:${SUPPORT.phone.replace(/\s/g, '')}`} className="group flex items-center gap-2.5 transition-colors hover:text-white">
                                    <FaPhone className="text-indigo-dye-400 transition-transform group-hover:scale-110" />
                                    <span>{SUPPORT.phone}</span>
                                </a>
                            </li>
                            <li>
                                <a href={SUPPORT.addressURL} target="_blank" rel="noopener noreferrer" className="group flex items-start gap-2.5 transition-colors hover:text-white">
                                    <FaMapMarkerAlt className="mt-0.5 shrink-0 text-indigo-dye-400" />
                                    <span>{SUPPORT.address}</span>
                                </a>
                            </li>
                            <li>
                                <a href={DEVELOPER.portfolio} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-2.5 transition-colors hover:text-white">
                                    <FaDev className="text-indigo-dye-400 transition-transform group-hover:scale-110" />
                                    <span>Crafted by {DEVELOPER.name}</span>
                                </a>
                            </li>
                        </ul>
                    </div>

                    {/* Quick Links */}
                    <nav aria-label="Quick links" className="md:col-span-2">
                        <h3 className="mb-4 text-sm font-semibold uppercase tracking-widest text-khadi-200">Explore</h3>
                        <ul className="space-y-2.5 text-sm">
                            {quickLinks
                                .filter(({ to }) => !['/careers', '/faq'].includes(to))
                                .map(({ label, to }) => (
                                    <li key={to}>
                                        <Link to={to} className="transition-colors hover:text-white">{label}</Link>
                                    </li>
                                ))}
                        </ul>
                    </nav>

                    {/* Trust note (replaces non-functional newsletter) */}
                    <div className="md:col-span-3">
                        <h3 className="mb-4 text-sm font-semibold uppercase tracking-widest text-khadi-200">Why Khadi?</h3>
                        <p className="text-sm leading-relaxed text-khadi-400">
                            Every purchase supports rural artisans and India's handwoven legacy.
                            Natural fibers. Fair wages. Zero compromises.
                        </p>
                        <div className="mt-5 flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm">
                            <FaMapMarkerAlt className="shrink-0 text-sindoor-500" aria-hidden />
                            <span>Mudhol, Karnataka</span>
                        </div>
                    </div>
                </div>

                {/* Bottom Row */}
                <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-center text-sm text-khadi-500 sm:flex-row sm:text-left">
                    <p>&copy; {CURRENT_YEAR} {STORE_NAME}. All rights reserved.</p>
                    <p className="flex items-center gap-1.5">
                        Handloom mark of authentic khadi
                        <span aria-hidden className="inline-block h-1.5 w-1.5 rounded-full bg-sindoor-500" />
                    </p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
