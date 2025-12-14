import { Category, DropPosition } from "@/pages/board/types";

//dropping position
export const getDropPosition = (
  event: DragEvent,
  element: HTMLElement,
  axis: "horizontal" | "vertical"
): DropPosition => {
  const rect = element.getBoundingClientRect();

  if (axis === "horizontal") {
    const x = event.clientX - rect.left;
    return x < rect.width / 2 ? "before" : "after";
  }

  const y = event.clientY - rect.top;
  return y < rect.height / 2 ? "before" : "after";
};

//moving ticket on a same category
export const moveItem = <T>(
  array: T[],
  fromIndex: number,
  toIndex: number
): T[] => {
  const result = [...array];
  const [removed] = result.splice(fromIndex, 1);
  result.splice(toIndex, 0, removed);
  return result;
};

export const findCategory = (categories: Category[], id: string) =>
  categories.find((cat) => cat.id === id);

export const findCategoryIndex = (categories: Category[], id: string) =>
  categories.findIndex((cat) => cat.id === id);

export const getDraftKey = (categoryId: string, ticketId?: string) =>
  ticketId ? `${categoryId}_TICKET_${ticketId}` : `${categoryId}_NEW_TICKET`;
