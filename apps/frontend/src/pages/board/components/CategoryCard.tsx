import { DragEvent } from 'react';
import { Menu, ActionIcon, Button } from '@mantine/core';
import { MoreHorizontal, Trash2, Pencil, Plus, GripVertical } from 'lucide-react';
import { Category, Ticket } from '../types';
import { TicketCard } from './TicketCard';
import { useBoardDragDrop } from '../hooks/useBoardDragDrop';

type CategoryCardProps = {
  category: Category;
  onEditCategory: (category: Category) => void;
  onDeleteCategory: (id: string) => void;
  onAddTicket: (categoryId: string) => void;
  onEditTicket: (ticket: Ticket) => void;
  onDeleteTicket: (id: string) => void;
  isDeletingCategory?: boolean;
  isDeletingTicket?: boolean;
  dragDrop: ReturnType<typeof useBoardDragDrop>;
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
  dragDrop,
}: CategoryCardProps) => {
  const {
    draggedItem,
    handleCategoryDragStart,
    handleCategoryDragEnd,
    handleCategoryDragOver,
    handleCategoryDrop,
    handleTicketDragStart,
    handleTicketDragEnd,
    handleTicketDragOver,
    handleTicketDropOnTicket,
    handleTicketDropOnCategory,
    handleCategoryDragOverForTicket,
    handleDragLeave,
  } = dragDrop;

  const isDragging = draggedItem?.type === 'category' && draggedItem.id === category.id;

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
    if (draggedItem?.type === 'category') {
      handleCategoryDragOver(e, category.id);
    } else if (draggedItem?.type === 'ticket') {
      handleCategoryDragOverForTicket(e, category.id);
    }
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    if (draggedItem?.type === 'category') {
      handleCategoryDrop(e, category.id);
    } else if (draggedItem?.type === 'ticket') {
      handleTicketDropOnCategory(e, category.id);
    }
  };

  return (
    <div
      className={`flex-shrink-0 w-[300px] bg-stone-200 rounded-xl flex flex-col h-fit max-h-[calc(100vh-180px)] transition-all duration-200 ${
        isDragging ? 'opacity-50 scale-95' : ''
      }`}
      draggable
      onDragStart={(e) => handleCategoryDragStart(e, category)}
      onDragEnd={handleCategoryDragEnd}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Category Header */}
      <div className="flex items-center justify-between p-3 border-b border-gray-200 cursor-grab active:cursor-grabbing">
        <div className="flex items-center gap-2">
          <GripVertical size={16} className="text-gray-400" />
          <h3 className="font-semibold text-gray-800 text-sm">{category.name}</h3>
        </div>
        <Menu shadow="md" width={150} position="bottom-end">
          <Menu.Target>
            <ActionIcon
              variant="subtle"
              color="gray"
              size="sm"
              loading={isDeletingCategory}
              onClick={(e) => e.stopPropagation()}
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
      <div 
        className="flex-1 overflow-y-auto p-2 space-y-2 min-h-[50px]"
        onDragOver={(e) => {
          e.preventDefault();
          if (draggedItem?.type === 'ticket') {
            handleCategoryDragOverForTicket(e, category.id);
          }
        }}
        onDrop={(e) => {
          if (draggedItem?.type === 'ticket') {
            handleTicketDropOnCategory(e, category.id);
          }
        }}
      >
        {category.tickets.map((ticket) => (
          <TicketCard
            key={ticket.id}
            ticket={ticket}
            onEdit={onEditTicket}
            onDelete={onDeleteTicket}
            isDeleting={isDeletingTicket}
            dragDrop={{
              draggedItem,
              handleTicketDragStart,
              handleTicketDragEnd,
              handleTicketDragOver,
              handleTicketDropOnTicket,
            }}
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
