import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useProject } from '../context/ProjectContext';
import { FaBug, FaSignOutAlt, FaPlus, FaTasks } from 'react-icons/fa';
import CreateProjectModal from '../components/CreateProjectModal';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const { projects, currentProject, selectProject } = useProject();
  const [showCreateProject, setShowCreateProject] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-md border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="bg-primary-700 p-3 rounded-xl">
                <FaBug className="text-white text-2xl" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Bug Tracker</h1>
                <p className="text-sm text-gray-600">Welcome, {user?.name}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
            >
              <FaSignOutAlt /> Logout
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Projects Section */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Your Projects</h2>
            <button
              onClick={() => setShowCreateProject(true)}
              className="bg-primary-700 text-white px-4 py-2 rounded-lg hover:bg-primary-800 transition flex items-center gap-2 shadow-md"
            >
              <FaPlus /> New Project
            </button>
          </div>

          {projects.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-xl border-2 border-dashed border-gray-300">
              <p className="text-gray-500 mb-4">No projects yet</p>
              <button
                onClick={() => setShowCreateProject(true)}
                className="bg-primary-700 text-white px-6 py-2 rounded-lg hover:bg-primary-800"
              >
                Create Your First Project
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map(project => (
                <div
                  key={project._id}
                  onClick={() => {
                    selectProject(project);
                    navigate('/kanban');
                  }}
                  className={`bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition cursor-pointer border-2 ${
                    currentProject?._id === project._id
                      ? 'border-primary-500'
                      : 'border-gray-200 hover:border-primary-300'
                  }`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-12 h-12 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: project.color || '#047857' }}
                      >
                        <FaTasks className="text-white text-xl" />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg text-gray-900">{project.title}</h3>
                        <p className="text-sm text-gray-500">{project.teamMembers.length} members</p>
                      </div>
                    </div>
                  </div>
                  <p className="text-gray-600 text-sm line-clamp-2">{project.description}</p>
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <p className="text-xs text-gray-500">
                      Created by {project.owner.name}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              onClick={() => currentProject && navigate('/kanban')}
              disabled={!currentProject}
              className="p-4 bg-primary-50 border-2 border-primary-200 rounded-lg hover:bg-primary-100 transition text-left disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <h4 className="font-semibold text-primary-900 mb-1">View Kanban Board</h4>
              <p className="text-sm text-primary-700">Manage tickets with drag & drop</p>
            </button>
            <button
              onClick={() => setShowCreateProject(true)}
              className="p-4 bg-green-50 border-2 border-green-200 rounded-lg hover:bg-green-100 transition text-left"
            >
              <h4 className="font-semibold text-green-900 mb-1">Create New Project</h4>
              <p className="text-sm text-green-700">Start tracking a new project</p>
            </button>
          </div>
        </div>
      </div>

      {showCreateProject && (
        <CreateProjectModal
          onClose={() => setShowCreateProject(false)}
          onSuccess={() => setShowCreateProject(false)}
        />
      )}
    </div>
  );
};

export default Dashboard;