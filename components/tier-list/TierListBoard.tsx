"use client";

import { useState, useMemo } from "react";
import {
  DndContext,
  DragOverlay,
  closestCenter,
  pointerWithin,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragOverEvent,
  DragEndEvent,
  useDroppable,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  horizontalListSortingStrategy,
  rectSortingStrategy,
  useSortable
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Camera, Download, User, Shield, Save, Check } from "lucide-react";
import { SportImage } from "../catalog/SportImage";
import { useSavedTierListsStore } from "@/store/useSavedTierListsStore";

export type TierItemDef = {
  id: string;
  name: string;
  image?: string | null;
  seed?: string;
};

export type TierDef = {
  id: string;
  label: string;
  color: string;
  items: TierItemDef[];
};

interface TierListBoardProps {
  initialItems: TierItemDef[];
  title: string;
  itemType?: "player" | "team";
}

const DEFAULT_TIERS: TierDef[] = [
  { id: "S", label: "S", color: "#ff7f7f", items: [] },
  { id: "A", label: "A", color: "#ffbf7f", items: [] },
  { id: "B", label: "B", color: "#ffff7f", items: [] },
  { id: "C", label: "C", color: "#7fff7f", items: [] },
  { id: "D", label: "D", color: "#7fbfff", items: [] },
];

function SortableItem({ item, isOverlay = false, itemType = "player" }: { item: TierItemDef; isOverlay?: boolean; itemType?: "player" | "team" }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id, data: { type: "Item", item } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`relative w-20 h-20 sm:w-24 sm:h-24 bg-white/5 border border-white/10 rounded overflow-hidden flex-shrink-0 cursor-grab active:cursor-grabbing group
        ${isOverlay ? "scale-105 shadow-2xl z-50 ring-2 ring-white" : ""}`}
      title={item.name}
    >
      <SportImage
        src={item.image}
        alt={item.name}
        className="w-full h-full object-cover pointer-events-none"
        fallback={
          <div className="w-full h-full flex items-center justify-center bg-[#0d1117] pointer-events-none relative overflow-hidden">
            <img 
              src={`https://api.dicebear.com/9.x/shapes/svg?seed=${item.seed || item.id || item.name}&backgroundColor=0d1117,111827&shape1Color=3b82f6,10b981,f59e0b,ee2e24`} 
              alt="pattern" 
              className="absolute inset-0 w-full h-full object-cover opacity-60 mix-blend-screen"
            />
            {itemType === "player" ? (
              <User className="relative z-10 w-1/2 h-1/2 text-white/70 drop-shadow-lg" />
            ) : (
              <Shield className="relative z-10 w-1/2 h-1/2 text-white/70 drop-shadow-lg" />
            )}
          </div>
        }
      />
      <div className="absolute bottom-0 left-0 right-0 bg-black/80 text-[10px] leading-tight font-bold text-center py-1 px-0.5 text-white truncate pointer-events-none">
        {item.name}
      </div>
    </div>
  );
}

function TierRow({ tier, itemType }: { tier: TierDef; itemType?: "player" | "team" }) {
  const { setNodeRef } = useDroppable({
    id: tier.id,
    data: { type: "Tier", tier },
  });

  const itemIds = useMemo(() => tier.items.map((i) => i.id), [tier.items]);

  return (
    <div 
      ref={setNodeRef}
      className="flex border-b border-white/10 bg-black/40 min-h-[6rem] sm:min-h-[7rem]"
    >
      {/* Tier Label */}
      <div
        className="w-20 sm:w-28 flex-shrink-0 flex items-center justify-center font-black text-xl sm:text-3xl text-black border-r border-black/20"
        style={{ backgroundColor: tier.color }}
      >
        <span className="drop-shadow-sm">{tier.label}</span>
      </div>

      {/* Items Container */}
      <div className="flex-1 p-2 flex flex-wrap gap-2 items-start content-start min-h-[6rem] sm:min-h-[7rem] relative">
        <SortableContext items={itemIds} strategy={rectSortingStrategy}>
          {tier.items.map((item) => (
            <SortableItem key={item.id} item={item} itemType={itemType} />
          ))}
        </SortableContext>
        {tier.items.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center text-white/10 text-xs font-bold uppercase tracking-widest pointer-events-none">
            Перетягніть сюди
          </div>
        )}
      </div>
    </div>
  );
}

function UnrankedContainer({ unranked, unrankedIds, itemType }: { unranked: TierItemDef[], unrankedIds: string[], itemType?: "player" | "team" }) {
  const { setNodeRef } = useDroppable({
    id: "unranked-container",
    data: { type: "UnrankedContainer" }
  });

  return (
    <div
      ref={setNodeRef}
      className="flex flex-wrap gap-3 min-h-[10rem] w-full"
    >
      <SortableContext items={unrankedIds} strategy={rectSortingStrategy}>
        {unranked.map((item) => (
          <SortableItem key={item.id} item={item} itemType={itemType} />
        ))}
      </SortableContext>
      {unranked.length === 0 && (
        <div className="w-full h-full flex items-center justify-center text-white/20 font-medium py-10 pointer-events-none">
          Всі елементи розподілено
        </div>
      )}
    </div>
  );
}

