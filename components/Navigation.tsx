'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Image from 'next/image';

export default function Navigation() {
  const pathname = usePathname();
  
  const isActive = (path: string) => {
    if (path === '/') return pathname === '/';
    return pathname?.startsWith(path);
  };
  
  return (
    <nav className="bg-white border-b border-neutral-200 sticky top-0 z-50 backdrop-blur-sm bg-white/95">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <Link
              href="/"
              className="flex items-center gap-2 px-2 py-2 text-2xl font-bold text-neutral-900 tracking-tight font-outfit"
            >
              <Image
                src="/m-logo.png"
                alt="Meshify"
                width={32}
                height={32}
                className="w-8 h-8"
                unoptimized
              />
              <span>Meshify</span>
            </Link>
          </div>
          <div className="flex space-x-1">
            <Link
              href="/recipes"
              className={`flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                isActive('/recipes') && !isActive('/meal-planner')
                  ? 'bg-neutral-900 text-white'
                  : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'
              }`}
            >
              レシピ一覧
            </Link>
            <Link
              href="/meal-planner"
              className={`flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                isActive('/meal-planner')
                  ? 'bg-neutral-900 text-white'
                  : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'
              }`}
            >
              献立提案
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
