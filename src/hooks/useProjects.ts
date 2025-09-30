import { useState, useEffect } from 'react';

export interface Project {
  id: string;
  name: string;
  project_type: string;
  description: string | null;
  state: string;
  latitude: number | null;
  longitude: number | null;
  area: number | null;
  plantation_date: string | null;
  organization: string | null;
  participants: number | null;
  storage_urls: string[] | null;
  data_hash: string;
  verified: boolean;
  rejected: boolean;
  created_at: string;
  updated_at: string;
}

export const useProjects = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  // Load projects from localStorage on component mount
  useEffect(() => {
    const savedProjects = localStorage.getItem('carbonProjects');
    if (savedProjects) {
      setProjects(JSON.parse(savedProjects));
    }
    setLoading(false);
  }, []);

  // Save projects to localStorage whenever projects change
  useEffect(() => {
    localStorage.setItem('carbonProjects', JSON.stringify(projects));
  }, [projects]);

  const addProject = async (projectData: Omit<Project, 'id' | 'created_at' | 'updated_at' | 'verified' | 'rejected'>) => {
    const newProject: Project = {
      ...projectData,
      id: `project_${Date.now()}`,
      verified: false,
      rejected: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    setProjects(prev => [...prev, newProject]);
    return { success: true, project: newProject };
  };

  const updateProject = async (projectId: string, updates: Partial<Project>) => {
    setProjects(prev => 
      prev.map(project => 
        project.id === projectId 
          ? { ...project, ...updates, updated_at: new Date().toISOString() }
          : project
      )
    );
    return { success: true };
  };

  return {
    projects,
    loading,
    addProject,
    updateProject,
  };
};