import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button, message } from "antd";

interface LoginData {
  username: string;
  password: string;
}

interface RegisterUserData {
  name: string;
  email: string;
  age?: number;
}

interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
}

const Mutation = () => {
  const mutationRegister = useMutation<ApiResponse, Error, RegisterUserData>({
    mutationFn: async (userData) => {
      const response = await fetch("http://localhost:3000/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(userData),
      });
      return response.json();
    },
    onSuccess: (data) => {
      message.success("用户创建成功！");
      console.log("创建的用户:", data);
      // 这里可以执行成功后的操作，比如更新缓存、跳转页面等
    },
  });

  const mutationLogin = useMutation<ApiResponse, Error, LoginData>({
    mutationFn: async (loginData: LoginData) => {
      const response = await fetch("http://localhost:3000/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(loginData),
      });
      return response.json();
    },
    onSuccess: (data) => {
      message.success("登录成功！");
      console.log("登录响应:", data);
    },
  });

  const handleTestMutation = () => {
    mutationRegister.mutate(
      {
        name: "admin",
        email: "31456789@qq.com",
        age: 18,
      },
      {
        onSuccess: (data) => {
          console.log("data", data);

          mutationLogin.mutate({
            username: data?.data?.name || "",
            password: "123456",
          });
        },
      },
    );
  };

  return (
    <Button type="primary" onClick={handleTestMutation}>
      Mutation组件示例
    </Button>
  );
};

export default Mutation;
