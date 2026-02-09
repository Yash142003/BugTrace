const Project = require('../models/Project');
const Ticket = require('../models/Ticket');

// @desc    Get all projects for logged in user
// @route   GET /api/projects
// @access  Private
const getProjects = async (req, res) => {
  try {
    const projects = await Project.find({
      $or: [
        { owner: req.user._id },
        { 'teamMembers.user': req.user._id }
      ]
    })
    .populate('owner', 'name email')
    .populate('teamMembers.user', 'name email role')
    .sort('-createdAt');

    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single project
// @route   GET /api/projects/:id
// @access  Private
const getProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('owner', 'name email')
      .populate('teamMembers.user', 'name email role');

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check if user is part of the project
    const isMember = project.teamMembers.some(
      member => member.user._id.toString() === req.user._id.toString()
    );

    if (!isMember && project.owner._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to access this project' });
    }

    res.json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new project
// @route   POST /api/projects
// @access  Private
const createProject = async (req, res) => {
  try {
    const { title, description, teamMembers, color } = req.body;

    const project = await Project.create({
      title,
      description,
      owner: req.user._id,
      teamMembers: teamMembers || [],
      color: color || '#047857'
    });

    const populatedProject = await Project.findById(project._id)
      .populate('owner', 'name email')
      .populate('teamMembers.user', 'name email role');

    res.status(201).json(populatedProject);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update project
// @route   PUT /api/projects/:id
// @access  Private
const updateProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check if user is owner or admin
    const userMember = project.teamMembers.find(
      member => member.user.toString() === req.user._id.toString()
    );

    if (project.owner.toString() !== req.user._id.toString() && 
        (!userMember || userMember.role !== 'admin')) {
      return res.status(403).json({ message: 'Not authorized to update this project' });
    }

    const updatedProject = await Project.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
    .populate('owner', 'name email')
    .populate('teamMembers.user', 'name email role');

    res.json(updatedProject);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete project
// @route   DELETE /api/projects/:id
// @access  Private
const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Only owner can delete
    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this project' });
    }

    // Delete all tickets associated with this project
    await Ticket.deleteMany({ project: req.params.id });

    await project.deleteOne();

    res.json({ message: 'Project and associated tickets deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add team member to project
// @route   POST /api/projects/:id/members
// @access  Private
const addTeamMember = async (req, res) => {
  try {
    const { userId, role } = req.body;
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check if user is owner or admin
    const userMember = project.teamMembers.find(
      member => member.user.toString() === req.user._id.toString()
    );

    if (project.owner.toString() !== req.user._id.toString() && 
        (!userMember || userMember.role !== 'admin')) {
      return res.status(403).json({ message: 'Not authorized to add members' });
    }

    // Check if member already exists
    const memberExists = project.teamMembers.some(
      member => member.user.toString() === userId
    );

    if (memberExists) {
      return res.status(400).json({ message: 'User is already a team member' });
    }

    project.teamMembers.push({ user: userId, role: role || 'developer' });
    await project.save();

    const updatedProject = await Project.findById(project._id)
      .populate('owner', 'name email')
      .populate('teamMembers.user', 'name email role');

    res.json(updatedProject);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Remove team member from project
// @route   DELETE /api/projects/:id/members/:userId
// @access  Private
const removeTeamMember = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Only owner can remove members
    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to remove members' });
    }

    project.teamMembers = project.teamMembers.filter(
      member => member.user.toString() !== req.params.userId
    );

    await project.save();

    const updatedProject = await Project.findById(project._id)
      .populate('owner', 'name email')
      .populate('teamMembers.user', 'name email role');

    res.json(updatedProject);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getProjects,
  getProject,
  createProject,
  updateProject,
  deleteProject,
  addTeamMember,
  removeTeamMember
};