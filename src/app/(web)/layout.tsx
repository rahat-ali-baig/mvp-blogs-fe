'use client';

import { ReactNode } from 'react';
import Navbar from '@/components/core/Navbar';

interface WebLayoutProps {
    children: ReactNode;
}

const WebLayout = ({ children }: WebLayoutProps) => {
    return (
        <div className="min-h-screen flex flex-col">
            <Navbar />
            <div className="max-w-[1672px] w-full mx-auto flex-1 flex items-center justify-center p-6">
                {children}
            </div>
        </div>
    );
};

export default WebLayout;
