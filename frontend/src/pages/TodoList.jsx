import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';
import TodoItem from '../components/TodoItem';
import { Plus, LogOut, ListTodo, CheckCircle2, Clock, Loader2 } from 'lucide-react';

const TodoList = () => {
  const { user, logout } = useAuth();
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newPriority, setNewPriority] = useState('medium');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchTodos();
  }, []);

  const fetchTodos = async () => {
    try {
      const response = await axios.get('/api/todos');
      setTodos(response.data.todos);
    } catch (error) {
      toast.error('获取任务列表失败');
    } finally {
      setLoading(false);
    }
  };

  const handleAddTodo = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    try {
      const response = await axios.post('/api/todos', {
        title: newTitle,
        description: newDescription,
        priority: newPriority
      });
      setTodos([response.data.todo, ...todos]);
      setNewTitle('');
      setNewDescription('');
      setNewPriority('medium');
      setShowForm(false);
      toast.success('任务创建成功');
    } catch (error) {
      toast.error('创建任务失败');
    }
  };

  const handleToggle = async (id) => {
    try {
      const response = await axios.patch(`/api/todos/${id}/toggle`);
      setTodos(todos.map(todo => todo.id === id ? response.data.todo : todo));
    } catch (error) {
      toast.error('更新状态失败');
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/todos/${id}`);
      setTodos(todos.filter(todo => todo.id !== id));
      toast.success('任务已删除');
    } catch (error) {
      toast.error('删除任务失败');
    }
  };

  const handleUpdate = async (id, data) => {
    try {
      const response = await axios.put(`/api/todos/${id}`, data);
      setTodos(todos.map(todo => todo.id === id ? response.data.todo : todo));
      toast.success('任务已更新');
    } catch (error) {
      toast.error('更新任务失败');
    }
  };

  const filteredTodos = todos.filter(todo => {
    if (filter === 'completed') return todo.completed;
    if (filter === 'pending') return !todo.completed;
    return true;
  });

  const stats = {
    total: todos.length,
    completed: todos.filter(t => t.completed).length,
    pending: todos.filter(t => !t.completed).length
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-white animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="glass rounded-3xl p-6 mb-6 animate-fade-in">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">
                你好, {user?.username}!
              </h1>
              <p className="text-gray-500 mt-1">管理您的任务，提高效率</p>
            </div>
            <button
              onClick={logout}
              className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span className="hidden sm:inline">退出</span>
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mt-6">
            <div className="bg-gradient-to-r from-purple-500 to-indigo-500 rounded-2xl p-4 text-white">
              <ListTodo className="w-6 h-6 mb-2 opacity-80" />
              <p className="text-2xl font-bold">{stats.total}</p>
              <p className="text-sm opacity-80">全部任务</p>
            </div>
            <div className="bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl p-4 text-white">
              <CheckCircle2 className="w-6 h-6 mb-2 opacity-80" />
              <p className="text-2xl font-bold">{stats.completed}</p>
              <p className="text-sm opacity-80">已完成</p>
            </div>
            <div className="bg-gradient-to-r from-orange-500 to-amber-500 rounded-2xl p-4 text-white">
              <Clock className="w-6 h-6 mb-2 opacity-80" />
              <p className="text-2xl font-bold">{stats.pending}</p>
              <p className="text-sm opacity-80">待处理</p>
            </div>
          </div>
        </div>

        {/* Filter & Add Button */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex gap-2">
            {['all', 'pending', 'completed'].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-2 rounded-xl font-medium transition-all ${
                  filter === f
                    ? 'bg-white text-purple-600 shadow-lg'
                    : 'text-white/80 hover:text-white hover:bg-white/10'
                }`}
              >
                {f === 'all' ? '全部' : f === 'pending' ? '待处理' : '已完成'}
              </button>
            ))}
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 px-5 py-2.5 bg-white text-purple-600 font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all"
          >
            <Plus className="w-5 h-5" />
            <span className="hidden sm:inline">新建任务</span>
          </button>
        </div>

        {/* Add Todo Form */}
        {showForm && (
          <div className="glass rounded-2xl p-6 mb-6 animate-fade-in">
            <form onSubmit={handleAddTodo} className="space-y-4">
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                placeholder="任务标题"
                autoFocus
              />
              <textarea
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none resize-none"
                placeholder="任务描述（可选）"
                rows={2}
              />
              <div className="flex items-center gap-4">
                <select
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value)}
                  className="px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                >
                  <option value="low">低优先级</option>
                  <option value="medium">中优先级</option>
                  <option value="high">高优先级</option>
                </select>
                <div className="flex-1" />
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-gradient-to-r from-purple-500 to-indigo-500 text-white font-semibold rounded-xl hover:from-purple-600 hover:to-indigo-600 transition-all"
                >
                  创建
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Todo List */}
        <div className="space-y-4">
          {filteredTodos.length === 0 ? (
            <div className="glass rounded-2xl p-12 text-center animate-fade-in">
              <ListTodo className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">
                {filter === 'all' ? '暂无任务，点击上方按钮创建' : `暂无${filter === 'pending' ? '待处理' : '已完成'}的任务`}
              </p>
            </div>
          ) : (
            filteredTodos.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onToggle={handleToggle}
                onDelete={handleDelete}
                onUpdate={handleUpdate}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default TodoList;
