const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
const PORT = 3000;

// 模拟数据库数据
const projectsData = Array.from({ length: 100 }, (_, index) => ({
  id: index + 1,
  name: `项目 ${index + 1}`,
  description: `这是第 ${index + 1} 个项目描述`,
  createdAt: new Date(Date.now() - index * 86400000).toISOString(), // 每天递减
}));

// 模拟延迟的函数
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// 无限查询 API
app.get("/api/projects", async (req, res) => {
  try {
    console.log(`[${new Date().toISOString()}] 请求 /api/projects`, {
      cursor: req.query.cursor,
      pageSize: req.query.pageSize,
    });

    // 添加延迟，模拟网络请求
    await delay(1000);

    const cursor = parseInt(req.query.cursor) || 0; // 默认从0开始
    const pageSize = parseInt(req.query.pageSize) || 10; // 每页10条

    // 计算开始和结束位置
    const start = cursor;
    const end = start + pageSize;

    // 获取当前页数据
    const currentPageData = projectsData.slice(start, end);

    // 判断是否有下一页
    const hasNextPage = end < projectsData.length;
    const nextCursor = hasNextPage ? end : undefined;

    // 响应数据格式
    res.json({
      data: currentPageData,
      nextCursor: nextCursor,
      hasNextPage: hasNextPage,
      total: projectsData.length,
      currentPage: Math.floor(start / pageSize) + 1,
      pageSize: pageSize,
      message: `获取第 ${Math.floor(start / pageSize) + 1} 页数据`,
    });
  } catch (error) {
    console.error("API 错误:", error);
    res.status(500).json({
      error: "服务器内部错误",
      message: error.message,
    });
  }
});

// 可选：创建一个测试页面
app.get("/test", (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>无限滚动测试</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; }
          .project { 
            padding: 15px; 
            margin: 10px 0; 
            border: 1px solid #ddd; 
            border-radius: 5px;
            background: #f9f9f9;
          }
          button { 
            padding: 10px 20px; 
            font-size: 16px; 
            margin: 10px 5px;
            cursor: pointer;
          }
          button:disabled { 
            opacity: 0.5; 
            cursor: not-allowed;
          }
          .status {
            margin: 10px 0;
            padding: 10px;
            background: #e0f7fa;
            border-radius: 5px;
          }
        </style>
      </head>
      <body>
        <h1>无限滚动API测试</h1>
        <p>直接测试API端点：</p>
        <div id="results"></div>
        
        <script>
          let currentCursor = 0;
          const pageSize = 5;
          
          async function loadProjects() {
            const resultsDiv = document.getElementById('results');
            resultsDiv.innerHTML = '<div class="status">加载中...</div>';
            
            try {
              const response = await fetch(\`/api/projects?cursor=\${currentCursor}&pageSize=\${pageSize}\`);
              const data = await response.json();
              
              let html = '<div class="status">';
              html += \`当前页: \${data.currentPage}, 每页: \${data.pageSize}, 总共: \${data.total}\`;
              html += '</div>';
              
              data.data.forEach(project => {
                html += \`
                  <div class="project">
                    <h3>\${project.name}</h3>
                    <p>\${project.description}</p>
                    <small>创建时间: \${new Date(project.createdAt).toLocaleString()}</small>
                  </div>
                \`;
              });
              
              html += '<div class="status">';
              html += data.hasNextPage 
                ? \`<button onclick="loadMore()">加载更多</button> - 还有 \${data.total - (currentCursor + pageSize)} 条数据\`
                : '已加载所有数据';
              html += '</div>';
              
              resultsDiv.innerHTML = html;
              
              if (data.hasNextPage) {
                currentCursor = data.nextCursor;
              }
            } catch (error) {
              resultsDiv.innerHTML = '<div style="color: red;">加载失败: ' + error.message + '</div>';
            }
          }
          
          function loadMore() {
            loadProjects();
          }
          
          function reset() {
            currentCursor = 0;
            loadProjects();
          }
          
          // 初始加载
          loadProjects();
        </script>
        
        <button onclick="reset()">重置</button>
        <button onclick="loadProjects()">刷新</button>
      </body>
    </html>
  `);
});

// 首页 - 显示所有接口
app.get("/", (req, res) => {
  res.json({
    message: "无限滚动测试服务器",
    endpoints: [
      {
        method: "GET",
        path: "/api/projects",
        description: "获取项目列表（无限滚动）",
        query: {
          cursor: "游标位置，默认0",
          pageSize: "每页数量，默认10",
        },
      },
      {
        method: "GET",
        path: "/test",
        description: "测试页面",
      },
    ],
    example: {
      firstPage: "http://localhost:3000/api/projects?cursor=0&pageSize=10",
      secondPage: "http://localhost:3000/api/projects?cursor=10&pageSize=10",
    },
  });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`🚀 服务器运行在 http://localhost:${PORT}`);
  console.log("\n📡 可用接口:");
  console.log(`1. http://localhost:${PORT}/`);
  console.log(`2. http://localhost:${PORT}/test`);
  console.log(`3. http://localhost:${PORT}/api/projects?cursor=0&pageSize=5`);
  console.log("\n🎯 测试建议:");
  console.log("- 使用 /test 页面进行快速测试");
  console.log("- 配合前端 React Query 测试无限滚动");
});
