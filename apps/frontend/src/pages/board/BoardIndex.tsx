import { Button, Loader } from '@mantine/core';
import { Plus } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import {
  CategoryCard,
  CategoryModal,
  TicketModal,
} from './components';
import { useBoardDragDrop } from './hooks/useBoardDragDrop';
import { categoryService } from './service/category.service';
import { ticketService } from './service/ticket.service';
import { Category, Ticket } from './types';

export const BoardIndex = () => {

  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [ticketModalOpen, setTicketModalOpen] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);

  const [localCategories, setLocalCategories] = useState<Category[]>([]);

  const { data, isLoading } = categoryService.getCategories();
  const { mutateAsync: deleteCategory, isPending: isDeletingCategory } = categoryService.delete();
  const { mutateAsync: deleteTicket, isPending: isDeletingTicket } = ticketService.delete();
  const { mutateAsync: reorderBoard } = categoryService.reorderBoard();

  useEffect(() => {
    if (data?.categories) {
      setLocalCategories(data.categories);
    }
  }, [data?.categories]);

  const handleReorder = useCallback(async (updatedCategories: Category[]) => {
    setLocalCategories(updatedCategories);

    const payload = {
      categories: updatedCategories.map(cat => ({
        id: cat.id,
        ticketIds: cat.tickets.map(t => t.id),
      })),
    };

    try {
      await reorderBoard(payload);
    } catch {
      if (data?.categories) {
        setLocalCategories(data.categories);
      }
    }
  }, [reorderBoard, data?.categories]);

  //hook
  const dragDrop = useBoardDragDrop({
    categories: localCategories,
    onReorder: handleReorder,
  });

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
    setLocalCategories(localCategories.filter(category => category.id !== id));
    // queryClient.invalidateQueries({ queryKey: ['categories'] });
  };

  const handleCloseCategoryModal = () => {
    setCategoryModalOpen(false);
    setSelectedCategory(null);
  };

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
    setLocalCategories(localCategories.map(category => ({
      ...category,
      tickets: category.tickets.filter(ticket => ticket.id !== id),
    })));
    // queryClient.invalidateQueries({ queryKey: ['categories'] });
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

  return (
    <div className="h-full p-6">
      <div className="flex gap-4 overflow-x-auto pb-4 h-full" style={{ minWidth: 'max-content' }}>
        {localCategories.map((category) => (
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
            dragDrop={dragDrop}
          />
        ))}

        <div className="flex-shrink-0 w-[300px]">
          <Button w={'100%'} onClick={handleOpenCreateCategory} variant="outline" className='h-10! rounded-xl!' leftSection={<Plus size={16} />}>Add category</Button>
        </div>
      </div>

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