export function TierListBoard({ initialItems, title, itemType = "player" }: TierListBoardProps) {
  const [tiers, setTiers] = useState<TierDef[]>(DEFAULT_TIERS);
  const [unranked, setUnranked] = useState<TierItemDef[]>(initialItems);
  const [activeItem, setActiveItem] = useState<TierItemDef | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  
  const saveList = useSavedTierListsStore((state) => state.saveList);

  const handleSave = () => {
    saveList({
      id: title.replace(/\s+/g, '-').toLowerCase() + '-' + Date.now(),
      title,
      date: new Date().toISOString(),
      itemType,
      tiers,
      unranked
    });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const itemData = active.data.current?.item as TierItemDef;
    if (itemData) setActiveItem(itemData);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    if (activeId === overId) return;

    const isActiveInUnranked = unranked.some((i) => i.id === activeId);
    const isOverInUnranked = over.data.current?.type === "UnrankedItem" || over.id === "unranked-container";

    // Find source and destination containers
    let activeContainerId = isActiveInUnranked ? "unranked" : tiers.find((t) => t.items.some((i) => i.id === activeId))?.id;
    let overContainerId = isOverInUnranked ? "unranked" : over.data.current?.type === "Tier" ? overId : tiers.find((t) => t.items.some((i) => i.id === overId))?.id;

    if (!activeContainerId || !overContainerId || activeContainerId === overContainerId) {
      return;
    }

    // Move between containers during drag over
    setTiers((prev) => {
      const activeItems = activeContainerId === "unranked" ? unranked : prev.find((t) => t.id === activeContainerId)!.items;
      const overItems = overContainerId === "unranked" ? unranked : prev.find((t) => t.id === overContainerId)!.items;

      const activeIndex = activeItems.findIndex((i) => i.id === activeId);
      const overIndex = overId === overContainerId ? overItems.length + 1 : overItems.findIndex((i) => i.id === overId);

      const itemToMove = activeItems[activeIndex];

      if (activeContainerId === "unranked") {
        setUnranked((u) => u.filter((i) => i.id !== activeId));
      } else {
        prev = prev.map((t) => (t.id === activeContainerId ? { ...t, items: t.items.filter((i) => i.id !== activeId) } : t));
      }

      if (overContainerId === "unranked") {
        setUnranked((u) => {
          const newItems = [...u];
          newItems.splice(overIndex >= 0 ? overIndex : newItems.length, 0, itemToMove);
          return newItems;
        });
        return prev;
      } else {
        return prev.map((t) => {
          if (t.id === overContainerId) {
            const newItems = [...t.items];
            newItems.splice(overIndex >= 0 ? overIndex : newItems.length, 0, itemToMove);
            return { ...t, items: newItems };
          }
          return t;
        });
      }
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveItem(null);

    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    const isActiveInUnranked = unranked.some((i) => i.id === activeId);
    const activeContainerId = isActiveInUnranked ? "unranked" : tiers.find((t) => t.items.some((i) => i.id === activeId))?.id;
    const overContainerId = over.data.current?.type === "UnrankedItem" || over.id === "unranked-container" ? "unranked" : over.data.current?.type === "Tier" ? overId : tiers.find((t) => t.items.some((i) => i.id === overId))?.id;

    if (!activeContainerId || !overContainerId || activeContainerId !== overContainerId) {
      return;
    }

    // Reorder within the same container
    if (activeContainerId === "unranked") {
      const oldIndex = unranked.findIndex((i) => i.id === activeId);
      const newIndex = unranked.findIndex((i) => i.id === overId);
      if (oldIndex !== newIndex) {
        setUnranked(arrayMove(unranked, oldIndex, newIndex));
      }
    } else {
      setTiers((prev) =>
        prev.map((t) => {
          if (t.id === activeContainerId) {
            const oldIndex = t.items.findIndex((i) => i.id === activeId);
            const newIndex = t.items.findIndex((i) => i.id === overId);
            return { ...t, items: arrayMove(t.items, oldIndex, newIndex) };
          }
          return t;
        })
      );
    }
  };

  const unrankedIds = useMemo(() => unranked.map((i) => i.id), [unranked]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl sm:text-5xl font-black text-white">{title}</h1>
        <button 
          onClick={handleSave}
          className="flex items-center gap-2 px-4 py-2 sm:px-6 sm:py-3 rounded-xl font-bold transition-all bg-[#ee2e24] hover:bg-[#ee2e24]/80 text-white shadow-lg hover:-translate-y-1"
        >
          {isSaved ? <Check className="w-5 h-5" /> : <Save className="w-5 h-5" />}
          <span className="hidden sm:inline">{isSaved ? "Збережено!" : "Зберегти"}</span>
        </button>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="glass-card overflow-hidden border-2 border-white/10 rounded-xl bg-[#0a0a0a]">
          {/* Tiers Area */}
          <div className="flex flex-col">
            {tiers.map((tier) => (
              <TierRow key={tier.id} tier={tier} itemType={itemType} />
            ))}
          </div>
        </div>

        {/* Unranked Area */}
        <div className="mt-8 space-y-3">
          <h2 className="text-white/60 font-bold uppercase tracking-widest text-sm flex items-center justify-between">
            <span>Нерозподілені ({unranked.length})</span>
          </h2>
          <div className="glass-card-accent p-4 rounded-xl min-h-[10rem]">
            <UnrankedContainer unranked={unranked} unrankedIds={unrankedIds} itemType={itemType} />
          </div>
        </div>

        <DragOverlay>
          {activeItem ? <SortableItem item={activeItem} isOverlay itemType={itemType} /> : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
