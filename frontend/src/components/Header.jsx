import { MapPin } from 'lucide-react';

export default function Header() {
  return (
    <header className="bg-bg-secondary border-b border-border-main p-4 flex items-center shadow-sm z-10">
      <div className="w-10 h-10 bg-brand-red-cta rounded-full flex items-center justify-center mr-3 text-white shadow-md">
        <MapPin size={24} />
      </div>
      <div>
        <h1 className="text-xl font-bold text-text-primary tracking-tight">StaySeeker AI</h1>
        <p className="text-xs text-text-secondary font-medium">Find your perfect stay, anywhere.</p>
      </div>
    </header>
  );
}
