import React, { useContext } from 'react'
import Layout from '@components/Layout'
import MyContext from '@context/myContext'
import { tncSections } from '@constants/constants'
import type { TnCSection } from '@/types/type'

const TermsAndConditions: React.FC = () => {
    const { mode } = useContext(MyContext)

    const containerBg = mode === 'dark' ? 'bg-gray-900 text-gray-100' : 'bg-gray-50 text-gray-900'
    const sectionBg = mode === 'dark' ? 'bg-gray-800' : 'bg-white'
    const headingText = mode === 'dark' ? 'text-gray-100' : 'text-gray-900'
    const bodyText = mode === 'dark' ? 'text-gray-300' : 'text-gray-700'

    return (
        <Layout>
            <div className={`${containerBg} min-h-screen py-12 px-6 md:px-12 lg:px-24`}>
                <div className="max-w-7xl mx-auto space-y-8">
                    {/* Page Header */}
                    <div className="text-center">
                        <h1 className={`${headingText} text-4xl font-extrabold`}>Terms &amp; Conditions</h1>
                        <p className={`${bodyText} mt-2`}>
                            Please read these terms and conditions carefully before using our site.
                        </p>
                    </div>

                    {/* Horizontal Card Container */}
                    <div className="flex flex-wrap gap-6 justify-center">
                        {tncSections.map((section: TnCSection) => {
                            const IconComp = section.icon
                            return (
                                <div
                                    key={section.id}
                                    className={`${sectionBg} w-full sm:w-[45%] lg:w-[30%] p-6 rounded-2xl shadow-lg flex flex-col justify-between`}
                                >
                                    <div className="flex items-center space-x-2 mb-4">
                                        <IconComp className={`w-5 h-5 ${section.color}`} />
                                        <h2 className={`${headingText} text-xl font-semibold`}>{section.title}</h2>
                                    </div>
                                    <div className="space-y-2 text-sm">
                                        {section.content.map((paragraph, pIdx) => (
                                            <p key={pIdx} className={bodyText}>
                                                {paragraph}
                                            </p>
                                        ))}
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>
            </div>
        </Layout>
    )
}

export default TermsAndConditions
