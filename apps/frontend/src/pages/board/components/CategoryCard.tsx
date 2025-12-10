import { Menu, ActionIcon, Button } from '@mantine/core';
import { MoreHorizontal, Trash2, Pencil, Plus } from 'lucide-react';
import { Category, Ticket } from '../types';
import { TicketCard } from './TicketCard';

type CategoryCardProps = {
  category: Category;
  onEditCategory: (category: Category) => void;
  onDeleteCategory: (id: string) => void;
  onAddTicket: (categoryId: string) => void;
  onEditTicket: (ticket: Ticket) => void;
  onDeleteTicket: (id: string) => void;
  isDeletingCategory?: boolean;
  isDeletingTicket?: boolean;
};

export const CategoryCard = ({
  category,
  onEditCategory,
  onDeleteCategory,
  onAddTicket,
  onEditTicket,
  onDeleteTicket,
  isDeletingCategory,
  isDeletingTicket,
}: CategoryCardProps) => {
  return (
    <div className="flex-shrink-0 w-[300px] bg-stone-200 rounded-xl flex flex-col h-fit max-h-[calc(100vh-180px)]">
      {/* Category Header */}
      <div className="flex items-center justify-between p-3 border-b border-gray-200">
        <h3 className="font-semibold text-gray-800 text-sm">{category.name}</h3>
        <Menu shadow="md" width={150} position="bottom-end">
          <Menu.Target>
            <ActionIcon
              variant="subtle"
              color="gray"
              size="sm"
              loading={isDeletingCategory}
            >
              <MoreHorizontal size={16} />
            </ActionIcon>
          </Menu.Target>
          <Menu.Dropdown>
            <Menu.Item
              leftSection={<Pencil size={14} />}
              onClick={() => onEditCategory(category)}
            >
              Edit
            </Menu.Item>
            <Menu.Item
              color="red"
              leftSection={<Trash2 size={14} />}
              onClick={() => onDeleteCategory(category.id)}
            >
              Delete
            </Menu.Item>
          </Menu.Dropdown>
        </Menu>
      </div>

      {/* Tickets List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {category.tickets.map((ticket) => (
          <TicketCard
            key={ticket.id}
            ticket={ticket}
            onEdit={onEditTicket}
            onDelete={onDeleteTicket}
            isDeleting={isDeletingTicket}
          />
        ))}
      </div>

      {/* Add Ticket Button */}
      <div className="p-2 border-t border-gray-200">
       
        <Button onClick={() => onAddTicket(category.id)} variant="outline" className='rounded-xl!' leftSection={<Plus size={16} />}>Add ticket</Button>
      </div>
    </div>
  );
};

