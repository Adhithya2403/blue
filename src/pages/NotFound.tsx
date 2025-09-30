import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Waves, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-hero">
      <div className="text-center px-6">
        <div className="animate-ocean-wave mb-8">
          <Waves className="w-24 h-24 text-blue-200 mx-auto" />
        </div>
        <h1 className="mb-4 text-6xl font-bold text-white">404</h1>
        <p className="mb-6 text-xl text-blue-100">This page has drifted away like the tide</p>
        <p className="mb-8 text-blue-200">The page you're looking for couldn't be found in our blue carbon registry.</p>
        <Button 
          size="lg" 
          className="bg-accent hover:bg-accent/90 text-white shadow-coastal"
          asChild
        >
          <Link to="/" className="flex items-center space-x-2">
            <ArrowLeft className="w-5 h-5" />
            <span>Return to Shore</span>
          </Link>
        </Button>
      </div>
    </div>
  );
};

export default NotFound;
