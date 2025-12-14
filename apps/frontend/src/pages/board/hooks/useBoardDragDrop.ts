import { useState, useCallback, useRef, DragEvent } from 'react';
import { Category, DropPosition, Ticket } from '../types';
import { getDropPosition, moveItem, findCategory, findCategoryIndex } from '@/utils/helper';
import { DragItem, UseBoardProps } from '../types';

export const useBoardDragDrop = ({ categories, onReorder }: UseBoardProps) => {
  const [draggedItem, setDraggedItem] = useState<DragItem | null>(null);

  const [dropTargetCategoryId, setDropTargetCategoryId] = useState<string | null>(null);
  const [dropTargetTicketId, setDropTargetTicketId] = useState<string | null>(null);
  const [dropPosition, setDropPosition] = useState<DropPosition | null>(null);

  //for latest current category as state not updating
  const categoriesRef = useRef(categories);
  categoriesRef.current = categories;

  const clearDragState = useCallback(() => {
    setDraggedItem(null);
    setDropTargetCategoryId(null);
    setDropTargetTicketId(null);
    setDropPosition(null);
  }, []);

  // category drag start
  const handleCategoryDragStart = useCallback((e: DragEvent, category: Category) => {
    // console.log(e, draggedItem)
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', JSON.stringify({
      type: 'category',
      id: category.id,
    }));

    setDraggedItem({ type: 'category', id: category.id });
  }, []);

  const handleCategoryDragEnd = useCallback(() => {
    clearDragState();
  }, [clearDragState]);

  const handleCategoryDragOver = useCallback((e: DragEvent, targetCategoryId: string) => {
    e.preventDefault();
    e.stopPropagation();

    if (!draggedItem || draggedItem.type !== 'category') return;
    if (draggedItem.id === targetCategoryId) return;

    e.dataTransfer.dropEffect = 'move';

    const position = getDropPosition(e as any, e.currentTarget as HTMLElement, 'horizontal');
    setDropTargetCategoryId(targetCategoryId);
    setDropPosition(position);
  }, [draggedItem]);

  const handleCategoryDrop = useCallback((e: DragEvent, targetCategoryId: string) => {
    e.preventDefault();
    e.stopPropagation();

    if (!draggedItem || draggedItem.type !== 'category') return;
    if (draggedItem.id === targetCategoryId) return;

    const allCategories = [...categoriesRef.current];
    const fromIndex = findCategoryIndex(allCategories, draggedItem.id);
    const toIndex = findCategoryIndex(allCategories, targetCategoryId);

    if (fromIndex === -1 || toIndex === -1) return;

    let finalIndex = toIndex;
    if (dropPosition === 'after') {
      finalIndex = fromIndex < toIndex ? toIndex : toIndex + 1;
    } else {
      finalIndex = fromIndex < toIndex ? toIndex - 1 : toIndex;
    }

    const reordered = moveItem(allCategories, fromIndex, finalIndex);
    onReorder(reordered);
    clearDragState();
  }, [draggedItem, dropPosition, onReorder, clearDragState]);

  // =================================================================================

  // ticket drag start
  const handleTicketDragStart = useCallback((e: DragEvent, ticket: Ticket) => {
    e.stopPropagation();

    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', JSON.stringify({
      type: 'ticket',
      id: ticket.id,
      categoryId: ticket.categoryId,
    }));

    setDraggedItem({
      type: 'ticket',
      id: ticket.id,
      categoryId: ticket.categoryId,
    });
  }, []);

  const handleTicketDragEnd = useCallback(() => {
    clearDragState();
  }, [clearDragState]);

  const handleTicketDragOver = useCallback((e: DragEvent, ticket: Ticket) => {
    e.preventDefault();
    e.stopPropagation();

    // ticket on ticket
    if (!draggedItem || draggedItem.type !== 'ticket') return;
    if (draggedItem.id === ticket.id) return;

    e.dataTransfer.dropEffect = 'move';

    const position = getDropPosition(e as any, e.currentTarget as HTMLElement, 'vertical');
    setDropTargetCategoryId(ticket.categoryId);
    setDropTargetTicketId(ticket.id);
    setDropPosition(position);
  }, [draggedItem]);

  const handleTicketDropOnTicket = useCallback((e: DragEvent, targetTicket: Ticket) => {
    e.preventDefault();
    e.stopPropagation();

    if (!draggedItem || draggedItem.type !== 'ticket') return;
    if (draggedItem.id === targetTicket.id) return;

    const allCategories = [...categoriesRef.current];

    const sourceCategory = findCategory(allCategories, draggedItem.categoryId!);
    const targetCategory = findCategory(allCategories, targetTicket.categoryId);

    if (!sourceCategory || !targetCategory) return;

    const ticketToMove = sourceCategory.tickets.find((t) => t.id === draggedItem.id);
    if (!ticketToMove) return;

    const isSameCategory = sourceCategory.id === targetCategory.id;

    const sourceTickets = sourceCategory.tickets.filter((t) => t.id !== draggedItem.id);

    const targetTickets = isSameCategory
      ? sourceTickets
      : [...targetCategory.tickets];

    const targetTicketIndex = targetTickets.findIndex((t) => t.id === targetTicket.id);
    const originalDragIndex = sourceCategory.tickets.findIndex((t) => t.id === draggedItem.id);

    let insertAt = dropPosition === 'after' ? targetTicketIndex + 1 : targetTicketIndex;

    if (isSameCategory && originalDragIndex < targetTicketIndex) {
      insertAt = dropPosition === 'after' ? targetTicketIndex : targetTicketIndex - 1;
    }

    const updatedTicket = { ...ticketToMove, categoryId: targetCategory.id };
    targetTickets.splice(insertAt, 0, updatedTicket);

    const sourceCategoryIndex = findCategoryIndex(allCategories, sourceCategory.id);
    const targetCategoryIndex = findCategoryIndex(allCategories, targetCategory.id);

    if (isSameCategory) {
      allCategories[sourceCategoryIndex] = {
        ...sourceCategory,
        tickets: targetTickets,
      };
    } else {
      allCategories[sourceCategoryIndex] = {
        ...sourceCategory,
        tickets: sourceTickets,
      };
      allCategories[targetCategoryIndex] = {
        ...targetCategory,
        tickets: targetTickets,
      };
    }

    onReorder(allCategories);
    clearDragState();
  }, [draggedItem, dropPosition, onReorder, clearDragState]);

  const handleTicketDropOnCategory = useCallback((e: DragEvent, targetCategoryId: string) => {
    e.preventDefault();
    e.stopPropagation();

    if (!draggedItem || draggedItem.type !== 'ticket') return;

    const allCategories = [...categoriesRef.current];

    const sourceCategory = findCategory(allCategories, draggedItem.categoryId!);
    const targetCategory = findCategory(allCategories, targetCategoryId);

    if (!sourceCategory || !targetCategory) return;

    if (sourceCategory.id === targetCategory.id) return;

    const ticketToMove = sourceCategory.tickets.find((t) => t.id === draggedItem.id);
    if (!ticketToMove) return;

    const sourceTickets = sourceCategory.tickets.filter((t) => t.id !== draggedItem.id);
    const targetTickets = [
      ...targetCategory.tickets,
      { ...ticketToMove, categoryId: targetCategoryId },
    ];

    const sourceCategoryIndex = findCategoryIndex(allCategories, sourceCategory.id);
    const targetCategoryIndex = findCategoryIndex(allCategories, targetCategoryId);

    allCategories[sourceCategoryIndex] = { ...sourceCategory, tickets: sourceTickets };
    allCategories[targetCategoryIndex] = { ...targetCategory, tickets: targetTickets };

    onReorder(allCategories);
    clearDragState();
  }, [draggedItem, onReorder, clearDragState]);

  const handleCategoryDragOverForTicket = useCallback((e: DragEvent, categoryId: string) => {
    e.preventDefault();

    if (draggedItem?.type === 'ticket') {
      e.dataTransfer.dropEffect = 'move';
      setDropTargetCategoryId(categoryId);
    }
  }, [draggedItem]);

  const handleDragLeave = useCallback(() => {
    setDropTargetCategoryId(null);
    setDropTargetTicketId(null);
    setDropPosition(null);
  }, []);

  return {
    draggedItem,
    dropTargetCategoryId,
    dropTargetTicketId,
    dropPosition,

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
  };
};
