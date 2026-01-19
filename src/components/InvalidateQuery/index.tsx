import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button, Typography } from "antd";

// Header.jsx
const Header = () => {
  // 同样使用 ["user"] 查询
  const { data: user } = useQuery({
    queryKey: ["user"],
    queryFn: async () => {
      const response = await fetch("http://localhost:3000/user/1");
      return response.json();
    },
  });

  return <div>欢迎，{user?.name}</div>;
};

// Sidebar.jsx
const Sidebar = () => {
  // 也是 ["user"] 查询
  const { data: user } = useQuery({
    queryKey: ["user"],
    queryFn: async () => {
      const response = await fetch("http://localhost:3000/user/1");
      return response.json();
    },
  });

  return <Typography.Title>年龄：{user?.age}</Typography.Title>;
};

// ProfilePage.jsx - 用户在这里修改资料
const ProfilePage = () => {
  const queryClient = useQueryClient();
  const updateProfile = async () => {
    await fetch("http://localhost:3000/update/1", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: "新的用户名",
        age: 30,
      }),
    });

    // 魔法发生在这里！
    // 这一行代码会：
    // 1. Header 自动更新用户名
    // 2. Sidebar 自动更新头像
    // 所有组件保持同步，不需要逐个手动刷新！
    queryClient.invalidateQueries({ queryKey: ["user"] });
  };

  return (
    <div>
      <Button onClick={updateProfile}>更新资料</Button>
    </div>
  );
};

/**
 * 查询实效
 */
const InvalidateQuery = () => {
  useQuery({
    queryKey: ["search"],
    queryFn: async () => {
      const response = await fetch("http://localhost:3000/search");
      return response.json();
    },
  });

  return (
    <>
      <div>
        <Header /> {/* 显示用户名 */}
        <Sidebar /> {/* 显示用户头像 */}
        <ProfilePage /> {/* 编辑用户资料 */}
      </div>
    </>
  );
};

export default InvalidateQuery;
