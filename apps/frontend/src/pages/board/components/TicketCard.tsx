import { DragEvent } from 'react';
import { Menu, ActionIcon } from '@mantine/core';
import { MoreHorizontal, Trash2, Pencil, Calendar, GripVertical } from 'lucide-react';
import { Ticket } from '../types';
import { DragItem } from '../hooks/useBoardDragDrop';

type TicketDragDropHandlers = {
  draggedItem: DragItem | null;
  handleTicketDragStart: (e: DragEvent, ticket: Ticket) => void;
  handleTicketDragEnd: () => void;
  handleTicketDragOver: (e: DragEvent, ticket: Ticket) => void;
  handleTicketDropOnTicket: (e: DragEvent, ticket: Ticket) => void;
};

type TicketCardProps = {
  ticket: Ticket;
  onEdit: (ticket: Ticket) => void;
  onDelete: (id: string) => void;
  isDeleting?: boolean;
  dragDrop: TicketDragDropHandlers;
};

export const TicketCard = ({ ticket, onEdit, onDelete, isDeleting, dragDrop }: TicketCardProps) => {
  const {
    draggedItem,
    handleTicketDragStart,
    handleTicketDragEnd,
    handleTicketDragOver,
    handleTicketDropOnTicket,
  } = dragDrop;

  const isDragging = draggedItem?.type === 'ticket' && draggedItem.id === ticket.id;

  return (
    <div
      className={`relative bg-white border border-gray-200 p-3 rounded-lg shadow-sm hover:shadow-md transition-all duration-200 group cursor-grab active:cursor-grabbing ${
        isDragging ? 'opacity-50 scale-95' : ''
      }`}
      draggable
      onDragStart={(e) => {
        e.stopPropagation();
        handleTicketDragStart(e, ticket);
      }}
      onDragEnd={handleTicketDragEnd}
      onDragOver={(e) => handleTicketDragOver(e, ticket)}
      onDrop={(e) => handleTicketDropOnTicket(e, ticket)}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2 flex-1">
          <GripVertical size={14} className="text-gray-300 mt-0.5 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
          <p className="text-gray-800 text-sm font-medium flex-1">{ticket.title}</p>
        </div>
        <Menu shadow="md" width={150} position="bottom-end">
          <Menu.Target>
            <ActionIcon
              variant="subtle"
              color="gray"
              size="sm"
              className="opacity-0 group-hover:opacity-100 transition-opacity"
              loading={isDeleting}
              onClick={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
            >
              <MoreHorizontal size={16} />
            </ActionIcon>
          </Menu.Target>
          <Menu.Dropdown>
            <Menu.Item
              leftSection={<Pencil size={14} />}
              onClick={() => onEdit(ticket)}
            >
              Edit
            </Menu.Item>
            <Menu.Item
              color="red"
              leftSection={<Trash2 size={14} />}
              onClick={() => onDelete(ticket.id)}
            >
              Delete
            </Menu.Item>
          </Menu.Dropdown>
        </Menu>
      </div>
      {ticket.description && (
        <p className="text-gray-500 text-xs mt-1 line-clamp-2 ml-6">{ticket.description}</p>
      )}
      {ticket.deadline && (
        <div className="mt-2 flex items-center gap-1 ml-6">
          <Calendar size={12} className="text-gray-400" />
          <span className="text-xs text-gray-500">
            {new Date(ticket.deadline).toLocaleString()}
          </span>
        </div>
      )}
    </div>
  );
};
