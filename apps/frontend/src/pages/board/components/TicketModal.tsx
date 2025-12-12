import { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Modal, TextInput, Textarea, Button, Box, Loader, Text, Timeline, ScrollArea } from '@mantine/core';
import { DateTimePicker } from '@mantine/dates';
import { Clock, FileText, Calendar as CalendarIcon, Type, AlignLeft, FolderOpen } from 'lucide-react';
import { ticketService } from '../service/ticket.service';
import { ticketSchema, TicketFormType, Ticket, TicketHistory, HistoryChangeType } from '../types';
import { queryClient } from '@/utils/reactQueryClient';

type TicketModalProps = {
  opened: boolean;
  onClose: () => void;
  categoryId: string | null;
  ticket?: Ticket | null;
};

export const TicketModal = ({ opened, onClose, categoryId, ticket }: TicketModalProps) => {
  const isEdit = !!ticket;

  const { mutateAsync: createTicket, isPending: isCreating } = ticketService.create();
  const { mutateAsync: updateTicket, isPending: isUpdating } = ticketService.update();
  const { data: historyData, isLoading: isLoadingHistory } = ticketService.getTicketHistory(ticket?.id || '');

  const form = useForm<TicketFormType>({
    resolver: zodResolver(ticketSchema()),
    mode: 'onChange',
    defaultValues: {
      title: '',
      description: '',
      deadline: undefined,
    },
  });

  useEffect(() => {
    if (ticket) {
      form.reset({
        title: ticket.title,
        description: ticket.description || '',
        deadline: ticket.deadline || '',
      });
    } else {
      form.reset({ title: '', description: '', deadline: '' });
    }
  }, [ticket, form]);

  const handleSubmit = async (data: TicketFormType) => {
    if (isEdit && ticket) {
      await updateTicket({
        id: ticket.id,
        data: {
          title: data.title,
          description: data.description,
          deadline: new Date(data.deadline as string).toISOString(),
        },
      });
    } else if (categoryId) {
      await createTicket({
        title: data.title,
        description: data.description,
        categoryId,
        deadline: new Date(data.deadline as string).toISOString(),
      });
    }
    queryClient.invalidateQueries({ queryKey: ['categories'] });
    handleClose();
  };

  const handleClose = () => {
    form.reset();
    onClose();
  };

  const getChangeTypeLabel = (changeType: HistoryChangeType): string => {
    const labels: Record<HistoryChangeType, string> = {
      TITLE: 'Title',
      DESCRIPTION: 'Description',
      DEADLINE: 'Deadline',
      CATEGORY: 'Category',
      CREATED: 'Created',
    };
    return labels[changeType];
  };

  const formatHistoryChange = (history: TicketHistory) => {
    if (history.changeType === 'CREATED') {
      return 'Ticket created';
    }

    const label = getChangeTypeLabel(history.changeType);
    if (history.oldValue && history.newValue) {
      return `${label} changed`;
    }
    return `${label} updated`;
  };

  const getHistoryIcon = (changeType: HistoryChangeType) => {
    switch (changeType) {
      case 'CREATED':
        return <FileText size={12} />;
      case 'TITLE':
        return <Type size={12} />;
      case 'DESCRIPTION':
        return <AlignLeft size={12} />;
      case 'DEADLINE':
        return <CalendarIcon size={12} />;
      case 'CATEGORY':
        return <FolderOpen size={12} />;
      default:
        return <Clock size={12} />;
    }
  };

  const formatHistoryValue = (field: string | null, value: string): string => {
    if (field === 'deadline') {
      return new Date(value).toLocaleDateString();
    }
    return value;
  };

  const history = historyData?.history || [];

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title={isEdit ? 'Edit Ticket' : 'Create Ticket'}
      centered
      size={isEdit ? 'xl' : 'md'}
    >
      <div className={isEdit ? 'flex gap-6' : ''}>

        <div className={isEdit ? 'flex-1' : ''}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <TextInput
              label="Title"
              placeholder="Enter ticket title"
              withAsterisk
              {...form.register('title')}
              error={form.formState.errors.title?.message}
            />
            <Textarea
              label="Description"
              placeholder="Enter ticket description"
              withAsterisk
              {...form.register('description')}
              error={form.formState.errors.description?.message}
              minRows={3}
            />
            <Controller
              name="deadline"
              control={form.control}
              render={({ field }) => (
                <DateTimePicker
                  label="Deadline"
                  placeholder="Select deadline"
                  withAsterisk
                  value={field.value ? new Date(field.value) : null}
                  onChange={(value: string | null) => field.onChange(value || '')}
                  error={form.formState.errors.deadline?.message}
                  minDate={new Date()}
                  valueFormat="YYYY-MM-DD hh:mm A"
                  timePickerProps={{ format: '12h' }}
                />
              )}
            />
            <Box className="flex justify-end gap-2 pt-2">
              <Button variant="subtle" color="gray" onClick={handleClose}>
                Cancel
              </Button>
              <Button type="submit" loading={isCreating || isUpdating}>
                {isEdit ? 'Update' : 'Create'}
              </Button>
            </Box>
          </form>
        </div>

        {isEdit && (
          <div className="w-[280px] border-l border-gray-200 pl-6">
            <Text size="sm" mb="md">
              History
            </Text>
            {isLoadingHistory ? (
              <div className="flex justify-center py-4">
                <Loader size="sm" color="#077A64" />
              </div>
            ) : history.length === 0 ? (
              <Text size="sm">
                No history available
              </Text>
            ) : (
              <ScrollArea h={300}>
                <Timeline active={history.length - 1} bulletSize={24} lineWidth={2}>
                  {history.map((item) => (
                    <Timeline.Item
                      key={item.id}
                      bullet={getHistoryIcon(item.changeType)}
                      title={
                        <Text size="xs" fw={500}>
                          {formatHistoryChange(item)}
                        </Text>
                      }
                    >
                      {item.changeType !== 'CREATED' && item.oldValue && item.newValue && (
                        <Text size="xs" c="dimmed" lineClamp={1}>
                          {formatHistoryValue(item.field, item.oldValue)} → {formatHistoryValue(item.field, item.newValue)}
                        </Text>
                      )}
                      <Text size="xs" c="dimmed" mt={4}>
                        {new Date(item.createdAt).toLocaleString()}
                      </Text>
                    </Timeline.Item>
                  ))}
                </Timeline>
              </ScrollArea>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
};
