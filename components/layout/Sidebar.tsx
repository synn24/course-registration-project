'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Receipt, 
  GraduationCap,
  FileText,
  ClipboardCheck,
  History,
  BookOpen,
  Settings,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { FutminnaLogo } from '../ui/futminna-logo';
import { FedpoffaLogo } from '../ui/fedpoffa-logo';
import LogoutButton from './LogoutButton';

interface SidebarItem {
  name: string;
  href: string;
  icon: string;
  count?: number;
}

interface SidebarProps {
  items?: SidebarItem[];
  isMobile?: boolean;
  onMenuItemClick?: () => void;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
}

export default function Sidebar({
  items,
  isMobile = false,
  onMenuItemClick = () => {},
  collapsed,
  setCollapsed
}: SidebarProps) {
  const pathname = usePathname();

  const defaultItems = [
    { name: 'Dashboard', href: '/student/dashboard', icon: 'dashboard' },
    { name: 'Payment Section', href: '/student/payment', icon: 'payment' },
    { name: 'Receipt', href: '/student/receipt', icon: 'receipt' },
    { name: 'Course Registration', href: '/student/courses', icon: 'course' },
    { name: 'Print Course Form', href: '/student/courses/print', icon: 'print-course' },
    { name: 'Final Year Clearance', href: '/student/clearance', icon: 'clearance' },
    { name: 'Print Clearance Form', href: '/student/clearance/print', icon: 'print-clearance' },
    { name: 'Settings', href: '/student/settings', icon: 'settings' }
  ];

  const sidebarItems = items || defaultItems;

  const getIcon = (iconName: string, active: boolean) => {
    const className = `h-5 w-5 ${active ? 'text-indigo-600' : 'text-gray-400 group-hover:text-gray-500'}`;
    switch (iconName) {
      case 'dashboard': return <LayoutDashboard className={className} />;
      case 'payment': return <Receipt className={className} />;
      case 'receipt': return <Receipt className={className} />;
      case 'course': return <GraduationCap className={className} />;
      case 'print-course': return <FileText className={className} />;
      case 'clearance': return <ClipboardCheck className={className} />;
      case 'print-clearance': return <FileText className={className} />;
      case 'clipboard': return <ClipboardCheck className={className} />;
      case 'history': return <History className={className} />;
      case 'book': return <BookOpen className={className} />;
      case 'settings': return <Settings className={className} />;
      default: return <LayoutDashboard className={className} />;
    }
  };

  return (
    <div className={`
      bg-white border-r border-gray-200 flex flex-col
      transition-all duration-300 ease-in-out
      ${isMobile ? 'w-64' : (collapsed ? 'w-20' : 'w-64')}
    `}>
      <div className={`flex items-center h-16 flex-shrink-0 px-4 border-b border-gray-200 ${collapsed && !isMobile ? 'justify-center' : 'justify-between'}`}>
        {!collapsed && (
          <div className="flex items-center gap-2">
             <FutminnaLogo className="h-12 w-12" showText={false}/>
             <FedpoffaLogo className="h-12 w-12" showText={false}/>
          </div>
        )}
        {(collapsed && !isMobile) && (
          <div className="flex items-center">
             <FutminnaLogo className="h-8 w-8" showText={false}/>
            </div>
          )}
        {!isMobile && (
        <button 
          onClick={() => setCollapsed(!collapsed)} 
            className="p-1 rounded-full hover:bg-gray-100 absolute top-16 right-[-12px] bg-white border border-gray-200"
        >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
        )}
      </div>

      <div className="flex-1 flex flex-col overflow-y-auto">
        <nav className="flex-1 px-2 py-4 space-y-1">
          {sidebarItems.map((item) => {
            const isActive = pathname.startsWith(item.href);
            return (
                <Link 
                key={item.name}
                  href={item.href}
                onClick={onMenuItemClick}
                title={item.name}
                className={`group flex items-center px-4 py-2.5 text-sm font-medium rounded-md ${isActive ? 'bg-indigo-100 text-indigo-600' : 'text-gray-700 hover:bg-gray-50'}`}
              >
                {getIcon(item.icon, isActive)}
                <span className={`ml-3 whitespace-nowrap ${collapsed && !isMobile ? 'hidden' : 'block'}`}>{item.name}</span>
                </Link>
            );
          })}
      </nav>

        <div className={`px-2 pt-2 mt-auto border-t border-gray-200 ${collapsed && !isMobile ? 'flex justify-center pb-4' : 'pb-2'}`}>
          {collapsed && !isMobile ? (
            <LogoutButton variant="ghost" size="icon" />
          ) : (
            <LogoutButton variant="ghost" size="default" />
          )}
        </div>
      </div>
    </div>
  );
}