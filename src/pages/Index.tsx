import HeroSection from "@/components/HeroSection";
import Navigation from "@/components/Navigation";
import { Toaster } from "@/components/ui/toaster";

const Index = () => {
  return (
    <>
      <Navigation />
      <HeroSection />
      <footer className="fixed bottom-0 left-0 w-full bg-white border-t shadow-md md:hidden z-50">
  <nav className="flex justify-between">
    <a href="/" className="flex flex-col items-center py-2 text-gray-600 hover:text-blue-600">
      <svg className="w-6 h-6 mb-1" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l9-9 9 9v9a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-9z"/>
      </svg>
      <span className="text-xs">Home</span>
    </a>
    <a href="/dashboard" className="flex flex-col items-center py-2 text-gray-600 hover:text-blue-600">
      <svg className="w-6 h-6 mb-1" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h7v7H3V3z M14 3h7v7h-7V3z M3 14h7v7H3v-7z M14 14h7v7h-7v-7z"/>
      </svg>
      <span className="text-xs">Dashboard</span>
    </a>
    <a href="/submit" className="flex flex-col items-center py-2 text-gray-600 hover:text-blue-600">
      <svg className="w-6 h-6 mb-1" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4"/>
      </svg>
      <span className="text-xs">Submit</span>
    </a>
    <a href="/credits" className="flex flex-col items-center py-2 text-gray-600 hover:text-blue-600">
      <svg className="w-6 h-6 mb-1" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-3.31 0-6 1.79-6 4s2.69 4 6 4 6-1.79 6-4-2.69-4-6-4z"/>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v4m0 8v4"/>
      </svg>
      <span className="text-xs">Credits</span>
    </a>
    <a href="/admin" className="flex flex-col items-center py-2 text-gray-600 hover:text-blue-600">
      <svg className="w-6 h-6 mb-1" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4z"/>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 20v-2a4 4 0 0 1 8 0v2"/>
      </svg>
      <span className="text-xs">Admin</span>
    </a>
  </nav>
</footer>
      <Toaster />
    </>
  );
};

export default Index;
