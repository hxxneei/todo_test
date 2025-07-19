import { useEffect, useState } from "react";
import "./App.css";
import { supabase } from "./lib/supabase";

// {
//   text: String,
//   completed : Boolean,
//   id : Number,
// }

function App() {
  const [todos, setTodos] = useState([]);
  const [inputValue, setInputValue] = useState("");

  useEffect(() => {
    fetchTodos();
  }, []);

  const fetchTodos = async () => {
    try {
      let { data, error } = await supabase
        .from("todos")
        .select("*")
        .order("created_at", { asscending: false });
      if (error) {
        console.log(error);
        return;
      }
      setTodos(data || []);
    } catch (error) {
      console.log(error);
    }
  };

  // input에 텍스트 입력 (완료)
  // 추가 버튼 클릭 (완료)
  // input에 있는 텍스트가 setTodos를 통해 배열값에 todos에 추가

  const addTodo = async (e) => {
    e.preventDefault();

    try {
      const { data } = await supabase
        .from("todos")
        .insert([{ text: inputValue }])
        .select();

      if (data && data.length > 0) {
        setTodos(data[0], ...todos);
      }
      setInputValue("");
    } catch (error) {
      console.log(error);
    }
    const newTodo = {
      id: Date.now().toString(),
      text: inputValue,
      completed: false,
    };

    setTodos([newTodo, ...todos]);
    setInputValue("");
    console.log(todos);
  };

  const toggleTodo = async (id) => {
    try {
      const todo = todos.find((t) => t.id === id);
      if (!todo) {
        return;
      }

      const { data, error } = await supabase
        .from("todos")
        .update({ completed: !todo.completed })
        .eq("id", id)
        .select();
      if (error) {
        console.log(error);
        return;
      }
      console.log(data[0]);
      setTodos(todos.map((todo) => (todo.id === id ? data[0] : todo)));
    } catch (error) {
      console.log(error);
    }
  };

  const deleteTodo = async (id) => {
    try {
      const { error } = await supabase.from("todos").delete().eq("id", id);
      console.log(id);
      if (error) {
        console.log(error);
        return;
      }
      setTodos(todos.filter((todo) => todo.id !== id));
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <>
      <div className="app">
        <div className="todo-container">
          <header className="header">
            <h1>📚 Todo List</h1>
            <p className="subtitle">일정을 체계적으로 관리</p>
          </header>
          <form className="input-form" onSubmit={addTodo}>
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="새로운 할 일을 입력해주세요."
              className="todo-input"
            />
            <button type="submit" className="add-button">
              추가
            </button>
          </form>
          <div className="todo-list">
            {todos.length == 0 ? (
              <div className="empty-state">아직 할 일이 없습니다.</div>
            ) : (
              todos.map((todo) => (
                <div
                  className={`todo-item ${todo.completed ? "completed" : ""}`}
                >
                  <label className="todo-checkbox">
                    <input
                      type="checkbox"
                      checked={todo.completed}
                      onChange={() => toggleTodo(todo.id)}
                    />
                  </label>
                  <span className="todo-text">{todo.text}</span>
                  <button
                    className="delete-button"
                    onClick={() => deleteTodo(todo.id)}
                  >
                    🗑️
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default App;
