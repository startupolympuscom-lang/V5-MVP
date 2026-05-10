import React, { useState, useEffect, useRef } from 'react';
import { Stage, Layer, Rect, Circle, Line, Text, Group, Arrow, Transformer, Path, Label, Tag } from 'react-konva';
import { toast } from 'sonner';
import { useAbly } from '../hooks/useAbly';
import { MousePointer2, Square, Circle as CircleIcon, Type, Pencil, StickyNote, Trash2, Save, Download, Undo, Redo, ArrowRight, Palette, Type as TypeIcon, Eraser } from 'lucide-react';
import { api } from '../services/api';
import { cn } from '../lib/utils';
import { Button, Card } from './UI';

interface WhiteboardElement {
  id: string;
  type: 'rect' | 'circle' | 'text' | 'line' | 'sticky' | 'arrow';
  x: number;
  y: number;
  width?: number;
  height?: number;
  radius?: number;
  text?: string;
  points?: number[];
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
}

export function Whiteboard({ groupId, user }: { groupId: number, user: any }) {
  const [elements, setElements] = useState<WhiteboardElement[]>([]);
  const [tool, setTool] = useState<'select' | 'rect' | 'circle' | 'text' | 'pencil' | 'sticky' | 'arrow' | 'eraser'>('select');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [editingText, setEditingText] = useState<{ id: string, text: string } | null>(null);
  const [currentColor, setCurrentColor] = useState('#000000');
  const [cursors, setCursors] = useState<Record<string, {x: number, y: number}>>({});
  const [history, setHistory] = useState<WhiteboardElement[][]>([]);
  const [historyStep, setHistoryStep] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<any>(null);
  const transformerRef = useRef<any>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const { publish, subscribe } = useAbly(`whiteboard-${groupId}`);

  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (let entry of entries) {
        setDimensions({
          width: entry.contentRect.width,
          height: entry.contentRect.height
        });
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const fetchWhiteboard = async () => {
      const data = await api.get(`/api/groups/${groupId}/whiteboard`);
      if (data && data.data) {
        const parsed = JSON.parse(data.data);
        setElements(parsed);
        setHistory([parsed]);
        setHistoryStep(0);
      } else {
        setHistory([[]]);
        setHistoryStep(0);
      }
    };
    fetchWhiteboard();

    const unsubscribe = subscribe((message) => {
      if (message.name === 'whiteboard-update' && message.clientId !== user.name) {
        setElements(message.data);
      } else if (message.name === 'cursor-update' && message.clientId && message.clientId !== user.name) {
        setCursors(prev => ({ ...prev, [message.clientId as string]: message.data }));
      }
    });

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [groupId, user.name]);

  useEffect(() => {
    if (selectedId && transformerRef.current) {
      const node = stageRef.current.findOne('#' + selectedId);
      if (node) {
        transformerRef.current.nodes([node]);
        transformerRef.current.getLayer().batchDraw();
      }
    }
  }, [selectedId]);

  const saveWhiteboard = async (newElements: WhiteboardElement[], skipHistory = false) => {
    if (!skipHistory) {
      const newHistory = history.slice(0, historyStep + 1);
      newHistory.push(newElements);
      setHistory(newHistory);
      setHistoryStep(newHistory.length - 1);
    }
    await api.post(`/api/groups/${groupId}/whiteboard`, { data: JSON.stringify(newElements) });
    publish('whiteboard-update', newElements);
  };

  const handleMouseDown = (e: any) => {
    if (tool === 'select') {
      const clickedOnEmpty = e.target === e.target.getStage();
      if (clickedOnEmpty) {
        setSelectedId(null);
      }
      return;
    }

    if (tool === 'eraser') {
      const clickedOnEmpty = e.target === e.target.getStage();
      if (!clickedOnEmpty) {
        const id = e.target.id() || e.target.parent?.id();
        if (id) {
          const updated = elements.filter(el => el.id !== id);
          setElements(updated);
          saveWhiteboard(updated);
        }
      }
      return;
    }

    const pos = e.target.getStage().getPointerPosition();
    const newId = Math.random().toString(36).substr(2, 9);
    let newElement: WhiteboardElement | null = null;

    if (tool === 'rect') {
      newElement = { id: newId, type: 'rect', x: pos.x, y: pos.y, width: 0, height: 0, fill: 'transparent', stroke: currentColor, strokeWidth: 2 };
    } else if (tool === 'circle') {
      newElement = { id: newId, type: 'circle', x: pos.x, y: pos.y, radius: 0, fill: 'transparent', stroke: currentColor, strokeWidth: 2 };
    } else if (tool === 'pencil') {
      newElement = { id: newId, type: 'line', x: 0, y: 0, points: [pos.x, pos.y], stroke: currentColor, strokeWidth: 2 };
    } else if (tool === 'arrow') {
      newElement = { id: newId, type: 'arrow', x: 0, y: 0, points: [pos.x, pos.y, pos.x, pos.y], stroke: currentColor, strokeWidth: 2, fill: currentColor };
    } else if (tool === 'sticky') {
      newElement = { id: newId, type: 'sticky', x: pos.x, y: pos.y, width: 150, height: 150, text: 'New Note', fill: currentColor === '#000000' ? '#fef08a' : currentColor };
    } else if (tool === 'text') {
      newElement = { id: newId, type: 'text', x: pos.x, y: pos.y, text: 'Double click to edit', fill: currentColor };
    }

    if (newElement) {
      const updated = [...elements, newElement];
      setElements(updated);
      setSelectedId(newId);
      setIsDrawing(true);
    }
  };

  const handleMouseMove = (e: any) => {
    const pos = e.target.getStage().getPointerPosition();
    if (pos) {
      publish('cursor-update', { x: pos.x, y: pos.y });
    }

    if (!isDrawing || tool === 'select') return;

    const updated = elements.map(el => {
      if (el.id === selectedId) {
        if (el.type === 'rect') {
          return { ...el, width: pos.x - el.x, height: pos.y - el.y };
        } else if (el.type === 'circle') {
          const dx = pos.x - el.x;
          const dy = pos.y - el.y;
          return { ...el, radius: Math.sqrt(dx * dx + dy * dy) };
        } else if (el.type === 'line' || el.type === 'arrow') {
          const newPoints = [...(el.points || [])];
          if (el.type === 'arrow') {
            newPoints[2] = pos.x;
            newPoints[3] = pos.y;
          } else {
            newPoints.push(pos.x, pos.y);
          }
          return { ...el, points: newPoints };
        }
      }
      return el;
    });
    setElements(updated);
  };

  const handleMouseUp = () => {
    if (isDrawing) {
      setIsDrawing(false);
      saveWhiteboard(elements);
    }
  };

  const handleDragEnd = (id: string, e: any) => {
    const updated = elements.map(el => {
      if (el.id === id) {
        return { ...el, x: e.target.x(), y: e.target.y() };
      }
      return el;
    });
    setElements(updated);
    saveWhiteboard(updated);
  };

  const handleTransformEnd = (id: string, e: any) => {
    const node = e.target;
    const scaleX = node.scaleX();
    const scaleY = node.scaleY();

    // reset scale
    node.scaleX(1);
    node.scaleY(1);

    const updated = elements.map(el => {
      if (el.id === id) {
        if (el.type === 'rect' || el.type === 'sticky') {
          return {
            ...el,
            x: node.x(),
            y: node.y(),
            width: Math.max(5, (el.width || 0) * scaleX),
            height: Math.max(5, (el.height || 0) * scaleY),
          };
        } else if (el.type === 'circle') {
          return {
            ...el,
            x: node.x(),
            y: node.y(),
            radius: Math.max(5, (el.radius || 0) * scaleX),
          };
        }
      }
      return el;
    });
    setElements(updated);
    saveWhiteboard(updated);
  };

  const updateElementColor = (color: string) => {
    if (!selectedId) return;
    const updated = elements.map(el => {
      if (el.id === selectedId) {
        return { ...el, fill: color };
      }
      return el;
    });
    setElements(updated);
    saveWhiteboard(updated);
  };

  const deleteSelected = () => {
    if (selectedId) {
      const updated = elements.filter(el => el.id !== selectedId);
      setElements(updated);
      setSelectedId(null);
      saveWhiteboard(updated);
    }
  };

  const handleTextEdit = (id: string, newText: string) => {
    const updated = elements.map(el => {
      if (el.id === id) {
        return { ...el, text: newText };
      }
      return el;
    });
    setElements(updated);
    saveWhiteboard(updated);
  };

  const handleColorSelect = (color: string) => {
    setCurrentColor(color);
    if (selectedId) {
      updateElementColor(color);
    }
  };

  const handleClearAll = () => {
    toast('Are you sure you want to clear the whiteboard?', {
      action: {
        label: 'Clear All',
        onClick: () => {
          setElements([]);
          setSelectedId(null);
          saveWhiteboard([]);
        }
      }
    });
  };

  const handleUndo = () => {
    if (historyStep > 0) {
      const newStep = historyStep - 1;
      setHistoryStep(newStep);
      const previousState = history[newStep];
      setElements(previousState);
      saveWhiteboard(previousState, true);
    }
  };

  const handleRedo = () => {
    if (historyStep < history.length - 1) {
      const newStep = historyStep + 1;
      setHistoryStep(newStep);
      const nextState = history[newStep];
      setElements(nextState);
      saveWhiteboard(nextState, true);
    }
  };

  return (
    <div className="flex flex-col h-[750px] bg-white dark:bg-slate-950 rounded-[2.5rem] overflow-hidden border border-slate-200 dark:border-slate-800 shadow-2xl animate-in fade-in zoom-in-95 duration-500">
      <div className="px-6 py-4 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 flex items-center justify-between z-20">
        <div className="flex gap-3 items-center">
          <div className="flex items-center gap-3 mr-6 border-r border-slate-200 dark:border-slate-800 pr-6">
            <div className="flex gap-1.5 p-1 bg-slate-50 dark:bg-slate-800 rounded-full border border-slate-100 dark:border-slate-700">
              {['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#000000', '#fef08a'].map(color => (
                <button
                  key={color}
                  onClick={() => handleColorSelect(color)}
                  className={cn(
                    "w-6 h-6 rounded-full border-2 transition-all hover:scale-125 active:scale-95",
                    currentColor === color ? "border-slate-900 dark:border-white scale-110 shadow-lg" : "border-transparent"
                  )}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>
          <div className="flex items-center gap-1.5 p-1 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700">
            {[
              { id: 'select', icon: MousePointer2, label: 'Select' },
              { id: 'pencil', icon: Pencil, label: 'Draw' },
              { id: 'arrow', icon: ArrowRight, label: 'Arrow' },
              { id: 'rect', icon: Square, label: 'Rectangle' },
              { id: 'circle', icon: CircleIcon, label: 'Circle' },
              { id: 'sticky', icon: StickyNote, label: 'Sticky Note' },
              { id: 'text', icon: Type, label: 'Text' },
              { id: 'eraser', icon: Eraser, label: 'Eraser' },
            ].map(t => (
              <button
                key={t.id}
                onClick={() => setTool(t.id as any)}
                className={cn(
                  "p-2.5 rounded-xl transition-all flex items-center justify-center relative group",
                  tool === t.id 
                    ? "bg-brand-primary text-slate-900 shadow-md" 
                    : "text-slate-500 hover:bg-white dark:hover:bg-slate-700 hover:text-brand-primary"
                )}
                title={t.label}
              >
                <t.icon size={18} />
                <span className="absolute -bottom-10 left-1/2 -translate-x-1/2 px-2 py-1 bg-slate-900 text-white text-[10px] font-bold rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                  {t.label}
                </span>
              </button>
            ))}
          </div>
        </div>
        <div className="flex gap-3 items-center">
          <div className="flex items-center gap-1 p-1 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700">
            <button 
              onClick={handleUndo}
              disabled={historyStep <= 0}
              className="p-2.5 text-slate-500 hover:bg-white dark:hover:bg-slate-700 rounded-xl disabled:opacity-30 transition-all"
              title="Undo"
            >
              <Undo size={18} />
            </button>
            <button 
              onClick={handleRedo}
              disabled={historyStep >= history.length - 1}
              className="p-2.5 text-slate-500 hover:bg-white dark:hover:bg-slate-700 rounded-xl disabled:opacity-30 transition-all"
              title="Redo"
            >
              <Redo size={18} />
            </button>
          </div>
          <div className="w-px h-8 bg-slate-200 dark:bg-slate-800 mx-1" />
          <button 
            onClick={deleteSelected}
            disabled={!selectedId}
            className="p-2.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl disabled:opacity-30 transition-all"
            title="Delete Selected"
          >
            <Trash2 size={18} />
          </button>
          <button 
            onClick={handleClearAll}
            className="px-4 py-2.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl transition-all font-bold text-[10px] uppercase tracking-widest"
          >
            Clear All
          </button>
          <div className="w-px h-8 bg-slate-200 dark:bg-slate-800 mx-1" />
          <button className="p-2.5 text-brand-primary hover:bg-brand-primary/10 rounded-xl transition-all" title="Download">
            <Download size={18} />
          </button>
        </div>
      </div>

      <div ref={containerRef} className="flex-1 relative bg-white dark:bg-slate-950 overflow-hidden cursor-crosshair">
        <div className="absolute inset-0 pointer-events-none opacity-[0.03] dark:opacity-[0.05]" 
             style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
        <Stage
          width={dimensions.width}
          height={dimensions.height}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          ref={stageRef}
        >
          <Layer>
            {elements.map((el) => {
              const isSelected = el.id === selectedId;
              if (el.type === 'rect') {
                return (
                  <Rect
                    key={el.id}
                    id={el.id}
                    x={el.x}
                    y={el.y}
                    width={el.width}
                    height={el.height}
                    fill={el.fill}
                    stroke={isSelected ? '#3b82f6' : el.stroke}
                    strokeWidth={isSelected ? 4 : el.strokeWidth}
                    draggable={tool === 'select'}
                    onDragEnd={(e) => handleDragEnd(el.id, e)}
                    onTransformEnd={(e) => handleTransformEnd(el.id, e)}
                    onClick={() => setSelectedId(el.id)}
                  />
                );
              }
              if (el.type === 'circle') {
                return (
                  <Circle
                    key={el.id}
                    id={el.id}
                    x={el.x}
                    y={el.y}
                    radius={el.radius}
                    fill={el.fill}
                    stroke={isSelected ? '#3b82f6' : el.stroke}
                    strokeWidth={isSelected ? 4 : el.strokeWidth}
                    draggable={tool === 'select'}
                    onDragEnd={(e) => handleDragEnd(el.id, e)}
                    onTransformEnd={(e) => handleTransformEnd(el.id, e)}
                    onClick={() => setSelectedId(el.id)}
                  />
                );
              }
              if (el.type === 'line') {
                return (
                  <Line
                    key={el.id}
                    {...el}
                    points={el.points || []}
                    draggable={tool === 'select'}
                    onDragEnd={(e) => handleDragEnd(el.id, e)}
                    onClick={() => setSelectedId(el.id)}
                    stroke={isSelected ? '#3b82f6' : el.stroke}
                    strokeWidth={isSelected ? 4 : el.strokeWidth}
                    lineCap="round"
                    lineJoin="round"
                  />
                );
              }
              if (el.type === 'arrow') {
                return (
                  <Arrow
                    key={el.id}
                    {...el}
                    points={el.points || []}
                    draggable={tool === 'select'}
                    onDragEnd={(e) => handleDragEnd(el.id, e)}
                    onClick={() => setSelectedId(el.id)}
                    stroke={isSelected ? '#3b82f6' : el.stroke}
                    strokeWidth={isSelected ? 4 : el.strokeWidth}
                    fill={isSelected ? '#3b82f6' : el.fill}
                    pointerLength={10}
                    pointerWidth={10}
                  />
                );
              }
              if (el.type === 'sticky') {
                return (
                  <Group
                    key={el.id}
                    id={el.id}
                    x={el.x}
                    y={el.y}
                    draggable={tool === 'select'}
                    onDragEnd={(e) => handleDragEnd(el.id, e)}
                    onTransformEnd={(e) => handleTransformEnd(el.id, e)}
                    onClick={() => setSelectedId(el.id)}
                    onDblClick={() => setEditingText({ id: el.id, text: el.text || '' })}
                  >
                    <Rect
                      width={el.width}
                      height={el.height}
                      fill={el.fill}
                      shadowBlur={10}
                      shadowOpacity={0.1}
                      stroke={isSelected ? '#3b82f6' : '#eab308'}
                      strokeWidth={isSelected ? 2 : 0}
                    />
                    <Text
                      text={el.text}
                      width={el.width}
                      height={el.height}
                      padding={20}
                      fontSize={16}
                      fontFamily="Inter"
                      align="center"
                      verticalAlign="middle"
                    />
                  </Group>
                );
              }
              if (el.type === 'text') {
                return (
                  <Text
                    key={el.id}
                    id={el.id}
                    x={el.x}
                    y={el.y}
                    text={el.text}
                    fill={isSelected ? '#3b82f6' : el.fill}
                    draggable={tool === 'select'}
                    onDragEnd={(e) => handleDragEnd(el.id, e)}
                    onClick={() => setSelectedId(el.id)}
                    onDblClick={() => setEditingText({ id: el.id, text: el.text || '' })}
                    fontSize={24}
                    fontFamily="Inter"
                    fontStyle="bold"
                  />
                );
              }
              return null;
            })}
            {selectedId && tool === 'select' && (
              <Transformer
                ref={transformerRef}
                boundBoxFunc={(oldBox, newBox) => {
                  if (newBox.width < 5 || newBox.height < 5) {
                    return oldBox;
                  }
                  return newBox;
                }}
              />
            )}
            {Object.entries(cursors).map(([clientId, pos]) => (
              <Group key={clientId} x={pos.x} y={pos.y}>
                <Path
                  data="M5.5 21.5L2 2L20.5 10.5L12 13L5.5 21.5Z"
                  fill="#F27D26"
                  stroke="#ffffff"
                  strokeWidth={1}
                />
                <Label x={15} y={15}>
                  <Tag fill="#F27D26" cornerRadius={4} />
                  <Text text={clientId} fill="#ffffff" padding={4} fontSize={12} />
                </Label>
              </Group>
            ))}
          </Layer>
        </Stage>
      </div>

      {editingText && (
        <div className="absolute inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-50">
          <Card className="p-6 w-full max-w-md bg-white dark:bg-slate-900 rounded-[2rem] shadow-2xl border-none">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <TypeIcon size={20} className="text-brand-primary" />
              Edit Text
            </h3>
            <textarea
              className="w-full h-32 p-4 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-brand-primary outline-none text-slate-900 dark:text-white mb-4"
              value={editingText.text}
              onChange={(e) => setEditingText({ ...editingText, text: e.target.value })}
              autoFocus
            />
            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setEditingText(null)}>Cancel</Button>
              <Button onClick={() => {
                handleTextEdit(editingText.id, editingText.text);
                setEditingText(null);
              }}>Save Changes</Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
