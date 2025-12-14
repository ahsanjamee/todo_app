import { queryClient } from "@/utils/reactQueryClient";
import { zodResolver } from "@hookform/resolvers/zod";
import { Box, Button, Loader, Modal, TextInput, Textarea } from "@mantine/core";
import { DateTimePicker } from "@mantine/dates";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { ticketService } from "../service/ticket.service";
import {
  HistoryChangeType,
  Ticket,
  TicketFormType,
  TicketHistory,
  ticketSchema,
} from "../types";
import { getDraftKey } from "@/utils/helper";
import { useDraftStore } from "@/store/draftStore";

type TicketModalProps = {
  opened: boolean;
  onClose: () => void;
  categoryId: string | null;
  ticket?: Ticket | null;
};

export const TicketModal = ({
  opened,
  onClose,
  categoryId,
  ticket,
}: TicketModalProps) => {
  const isEdit = !!ticket;

  const draftKey = getDraftKey(categoryId || "", ticket?.id || "");
  const draft = useDraftStore((state) => state.getDraft(draftKey));
  const {setDraft, clearDraft} = useDraftStore();

  // console.log(draftKey, drafts, draft);

  const { mutateAsync: createTicket, isPending: isCreating } =
    ticketService.create();
  const { mutateAsync: updateTicket, isPending: isUpdating } =
    ticketService.update();
  const { data: historyData, isLoading: isLoadingHistory } =
    ticketService.getTicketHistory(ticket?.id || "");

  const form = useForm<TicketFormType>({
    resolver: zodResolver(ticketSchema()),
    mode: "onChange",
    defaultValues: {
      title: "",
      description: "",
      deadline: undefined,
    },
  });

  useEffect(() => {
    if (!opened) return;

    if (ticket) {
      form.reset({
        title: draft?.title || ticket.title,
        description: draft?.description || ticket.description || "",
        deadline: draft?.deadline || ticket.deadline || "",
      });
    } else {
      form.reset({ title: draft?.title || "", description: draft?.description || "", deadline: draft?.deadline || "" });
    }
  }, [ticket, opened]);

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
    queryClient.invalidateQueries({ queryKey: ["categories"] });
    clearDraft(draftKey);
    handleClose();
  };

  const handleClose = () => {
    form.reset();
    onClose();
  };

  const getChangeTypeLabel = (changeType: HistoryChangeType): string => {
    const labels: Record<HistoryChangeType, string> = {
      TITLE: "Title",
      DESCRIPTION: "Description",
      DEADLINE: "Deadline",
      CATEGORY: "Category",
      CREATED: "Created",
    };
    return labels[changeType];
  };

  const formatHistoryChange = (history: TicketHistory) => {
    if (history.changeType === "CREATED") {
      return "Ticket created";
    }

    const label = getChangeTypeLabel(history.changeType);
    if (history.oldValue && history.newValue) {
      return `${label} changed`;
    }
    return `${label} updated`;
  };

  const formatHistoryValue = (field: string | null, value: string): string => {
    if (field === "deadline") {
      return new Date(value).toLocaleDateString();
    }
    return value;
  };

  const history = historyData?.history || [];

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title={isEdit ? "Edit Ticket" : "Create Ticket"}
      centered
      size={isEdit ? "xl" : "md"}
    >
      <div className={isEdit ? "flex gap-6" : ""}>
        <div className={isEdit ? "flex-1" : ""}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-4"
          >
            <TextInput
              label="Title"
              placeholder="Enter ticket title"
              withAsterisk
              {...form.register("title", {
                onChange: (e) => setDraft(draftKey, { title: e.target.value }),
              })}
              error={form.formState.errors.title?.message}
            />
            <Textarea
              label="Description"
              placeholder="Enter ticket description"
              withAsterisk
              {...form.register("description", {
                onChange: (e) => setDraft(draftKey, { description: e.target.value }),
              })}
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
                  onChange={(value: string | null) =>{
                    field.onChange(value || "")
                    setDraft(draftKey, { deadline: value || "" })
                  }}
                  error={form.formState.errors.deadline?.message}
                  minDate={new Date()}
                  valueFormat="YYYY-MM-DD hh:mm A"
                  timePickerProps={{ format: "12h" }}
                />
              )}
            />
            <Box className="flex justify-end gap-2 pt-2">
              <Button variant="subtle" color="gray" onClick={handleClose}>
                Cancel
              </Button>
              <Button type="submit" loading={isCreating || isUpdating}>
                {isEdit ? "Update" : "Create"}
              </Button>
            </Box>
          </form>
        </div>

        {isEdit && (
          <div className="w-[350px] border-l border-gray-200 pl-6">
            <p className="text-sm mb-2">History</p>
            {isLoadingHistory ? (
              <div className="flex justify-center py-4">
                <Loader />
              </div>
            ) : history.length === 0 ? (
              <p className="text-sm">No history available</p>
            ) : (
              <div className="h-[300px] overflow-y-auto border border-gray-200 rounded-md p-2">
                {history.map((item) => (
                  <div
                    key={item.id}
                    className="mb-2 flex items-center text-gray-500 text-xs"
                  >
                    <p className="font-medium">
                      {formatHistoryChange(item)}{" "}
                      {item.changeType !== "CREATED" && (
                        <>
                          <span>from </span>{" "}
                          <span className="font-bold text-gray-900">
                            {formatHistoryValue(
                              item.field,
                              item.oldValue || ""
                            )}
                          </span>{" "}
                          <span>to </span>{" "}
                          <span className="font-bold text-gray-900">
                            {formatHistoryValue(
                              item.field,
                              item.newValue || ""
                            )}
                          </span>{" "}
                        </>
                      )}
                      <span>on</span>{" "}
                      <span>{new Date(item.createdAt).toLocaleString()}</span>
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
};
