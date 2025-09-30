import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { TreePine, MapPin, Shield, TrendingUp, Users, Waves, Leaf, Award, Loader2, Wallet } from "lucide-react";
import { useProjects } from "@/hooks/useProjects";
import { useCredits } from "@/hooks/useCredits";
import { useState } from "react";
import { Link } from "react-router-dom";
import Navigation from "@/components/Navigation";
import { Toaster } from "@/components/ui/toaster";
import { useToast } from "@/hooks/use-toast";
import { useMetaMask } from "@/hooks/useMetaMask"; // MetaMask hook
import { cn } from "@/lib/utils";

const Dashboard = () => {
  const { isConnected, connect } = useMetaMask();
  const { projects, loading: projectsLoading } = useProjects();
  const { credits, mintCredits, loading: creditsLoading } = useCredits();
  const [isMinting, setIsMinting] = useState(false);
  const { toast } = useToast();

  // If wallet is not connected, show connect screen
  if (!isConnected) {
    return (
      <>
        <Navigation />
        <div className="min-h-screen bg-background pt-20 flex items-center justify-center">
          <Card className="w-full max-w-md mx-4">
            <CardHeader>
              <CardTitle>Connect Your Wallet</CardTitle>
              <CardDescription>
                Please connect your MetaMask wallet to access the dashboard
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                onClick={connect} 
                className="w-full"
                size="lg"
              >
                <Wallet className="w-5 h-5 mr-2" />
                Connect MetaMask
              </Button>
            </CardContent>
          </Card>
        </div>
      </>
    );
  }

  // Process projects for display
  const processedProjects = (projects || []).slice(0, 3).map(project => ({
    id: project.id,
    name: project.name,
    location: project.state || 'Unknown',
    area: project.area || 0,
    status: project.verified ? 'Verified' : 'In Progress',
    progress: project.verified ? 100 : Math.floor(Math.random() * 80) + 20,
    credits: Math.floor((project.area || 0) * 15),
    community: project.organization || 'Community Group'
  }));

  const totalArea = (projects || []).reduce((sum, p) => sum + (p.area || 0), 0);
  const totalCredits = (credits || []).reduce((sum, c) => sum + (c.credits_amount || 0), 0);
  const activeCredits = Math.floor(totalCredits * 0.6);
  const totalValue = totalCredits * 50;

  const mockProjects = [
    { id: 1, name: "Sundarbans Mangrove Restoration", location: "West Bengal", area: 150, status: "Active", progress: 75, credits: 2340, community: "Sundarbans Panchayat" },
    { id: 2, name: "Kerala Backwater Conservation", location: "Kerala", area: 89, status: "Verified", progress: 100, credits: 1890, community: "Coastal NGO Kerala" },
    { id: 3, name: "Tamil Nadu Coastal Plantation", location: "Tamil Nadu", area: 200, status: "In Progress", progress: 45, credits: 0, community: "Tamil Nadu Fishermen Association" }
  ];

  const displayProjects = processedProjects.length > 0 ? processedProjects : mockProjects;

  const stats = [
    { id: "area", label: "Total Area Restored", value: `${totalArea} hectares`, icon: TreePine, change: `+${Math.floor(totalArea * 0.1)}` },
    { id: "projects", label: "Active Projects", value: (projects || []).length.toString(), icon: MapPin, change: `+${Math.floor((projects || []).length * 0.2)}` },
    { id: "credits", label: "Carbon Credits Generated", value: `${totalCredits} tCO₂`, icon: Shield, change: `+${Math.floor(totalCredits * 0.1)}` },
    { id: "communities", label: "Communities Involved", value: new Set((projects || []).map(p => p.organization).filter(Boolean)).size.toString(), icon: Users, change: "+2" }
  ];

  const handleMintCredits = async () => {
    const verifiedProject = (projects || []).find(p => p.verified && p.area);
    if (!verifiedProject) {
      toast({ title: "No Verified Projects", description: "You need a verified project to mint credits", variant: "destructive" });
      return;
    }

    setIsMinting(true);
    try {
      const creditsToMint = Math.floor((verifiedProject.area || 0) * 10);
      await mintCredits(verifiedProject.id, creditsToMint);
      toast({ title: "Credits Minted", description: `${creditsToMint} tCO₂ credits have been minted successfully` });
    } catch {
      toast({ title: "Minting Failed", description: "Failed to mint credits. Please try again.", variant: "destructive" });
    } finally {
      setIsMinting(false);
    }
  };

  return (
    <>
      <Navigation />
      <div className="min-h-screen bg-background pt-16 sm:pt-20">
        <div className="container mx-auto px-3 sm:px-6 py-6 sm:py-8">
          {/* Header */}
          <div className="mb-6 sm:mb-8">
            <h1 className="text-2xl sm:text-4xl font-bold text-foreground mb-2">Blue Carbon Dashboard</h1>
            <p className="text-sm sm:text-lg text-muted-foreground">Monitor restoration projects and carbon credit generation across India's coastline</p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 mb-6 sm:mb-8">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <Card key={stat.id} className="bg-card shadow-sm sm:shadow-md">
                  <CardContent className="p-4 sm:p-6">
                    <div className="flex items-center justify-between mb-3 sm:mb-4">
                      <Icon className="w-6 h-6 sm:w-8 sm:h-8 text-primary" />
                      <Badge variant="secondary" className="text-xs sm:text-sm">
                        {stat.change}
                      </Badge>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xl sm:text-2xl font-bold text-foreground">{stat.value}</p>
                      <p className="text-xs sm:text-sm text-muted-foreground">{stat.label}</p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Projects Section */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6 lg:gap-8">
            {/* Active Projects */}
            <Card className="shadow-sm sm:shadow-md">
              <CardHeader className="bg-primary text-primary-foreground rounded-t-lg py-3 sm:py-4">
                <CardTitle className="flex items-center space-x-2 text-lg sm:text-xl">
                  <Waves className="w-5 h-5 sm:w-6 sm:h-6" />
                  <span>Active Restoration Projects</span>
                </CardTitle>
                <CardDescription className="text-primary-foreground/80 text-xs sm:text-sm">
                  Real-time monitoring of coastal restoration initiatives
                </CardDescription>
              </CardHeader>
              <CardContent className="p-4 sm:p-6 space-y-3 sm:space-y-4">
                {projectsLoading ? (
                  <div className="flex justify-center p-6 sm:p-8">
                    <Loader2 className="w-6 h-6 sm:w-8 sm:h-8 animate-spin text-primary" />
                  </div>
                ) : displayProjects.length > 0 ? (
                  displayProjects.map((project) => (
                    <div key={project.id} className="border-l-4 border-primary pl-3 py-2 sm:pl-4 sm:py-3 bg-muted/30 rounded-r-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold text-foreground text-sm sm:text-base">{project.name}</h4>
                        <Badge 
                          variant={project.status === 'Verified' ? 'default' : project.status === 'Active' ? 'secondary' : 'outline'}
                          className="text-xs"
                        >
                          {project.status}
                        </Badge>
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center text-xs sm:text-sm text-muted-foreground">
                          <MapPin className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                          {project.location} • {project.area} hectares
                        </div>
                        <div className="flex items-center text-xs sm:text-sm text-muted-foreground">
                          <Users className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                          {project.community}
                        </div>
                        <Progress value={project.progress} className="h-1.5 sm:h-2" />
                        <div className="flex justify-between text-xs sm:text-sm">
                          <span className="text-muted-foreground">Progress: {project.progress}%</span>
                          <span className="font-medium text-foreground">{project.credits} tCO₂</span>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center p-6 text-muted-foreground">
                    <TreePine className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-3 sm:mb-4 opacity-50" />
                    <p className="text-sm sm:text-base">No projects found. <Link to="/submit" className="text-primary hover:underline">Submit your first project</Link></p>
                  </div>
                )}
                <Button className="w-full bg-primary text-primary-foreground mt-2 text-sm sm:text-base" asChild>
                  <Link to="/projects">View All Projects</Link>
                </Button>
              </CardContent>
            </Card>

            {/* Carbon Credits */}
            <Card className="shadow-sm sm:shadow-md">
              <CardHeader className="bg-primary text-primary-foreground rounded-t-lg py-3 sm:py-4">
                <CardTitle className="flex items-center space-x-2 text-lg sm:text-xl">
                  <Award className="w-5 h-5 sm:w-6 sm:h-6" />
                  <span>Carbon Credit Portfolio</span>
                </CardTitle>
                <CardDescription className="text-primary-foreground/80 text-xs sm:text-sm">
                  Tokenized environmental assets and trading opportunities
                </CardDescription>
              </CardHeader>
              <CardContent className="p-4 sm:p-6">
                <div className="space-y-4 sm:space-y-6">
                  <div className="text-center">
                    <div className="text-3xl sm:text-4xl font-bold text-foreground mb-2">{totalCredits || 4230}</div>
                    <div className="text-muted-foreground text-sm sm:text-base">Total tCO₂ Credits</div>
                    <div className="text-xl sm:text-2xl font-semibold text-secondary mt-2">₹{totalValue.toLocaleString()}</div>
                    <div className="text-xs sm:text-sm text-muted-foreground">Current Market Value</div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:gap-4">
                    <div className="text-center p-3 sm:p-4 bg-primary/10 rounded-lg">
                      <div className="text-xl sm:text-2xl font-bold text-primary">{activeCredits}</div>
                      <div className="text-xs sm:text-sm text-primary">Available</div>
                    </div>
                    <div className="text-center p-3 sm:p-4 bg-secondary/10 rounded-lg">
                      <div className="text-xl sm:text-2xl font-bold text-secondary">{totalCredits - activeCredits}</div>
                      <div className="text-xs sm:text-sm text-secondary">Traded</div>
                    </div>
                  </div>

                  <div className="space-y-2 sm:space-y-3">
                    <Button 
                      className="w-full bg-primary text-primary-foreground text-sm sm:text-base"
                      onClick={handleMintCredits}
                      disabled={isMinting || creditsLoading || !(projects || []).some(p => p.verified)}
                    >
                      {isMinting ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <Shield className="w-4 h-4 mr-2" />
                      )}
                      {isMinting ? 'Minting...' : 'Mint New Credits'}
                    </Button>
                    <Button variant="outline" className="w-full text-sm sm:text-base" asChild>
                      <Link to="/credits">
                        <TrendingUp className="w-4 h-4 mr-2" />
                        View Trading History
                      </Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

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

export default Dashboard;
