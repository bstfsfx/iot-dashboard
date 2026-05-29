'use client'; // 1. 宣告為用戶端元件，才能使用路由監聽功能

import './globals.css';
import Link from 'next/link';
import { usePathname } from 'next/navigation'; // 2. 引入監聽當前路徑的 hook

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const systemName = process.env.NEXT_PUBLIC_SYSTEM_NAME || "IoT Dashboard";
  const pathname = usePathname(); // 3. 取得當前網址路徑 (例如 "/" 或 "/history")

  // 4. 定義一個輔助函式，用來動態動態決定 class 樣式
  const getNavLinkClass = (href: string) => {
    const baseClass = "hover:text-emerald-400 px-3 py-2 rounded transition-colors duration-200";
    const activeClass = "bg-gray-700 text-emerald-400 font-medium";
    const inactiveClass = "text-gray-300 hover:bg-gray-800";
    
    return `${baseClass} ${pathname === href ? activeClass : inactiveClass}`;
  };

  return (
    <html lang="zh-TW">
      <body className="bg-gray-900 text-gray-100 min-h-screen flex flex-col">
        <header className="bg-gray-800 border-b border-gray-700 px-6 py-4 flex justify-between items-center">
          <h1 className="text-xl font-bold text-emerald-400">{systemName}</h1>
          
          <nav className="flex space-x-4">
            {/* 5. 帶入動態樣式 */}
            <Link className={getNavLinkClass('/')} href="/">
              溫濕度即時看板
            </Link>
            <Link className={getNavLinkClass('/history')} href="/history">
              歷史走勢查詢
            </Link>
            <span className="text-gray-500 px-3 py-2">＋ 未來擴充功能</span>
          </nav>
        </header>
        <main className="flex-1 p-6">{children}</main>
      </body>
    </html>
  );
}