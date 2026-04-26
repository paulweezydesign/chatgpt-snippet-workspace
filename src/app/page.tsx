import { UniversalLauncher } from '@/components/launcher/universal-launcher';
import { UserMenu } from '@/components/user-menu';

export default function HomePage() {
  return (
    <main className="min-h-screen flex items-center justify-center p-8 relative">
      <div className="absolute top-4 right-4">
        <UserMenu />
      </div>
      <UniversalLauncher />
    </main>
  );
}
