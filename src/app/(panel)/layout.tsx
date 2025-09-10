'use client';

import { ReactNode, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FiBarChart2, FiEdit3, FiFileText, FiMenu, FiX } from 'react-icons/fi';
import Navbar from '@/components/core/Navbar';

interface DashboardLayoutProps {
    children: ReactNode;
}

const DashboardLayout = ({ children }: DashboardLayoutProps) => {
    const pathname = usePathname();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const navigationItems = [
        {
            name: 'Dashboard',
            href: '/dashboard',
            icon: FiBarChart2,
        },
        {
            name: 'Create Blog',
            href: '/dashboard/create-blog',
            icon: FiEdit3,
        },
        {
            name: 'Manage Blogs',
            href: '/dashboard/manage-blogs',
            icon: FiFileText,
        },
    ];

    const isActivePage = (href: string) => {
        if (href === '/dashboard') {
            return pathname === '/dashboard';
        }
        return pathname.startsWith(href);
    };

    return (
        <div className="w-full min-h-screen flex flex-col bg-white">
            <Navbar />
            
            <div className="flex flex-1">
                {/* Mobile sidebar overlay */}
                {sidebarOpen && (
                    <div 
                        className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
                        onClick={() => setSidebarOpen(false)}
                    />
                )}

                {/* Sidebar */}
                <div className={`
                    fixed lg:sticky inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 transform transition-transform duration-300 ease-in-out lg:transform-none
                    ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
                `}>
                    <div className="flex flex-col h-full">
                        {/* Sidebar header */}
                        <div className="flex items-center justify-between p-6 border-b border-gray-200 lg:hidden">
                            <h2 className="text-xl font-bold text-black">Dashboard</h2>
                            <button
                                onClick={() => setSidebarOpen(false)}
                                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                            >
                                <FiX className="w-5 h-5 text-gray-600" />
                            </button>
                        </div>

                        {/* Navigation */}
                        <nav className="flex-1 px-4 py-6 space-y-2">
                            {navigationItems.map((item) => {
                                const Icon = item.icon;
                                const isActive = isActivePage(item.href);
                                
                                return (
                                    <Link
                                        key={item.name}
                                        href={item.href}
                                        onClick={() => setSidebarOpen(false)}
                                        className={`
                                            flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all duration-200
                                            ${isActive 
                                                ? 'bg-gradient-to-r from-gray-100 to-gray-200 text-black shadow-sm' 
                                                : 'text-gray-600 hover:bg-gray-50 hover:text-black'
                                            }
                                        `}
                                    >
                                        <Icon className={`w-5 h-5 ${isActive ? 'text-black' : 'text-gray-500'}`} />
                                        {item.name}
                                    </Link>
                                );
                            })}
                        </nav>

                        {/* Sidebar footer */}
                        <div className="p-4 border-t border-gray-200">
                            <div className="text-center text-xs text-gray-500">
                                <p className="font-medium">Dashboard v1.0</p>
                                <p>© 2024 MVP-Blogs</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main content area */}
                <div className="flex-1 flex flex-col min-w-0">
                    {/* Mobile header */}
                    <div className="lg:hidden flex items-center justify-between p-4 border-b border-gray-200 bg-white">
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                        >
                            <FiMenu className="w-5 h-5 text-gray-600" />
                        </button>
                        <h1 className="text-lg font-bold text-black">Dashboard</h1>
                        <div className="w-9" /> {/* Spacer for centering */}
                    </div>

                    {/* Page content */}
                    <div className="flex-1 overflow-auto">
                        {children}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DashboardLayout;