import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Plus,
    Check,
    Trash2,
    Sparkles,
    StickyNote,
    CheckCircle2,
    Search,
    ArrowRight,
    Zap,
    Calendar,
    Users,
    Trash,
    Inbox,
    Edit2,
    Save,
    LayoutGrid,
    Hash,
    FolderPlus,
    X
} from 'lucide-react';
import './App.css';


interface Task {
    id: string;
    text: string;
    completed: boolean;
    createdAt: number;
    category: string; // 'inbox', 'hacer', 'decidir', 'delegar', 'eliminar', 'not1', 'not2'
    mocId: string;
}

interface Moc {
    id: string;
    name: string;
}

type CategoryType = 'inbox' | 'hacer' | 'decidir' | 'delegar' | 'eliminar' | 'not1' | 'not2' | 'nn1' | 'nn2';

const App = () => {
    const [mocNotes, setMocNotes] = useState<Record<string, string>>(() => {
        const saved = localStorage.getItem('noted-moc-notes');
        if (saved) return JSON.parse(saved);
        
        // Migrate old global notes
        const oldNotes = localStorage.getItem('noted-stream') || '';
        return { global: oldNotes };
    });
    
    const [mocs, setMocs] = useState<Moc[]>(() => {
        const saved = localStorage.getItem('noted-mocs');
        return saved ? JSON.parse(saved) : [{ id: 'global', name: 'GLOBAL' }];
    });

    const [selectedMocId, setSelectedMocId] = useState<string>(() => {
        return localStorage.getItem('noted-selected-moc') || 'global';
    });

    const [tasks, setTasks] = useState<Task[]>(() => {
        const saved = localStorage.getItem('noted-tasks-v3');
        if (saved) return JSON.parse(saved);
        
        // Migrate old tasks if any
        const oldSaved = localStorage.getItem('noted-tasks-v2') || localStorage.getItem('noted-tasks');
        const oldTasks = oldSaved ? JSON.parse(oldSaved) : [];
        return oldTasks.map((t: any) => ({ 
            ...t, 
            category: t.category || 'inbox',
            mocId: t.mocId || 'global'
        }));
    });

    const [editingId, setEditingId] = useState<string | null>(null);
    const [editValue, setEditValue] = useState('');
    const [taskInput, setTaskInput] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedText, setSelectedText] = useState('');
    const [isFlashing, setIsFlashing] = useState(false);
    const [newMocName, setNewMocName] = useState('');
    const [showAddMoc, setShowAddMoc] = useState(false);
    
    const editorRef = useRef<HTMLTextAreaElement>(null);

    // Current MOC Notes helper
    const currentNotes = mocNotes[selectedMocId] || '';

    // Auto-save to LocalStorage
    useEffect(() => {
        localStorage.setItem('noted-moc-notes', JSON.stringify(mocNotes));
    }, [mocNotes]);

    useEffect(() => {
        localStorage.setItem('noted-tasks-v3', JSON.stringify(tasks));
    }, [tasks]);

    useEffect(() => {
        localStorage.setItem('noted-mocs', JSON.stringify(mocs));
    }, [mocs]);

    useEffect(() => {
        localStorage.setItem('noted-selected-moc', selectedMocId);
    }, [selectedMocId]);

    // Handle text selection for the "Bridge"
    const handleSelection = () => {
        if (editorRef.current) {
            const start = editorRef.current.selectionStart;
            const end = editorRef.current.selectionEnd;
            const text = editorRef.current.value.substring(start, end);
            setSelectedText(text.trim().length > 0 ? text.trim() : '');
        }
    };

    const addTask = (text: string, category: string = 'inbox') => {
        if (!text.trim()) return;
        const newTask: Task = {
            id: Math.random().toString(36).substr(2, 9),
            text: text.trim(),
            completed: false,
            createdAt: Date.now(),
            category: category,
            mocId: selectedMocId
        };
        setTasks(prev => [newTask, ...prev]);
        setTaskInput('');
        setIsFlashing(true);
        setTimeout(() => setIsFlashing(false), 1000);
    };

    const addMoc = () => {
        if (!newMocName.trim()) return;
        const newMoc: Moc = {
            id: Math.random().toString(36).substr(2, 9),
            name: newMocName.trim().toUpperCase()
        };
        setMocs(prev => [...prev, newMoc]);
        setNewMocName('');
        setShowAddMoc(false);
        setSelectedMocId(newMoc.id);
    };

    const deleteMoc = (id: string) => {
        if (id === 'global') return;
        if (window.confirm('¿Eliminar este MOC y todas sus tareas/notas?')) {
            setMocs(prev => prev.filter(m => m.id !== id));
            setTasks(prev => prev.filter(t => t.mocId !== id));
            setMocNotes(prev => {
                const newNotes = { ...prev };
                delete newNotes[id];
                return newNotes;
            });
            if (selectedMocId === id) setSelectedMocId('global');
        }
    };

    const updateTaskCategory = (taskId: string, newCategory: string) => {
        setTasks(prev => prev.map(t => t.id === taskId ? { ...t, category: newCategory } : t));
    };

    const startEditing = (task: Task) => {
        setEditingId(task.id);
        setEditValue(task.text);
    };

    const saveEdit = () => {
        if (editingId) {
            setTasks(prev => prev.map(t => t.id === editingId ? { ...t, text: editValue } : t));
            setEditingId(null);
        }
    };

    const pushSelectionToTask = () => {
        if (selectedText) {
            addTask(selectedText);
            setSelectedText('');
            if (editorRef.current) {
                editorRef.current.setSelectionRange(0, 0);
            }
        }
    };

    const toggleTask = (id: string) => {
        const task = tasks.find(t => t.id === id);
        const currentMoc = mocs.find(m => m.id === selectedMocId);
        
        if (task && currentMoc?.name === 'NN') {
            if (task.category === 'nn1' || task.category === 'nn2') {
                const now = new Date();
                const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
                const dayName = days[now.getDay()];
                const dateStr = now.toLocaleDateString('es-ES');
                const timeStr = now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
                
                const emoji = task.category === 'nn1' ? '🔵' : '🟠';
                const logEntry = `${emoji} [${dayName} ${dateStr} ${timeStr}] COMPLETADO: ${task.text}`;
                
                setMocNotes(prev => ({
                    ...prev,
                    [selectedMocId]: (prev[selectedMocId] ? prev[selectedMocId] + '\n' : '') + logEntry
                }));
            }
        }
        
        setTasks(prev => prev.filter(t => t.id !== id));
    };

    const deleteTask = (id: string) => {
        setTasks(prev => prev.filter(t => t.id !== id));
    };

    const moveToNNMoc = (taskId: string, nnCategory: 'nn1' | 'nn2') => {
        let nnMoc = mocs.find(m => m.name === 'NN');
        let targetMocId = nnMoc?.id;
        
        if (!targetMocId) {
            targetMocId = Math.random().toString(36).substr(2, 9);
            setMocs(prev => [...prev, { id: targetMocId, name: 'NN' }]);
        }
        
        setTasks(prev => prev.map(t => 
            t.id === taskId 
                ? { ...t, mocId: targetMocId, category: nnCategory }
                : t
        ));
    };

    const downloadNotes = () => {
        const blob = new Blob([currentNotes], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        const mocName = mocs.find(m => m.id === selectedMocId)?.name || 'global';
        a.href = url;
        a.download = `notes-${mocName}-${new Date().toISOString().split('T')[0]}.txt`;
        a.click();
        URL.revokeObjectURL(url);
    };

    // Filter tasks by MOC and search
    const filteredTasks = tasks.filter(t => 
        t.mocId === selectedMocId &&
        t.text.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const isNNMoc = mocs.find(m => m.id === selectedMocId)?.name === 'NN';

    const TaskItem = ({ task }: { task: Task }) => {
        const isEditing = editingId === task.id;
        const showNNButtons = !isNNMoc && ['hacer', 'decidir', 'delegar', 'eliminar'].includes(task.category);

        return (
            <motion.div
                layout
                drag
                dragSnapToOrigin
                dragElastic={0.1}
                onDragEnd={(_, info) => {
                    const x = info.point.x;
                    const y = info.point.y;
                    const elements = document.elementsFromPoint(x, y);
                    const dropZone = elements.find(el => el.hasAttribute('data-category'));
                    if (dropZone) {
                        const newCat = dropZone.getAttribute('data-category');
                        if (newCat && newCat !== task.category) {
                            updateTaskCategory(task.id, newCat);
                        }
                    }
                }}
                whileDrag={{ scale: 1.05, zIndex: 1000, boxShadow: "0 20px 50px rgba(0,0,0,0.5)" }}
                whileHover={{ y: -2, backgroundColor: 'rgba(255,255,255,0.08)' }}
                className={`task-item ${task.category}`}
            >
                <div className="task-drag-handle">
                    <div className="drag-dots"></div>
                </div>
                
                <button
                    className={`checkbox ${task.completed ? 'checked' : ''}`}
                    onClick={() => toggleTask(task.id)}
                >
                    {task.completed && <Check size={12} color="white" />}
                </button>

                <div className="task-content">
                    {isEditing ? (
                        <div className="edit-container">
                            <input
                                autoFocus
                                className="edit-input"
                                value={editValue}
                                onChange={(e) => setEditValue(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && saveEdit()}
                                onBlur={saveEdit}
                            />
                            <button onClick={saveEdit} className="save-btn">
                                <Save size={14} />
                            </button>
                        </div>
                    ) : (
                        <span 
                            className={`task-text ${task.completed ? 'completed' : ''}`}
                            onClick={() => startEditing(task)}
                        >
                            {task.text}
                        </span>
                    )}
                </div>

                <div className="task-actions">
                    {showNNButtons && !isEditing && (
                        <>
                            <button className="action-btn nn-btn" style={{ fontSize: '10px', fontWeight: 'bold', padding: '2px 4px', marginRight: '2px', color: '#00D2FF' }} onClick={(e) => { e.stopPropagation(); moveToNNMoc(task.id, 'nn1'); }} title="Enviar a NN (No Negociables)">
                                N
                            </button>
                            <button className="action-btn nn-btn" style={{ fontSize: '10px', fontWeight: 'bold', padding: '2px 4px', marginRight: '4px', color: '#FF8C00' }} onClick={(e) => { e.stopPropagation(); moveToNNMoc(task.id, 'nn2'); }} title="Enviar a FC (Fuera de Confort)">
                                F
                            </button>
                        </>
                    )}
                    {!isEditing && (
                        <button className="action-btn edit" onClick={() => startEditing(task)}>
                            <Edit2 size={12} />
                        </button>
                    )}
                    <button className="action-btn delete" onClick={() => deleteTask(task.id)}>
                        <Trash2 size={12} />
                    </button>
                </div>
            </motion.div>
        );
    };

    const CategoryBox = ({ id, title, icon: Icon, description, color }: any) => {
        const catTasks = filteredTasks.filter(t => t.category === id);
        return (
            <motion.div 
                whileHover={{ boxShadow: `0 0 30px ${color}22` }}
                className={`category-box ${id} premium-blur`} 
                data-category={id}
                style={{ '--accent-color': color } as any}
            >
                <div className="cat-header">
                    <div className="cat-title">
                        <Icon size={16} className="cat-icon" />
                        <span>{title}</span>
                    </div>
                </div>
                {description && <p className="cat-desc">{description}</p>}
                <div className="cat-tasks">
                    <AnimatePresence mode="popLayout">
                        {catTasks.map(task => (
                            <TaskItem key={task.id} task={task} />
                        ))}
                    </AnimatePresence>
                </div>
            </motion.div>
        );
    };

    return (
        <div className="app-container modernized">
            {/* HEADER */}
            <header className="header">
                <div className="title">
                    <Sparkles size={22} className="title-icon" />
                    <span className="title-text">NOTED</span>
                    <span className="moc-indicator"> / {mocs.find(m => m.id === selectedMocId)?.name}</span>
                </div>
                <div className="header-stats">
                    <div className="search-bar">
                        <Search size={14} className="search-icon" />
                        <input 
                            type="text" 
                            placeholder="Buscar en este MOC..." 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <div className="stat-group">
                        <div className="stat-item">
                            <span className="stat-dot pending" />
                            {filteredTasks.filter(t => !t.completed).length} Tasks
                        </div>
                    </div>
                    <button className="download-btn" onClick={downloadNotes}>
                        <ArrowRight size={14} style={{transform: 'rotate(90deg)'}} />
                    </button>
                </div>
            </header>

            <main className="matrix-layout">
                {/* MOC SELECTOR SIDEBAR */}
                <nav className="moc-sidebar premium-blur">
                    <div className="moc-sidebar-header">
                        <LayoutGrid size={16} />
                        <span>MOCS</span>
                    </div>
                    <div className="moc-list">
                        {mocs.map(moc => (
                            <div key={moc.id} className="moc-item-wrapper">
                                <button 
                                    className={`moc-item ${selectedMocId === moc.id ? 'active' : ''}`}
                                    onClick={() => setSelectedMocId(moc.id)}
                                >
                                    <Hash size={14} />
                                    <span>{moc.name}</span>
                                </button>
                                {moc.id !== 'global' && (
                                    <button className="delete-moc-btn" onClick={() => deleteMoc(moc.id)}>
                                        <X size={12} />
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                    <div className="moc-footer">
                        {showAddMoc ? (
                            <div className="add-moc-input-group">
                                <input 
                                    autoFocus
                                    placeholder="Nombre del MOC..."
                                    value={newMocName}
                                    onChange={(e) => setNewMocName(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && addMoc()}
                                    onBlur={() => !newMocName && setShowAddMoc(false)}
                                />
                                <button onClick={addMoc}><Plus size={14} /></button>
                            </div>
                        ) : (
                            <button className="add-moc-trigger" onClick={() => setShowAddMoc(true)}>
                                <FolderPlus size={16} />
                                <span>Nuevo MOC</span>
                            </button>
                        )}
                    </div>
                </nav>

                {/* SIDEBAR: INBOIX */}
                <aside className="sidebar-inbox premium-blur" data-category="inbox">
                    <div className="pane-header">
                        <h2 className="pane-title">
                            <Inbox size={16} className="pane-title-icon" />
                            INBOX
                        </h2>
                    </div>
                    <div className="inbox-content">
                        <div className="task-input-wrapper-mini">
                            <Plus size={16} className="task-input-icon" />
                            <input
                                type="text"
                                className="task-input-mini"
                                placeholder="Add to inbox..."
                                value={taskInput}
                                onChange={(e) => setTaskInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && addTask(taskInput)}
                            />
                        </div>
                        <div className="task-list-mini">
                            <AnimatePresence mode="popLayout">
                                {filteredTasks.filter(t => t.category === 'inbox').map(task => (
                                    <TaskItem key={task.id} task={task} />
                                ))}
                            </AnimatePresence>
                        </div>
                    </div>
                </aside>

                {/* CENTRAL MATRIX OR NN LAYOUT */}
                {isNNMoc ? (
                    <div className="nn-layout">
                        <CategoryBox 
                            id="nn1" 
                            title="NO NEGOCIABLES" 
                            icon={Zap} 
                            description="Tareas diarias obligatorias" 
                            color="#00D2FF" 
                        />
                        <CategoryBox 
                            id="nn2" 
                            title="FUERA DE CONFORT" 
                            icon={Sparkles} 
                            description="Retos y crecimiento personal" 
                            color="#FF8C00" 
                        />
                    </div>
                ) : (
                    <>
                        <div className="matrix-grid">
                            <CategoryBox 
                                id="hacer" 
                                title="1. HACER" 
                                icon={Zap} 
                                description="Acciones inmediatas críticas" 
                                color="#4fd1c5" 
                            />
                            <CategoryBox 
                                id="decidir" 
                                title="2. DECIDIR" 
                                icon={Calendar} 
                                description="Mejoras que requieren planificación" 
                                color="#f6ad55" 
                            />
                            <CategoryBox 
                                id="delegar" 
                                title="3. DELEGAR" 
                                icon={Users} 
                                description="Tareas que otros pueden hacer" 
                                color="#f6e05e" 
                            />
                            <CategoryBox 
                                id="eliminar" 
                                title="4. ELIMINAR" 
                                icon={Trash} 
                                description="Actividades que no aportan valor" 
                                color="#b794f4" 
                            />
                        </div>

                        {/* AUXILIARY BOXES */}
                        <div className="aux-boxes">
                            <div className="aux-box premium-blur" data-category="not1">
                                <div className="task-list-mini">
                                {filteredTasks.filter(t => t.category === 'not1').map(task => <TaskItem key={task.id} task={task} />)}
                                </div>
                            </div>
                            <div className="aux-box premium-blur" data-category="not2">
                                <div className="task-list-mini">
                                {filteredTasks.filter(t => t.category === 'not2').map(task => <TaskItem key={task.id} task={task} />)}
                                </div>
                            </div>
                        </div>
                    </>
                )}

                {/* ANOTACIONES BAR */}
                <footer className="notes-bar premium-blur">
                    <div className="notes-header">
                        <StickyNote size={14} />
                        <span>ANOTACIONES</span>
                    </div>
                    {isNNMoc ? (
                        <div className="nn-log-viewer">
                            {currentNotes.split('\n').filter(line => line.trim()).map((line, i) => {
                                const isNN = line.includes('🔵');
                                const isFC = line.includes('🟠');
                                return (
                                    <div key={i} className={`nn-log-line ${isNN ? 'type-nn' : isFC ? 'type-fc' : 'type-manual'}`}>
                                        <span className="log-bullet">{isNN ? '•' : isFC ? '•' : '>'}</span>
                                        <span className="log-text">{line}</span>
                                    </div>
                                );
                            })}
                            {currentNotes === '' && <div className="log-placeholder">El registro está vacío. Completa tareas para empezar...</div>}
                        </div>
                    ) : (
                        <textarea
                            ref={editorRef}
                            className="notes-textarea"
                            placeholder={`Escribe pensamientos rápidos sobre ${mocs.find(m => m.id === selectedMocId)?.name}...`}
                            value={currentNotes}
                            onChange={(e) => setMocNotes(prev => ({ ...prev, [selectedMocId]: e.target.value }))}
                            onMouseUp={handleSelection}
                            onKeyUp={handleSelection}
                            spellCheck={false}
                        />
                    )}
                    <AnimatePresence>
                        {selectedText && (
                            <motion.button
                                initial={{ opacity: 0, scale: 0.9, y: 10 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.9, y: 10 }}
                                className="bridge-pill"
                                onClick={pushSelectionToTask}
                            >
                                <span>Push to Inbox</span>
                                <ArrowRight size={14} />
                            </motion.button>
                        )}
                    </AnimatePresence>
                </footer>
            </main>
        </div>
    );
};

export default App;
