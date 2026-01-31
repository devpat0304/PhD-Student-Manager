"use client";

import { useState, useEffect, useCallback } from "react";
import { fetchWorkItems, createWorkItem, updateWorkItem, deleteWorkItem } from "../api/work_items";
import { getLabStudents } from "@/backend/repositories/docRepository";

import { supabase } from "@/supabase/superBaseClient";
import {
  closestCorners,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { PlusIcon, Pencil, Trash2, MoreVertical, X } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";


const columns = [
  {
    id: "backlog",
    title: "Backlog",
    description: "Ideas waiting to gain momentum.",
  },
  {
    id: "in-progress",
    title: "In Progress",
    description: "Tasks currently being pushed forward.",
  },
  {
    id: "review",
    title: "Review",
    description: "Work pending advisor or peer feedback.",
  },
  {
    id: "done",
    title: "Done",
    description: "Completed milestones ready to celebrate.",
  },
];

const defaultTasks = [
  {
    id: "T-2301",
    title: "Draft ethics submission",
    assignee: "Alfredo",
    status: "backlog",
    dueDate: "2024-05-20",
    priority: "high",
    tags: ["Compliance"],
  },
  {
    id: "T-2302",
    title: "Compile literature matrix",
    assignee: "Lina",
    status: "in-progress",
    dueDate: "2024-05-12",
    priority: "medium",
    tags: ["Reading", "Synthesis"],
  },
  {
    id: "T-2303",
    title: "Run pilot interviews",
    assignee: "Marcus",
    status: "in-progress",
    dueDate: "2024-05-18",
    priority: "high",
    tags: ["Fieldwork"],
  },
  {
    id: "T-2304",
    title: "Clean survey dataset",
    assignee: "Rina",
    status: "review",
    dueDate: "2024-05-22",
    priority: "medium",
    tags: ["Data"],
  },
  {
    id: "T-2305",
    title: "Submit conference abstract",
    assignee: "You",
    status: "done",
    dueDate: "2024-04-30",
    priority: "low",
    tags: ["Writing"],
  },
];

const priorityStyles = {
  high: { label: "High", variant: "destructive" },
  medium: { label: "Medium", variant: "default" },
  low: { label: "Low", variant: "secondary" },
};

function buildEmptyBoard() {
  return columns.reduce((accumulator, column) => {
    accumulator[column.id] = [];
    return accumulator;
  }, {});
}

function buildTasksByColumnFromList(tasks) {
  const board = buildEmptyBoard();

  tasks.forEach((task) => {
    const targetColumn = board[task.status] ? task.status : columns[0].id;
    board[targetColumn].push({ ...task });
  });

  return board;
}

function buildInitialTasksByColumn() {
  return buildEmptyBoard();
}

function getInitialFormValues(status = columns[0].id) {
  return {
    title: "",
    assignees: [], // Array of assignee names
    dueDate: "",
    status,
    priority: "medium",
    tags: "",
  };
}

function formatDueDate(value) {
  if (!value) {
    return null;
  }

  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

function TaskCard({ task, columnId, index, onEdit, onDelete }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: {
      type: "task",
      columnId,
      index,
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const priority = priorityStyles[task.priority] ?? priorityStyles.medium;
  const dueDateLabel = formatDueDate(task.dueDate);

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`border-border/60 hover:border-primary/40 focus-within:border-primary/40 focus-within:shadow-md rounded-lg border bg-card/50 p-4 shadow-sm transition ${
        isDragging ? "border-primary/60 shadow-lg" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1" {...attributes} {...listeners}>
          <p className="text-sm font-medium leading-tight">{task.title}</p>
        </div>
        <div className="flex gap-1 items-center">
          <Badge variant={priority.variant} className="uppercase tracking-wide">
            {priority.label}
          </Badge>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                onClick={(e) => e.stopPropagation()}
              >
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(task);
                }}
              >
                <Pencil className="h-3 w-3 mr-2" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(task);
                }}
                className="text-destructive"
              >
                <Trash2 className="h-3 w-3 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground" {...attributes} {...listeners}>
        {dueDateLabel ? <span>Due {dueDateLabel}</span> : <span>No due date</span>}
        {(task.assignees?.length > 0 || task.assignee) && (
          <>
            <span>•</span>
            {task.assignees?.length > 0 ? (
              task.assignees.map((name) => (
                <Badge key={name} variant="outline" className="text-[11px]">
                  {name}
                </Badge>
              ))
            ) : task.assignee ? (
              <Badge variant="outline" className="text-[11px]">
                {task.assignee}
              </Badge>
            ) : null}
          </>
        )}
      </div>
      {task.tags?.length ? (
        <div className="mt-3 flex flex-wrap gap-2" {...attributes} {...listeners}>
          {task.tags.map((tag) => (
            <Badge key={tag} variant="outline" className="text-[11px]">
              {tag}
            </Badge>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function KanbanColumn({ column, tasks, onAddTask, onEditTask, onDeleteTask }) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    data: {
      type: "column",
      columnId: column.id,
    },
  });

  return (
    <Card className="flex h-full flex-col">
      <CardHeader className="gap-3">
        <div className="flex items-center gap-2">
          <CardTitle className="text-base font-semibold">{column.title}</CardTitle>
          <Badge variant="secondary" className="rounded-full">
            {tasks.length}
          </Badge>
        </div>
        <CardDescription>{column.description}</CardDescription>
        <CardAction>
          <DialogTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onAddTask}
              aria-label={`Add task to ${column.title}`}
            >
              <PlusIcon className="size-4" />
            </Button>
          </DialogTrigger>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col pb-6">
        <SortableContext
          id={column.id}
          items={tasks.map((task) => task.id)}
          strategy={verticalListSortingStrategy}
        >
          <div
            ref={setNodeRef}
            className={`flex flex-1 flex-col gap-3 ${
              isOver ? "rounded-lg border border-dashed border-primary/50 bg-muted/40" : ""
            }`}
          >
            {tasks.length ? (
              tasks.map((task, index) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  columnId={column.id}
                  index={index}
                  onEdit={onEditTask}
                  onDelete={onDeleteTask}
                />
              ))
            ) : (
              <div className="border-border/50 text-muted-foreground mx-1 flex flex-1 flex-col items-center justify-center gap-1 rounded-lg border border-dashed bg-muted/40 py-10 text-sm">
                <span>No tasks here yet.</span>
                <span>Use the + button to create one.</span>
              </div>
            )}
          </div>
        </SortableContext>
      </CardContent>
    </Card>
  );
}

function mapDDtoUI(row) {
  // Normalize a DB row into the UI task shape.
  // Use a string id for dnd-kit uniqueness; keep the DB id in `dbId`.
  // Split assignee_name by comma if it contains multiple names
  const assigneeNames = row.assignee_name
    ? row.assignee_name.split(',').map(s => s.trim()).filter(Boolean)
    : [];
  return {
    id: `db-${row.id}`,
    dbId: row.id,
    title: row.title,
    assignees: assigneeNames,
    assignee: row.assignee_name, // Keep for backward compatibility
    status: row.status,
    dueDate: formatDueDate(row.due_date) ?? "",
    priority: row.priority ?? "medium",
    tags: Array.isArray(row.tags) ? row.tags : [],
  };
}


export default function Page() {
  const [tasksByColumn, setTasksByColumn] = useState(() => buildEmptyBoard());
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [formValues, setFormValues] = useState(() => getInitialFormValues());
  const [formError, setFormError] = useState("");
  const [labStudents, setLabStudents] = useState([]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function handleOpenChange(nextOpen) {
    setDialogOpen(nextOpen);
    if (!nextOpen) {
      setFormValues(getInitialFormValues());
      setFormError("");
      setEditingTask(null);
    }
  }

  function handleAddButtonClick(status) {
    setEditingTask(null);
    setFormValues(getInitialFormValues(status));
    setFormError("");
  }

  function handleEditTask(task) {
    setEditingTask(task);
    // Convert single assignee to array, or use existing assignees array
    const assignees = task.assignees || (task.assignee ? [task.assignee] : []);
    setFormValues({
      title: task.title,
      assignees: assignees,
      dueDate: task.dueDate || "",
      status: task.status,
      priority: task.priority,
      tags: task.tags?.join(", ") || "",
    });
    setFormError("");
    setDialogOpen(true);
  }

  function handleDeleteTask(task) {
    if (!confirm("Are you sure you want to delete this task?")) {
      return;
    }

    // Remove from UI immediately
    setTasksByColumn((previous) => {
      const col = previous[task.status] ?? [];
      return {
        ...previous,
        [task.status]: col.filter((t) => t.id !== task.id),
      };
    });

    // Delete from backend if it has a DB ID
    if (task.dbId) {
      (async () => {
        try {
          await deleteWorkItem(task.dbId);
        } catch (err) {
          console.log("Error deleting work item:", err);
        }
      })();
    }
  }

  function handleInputChange(event) {
    const { name, value } = event.target;
    setFormValues((previous) => ({
      ...previous,
      [name]: value,
    }));

    // Handle assignee search
    if (name === "assignee" && value.trim()) {
      searchAssignee(value);
    } else if (name === "assignee") {
      setAssigneeResults([]);
      setShowAssigneeDropdown(false);
    }
  }

  async function searchAssignee(name) {
    if (!name.trim()) {
      setAssigneeResults([]);
      return;
    }

    try {
      const { data: profiles, error } = await supabase
        .from("profiles")
        .select("id, full_name")
        .ilike("full_name", `%${name}%`)
        .limit(5);

      if (error) {
        console.log("Error searching assignees:", error);
        setAssigneeResults([]);
      } else {
        setAssigneeResults(profiles || []);
        setShowAssigneeDropdown(true);
      }
    } catch (error) {
      console.log("Error searching assignees:", error);
      setAssigneeResults([]);
    }
  }

  function handleSelectAssignee(fullName) {
    setFormValues((previous) => ({
      ...previous,
      assignee: fullName,
    }));
    setAssigneeResults([]);
    setShowAssigneeDropdown(false);
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (!formValues.title.trim()) {
      setFormError("Give the task a title before saving.");
      return;
    }

    const payloadTags = formValues.tags
      .split(",")
      .map((tag) => tag.trim())
      .filter((tag) => Boolean(tag));

    // EDIT MODE
    if (editingTask) {
      const updatedTask = {
        ...editingTask,
        title: formValues.title.trim(),
        assignees: formValues.assignees,
        assignee: formValues.assignees.join(', ') || null, // For display compatibility
        status: formValues.status,
        dueDate: formValues.dueDate,
        priority: formValues.priority,
        tags: payloadTags,
      };

      // Update UI immediately
      setTasksByColumn((previous) => {
        const oldCol = previous[editingTask.status] ?? [];
        const newCol = previous[formValues.status] ?? [];

        // If status changed, remove from old column and add to new
        if (editingTask.status !== formValues.status) {
          return {
            ...previous,
            [editingTask.status]: oldCol.filter((t) => t.id !== editingTask.id),
            [formValues.status]: [...newCol, updatedTask],
          };
        }

        // Same column, just update
        return {
          ...previous,
          [formValues.status]: oldCol.map((t) => (t.id === editingTask.id ? updatedTask : t)),
        };
      });

      handleOpenChange(false);

      // Persist to backend
      if (editingTask.dbId) {
        (async () => {
          try {
            const workItem = {
              status: updatedTask.status,
              title: updatedTask.title,
              assignee_name: updatedTask.assignees?.join(', ') || null,
              due_date: updatedTask.dueDate || null,
              priority: updatedTask.priority,
              tags: updatedTask.tags,
            };
            await updateWorkItem(editingTask.dbId, workItem);
          } catch (err) {
            console.log("Error updating work item:", err);
          }
        })();
      }
      return;
    }

    // CREATE MODE
    const tempId = `temp-${Date.now()}`;
    const tempTask = {
      id: tempId,
      dbId: null,
      title: formValues.title.trim(),
      assignees: formValues.assignees,
      assignee: formValues.assignees.join(', ') || null, // For display compatibility
      status: formValues.status,
      dueDate: formatDueDate(formValues.dueDate) || "",
      priority: formValues.priority,
      tags: payloadTags,
      _pending: true,
    };

    setTasksByColumn((previous) => ({
      ...previous,
      [tempTask.status]: [...(previous[tempTask.status] ?? []), tempTask],
    }));

    handleOpenChange(false);

    // Persist to backend
    (async () => {
      try {
        const workItem = {
          title: tempTask.title,
          assignee_name: tempTask.assignees?.join(', ') || null,
          status: tempTask.status,
          dueDate: formValues.dueDate || null,
          priority: tempTask.priority,
          tags: Array.isArray(tempTask.tags) ? tempTask.tags : [],
        };

        const result = await createWorkItem(workItem);
        const uiTask = mapDDtoUI(result);

        // Replace temp task with persisted task
        setTasksByColumn((previous) => {
          const col = previous[uiTask.status] ?? [];
          return {
            ...previous,
            [uiTask.status]: col.map((t) => (t.id === tempId ? uiTask : t)),
          };
        });
      } catch (err) {
          console.log("Error creating work item:", err);
          // Remove temp task and notify user
          setTasksByColumn((previous) => {
            const col = previous[formValues.status] ?? [];
            return {
              ...previous,
              [formValues.status]: col.filter((t) => t.id !== tempId),
            };
          });
        }
      })();
    }

  function handleDragEnd(event) {
    const { active, over } = event;
    if (!over) {
      return;
    }

    const activeData = active.data.current;
    const overData = over.data?.current;

    if (activeData?.type !== "task") {
      return;
    }

    const sourceColumnId = activeData.columnId;
    const activeId = active.id;

    let targetColumnId;
    if (overData?.type === "task") {
      targetColumnId = overData.columnId;
    } else if (overData?.type === "column") {
      targetColumnId = overData.columnId;
    } else {
      targetColumnId = over.id;
    }

    if (!targetColumnId) {
      return;
    }

    // capture the task object before mutating state so we can persist status change
    const existingSourceTasks = tasksByColumn[sourceColumnId] ?? [];
    const taskToMoveData = existingSourceTasks.find((t) => t.id === activeId);

    console.log("taskToMoveData:", taskToMoveData);
    console.log("sourceColumnId:", sourceColumnId, "targetColumnId:", targetColumnId);

    setTasksByColumn((previous) => {
      const sourceTasks = previous[sourceColumnId] ?? [];
      const targetTasks = previous[targetColumnId] ?? [];

      const sourceIndex =
        typeof activeData.index === "number"
          ? activeData.index
          : sourceTasks.findIndex((task) => task.id === activeId);

      if (sourceIndex < 0) {
        return previous;
      }

      let destinationIndex;
      if (overData?.type === "task") {
        destinationIndex =
          typeof overData.index === "number"
            ? overData.index
            : targetTasks.findIndex((task) => task.id === over.id);
      } else {
        destinationIndex = targetTasks.length;
      }

      if (destinationIndex < 0) {
        destinationIndex = targetTasks.length;
      }

      if (sourceColumnId === targetColumnId) {
        const maxIndex = targetTasks.length - 1;
        const boundedDestination = Math.min(destinationIndex, maxIndex);

        if (sourceIndex === boundedDestination) {
          return previous;
        }

        return {
          ...previous,
          [sourceColumnId]: arrayMove(targetTasks, sourceIndex, Math.max(boundedDestination, 0)),
        };
      }

      const taskToMove = sourceTasks[sourceIndex];
      if (!taskToMove) {
        return previous;
      }

      const updatedTask = { ...taskToMove, status: targetColumnId };

      const nextSourceTasks = [...sourceTasks];
      nextSourceTasks.splice(sourceIndex, 1);

      const nextTargetTasks = [...targetTasks];
      const insertIndex = Math.min(destinationIndex, nextTargetTasks.length);
      nextTargetTasks.splice(insertIndex, 0, updatedTask);

      return {
        ...previous,
        [sourceColumnId]: nextSourceTasks,
        [targetColumnId]: nextTargetTasks,
      };
    });

    // Persist status change if this task is backed by the DB
    if (taskToMoveData?.dbId) {
      console.log("Condition met - has dbId:", taskToMoveData.dbId);
      (async () => {
        try {
          console.log("Updating task:", taskToMoveData.dbId, "to status:", targetColumnId);
          await updateWorkItem(taskToMoveData.dbId, { status: targetColumnId });
          console.log("Update successful!");
        } catch (err) {
          console.log("Error updating work item status:", err);
        }
      })();
    } else {
      console.log("No dbId found - taskToMoveData:", taskToMoveData);
    }
  }

  // Fetch work items and lab students on mount
  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setLoadError(null);

    (async () => {
      try {
        // Fetch work items
        const result = await fetchWorkItems();
        if (!mounted) return;

        // result is the data array directly, not wrapped in { data: [...] }
        const mapped = Array.isArray(result) ? result.map(mapDDtoUI) : [];
        setTasksByColumn(buildTasksByColumnFromList(mapped));

        // Fetch lab students for assignee dropdown
        const studentsResult = await getLabStudents();
        if (studentsResult.success) {
          setLabStudents(studentsResult.data);
        }

        setLoading(false);
      } catch (err) {
        if (!mounted) return;
        console.log("Error fetching work items:", err);
        setLoadError(err);
        setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  async function handleDeleteTask(task) {
    if (!task.dbId) {
      return;
    }
    try {
      await deleteWorkItem(task.dbId);
      setTasksByColumn(previous => {
        const columnTasks = previous[task.status] ?? [];
        return {
          ...previous,
          [task.status]: columnTasks.filter((t) => t.id !== task.id),
        };
      });
    } catch (err) {
      console.log("Error deleting work item:", err);
    }
  }

  return (
    <Dialog open={dialogOpen} onOpenChange={handleOpenChange}>
      <DndContext
        sensors={sensors}
        onDragEnd={handleDragEnd}
        collisionDetection={closestCorners}
      >
        <div className="@container/main flex flex-1 flex-col gap-6 py-6">
          <div className="flex flex-wrap items-center justify-between gap-4 px-4 lg:px-6">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">Kanban board</h1>
              <p className="text-sm text-muted-foreground">
                Track tasks from idea to done.
              </p>
            </div>
            <DialogTrigger asChild>
              <Button
                type="button"
                onClick={() => handleAddButtonClick(columns[0].id)}
                className="gap-2"
              >
                <PlusIcon className="size-4" />
                New task
              </Button>
            </DialogTrigger>
          </div>

          <div className="grid gap-4 px-4 pb-6 md:grid-cols-2 xl:grid-cols-4 lg:px-6">
            {columns.map((column) => (
              <KanbanColumn
                key={column.id}
                column={column}
                tasks={tasksByColumn[column.id] ?? []}
                onAddTask={() => handleAddButtonClick(column.id)}
                onEditTask={handleEditTask}
                onDeleteTask={handleDeleteTask}
              />
            ))}
          </div>
        </div>
      </DndContext>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>{editingTask ? "Edit task" : "Create a task"}</DialogTitle>
          <DialogDescription>
            {editingTask ? "Update the task details below." : "Add a new item to the board and decide where it should start."}
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              name="title"
              value={formValues.title}
              onChange={handleInputChange}
              placeholder="e.g. Outline chapter methodology"
              required
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="assignees">Assignees</Label>
              {labStudents.length > 0 ? (
                <div className="space-y-2">
                  {/* Selected assignees as chips */}
                  {formValues.assignees.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {formValues.assignees.map((assigneeName) => (
                        <Badge key={assigneeName} variant="secondary" className="flex items-center gap-1 pr-1">
                          {assigneeName}
                          <button
                            type="button"
                            onClick={() => setFormValues((previous) => ({
                              ...previous,
                              assignees: previous.assignees.filter(name => name !== assigneeName)
                            }))}
                            className="ml-1 hover:bg-muted rounded-full p-0.5"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  )}
                  {/* Dropdown to add more assignees */}
                  <Select
                    value=""
                    onValueChange={(value) => {
                      const name = value.includes('::') ? value.split('::')[1] : value;
                      if (name && !formValues.assignees.includes(name)) {
                        setFormValues((previous) => ({
                          ...previous,
                          assignees: [...previous.assignees, name]
                        }));
                      }
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder={formValues.assignees.length > 0 ? "Add another..." : "Select assignees"} />
                    </SelectTrigger>
                    <SelectContent>
                      {labStudents
                        .filter(student => !formValues.assignees.includes(student.name))
                        .map((student) => (
                          <SelectItem key={student.id} value={`${student.id}::${student.name}`}>
                            {student.name}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
              ) : (
                <Input
                  id="assignees"
                  name="assignees"
                  value={formValues.assignees.join(', ')}
                  onChange={(e) =>
                    setFormValues((previous) => ({
                      ...previous,
                      assignees: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                    }))
                  }
                  placeholder="Enter assignee names (comma separated)"
                />
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="dueDate">Due date</Label>
              <Input
                id="dueDate"
                name="dueDate"
                type="date"
                value={formValues.dueDate}
                onChange={handleInputChange}
              />
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Status</Label>
              <Select
                value={formValues.status}
                onValueChange={(value) =>
                  setFormValues((previous) => ({ ...previous, status: value }))
                }
              >
                <SelectTrigger className="w-full justify-between">
                  <SelectValue placeholder="Pick a column" />
                </SelectTrigger>
                <SelectContent>
                  {columns.map((column) => (
                    <SelectItem key={column.id} value={column.id}>
                      {column.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Priority</Label>
              <Select
                value={formValues.priority}
                onValueChange={(value) =>
                  setFormValues((previous) => ({ ...previous, priority: value }))
                }
              >
                <SelectTrigger className="w-full justify-between">
                  <SelectValue placeholder="Set priority" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(priorityStyles).map(([value, config]) => (
                    <SelectItem key={value} value={value}>
                      {config.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="tags">Tags</Label>
            <Input
              id="tags"
              name="tags"
              value={formValues.tags}
              onChange={handleInputChange}
              placeholder="Separate tags with commas"
            />
          </div>
          {formError ? <p className="text-sm text-destructive">{formError}</p> : null}
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit">{editingTask ? "Update task" : "Save task"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>

      {/* Task Detail View Modal */}
      <Dialog open={taskDetailOpen} onOpenChange={setTaskDetailOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selectedTask?.title || "Task Details"}</DialogTitle>
          </DialogHeader>
          {selectedTask && (
            <div className="space-y-4">
              <div>
                <Label className="font-semibold">Status</Label>
                <p className="text-sm">{selectedTask.status}</p>
              </div>
              <div>
                <Label className="font-semibold">Assignee</Label>
                <p className="text-sm">{selectedTask.assignee || "Unassigned"}</p>
              </div>
              <div>
                <Label className="font-semibold">Due Date</Label>
                <p className="text-sm">{selectedTask.dueDate || "No due date"}</p>
              </div>
              <div>
                <Label className="font-semibold">Priority</Label>
                <p className="text-sm">{selectedTask.priority}</p>
              </div>
              {selectedTask.tags?.length > 0 && (
                <div>
                  <Label className="font-semibold">Tags</Label>
                  <div className="flex flex-wrap gap-2">
                    {selectedTask.tags.map((tag) => (
                      <Badge key={tag} variant="outline">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              <DialogFooter className="flex gap-2">
                <DialogClose asChild>
                  <Button type="button" variant="outline">
                    Close
                  </Button>
                </DialogClose>
                <Button
                  variant="destructive"
                  onClick={async () => {
                    await handleDeleteTask(selectedTask);
                    setTaskDetailOpen(false);
                  }}
                >
                  Delete Task
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Dialog>
  );
}
