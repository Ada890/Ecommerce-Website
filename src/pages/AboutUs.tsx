import React, { useContext } from 'react';
import { FaBullseye, FaEye } from 'react-icons/fa';
import Layout from '@components/Layout';
import MyContext from '@context/myContext';
import logo from '@assets/logo.png';
import { coreValues, teamMembers } from '@constants/constants';
import type { CoreValue, TeamMember } from '@/types/type';
import { usePageMeta } from '@/hooks/usePageMeta';

const AboutUs: React.FC = () => {
    usePageMeta('About Us — NavBharat Khadi Bhandar', '25+ years of khadi craftsmanship in Mudhol, Karnataka.', { canonicalPath: '/about-us' });
    const { mode } = useContext(MyContext);

    return (
        <Layout>
            <div className={`${mode === 'dark' ? 'bg-gray-900 text-gray-100' : 'bg-gray-50 text-gray-900'} min-h-screen`}>
                {/* Hero Section */}
                <section className={`${mode === 'dark' ? 'bg-gray-800' : 'bg-white'} py-20 px-6 md:px-12 lg:px-24`}>
                    <div className="max-w-4xl mx-auto text-center">
                        <img src={logo} alt="Logo" className="mx-auto mb-6 h-16 w-auto" />
                        <h1 className={`${mode === 'dark' ? 'text-gray-100' : 'text-gray-900'} text-4xl md:text-5xl font-extrabold mb-4`}>
                            About Our Company
                        </h1>
                        <p className={`${mode === 'dark' ? 'text-gray-300' : 'text-gray-600'} text-lg md:text-xl`}>
                            We’re committed to bringing you the finest quality products, ethically sourced and crafted with care.
                            Our mission is to blend tradition with innovation, creating an exceptional shopping experience for you.
                        </p>
                    </div>
                </section>

                <hr className="border-t border-gray-200 dark:border-gray-700 mx-6 md:mx-12 lg:mx-24" />

                {/* Mission / Vision Section */}
                <section className="py-16 px-6 md:px-12 lg:px-24">
                    <div className="grid md:grid-cols-2 gap-12 max-w-5xl mx-auto">
                        {/* Mission */}
                        <div className="space-y-4 flex flex-col">
                            <div className="flex items-center space-x-2">
                                <FaBullseye className="text-blue-600 dark:text-blue-400 w-6 h-6" />
                                <h2 className={`${mode === 'dark' ? 'text-gray-100' : 'text-gray-900'} text-2xl font-bold`}>
                                    Our Mission
                                </h2>
                            </div>
                            <p className={`${mode === 'dark' ? 'text-gray-300' : 'text-gray-600'} leading-relaxed`}>
                                At Nav Bharat Khadi Store, our mission is to empower local artisans and preserve India’s rich textile heritage.
                                We strive to deliver 100% natural, handcrafted fabrics and garments directly from the villages to your doorstep.
                            </p>
                        </div>

                        {/* Vision */}
                        <div className="space-y-4 flex flex-col">
                            <div className="flex items-center space-x-2">
                                <FaEye className="text-blue-600 dark:text-blue-400 w-6 h-6" />
                                <span className={`${mode === 'dark' ? 'text-gray-100' : 'text-gray-900'} text-2xl font-bold`}>
                  Our Vision
                </span>
                            </div>
                            <p className={`${mode === 'dark' ? 'text-gray-300' : 'text-gray-600'} leading-relaxed`}>
                                We envision a world where sustainable fashion is the norm. Our vision is to foster a community that values
                                eco-conscious choices, supports fair trade, and celebrates traditional craftsmanship.
                            </p>
                        </div>
                    </div>
                </section>

                <hr className="border-t border-gray-200 dark:border-gray-700 mx-6 md:mx-12 lg:mx-24" />

                {/* Values Section */}
                <section className={`${mode === 'dark' ? 'bg-gray-800' : 'bg-white'} py-16 px-6 md:px-12 lg:px-24`}>
                    <div className="max-w-4xl mx-auto text-center mb-12">
                        <h2 className={`${mode === 'dark' ? 'text-gray-100' : 'text-gray-900'} text-3xl font-bold`}>
                            Our Core Values
                        </h2>
                    </div>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
                        {coreValues.map((value: CoreValue) => {
                            const IconComponent = value.icon;
                            return (
                                <div
                                    key={value.id}
                                    className={`${mode === 'dark' ? 'bg-gray-700' : 'bg-gray-100'} p-6 rounded-2xl shadow-md hover:shadow-lg transition-shadow flex flex-col items-start space-y-3`}
                                >
                                    <div className="flex items-center space-x-2">
                                        <IconComponent className={value.colorClass + ' w-5 h-5'} />
                                        <h3 className={`${mode === 'dark' ? 'text-gray-100' : 'text-gray-900'} text-xl font-semibold`}>
                                            {value.title}
                                        </h3>
                                    </div>
                                    <p className={mode === 'dark' ? 'text-gray-300' : 'text-gray-600'}>{value.description}</p>
                                </div>
                            );
                        })}
                    </div>
                </section>

                <hr className="border-t border-gray-200 dark:border-gray-700 mx-6 md:mx-12 lg:mx-24" />

                {/* Team Section */}
                <section className="py-16 px-6 md:px-12 lg:px-24">
                    <div className="max-w-4xl mx-auto text-center mb-12">
                        <h2 className={`${mode === 'dark' ? 'text-gray-100' : 'text-gray-900'} text-3xl font-bold`}>
                            Meet Our Team
                        </h2>
                        <p className={`${mode === 'dark' ? 'text-gray-300' : 'text-gray-600'} mt-2`}>
                            A dedicated group of individuals who bring our vision to life.
                        </p>
                    </div>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10 max-w-6xl mx-auto">
                        {teamMembers.map((member: TeamMember) => (
                            <div key={member.id} className="flex flex-col items-center space-y-3">
                                <div className={`${mode === 'dark' ? 'bg-gray-700' : 'bg-gray-200'} w-32 h-32 rounded-full overflow-hidden mb-2`}>
                                    <img
                                        src={member.imgUrl}
                                        alt={member.name}
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                                <h3 className={`${mode === 'dark' ? 'text-gray-100' : 'text-gray-900'} text-lg font-semibold`}>
                                    {member.name}
                                </h3>
                                <p className={`${mode === 'dark' ? 'text-gray-300' : 'text-gray-500'} text-sm`}>
                                    {member.role}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                <hr className="border-t border-gray-200 dark:border-gray-700 mx-6 md:mx-12 lg:mx-24" />
            </div>
        </Layout>
    );
};

export default AboutUs;


