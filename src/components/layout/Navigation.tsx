import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Settings, 
  Users, 
  MessageSquare, 
  Bot, 
  Hash,
  Database,
  UserCircle,
  Wrench,
  Calendar,
  CreditCard,
  DollarSign,
  Image
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Global Configs', href: '/config', icon: Settings },
  { name: 'Clients', href: '/clients', icon: Users },
  { name: 'Channels', href: '/channels', icon: Hash },
  { name: 'Agents', href: '/agents', icon: Bot },
  { name: 'Tools', href: '/tools', icon: Wrench },
  { name: 'Participants', href: '/participants', icon: UserCircle },
  { name: 'Conversations', href: '/conversations', icon: MessageSquare },
  { name: 'Events', href: '/events', icon: Calendar },
  { name: 'Credit Transactions', href: '/credit-transactions', icon: CreditCard },
  { name: 'Payments', href: '/payments', icon: DollarSign },
  { name: 'Requests', href: '/requests', icon: Image },
  { name: 'Redis', href: '/redis', icon: Database },
];

export function Navigation() {
  return (
    <nav className="w-64 bg-white border-r border-gray-200 min-h-screen">
      <div className="p-4">
        <ul className="space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.name}>
                <NavLink
                  to={item.href}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 px-4 py-2 rounded-lg transition-colors text-sm',
                      isActive
                        ? 'bg-blue-50 text-blue-700 font-medium'
                        : 'text-gray-700 hover:bg-gray-50'
                    )
                  }
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.name}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
