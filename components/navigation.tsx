import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Home, Users, Database, MessageSquare } from 'lucide-react';

export function Navigation() {
  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-6">
            <Link href="/" className="text-lg font-bold">
              Firecrawl Tools
            </Link>
            <div className="hidden md:flex space-x-4">
              <Link href="/">
                <Button variant="ghost" size="sm">
                  <Home className="h-4 w-4 mr-2" />
                  Home
                </Button>
              </Link>
              <Link href="/leads">
                <Button variant="ghost" size="sm">
                  <Users className="h-4 w-4 mr-2" />
                  Leads Enricher
                </Button>
              </Link>
              <Link href="/indexes">
                <Button variant="ghost" size="sm">
                  <Database className="h-4 w-4 mr-2" />
                  Chatbots
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
