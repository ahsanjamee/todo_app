import { useState } from 'react';
import { Button, Loader } from '@mantine/core';
import { Plus } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { categoryService } from './service/category.service';
import { ticketService } from './service/ticket.service';
import { Category, Ticket } from './types';
import {
  CategoryCard,
  CategoryModal,
  TicketModal,
} from './components';

export const BoardIndex = () => {
  const queryClient = useQueryClient();

  // Modal states
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [ticketModalOpen, setTicketModalOpen] = useState(false);

  // Edit states
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);

  // Data fetching
  const { data, isLoading } = categoryService.getCategories();
  const { mutateAsync: deleteCategory, isPending: isDeletingCategory } = categoryService.delete();
  const { mutateAsync: deleteTicket, isPending: isDeletingTicket } = ticketService.delete();

  // Category handlers
  const handleOpenCreateCategory = () => {
    setSelectedCategory(null);
    setCategoryModalOpen(true);
  };

  const handleEditCategory = (category: Category) => {
    setSelectedCategory(category);
    setCategoryModalOpen(true);
  };

  const handleDeleteCategory = async (id: string) => {
    await deleteCategory(id);
    queryClient.invalidateQueries({ queryKey: ['categories'] });
  };

  const handleCloseCategoryModal = () => {
    setCategoryModalOpen(false);
    setSelectedCategory(null);
  };

  // Ticket handlers
  const handleOpenCreateTicket = (categoryId: string) => {
    setSelectedTicket(null);
    setSelectedCategoryId(categoryId);
    setTicketModalOpen(true);
  };

  const handleEditTicket = (ticket: Ticket) => {
    setSelectedTicket(ticket);
    setSelectedCategoryId(ticket.categoryId);
    setTicketModalOpen(true);
  };

  const handleDeleteTicket = async (id: string) => {
    await deleteTicket(id);
    queryClient.invalidateQueries({ queryKey: ['categories'] });
  };

  const handleCloseTicketModal = () => {
    setTicketModalOpen(false);
    setSelectedTicket(null);
    setSelectedCategoryId(null);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader color="#077A64" size="lg" />
      </div>
    );
  }

  const categories: Category[] = data?.categories || [];

  return (
    <div className="h-full p-6">
      <div className="flex gap-4 overflow-x-auto pb-4 h-full" style={{ minWidth: 'max-content' }}>
        {categories.map((category) => (
          <CategoryCard
            key={category.id}
            category={category}
            onEditCategory={handleEditCategory}
            onDeleteCategory={handleDeleteCategory}
            onAddTicket={handleOpenCreateTicket}
            onEditTicket={handleEditTicket}
            onDeleteTicket={handleDeleteTicket}
            isDeletingCategory={isDeletingCategory}
            isDeletingTicket={isDeletingTicket}
          />
        ))}

        {/* Add Category Button */}
        <div className="flex-shrink-0 w-[300px]">
          <Button w={'100%'} onClick={handleOpenCreateCategory} variant="outline" className='h-10! rounded-xl!' leftSection={<Plus size={16} />}>Add category</Button>
        </div>
      </div>

      {/* Modals */}
      <CategoryModal
        opened={categoryModalOpen}
        onClose={handleCloseCategoryModal}
        category={selectedCategory}
      />

      <TicketModal
        opened={ticketModalOpen}
        onClose={handleCloseTicketModal}
        categoryId={selectedCategoryId}
        ticket={selectedTicket}
      />
    </div>
  );
};
