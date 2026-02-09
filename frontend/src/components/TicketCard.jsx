import { FaUser, FaClock, FaTrash } from 'react-icons/fa';
import { format } from 'date-fns';
import { ticketService } from '../services/ticketService';
import { toast } from 'react-toastify';
import { useState } from 'react';
import TicketDetailsModal from './TicketDetailsModal';

const TicketCard = ({ ticket, onUpdate }) => {
  const [showDetails, setShowDetails] = useState(false);

  const priorityColors = {
    low: 'badge-low',
    medium: 'badge-medium',
    high: 'badge-high',
    critical: 'badge-critical'
  };

  const typeColors = {
    bug: 'badge-bug',
    feature: 'badge-feature',
    enhancement: 'badge-enhancement',
    task: 'badge-task'
  };

  const handleDelete = async (e) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this ticket?')) {
      try {
        await ticketService.deleteTicket(ticket._id);
        toast.success('Ticket deleted successfully');
        onUpdate();
      } catch (error) {
        toast.error('Failed to delete ticket');
      }
    }
  };

  return (
    <>
      <div
        onClick={() => setShowDetails(true)}
        className="bg-white rounded-lg p-4 shadow-md hover:shadow-lg transition-shadow cursor-pointer border border-gray-200 hover:border-primary-300"
      >
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-semibold text-gray-900 text-sm line-clamp-2 flex-1">
            {ticket.title}
          </h3>
          <button
            onClick={handleDelete}
            className="text-red-500 hover:text-red-700 ml-2 p-1"
          >
            <FaTrash size={12} />
          </button>
        </div>

        <p className="text-xs text-gray-600 mb-3 line-clamp-2">
          {ticket.description}
        </p>

        <div className="flex flex-wrap gap-2 mb-3">
          <span className={`px-2 py-1 rounded text-xs font-medium border ${typeColors[ticket.type]}`}>
            {ticket.type}
          </span>
          <span className={`px-2 py-1 rounded text-xs font-medium border ${priorityColors[ticket.priority]}`}>
            {ticket.priority}
          </span>
        </div>

        <div className="flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center gap-1">
            <FaUser size={10} />
            <span className="truncate max-w-[100px]">
              {ticket.assignedTo?.name || 'Unassigned'}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <FaClock size={10} />
            <span>{format(new Date(ticket.createdAt), 'MMM d')}</span>
          </div>
        </div>
      </div>

      {showDetails && (
        <TicketDetailsModal
          ticket={ticket}
          onClose={() => setShowDetails(false)}
          onUpdate={onUpdate}
        />
      )}
    </>
  );
};

export default TicketCard;