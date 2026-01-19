import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Button,
  Card,
  Input,
  List,
  Space,
  Typography,
  message,
  Tag,
  Switch,
} from "antd";
import { useState } from "react";
import {
  PlusOutlined,
  DeleteOutlined,
  ReloadOutlined,
} from "@ant-design/icons";

const { Title, Text } = Typography;

const OptimisticUpdateUi = () => {
  const queryClient = useQueryClient();
  const [newTodo, setNewTodo] = useState("");

  // 1. 从服务器获取待办事项列表
  const { data: todosData, isFetching } = useQuery({
    queryKey: ["todos"],
    queryFn: async () => {
      console.log("📡 从服务器获取待办事项...");
      const response = await fetch("http://localhost:3001/api/todos");
      const result = await response.json();
      console.log("✅ 获取结果:", result);
      return result;
    },
    // 缓存配置
    staleTime: 0, // 立即过期，便于观察效果
    refetchOnWindowFocus: false,
  });

  const todos = todosData?.data || [];

  // 2. 添加待办事项的 mutation
  const addTodoMutation = useMutation({
    mutationFn: async (text: string) => {
      console.log("🔄 发送添加请求到服务器:", text);
      const response = await fetch("http://localhost:3001/api/todos", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text }),
      });
      return response.json();
    },
    // 关键：使用 onSettled 在请求结束后刷新列表
    onSettled: () => {
      console.log("🔄 请求完成，刷新待办列表");
      queryClient.invalidateQueries({ queryKey: ["todos"] });
    },
  });

  // 3. 删除待办事项的 mutation
  const deleteTodoMutation = useMutation({
    mutationFn: async (id: number) => {
      console.log("🗑️ 发送删除请求:", id);
      const response = await fetch(`http://localhost:3001/api/todos/${id}`, {
        method: "DELETE",
      });
      return response.json();
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["todos"] });
    },
  });

  // 4. 切换完成状态的 mutation
  const toggleTodoMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(
        `http://localhost:3001/api/todos/${id}/toggle`,
        {
          method: "PATCH",
        },
      );
      return response.json();
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["todos"] });
    },
  });

  const handleAddTodo = () => {
    if (!newTodo.trim()) {
      message.warning("请输入待办事项");
      return;
    }

    addTodoMutation.mutate(newTodo, {
      onSuccess: (data) => {
        if (data.success) {
          setNewTodo("");
          message.success(`"${data.data.text}" 添加成功！`);
        } else {
          message.error(data.message || "添加失败");
        }
      },
      onError: () => {
        message.error("网络错误，请重试");
      },
    });
  };

  const handleDeleteTodo = (id: number, text: string) => {
    deleteTodoMutation.mutate(id, {
      onSuccess: (data) => {
        if (data.success) {
          message.success(`"${text}" 已删除！`);
        }
      },
    });
  };

  const handleToggleTodo = (
    id: number,
    text: string,
    currentStatus: boolean,
  ) => {
    toggleTodoMutation.mutate(id, {
      onSuccess: (data) => {
        if (data.success) {
          message.success(
            `"${text}" 标记为 ${currentStatus ? "未完成" : "完成"}！`,
          );
        }
      },
    });
  };

  const handleResetData = async () => {
    try {
      const response = await fetch("http://localhost:3001/api/reset", {
        method: "POST",
      });
      const data = await response.json();
      if (data.success) {
        queryClient.invalidateQueries({ queryKey: ["todos"] });
        message.success("数据已重置！");
      }
    } catch (error) {
      message.error("重置失败");
    }
  };

  const { isPending, variables } = addTodoMutation;
  const { isPending: isDeleting } = deleteTodoMutation;
  const { isPending: isToggling } = toggleTodoMutation;

  return (
    <Card
      title="待办事项（真实后端API）"
      style={{ maxWidth: 800, margin: "20px auto" }}
    >
      <Space direction="vertical" size="middle" style={{ width: "100%" }}>
        {/* 控制面板 */}
        <Card size="small">
          <Space direction="vertical" style={{ width: "100%" }}>
            <Space.Compact style={{ width: "100%" }}>
              <Input
                placeholder="输入新的待办事项..."
                value={newTodo}
                onChange={(e) => setNewTodo(e.target.value)}
                onPressEnter={handleAddTodo}
                disabled={isPending}
              />
              <Button
                type="primary"
                onClick={handleAddTodo}
                loading={isPending}
                icon={<PlusOutlined />}
              >
                添加
              </Button>
              <Button onClick={handleResetData} icon={<ReloadOutlined />}>
                重置数据
              </Button>
            </Space.Compact>

            {isPending && (
              <div>
                <Tag color="orange">
                  ⏳ 正在添加: "{variables}" (服务器处理中...)
                </Tag>
                <Text type="secondary" style={{ fontSize: 12, marginLeft: 8 }}>
                  观察后端控制台的日志
                </Text>
              </div>
            )}
          </Space>
        </Card>

        {/* 状态面板 */}
        <Card size="small">
          <Space wrap>
            <Tag color={isFetching ? "orange" : "green"}>
              列表状态: {isFetching ? "获取中..." : "就绪"}
            </Tag>
            <Tag color="blue">总数: {todos.length} 项</Tag>
            <Tag color="purple">后端: http://localhost:3001</Tag>
            {isPending && <Tag color="orange">添加中...</Tag>}
            {isDeleting && <Tag color="red">删除中...</Tag>}
            {isToggling && <Tag color="cyan">状态切换中...</Tag>}
          </Space>
        </Card>

        {/* 待办事项列表 - 核心展示区 */}
        <List
          bordered
          dataSource={todos}
          loading={isFetching}
          header={
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Text strong>待办事项列表</Text>
              <Text type="secondary" style={{ fontSize: 12 }}>
                {todosData?.timestamp
                  ? `更新时间: ${new Date(todosData.timestamp).toLocaleTimeString()}`
                  : ""}
              </Text>
            </div>
          }
          renderItem={(item) => (
            <List.Item
              actions={[
                <Switch
                  checked={item.completed}
                  onChange={() =>
                    handleToggleTodo(item.id, item.text, item.completed)
                  }
                  loading={isToggling}
                  size="small"
                />,
                <Button
                  size="small"
                  danger
                  icon={<DeleteOutlined />}
                  onClick={() => handleDeleteTodo(item.id, item.text)}
                  loading={isDeleting}
                >
                  删除
                </Button>,
              ]}
            >
              <div
                style={{ display: "flex", alignItems: "center", width: "100%" }}
              >
                <span style={{ marginRight: 12, fontSize: 16 }}>
                  {item.completed ? "✅" : "📝"}
                </span>
                <div style={{ flex: 1 }}>
                  <Text delete={item.completed} style={{ fontSize: 15 }}>
                    {item.text}
                  </Text>
                  <div style={{ marginTop: 4 }}>
                    <Text
                      type="secondary"
                      style={{ fontSize: 12, marginRight: 12 }}
                    >
                      ID: {item.id}
                    </Text>
                    {item.createdAt && (
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        创建: {new Date(item.createdAt).toLocaleTimeString()}
                      </Text>
                    )}
                  </div>
                </div>
                {item.completed ? (
                  <Tag color="success">已完成</Tag>
                ) : (
                  <Tag color="processing">进行中</Tag>
                )}
              </div>
            </List.Item>
          )}
        />

        {/* 效果演示说明 */}
        <Card size="small" type="inner">
          <Title level={5}>🎯 React Query 乐观更新效果演示</Title>
          <ol style={{ margin: 0, paddingLeft: 20 }}>
            <li>
              <strong>添加新事项</strong>：
              <ul>
                <li>输入"去买咖啡" → 点击"添加"</li>
                <li>
                  <strong>观察浏览器控制台</strong>：立即看到请求发送日志
                </li>
                <li>
                  <strong>观察后端控制台</strong>：看到请求接收和处理日志
                </li>
                <li>1.5秒后列表自动刷新，新项目出现！</li>
              </ul>
            </li>
            <li>
              <strong>错误处理</strong>：输入包含 "error" 的文本，观察错误处理
            </li>
            <li>
              <strong>自动同步</strong>
              ：打开两个浏览器标签页，在一个中添加，另一个会自动更新
            </li>
            <li>
              <strong>Mutation 状态</strong>：操作过程中按钮会显示 loading 状态
            </li>
          </ol>
        </Card>

        {/* 技术细节 */}
        <Card size="small" title="🔧 技术实现细节">
          <Space direction="vertical" size="small" style={{ width: "100%" }}>
            <div>
              <Text strong>onSettled 的工作流程：</Text>
              <pre
                style={{
                  marginTop: 4,
                  padding: 8,
                  background: "#f5f5f5",
                  fontSize: 12,
                }}
              >
                {`1. mutation.mutate() 触发
2. 发送 POST 请求到 /api/todos
3. 服务器处理请求（1.5秒延迟）
4. 服务器返回响应
5. onSettled() 执行
6. invalidateQueries(["todos"]) 使查询失效
7. 自动重新执行 GET /api/todos 获取最新数据
8. 列表更新，显示新添加的项目`}
              </pre>
            </div>
            <div>
              <Text strong>打开两个地方观察：</Text>
              <ul style={{ margin: 0, paddingLeft: 20, fontSize: 12 }}>
                <li>
                  <strong>浏览器控制台</strong>：查看前端日志
                </li>
                <li>
                  <strong>Node.js 服务器控制台</strong>：查看后端日志和数据处理
                </li>
              </ul>
            </div>
          </Space>
        </Card>
      </Space>
    </Card>
  );
};

export default OptimisticUpdateUi;
