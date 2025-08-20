import React, { useState, useEffect } from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import "./App.css";

const initialData = {
  todo: [{ id: "1", content: "Learn React" }],
  inProgress: [{ id: "2", content: "Build Kanban Board" }],
  done: [{ id: "3", content: "Setup VS Code" }],
};

function App() {
  const [columns, setColumns] = useState(
    JSON.parse(localStorage.getItem("kanban-todo")) || initialData
  );

  const [newTask, setNewTask] = useState("");

  useEffect(() => {
    localStorage.setItem("kanban-todo", JSON.stringify(columns));
  }, [columns]);

  // Drag & Drop logic
  const onDragEnd = (result) => {
    const { source, destination } = result;
    if (!destination) return;

    const sourceCol = Array.from(columns[source.droppableId]);
    const destCol = Array.from(columns[destination.droppableId]);
    const [moved] = sourceCol.splice(source.index, 1);

    if (source.droppableId === destination.droppableId) {
      sourceCol.splice(destination.index, 0, moved);
      setColumns({ ...columns, [source.droppableId]: sourceCol });
    } else {
      destCol.splice(destination.index, 0, moved);
      setColumns({
        ...columns,
        [source.droppableId]: sourceCol,
        [destination.droppableId]: destCol,
      });
    }
  };

  // Add new task
  const handleAddTask = () => {
    if (!newTask.trim()) return;
    const id = Date.now().toString();
    setColumns({
      ...columns,
      todo: [...columns.todo, { id, content: newTask }],
    });
    setNewTask("");
  };

  // Delete task
  const handleDeleteTask = (colId, taskId) => {
    const updated = columns[colId].filter((task) => task.id !== taskId);
    setColumns({ ...columns, [colId]: updated });
  };

  return (
    <div className="App">
      <h1>Kanban To-Do Board</h1>

      {/* Add Task */}
      <div className="add-task">
        <input
          type="text"
          placeholder="Enter new task..."
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
        />
        <button onClick={handleAddTask}>Add Task</button>
      </div>

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="board">
          {Object.entries(columns).map(([colId, tasks]) => (
            <Droppable droppableId={colId} key={colId}>
              {(provided) => (
                <div
                  className="column"
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                >
                  <h2>
                    {colId === "todo"
                      ? "To Do"
                      : colId === "inProgress"
                      ? "In Progress"
                      : "Done"}
                  </h2>
                  {tasks.map((task, index) => (
                    <Draggable key={task.id} draggableId={task.id} index={index}>
                      {(provided) => (
                        <div
                          className="task"
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                        >
                          <span>{task.content}</span>
                          <button
                            className="delete-btn"
                            onClick={() => handleDeleteTask(colId, task.id)}
                          >
                            ✕
                          </button>
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          ))}
        </div>
      </DragDropContext>
    </div>
  );
}

export default App;
