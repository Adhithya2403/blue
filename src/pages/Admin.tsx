import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Shield, CheckCircle, XCircle, Eye, Loader2, Users, FileCheck, Coins } from "lucide-react";
import { useState } from "react";
import { useProjects } from "@/hooks/useProjects";
import { useCredits } from "@/hooks/useCredits";
import { useToast } from "@/hooks/use-toast";
import Navigation from "@/components/Navigation";
import { Toaster } from "@/components/ui/toaster";

const Admin = () => {
  const { projects, loading: projectsLoading, updateProject } = useProjects();
  const { credits, mintCredits } = useCredits();
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const { toast } = useToast();

  // Filter projects that need approval
  const pendingProjects = projects.filter(project => !project.verified && !project.rejected);
  const approvedProjects = projects.filter(project => project.verified);
  const rejectedProjects = projects.filter(project => project.rejected);

  const handleApprove = async (projectId: string) => {
    setIsProcessing(projectId);
    try {
      // Update project status
      await updateProject(projectId, { verified: true, rejected: false });
      
      // Find the project to calculate credits
      const project = projects.find(p => p.id === projectId);
      if (project && project.area) {
        // Calculate credits based on area (example: 10 credits per hectare)
        const creditsToMint = Math.floor(project.area * 10);
        await mintCredits(projectId, creditsToMint);
      }

      toast({
        title: "Project Approved",
        description: "Project has been approved and credits minted successfully",
      });
    } catch (error) {
      toast({
        title: "Approval Failed",
        description: "Failed to approve project",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(null);
    }
  };

  const handleReject = async (projectId: string) => {
    setIsProcessing(projectId);
    try {
      await updateProject(projectId, { verified: false, rejected: true });
      toast({
        title: "Project Rejected",
        description: "Project has been rejected",
      });
    } catch (error) {
      toast({
        title: "Rejection Failed",
        description: "Failed to reject project",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(null);
    }
  };

  type Project = {
    id: string;
    name: string;
    state: string;
    area?: number;
    project_type: string;
    organization?: string;
    created_at?: string;
    updated_at?: string;
    verified?: boolean;
    rejected?: boolean;
  };

  const viewProjectDetails = (project: Project) => {
    // In a real app, this would open a modal or navigate to detailed view
    toast({
      title: project.name,
      description: `Location: ${project.state} | Area: ${project.area} hectares | Type: ${project.project_type}`,
    });
  };

  return (
    <>
      <Navigation />
      <div className="min-h-screen bg-background pt-20">
        <div className="container mx-auto px-4 sm:px-6 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-2">NCCR Admin Dashboard</h1>
            <p className="text-base sm:text-lg text-muted-foreground">
              Manage project verification and carbon credit issuance
            </p>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card className="bg-card shadow-md">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Pending Review</p>
                    <p className="text-2xl font-bold text-foreground">{pendingProjects.length}</p>
                  </div>
                  <FileCheck className="w-8 h-8 text-yellow-500" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card shadow-md">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Approved Projects</p>
                    <p className="text-2xl font-bold text-foreground">{approvedProjects.length}</p>
                  </div>
                  <CheckCircle className="w-8 h-8 text-green-500" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card shadow-md">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Rejected Projects</p>
                    <p className="text-2xl font-bold text-foreground">{rejectedProjects.length}</p>
                  </div>
                  <XCircle className="w-8 h-8 text-red-500" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card shadow-md">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Credits</p>
                    <p className="text-2xl font-bold text-foreground">
                      {credits.reduce((sum, credit) => sum + (credit.credits_amount || 0), 0)}
                    </p>
                  </div>
                  <Coins className="w-8 h-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Pending Projects Table */}
          <Card className="shadow-md mb-8">
            <CardHeader className="bg-primary text-primary-foreground rounded-t-lg">
              <CardTitle className="flex items-center space-x-2">
                <Shield className="w-6 h-6" />
                <span>Projects Pending Verification</span>
              </CardTitle>
              <CardDescription className="text-primary-foreground/80">
                Review and verify carbon sequestration projects
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {projectsLoading ? (
                <div className="flex justify-center p-8">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
              ) : pendingProjects.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Project Name</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Area (ha)</TableHead>
                      <TableHead>Organization</TableHead>
                      <TableHead>Submitted</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pendingProjects.map((project) => (
                      <TableRow key={project.id}>
                        <TableCell className="font-medium">{project.name}</TableCell>
                        <TableCell>{project.state}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="capitalize">
                            {project.project_type}
                          </Badge>
                        </TableCell>
                        <TableCell>{project.area || 'N/A'}</TableCell>
                        <TableCell>{project.organization || 'N/A'}</TableCell>
                        <TableCell>
                          {project.created_at ? new Date(project.created_at).toLocaleDateString() : 'Recent'}
                        </TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => viewProjectDetails(project)}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              className="bg-green-600 hover:bg-green-700"
                              onClick={() => handleApprove(project.id)}
                              disabled={isProcessing === project.id}
                            >
                              {isProcessing === project.id ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <CheckCircle className="w-4 h-4" />
                              )}
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleReject(project.id)}
                              disabled={isProcessing === project.id}
                            >
                              <XCircle className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center p-8 text-muted-foreground">
                  <FileCheck className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No projects pending verification</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Approved Projects */}
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <CheckCircle className="w-6 h-6 text-green-500" />
                <span>Approved Projects</span>
              </CardTitle>
              <CardDescription>
                Successfully verified projects and their carbon credits
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {approvedProjects.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Project Name</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Credits Issued</TableHead>
                      <TableHead>Verification Date</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {approvedProjects.map((project) => {
                      const projectCredits = credits.filter(c => c.project_id === project.id);
                      const totalCredits = projectCredits.reduce((sum, c) => sum + (c.credits_amount || 0), 0);
                      
                      return (
                        <TableRow key={project.id}>
                          <TableCell className="font-medium">{project.name}</TableCell>
                          <TableCell>{project.state}</TableCell>
                          <TableCell>
                            <Badge variant="secondary">
                              {totalCredits} tCO₂
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {project.updated_at ? new Date(project.updated_at).toLocaleDateString() : 'N/A'}
                          </TableCell>
                          <TableCell>
                            <Badge className="bg-green-500">Verified</Badge>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center p-8 text-muted-foreground">
                  <CheckCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No approved projects yet</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Mobile Footer */}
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
          <a href="/admin" className="flex flex-col items-center py-2 text-blue-600">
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

export default Admin;