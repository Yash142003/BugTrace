import { useState, useEffect } from 'react';
import { FaTimes, FaUser, FaClock, FaComment } from 'react-icons/fa';
import { format } from 'date-fns';
import { ticketService, commentService, userService } from '../services/ticketService';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const TicketDetailsModal = ({ ticket, onClose, onUpdate }) => {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState(ticket);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetchComments();
    fetchUsers();
  }, []);

  const fetchComments = async () => {
    try {
      const data = await commentService.getComments(ticket._id);
      setComments(data);
    } catch (error) {
      console.error('Failed to fetch comments');
    }
  };

  const fetchUsers = async () => {
    try {
      const data = await userService.getUsers();
      setUsers(data);
    } catch (error) {
      console.error('Failed to fetch users');
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      await commentService.createComment({
        ticket: ticket._id,
        text: newComment,
      });
      setNewComment('');
      fetchComments();
      toast.success('Comment added');
    } catch (error) {
      toast.error('Failed to add comment');
    }
  };

  const handleUpdate = async () => {
    try {
      await ticketService.updateTicket(ticket._id, editData);
      toast.success('Ticket updated');
      setIsEditing(false);
      onUpdate();
      onClose();
    } catch (error) {
      toast.error('Failed to update ticket');
    }
  };

  const priorityColors = {
    low: 'badge-low',
    medium: 'badge-medium',
    high: 'badge-high',
    critical: 'badge-critical'
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="sticky top-0 bg-white border-b p-6 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">Ticket Details</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <FaTimes size={24} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {isEditing ? (
            <div className="space-y-4">
              <input
                type="text"
                value={editData.title}
                onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500"
              />
              <textarea
                rows={4}
                value={editData.description}
                onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500"
              />
              <div className="grid grid-cols-3 gap-4">
                <select
                  value={editData.priority}
                  onChange={(e) => setEditData({ ...editData, priority: e.target.value })}
                  className="px-4 py-3 border rounded-lg"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
                <select
                  value={editData.type}
                  onChange={(e) => setEditData({ ...editData, type: e.target.value })}
                  className="px-4 py-3 border rounded-lg"
                >
                  <option value="bug">Bug</option>
                  <option value="feature">Feature</option>
                  <option value="enhancement">Enhancement</option>
                  <option value="task">Task</option>
                </select>
                <select
                  value={editData.assignedTo?._id || ''}
                  onChange={(e) => setEditData({ ...editData, assignedTo: e.target.value })}
                  className="px-4 py-3 border rounded-lg"
                >
                  <option value="">Unassigned</option>
                  {users.map(u => (
                    <option key={u._id} value={u._id}>{u.name}</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2">
                <button onClick={handleUpdate} className="px-4 py-2 bg-primary-700 text-white rounded-lg hover:bg-primary-800">
                  Save
                </button>
                <button onClick={() => setIsEditing(false)} className="px-4 py-2 bg-gray-200 rounded-lg">
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <>
              <div>
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xl font-bold text-gray-900">{ticket.title}</h3>
                  <button
                    onClick={() => setIsEditing(true)}
                    className="text-primary-700 hover:text-primary-800 text-sm font-medium"
                  >
                    Edit
                  </button>
                </div>
                <p className="text-gray-700">{ticket.description}</p>
              </div>

              <div className="flex flex-wrap gap-2">
                <span className={`px-3 py-1 rounded-full text-sm font-medium border ${priorityColors[ticket.priority]}`}>
                  {ticket.priority}
                </span>
                <span className="px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800">
                  {ticket.type}
                </span>
                <span className="px-3 py-1 rounded-full text-sm bg-gray-100 text-gray-800">
                  {ticket.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <FaUser className="text-gray-500" />
                  <div>
                    <p className="text-xs text-gray-500">Assigned To</p>
                    <p className="font-medium">{ticket.assignedTo?.name || 'Unassigned'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <FaClock className="text-gray-500" />
                  <div>
                    <p className="text-xs text-gray-500">Created</p>
                    <p className="font-medium">{format(new Date(ticket.createdAt), 'PPP')}</p>
                  </div>
                </div>
              </div>
            </>
          )}

          <div className="border-t pt-6">
            <h4 className="font-semibold text-lg mb-4 flex items-center gap-2">
              <FaComment /> Comments
            </h4>

            <form onSubmit={handleAddComment} className="mb-4">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Add a comment..."
                className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 mb-2"
                rows={3}
              />
              <button
                type="submit"
                className="bg-primary-700 text-white px-4 py-2 rounded-lg hover:bg-primary-800"
              >
                Add Comment
              </button>
            </form>

            <div className="space-y-3">
              {comments.map(comment => (
                <div key={comment._id} className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-primary-700 text-white rounded-full flex items-center justify-center font-semibold">
                        {comment.user.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-sm">{comment.user.name}</p>
                        <p className="text-xs text-gray-500">
                          {format(new Date(comment.createdAt), 'PPp')}
                        </p>
                      </div>
                    </div>
                  </div>
                  <p className="text-gray-700 text-sm">{comment.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TicketDetailsModal;