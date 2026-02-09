import { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { ticketService } from '../services/ticketService';
import { useProject } from '../context/ProjectContext';
import { toast } from 'react-toastify';
import TicketCard from '../components/TicketCard';
import CreateTicketModal from '../components/CreateTicketModal';
import { FaPlus } from 'react-icons/fa';

const KanbanBoard = () => {
  const { currentProject } = useProject();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const columns = {
    todo: { title: 'To Do', color: 'bg-gray-100' },
    'in-progress': { title: 'In Progress', color: 'bg-primary-100' },
    done: { title: 'Done', color: 'bg-green-100' },
  };

  useEffect(() => {
    if (currentProject) {
      fetchTickets();
    }
  }, [currentProject]);

  const fetchTickets = async () => {
    if (!currentProject) return;
    
    try {
      setLoading(true);
      const data = await ticketService.getTickets({ project: currentProject._id });
      setTickets(data);
    } catch (error) {
      toast.error('Failed to fetch tickets');
    } finally {
      setLoading(false);
    }
  };

  const onDragEnd = async (result) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) {
      return;
    }

    const newStatus = destination.droppableId;

    try {
      await ticketService.updateTicketStatus(draggableId, newStatus);
      
      setTickets(prevTickets =>
        prevTickets.map(ticket =>
          ticket._id === draggableId ? { ...ticket, status: newStatus } : ticket
        )
      );
      
      toast.success('Ticket status updated');
    } catch (error) {
      toast.error('Failed to update ticket status');
    }
  };

  const getTicketsByStatus = (status) => {
    return tickets.filter(ticket => ticket.status === status);
  };

  if (!currentProject) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-gray-500">Please select a project to view tickets</p>
      </div>
    );
  }

  return (
    <div className="h-full">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Kanban Board</h1>
        <button
          onClick={() => setShowCreateModal(true)}
          className="bg-primary-700 text-white px-4 py-2 rounded-lg hover:bg-primary-800 transition flex items-center gap-2 shadow-md"
        >
          <FaPlus /> Create Ticket
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-700"></div>
        </div>
      ) : (
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {Object.entries(columns).map(([columnId, column]) => (
              <div key={columnId} className="flex flex-col">
                <div className={`${column.color} rounded-t-lg p-4 border-b-2 border-primary-300`}>
                  <h2 className="font-semibold text-gray-800 flex items-center justify-between">
                    <span>{column.title}</span>
                    <span className="bg-white px-2 py-1 rounded-full text-xs">
                      {getTicketsByStatus(columnId).length}
                    </span>
                  </h2>
                </div>

                <Droppable droppableId={columnId}>
                  {(provided, snapshot) => (
                    <div
                      {...provided.droppableProps}
                      ref={provided.innerRef}
                      className={`flex-1 p-4 min-h-[500px] rounded-b-lg border-2 border-t-0 ${
                        snapshot.isDraggingOver ? 'bg-primary-50 border-primary-400' : 'bg-gray-50 border-gray-200'
                      }`}
                    >
                      {getTicketsByStatus(columnId).map((ticket, index) => (
                        <Draggable key={ticket._id} draggableId={ticket._id} index={index}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className={`mb-3 ${snapshot.isDragging ? 'opacity-50' : ''}`}
                            >
                              <TicketCard ticket={ticket} onUpdate={fetchTickets} />
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </div>
            ))}
          </div>
        </DragDropContext>
      )}

      {showCreateModal && (
        <CreateTicketModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => {
            setShowCreateModal(false);
            fetchTickets();
          }}
        />
      )}
    </div>
  );
};

export default KanbanBoard;