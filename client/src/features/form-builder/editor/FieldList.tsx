/** Ordered list of fields: select / move / delete controls plus drag-and-drop reordering. */
import type { PointerEvent as ReactPointerEvent } from 'react';
import { DndContext, PointerSensor, KeyboardSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { FieldDefinition } from '../types/field';
import { FIELD_REGISTRY } from '../registry/fieldRegistry';

interface FieldListProps {
  fields: FieldDefinition[];
  selectedId: string | undefined;
  onSelect: (id: string) => void;
  onMove: (id: string, direction: 'up' | 'down') => void;
  onRemove: (id: string) => void;
  onReorder: (id: string, overId: string) => void;
}

function typeLabel(field: FieldDefinition): string {
  return FIELD_REGISTRY[field.type].label;
}

/** One sortable row: listeners live on the handle button only. */
function SortableFieldItem({
  field,
  index,
  count,
  selected,
  onSelect,
  onMove,
  onRemove,
}: {
  field: FieldDefinition;
  index: number;
  count: number;
  selected: boolean;
  onSelect: (id: string) => void;
  onMove: (id: string, direction: 'up' | 'down') => void;
  onRemove: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id: field.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={'field-list-item' + (selected ? ' is-selected' : '') + (isDragging ? ' is-dragging' : '')}
    >
      <button
        type="button"
        ref={setActivatorNodeRef}
        className="field-list-handle"
        aria-label={'Drag to reorder: ' + field.label}
        {...attributes}
        {...listeners}
        onPointerDown={(e: ReactPointerEvent<HTMLButtonElement>) => listeners?.onPointerDown?.(e)}
      >
        ⠿
      </button>
      <button
        type="button"
        className="field-list-select"
        aria-label={'Select field: ' + field.label}
        onClick={() => onSelect(field.id)}
      >
        {field.label}
        <span className="field-list-type">{typeLabel(field)}</span>
      </button>
      <button
        type="button"
        aria-label={'Move field up: ' + field.label}
        disabled={index === 0}
        onClick={() => onMove(field.id, 'up')}
      >
        ↑
      </button>
      <button
        type="button"
        aria-label={'Move field down: ' + field.label}
        disabled={index === count - 1}
        onClick={() => onMove(field.id, 'down')}
      >
        ↓
      </button>
      <button
        type="button"
        className="field-list-delete"
        aria-label={'Delete field: ' + field.label}
        onClick={() => onRemove(field.id)}
      >
        ✕
      </button>
    </li>
  );
}

export function FieldList({ fields, selectedId, onSelect, onMove, onRemove, onReorder }: FieldListProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (over && over.id !== active.id) {
      onReorder(String(active.id), String(over.id));
    }
  }

  if (fields.length === 0) {
    return <p className="field-list-empty">No fields yet. Add one above.</p>;
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={fields.map((f) => f.id)} strategy={verticalListSortingStrategy}>
        <ul className="field-list">
          {fields.map((field, index) => (
            <SortableFieldItem
              key={field.id}
              field={field}
              index={index}
              count={fields.length}
              selected={field.id === selectedId}
              onSelect={onSelect}
              onMove={onMove}
              onRemove={onRemove}
            />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}
