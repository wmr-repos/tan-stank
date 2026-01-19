import express from "express";
import cors from "cors";

// 创建 Express 应用
const app = express();
app.use(cors()); // 允许跨域请求
app.use(express.json()); // 解析 JSON 请求体
const PORT = 3000;

// 延迟
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// 模拟数据库
let users = [
  { id: 1, name: "张三", email: "zhangsan@example.com", age: 25 },
  { id: 2, name: "李四", email: "lisi@example.com", age: 30 },
];

// 最简单的 GET 接口
app.get("/", (req, res) => {
  res.send("Hello World!");
});

// 带路径参数的 GET 接口
app.get("/user/:id", (req, res) => {
  const userId = req.params.id;
  const _targetUser = users.find((u) => u.id === parseInt(userId));

  res.json({
    message: `获取用户 ${userId} 的信息`,
    userId: userId,
    name: _targetUser?.name || "未知用户",
    age: _targetUser?.age || null,
  });
});

// 带查询参数的 GET 接口
app.get("/search", async (req, res) => {
  const keyword = req.query.keyword || "";
  const page = req.query.page || 1;

  await delay(2000); // 模拟延迟

  // throw new Error("模拟服务器错误");

  res.json({
    message: "搜索成功",
    keyword: keyword,
    page: parseInt(page),
    results: [
      { id: 1, title: "结果1" },
      { id: 2, title: "结果2" },
    ],
  });
});

app.get("/search1", async (req, res) => {
  const keyword = req.query.keyword || "";
  const page = req.query.page || 1;

  await delay(2000); // 模拟延迟

  // throw new Error("模拟服务器错误");

  res.json({
    message: "搜索成功",
    keyword: keyword,
    page: parseInt(page),
    results: [
      { id: 1, title: "结果1" },
      { id: 2, title: "结果2" },
    ],
  });
});

app.get("/search2", async (req, res) => {
  const keyword = req.query.keyword || "";
  const page = req.query.page || 1;

  await delay(2000); // 模拟延迟

  // throw new Error("模拟服务器错误");

  res.json({
    message: "搜索成功",
    keyword: keyword,
    page: parseInt(page),
    results: [
      { id: 1, title: "结果1" },
      { id: 2, title: "结果2" },
    ],
  });
});

app.put("/update/:userId", (req, res) => {
  const userId = parseInt(req.params.userId);

  const { name, age } = req.body;

  users = users.map((u) =>
    u.id === userId ? { ...u, name: name, age: age } : u,
  );

  res.json({
    message: `获取用户 ${userId} 的信息`,
    userId: userId,
    name: name || "未知用户",
    age: age,
  });
});

// 获取当前时间的接口
app.get("/time", (req, res) => {
  res.json({
    timestamp: Date.now(),
    time: new Date().toISOString(),
    message: "服务器当前时间",
  });
});

let nextId = 3;

app.post("/users", async (req, res) => {
  try {
    await delay(1000); // 模拟延迟

    const { name, email, age } = req.body;
    console.log("🚀 ~ name:", name);

    // 验证必填字段
    if (!name || !email) {
      return res.status(400).json({
        success: false,
        message: "姓名和邮箱为必填项",
      });
    }

    // 创建新用户
    const newUser = {
      id: nextId++,
      name,
      email,
      age: age || null,
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);

    res.status(201).json({
      success: true,
      message: "用户创建成功",
      data: newUser,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "服务器内部错误",
      error: error.message,
    });
  }
});

app.post("/login", async (req, res) => {
  await delay(2000);

  const { username, password } = req.body;

  // 模拟验证逻辑
  if (username === "admin" && password === "123456") {
    res.json({
      success: true,
      message: "登录成功",
      token: "mock-jwt-token-123456789",
      user: {
        id: 1,
        username: "admin",
        role: "admin",
      },
    });
  } else {
    res.status(401).json({
      success: false,
      message: "用户名或密码错误",
    });
  }
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
  console.log("可以测试的接口：");
});
