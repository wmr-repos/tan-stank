import { skipToken, useQuery } from "@tanstack/react-query";
import { Button, Spin } from "antd";
import { useState } from "react";

const StatusAndIsFetching = () => {
  const [count, setCount] = useState(0);

  const { status, isFetching, data, refetch, isLoading } = useQuery({
    queryKey: ["debug"],
    queryFn: async () => {
      const response = await fetch("http://localhost:3000/search");
      return response.json();
    },
  });

  console.log("状态变化:", {
    status, // 永远只有：'pending' → 'success'
    isFetching, // 每次请求都会 true → false
    hasData: !!data, // 第一次后永远有数据
    isLoading,
  });

  // if (status === "pending") {
  //   return <Spin>初次加载</Spin>;
  // }

  if (status === "success" && isFetching) {
    return (
      <div>
        正在后台刷新数据...
        <button onClick={() => refetch()}>手动刷新</button>
        <pre>{JSON.stringify({ status, isFetching, data }, null, 2)}</pre>
      </div>
    );
  }

  return (
    <div>
      <Button onClick={() => setCount((c) => c + 1)}>
        重新渲染组件 {count}
      </Button>
      ;<button onClick={() => refetch()}>手动刷新</button>
      <pre>{JSON.stringify({ status, isFetching, data }, null, 2)}</pre>
    </div>
  );
};

export default StatusAndIsFetching;
