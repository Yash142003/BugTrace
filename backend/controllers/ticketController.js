const Ticket = require('../models/Ticket');
const Project = require('../models/Project');

// @desc    Get all tickets with filters
// @route   GET /api/tickets
// @access  Private
const getTickets = async (req, res) => {
  try {
    const { project, status, priority, assignedTo, type, search } = req.query;

    // Build query
    let query = {};

    // Filter by project
    if (project) {
      query.project = project;
    } else {
      // Get all projects user has access to
      const projects = await Project.find({
        $or: [
          { owner: req.user._id },
          { 'teamMembers.user': req.user._id }
        ]
      }).select('_id');
      
      query.project = { $in: projects.map(p => p._id) };
    }

    // Additional filters
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (assignedTo) query.assignedTo = assignedTo;
    if (type) query.type = type;

    // Search by title or description
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const tickets = await Ticket.find(query)
      .populate('project', 'title')
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email')
      .sort('-createdAt');

    res.json(tickets);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single ticket
// @route   GET /api/tickets/:id
// @access  Private
const getTicket = async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id)
      .populate('project', 'title teamMembers')
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email');

    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    // Check if user has access to this ticket's project
    const project = await Project.findById(ticket.project._id);
    const hasAccess = project.teamMembers.some(
      member => member.user.toString() === req.user._id.toString()
    ) || project.owner.toString() === req.user._id.toString();

    if (!hasAccess) {
      return res.status(403).json({ message: 'Not authorized to access this ticket' });
    }

    res.json(ticket);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new ticket
// @route   POST /api/tickets
// @access  Private
const createTicket = async (req, res) => {
  try {
    const { 
      title, 
      description, 
      project, 
      assignedTo, 
      priority, 
      type,
      tags,
      dueDate 
    } = req.body;

    // Check if user has access to the project
    const projectDoc = await Project.findById(project);
    if (!projectDoc) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const hasAccess = projectDoc.teamMembers.some(
      member => member.user.toString() === req.user._id.toString()
    ) || projectDoc.owner.toString() === req.user._id.toString();

    if (!hasAccess) {
      return res.status(403).json({ message: 'Not authorized to create tickets in this project' });
    }

    const ticket = await Ticket.create({
      title,
      description,
      project,
      createdBy: req.user._id,
      assignedTo: assignedTo || null,
      priority: priority || 'medium',
      type: type || 'bug',
      tags: tags || [],
      dueDate: dueDate || null
    });

    const populatedTicket = await Ticket.findById(ticket._id)
      .populate('project', 'title')
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email');

    res.status(201).json(populatedTicket);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update ticket
// @route   PUT /api/tickets/:id
// @access  Private
const updateTicket = async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    // Check if user has access to the project
    const project = await Project.findById(ticket.project);
    const hasAccess = project.teamMembers.some(
      member => member.user.toString() === req.user._id.toString()
    ) || project.owner.toString() === req.user._id.toString();

    if (!hasAccess) {
      return res.status(403).json({ message: 'Not authorized to update this ticket' });
    }

    const updatedTicket = await Ticket.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
      .populate('project', 'title')
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email');

    res.json(updatedTicket);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete ticket
// @route   DELETE /api/tickets/:id
// @access  Private
const deleteTicket = async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    // Check if user is creator or project owner
    const project = await Project.findById(ticket.project);
    const isCreator = ticket.createdBy.toString() === req.user._id.toString();
    const isOwner = project.owner.toString() === req.user._id.toString();

    if (!isCreator && !isOwner) {
      return res.status(403).json({ message: 'Not authorized to delete this ticket' });
    }

    await ticket.deleteOne();

    res.json({ message: 'Ticket deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update ticket status (for Kanban drag-drop)
// @route   PATCH /api/tickets/:id/status
// @access  Private
const updateTicketStatus = async (req, res) => {
  try {
    const { status } = req.body;
    
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    // Check access
    const project = await Project.findById(ticket.project);
    const hasAccess = project.teamMembers.some(
      member => member.user.toString() === req.user._id.toString()
    ) || project.owner.toString() === req.user._id.toString();

    if (!hasAccess) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    ticket.status = status;
    await ticket.save();

    const updatedTicket = await Ticket.findById(ticket._id)
      .populate('project', 'title')
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email');

    res.json(updatedTicket);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getTickets,
  getTicket,
  createTicket,
  updateTicket,
  deleteTicket,
  updateTicketStatus
};