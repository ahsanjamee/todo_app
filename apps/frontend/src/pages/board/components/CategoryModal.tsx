import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Modal, TextInput, Button, Box } from '@mantine/core';
import { useQueryClient } from '@tanstack/react-query';
import { categoryService } from '../service/category.service';
import { categorySchema, CategoryFormType, Category } from '../types';

type CategoryModalProps = {
  opened: boolean;
  onClose: () => void;
  category?: Category | null;
};

export const CategoryModal = ({ opened, onClose, category }: CategoryModalProps) => {
  const queryClient = useQueryClient();
  const isEdit = !!category;

  const { mutateAsync: createCategory, isPending: isCreating } = categoryService.create();
  const { mutateAsync: updateCategory, isPending: isUpdating } = categoryService.update();

  const form = useForm<CategoryFormType>({
    resolver: zodResolver(categorySchema()),
    defaultValues: {
      name: category?.name || '',
    },
  });

  useEffect(() => {
      if (category) {
        form.reset({ name: category.name });
      } else {
        form.reset({ name: '' });
      }
  }, [category, form]);

  const handleSubmit = async (data: CategoryFormType) => {
    if (isEdit && category) {
      await updateCategory({ id: category.id, data });
    } else {
      await createCategory(data);
    }
    queryClient.invalidateQueries({ queryKey: ['categories'] });
    handleClose();
  };

  const handleClose = () => {
    form.reset();
    onClose();
  };

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title={isEdit ? 'Edit Category' : 'Create Category'}
      centered
    >
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        <TextInput
          label="Category Name"
          placeholder="Enter category name"
          {...form.register('name')}
          error={form.formState.errors.name?.message}
        />
        <Box className="flex justify-end gap-2 pt-2">
          <Button variant="subtle" color="gray" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit"  loading={isCreating || isUpdating}>
            {isEdit ? 'Update' : 'Create'}
          </Button>
        </Box>
      </form>
    </Modal>
  );
};

