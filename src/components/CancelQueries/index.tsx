import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "antd";

/** 取消查询组件 */
const CancelQueries = () => {
  const { status, isFetching, data, refetch } = useQuery({
    queryKey: ["search"],
    queryFn: async ({ signal }) => {
      signal.addEventListener("abort", () => {
        console.log("🔴 查询被取消！", "pp", new Error().stack);
      });

      const response = await fetch("http://localhost:3000/search", { signal });
      return response.json();
    },
  });

  const queryClient = useQueryClient();
  const handleCancelQuery = () => {
    console.log("点击来");
    queryClient.removeQueries({ queryKey: ["search"], type: "active" });
    // queryClient.cancelQueries({ queryKey: ["search"] });
  };

  return (
    <>
      <div>
        <button onClick={() => refetch()}>手动刷新</button>
        <pre>{JSON.stringify({ status, isFetching, data }, null, 2)}</pre>
        <Button onClick={() => handleCancelQuery()}>取消查询</Button>
      </div>
    </>
  );
};

export default CancelQueries;
