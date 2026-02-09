const Comment = require('../models/Comment');
const Ticket = require('../models/Ticket');
const Project = require('../models/Project');

// @desc    Get comments for a ticket
// @route   GET /api/comments/:ticketId
// @access  Private
const getComments = async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.ticketId).populate('project');
    
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    // Check access to project
    const project = await Project.findById(ticket.project._id);
    const hasAccess = project.teamMembers.some(
      member => member.user.toString() === req.user._id.toString()
    ) || project.owner.toString() === req.user._id.toString();

    if (!hasAccess) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const comments = await Comment.find({ ticket: req.params.ticketId })
      .populate('user', 'name email')
      .populate('parentComment')
      .sort('createdAt');

    res.json(comments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new comment
// @route   POST /api/comments
// @access  Private
const createComment = async (req, res) => {
  try {
    const { ticket, text, parentComment } = req.body;

    const ticketDoc = await Ticket.findById(ticket).populate('project');
    
    if (!ticketDoc) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    // Check access
    const project = await Project.findById(ticketDoc.project._id);
    const hasAccess = project.teamMembers.some(
      member => member.user.toString() === req.user._id.toString()
    ) || project.owner.toString() === req.user._id.toString();

    if (!hasAccess) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const comment = await Comment.create({
      ticket,
      user: req.user._id,
      text,
      parentComment: parentComment || null
    });

    const populatedComment = await Comment.findById(comment._id)
      .populate('user', 'name email')
      .populate('parentComment');

    res.status(201).json(populatedComment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete comment
// @route   DELETE /api/comments/:id
// @access  Private
const deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    // Only comment creator can delete
    if (comment.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this comment' });
    }

    await comment.deleteOne();

    res.json({ message: 'Comment deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getComments,
  createComment,
  deleteComment
};