import express from "express";
import cors from "cors";

const app = express();
const port = 3001;

app.use(cors());
app.use(express.json());

// 内存中的待办事项数据库
let todosDB = [
  { id: 1, text: "学习 React Query", completed: false },
  { id: 2, text: "完成项目开发", completed: true },
  { id: 3, text: "写技术文档", completed: false },
];

// 获取所有待办事项
app.get("/api/todos", (req, res) => {
  console.log(
    `[${new Date().toLocaleTimeString()}] GET /api/todos -> ${todosDB.length} 项`,
  );
  res.json({
    success: true,
    data: todosDB,
    timestamp: new Date().toISOString(),
  });
});

// 添加待办事项
app.post("/api/todos", (req, res) => {
  const { text } = req.body;
  console.log(
    `[${new Date().toLocaleTimeString()}] POST /api/todos -> "${text}"`,
  );

  // 模拟网络延迟
  setTimeout(() => {
    if (!text) {
      return res.status(400).json({
        success: false,
        message: "请输入待办事项内容",
      });
    }

    if (text.includes("error")) {
      return res.status(500).json({
        success: false,
        message: "模拟服务器错误",
      });
    }

    // 创建新待办事项
    const newTodo = {
      id: Date.now(), // 使用时间戳作为ID
      text,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    // 添加到数据库
    todosDB.push(newTodo);

    console.log(`✅ 已添加: ${newTodo.text} (ID: ${newTodo.id})`);
    console.log(`📊 当前总数: ${todosDB.length} 项`);

    res.json({
      success: true,
      message: "添加成功",
      data: newTodo,
      total: todosDB.length,
    });
  }, 1500); // 1.5秒延迟
});

// 删除待办事项
app.delete("/api/todos/:id", (req, res) => {
  const id = parseInt(req.params.id);
  console.log(`[${new Date().toLocaleTimeString()}] DELETE /api/todos/${id}`);

  setTimeout(() => {
    const initialLength = todosDB.length;
    todosDB = todosDB.filter((todo) => todo.id !== id);

    if (todosDB.length < initialLength) {
      console.log(`🗑️ 已删除 ID: ${id}`);
      res.json({
        success: true,
        message: "删除成功",
        deletedId: id,
        total: todosDB.length,
      });
    } else {
      res.status(404).json({
        success: false,
        message: "未找到该待办事项",
      });
    }
  }, 800); // 0.8秒延迟
});

// 标记完成/未完成
app.patch("/api/todos/:id/toggle", (req, res) => {
  const id = parseInt(req.params.id);

  setTimeout(() => {
    const todoIndex = todosDB.findIndex((todo) => todo.id === id);

    if (todoIndex !== -1) {
      todosDB[todoIndex].completed = !todosDB[todoIndex].completed;
      const status = todosDB[todoIndex].completed ? "完成" : "未完成";
      console.log(`✅ 已标记 ID:${id} 为 ${status}`);

      res.json({
        success: true,
        message: `标记为${status}`,
        data: todosDB[todoIndex],
      });
    } else {
      res.status(404).json({
        success: false,
        message: "未找到该待办事项",
      });
    }
  }, 500);
});

// 获取服务器状态
app.get("/api/status", (req, res) => {
  res.json({
    success: true,
    serverTime: new Date().toISOString(),
    todoCount: todosDB.length,
    memory: process.memoryUsage(),
  });
});

// 重置数据（仅用于测试）
app.post("/api/reset", (req, res) => {
  todosDB = [
    { id: 1, text: "学习 React Query", completed: false },
    { id: 2, text: "完成项目开发", completed: true },
    { id: 3, text: "写技术文档", completed: false },
  ];
  console.log("🔄 数据已重置");
  res.json({
    success: true,
    message: "数据已重置为初始状态",
    data: todosDB,
  });
});

app.listen(port, () => {
  console.log(`🚀 待办事项服务器运行在 http://localhost:${port}`);
  console.log(`📝 当前待办事项: ${todosDB.length} 项`);
  console.log("📋 可用接口:");
  console.log("  GET    /api/todos           - 获取所有待办事项");
  console.log("  POST   /api/todos           - 添加待办事项");
  console.log("  DELETE /api/todos/:id       - 删除待办事项");
  console.log("  PATCH  /api/todos/:id/toggle - 切换完成状态");
  console.log("  GET    /api/status          - 服务器状态");
  console.log("  POST   /api/reset           - 重置数据（测试用）");
});
