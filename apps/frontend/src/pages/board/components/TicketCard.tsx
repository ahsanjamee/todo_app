import { Menu, ActionIcon } from '@mantine/core';
import { MoreHorizontal, Trash2, Pencil, Calendar } from 'lucide-react';
import { Ticket } from '../types';

type TicketCardProps = {
  ticket: Ticket;
  onEdit: (ticket: Ticket) => void;
  onDelete: (id: string) => void;
  isDeleting?: boolean;
};

export const TicketCard = ({ ticket, onEdit, onDelete, isDeleting }: TicketCardProps) => {
  return (
    <div className="bg-white border border-gray-200 p-3 rounded-lg shadow-sm hover:shadow-md transition-shadow group">
      <div className="flex items-start justify-between gap-2">
        <p className="text-gray-800 text-sm font-medium flex-1">{ticket.title}</p>
        <Menu shadow="md" width={150} position="bottom-end">
          <Menu.Target>
            <ActionIcon
              variant="subtle"
              color="gray"
              size="sm"
              className="opacity-0 group-hover:opacity-100 transition-opacity"
              loading={isDeleting}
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
        <p className="text-gray-500 text-xs mt-1 line-clamp-2">{ticket.description}</p>
      )}
      {ticket.deadline && (
        <div className="mt-2 flex items-center gap-1">
          <Calendar size={12} className="text-gray-400" />
          <span className="text-xs text-gray-500">
            {new Date(ticket.deadline).toLocaleDateString()}
          </span>
        </div>
      )}
    </div>
  );
};

