import { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';
import { toast } from 'react-toastify';

const ProjectContext = createContext();

export const useProject = () => {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error('useProject must be used within a ProjectProvider');
  }
  return context;
};

export const ProjectProvider = ({ children }) => {
  const [projects, setProjects] = useState([]);
  const [currentProject, setCurrentProject] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/projects');
      setProjects(data);
      
      // Set first project as current if none selected
      if (data.length > 0 && !currentProject) {
        const savedProjectId = localStorage.getItem('currentProjectId');
        const project = savedProjectId 
          ? data.find(p => p._id === savedProjectId) || data[0]
          : data[0];
        setCurrentProject(project);
        localStorage.setItem('currentProjectId', project._id);
      }
    } catch (error) {
      toast.error('Failed to fetch projects');
    } finally {
      setLoading(false);
    }
  };

  const createProject = async (projectData) => {
    try {
      const { data } = await api.post('/projects', projectData);
      setProjects([data, ...projects]);
      setCurrentProject(data);
      localStorage.setItem('currentProjectId', data._id);
      toast.success('Project created successfully!');
      return data;
    } catch (error) {
      toast.error('Failed to create project');
      throw error;
    }
  };

  const updateProject = async (id, projectData) => {
    try {
      const { data } = await api.put(`/projects/${id}`, projectData);
      setProjects(projects.map(p => p._id === id ? data : p));
      if (currentProject?._id === id) {
        setCurrentProject(data);
      }
      toast.success('Project updated successfully!');
      return data;
    } catch (error) {
      toast.error('Failed to update project');
      throw error;
    }
  };

  const deleteProject = async (id) => {
    try {
      await api.delete(`/projects/${id}`);
      setProjects(projects.filter(p => p._id !== id));
      if (currentProject?._id === id) {
        setCurrentProject(projects[0] || null);
      }
      toast.success('Project deleted successfully!');
    } catch (error) {
      toast.error('Failed to delete project');
      throw error;
    }
  };

  const selectProject = (project) => {
    setCurrentProject(project);
    localStorage.setItem('currentProjectId', project._id);
  };

  const value = {
    projects,
    currentProject,
    loading,
    fetchProjects,
    createProject,
    updateProject,
    deleteProject,
    selectProject,
  };

  return <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>;
};