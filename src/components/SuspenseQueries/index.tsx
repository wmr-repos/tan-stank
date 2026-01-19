import { useSuspenseQuery } from "@tanstack/react-query";
import { Button } from "antd";
import { Suspense } from "react";

/** 串行请求 */
const SuspenseQueriesContent = () => {
  const { refetch } = useSuspenseQuery({
    queryKey: ["search1"],
    queryFn: async () => {
      const response = await fetch("http://localhost:3000/search1");
      return response.json();
    },
  });

  useSuspenseQuery({
    queryKey: ["search2"],
    queryFn: async () => {
      const response = await fetch("http://localhost:3000/search2");
      return response.json();
    },
  });

  return (
    <>
      <div>测试useSuspenseQuery串行请求</div>
      <Button onClick={() => refetch()}>手动刷新</Button>
    </>
  );
};

const SuspenseQueries = () => {
  return (
    <Suspense fallback={<div>加载中...</div>}>
      <SuspenseQueriesContent />
    </Suspense>
  );
};

export default SuspenseQueries;
