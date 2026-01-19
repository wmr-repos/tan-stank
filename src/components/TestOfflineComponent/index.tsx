import { useMutation } from "@tanstack/react-query";
import { message } from "antd";

// 模拟离线情况的测试
const TestOfflineComponent = () => {
  const mutationLogin = useMutation({
    mutationFn: async () => {
      const response = await fetch("http://localhost:3000/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: "admin",
          password: "123456",
        }),
      });
      return response.json();
    },
    onSuccess: (data) => {
      message.success("登录成功！");
      console.log("登录响应:", data);
    },
    // scope: {
    //   id: "todo",
    // },
  });
  const handleSubmitOffline = () => {
    // 1. 关闭网络（在浏览器开发者工具中模拟）
    // 2. 点击提交 - 突变会进入 paused 状态
    // 3. 刷新页面
    // 4. 重新打开网络
    // 5. 突变会自动恢复并执行
    mutationLogin.mutate();
  };

  return <button onClick={handleSubmitOffline}>测试离线提交</button>;
};

export default TestOfflineComponent;
