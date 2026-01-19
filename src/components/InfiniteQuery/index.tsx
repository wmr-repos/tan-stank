import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "antd";
import React, { useEffect, useState } from "react";

const InfiniteQuery = () => {
  // 可选：让用户可以调整每页数量
  const [pageSize, setPageSize] = useState(10);

  const fetchProjects = async ({ pageParam = 0 }) => {
    console.log(`请求数据，游标: ${pageParam}, 每页: ${pageSize}`);

    const res = await fetch(
      `http://localhost:3000/api/projects?cursor=${pageParam}&pageSize=${pageSize}`,
    );

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}: ${res.statusText}`);
    }

    return res.json();
  };

  const {
    data,
    error,
    fetchNextPage,
    hasNextPage,
    isFetching,
    isFetchingNextPage,
    status,
    refetch,
  } = useInfiniteQuery({
    queryKey: ["projects", pageSize], // 把 pageSize 加入 queryKey
    queryFn: fetchProjects,
    initialPageParam: 0,
    getNextPageParam: (lastPage) => {
      return lastPage.nextCursor;
    },
    getPreviousPageParam: (firstPage) => firstPage.prevCursor,
    // 可选：配置一些优化选项
    staleTime: 5 * 60 * 1000, // 5分钟内数据不过期
    retry: 2, // 失败重试2次
  });

  const queryClient = useQueryClient();
  console.log("queryClient", queryClient.getQueryData(["projects", pageSize]));

  // 处理重置
  const handleReset = () => {
    setPageSize(5);
    refetch();
  };

  useEffect(() => {
    console.log("data", data);
  }, [data]);

  return (
    <div style={{ padding: "20px", maxWidth: "800px", margin: "0 auto" }}>
      <h2>无限滚动演示</h2>

      <div style={{ marginBottom: "20px" }}>
        <label style={{ marginRight: "10px" }}>
          每页显示数量:
          <select
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value))}
            style={{ marginLeft: "10px", padding: "5px" }}
          >
            <option value={3}>3</option>
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={15}>15</option>
          </select>
        </label>
        <button
          onClick={handleReset}
          style={{ marginLeft: "10px", padding: "5px 10px" }}
        >
          重置
        </button>
      </div>

      {status === "pending" ? (
        <div style={{ padding: "20px", textAlign: "center" }}>
          <p>加载中...</p>
        </div>
      ) : status === "error" ? (
        <div
          style={{
            padding: "20px",
            background: "#ffebee",
            borderRadius: "5px",
          }}
        >
          <p style={{ color: "#c62828" }}>错误: {error.message}</p>
          <button
            onClick={() => refetch()}
            style={{ padding: "5px 10px", marginTop: "10px" }}
          >
            重试
          </button>
        </div>
      ) : (
        <>
          {/* 显示统计信息 */}
          <div
            style={{
              background: "#e3f2fd",
              padding: "10px",
              borderRadius: "5px",
              marginBottom: "15px",
            }}
          >
            <p>
              已加载 {data.pages.length} 页，共 {data.pages[0]?.total || 0}{" "}
              条数据， 当前每页 {pageSize} 条
            </p>
          </div>

          {/* 显示项目列表 */}
          {data.pages.map((group, i) => (
            <React.Fragment key={i}>
              <div
                style={{
                  background: "#f5f5f5",
                  padding: "10px",
                  margin: "10px 0",
                  borderRadius: "5px",
                }}
              >
                <small style={{ color: "#666" }}>
                  第 {group.currentPage} 页 ({group.pageSize} 条)
                </small>
              </div>

              {group.data.map((project) => (
                <div
                  key={project.id}
                  style={{
                    padding: "15px",
                    margin: "10px 0",
                    border: "1px solid #e0e0e0",
                    borderRadius: "5px",
                    background: "white",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                  }}
                >
                  <h3 style={{ margin: "0 0 10px 0" }}>{project.name}</h3>
                  <p style={{ margin: "0 0 10px 0", color: "#555" }}>
                    {project.description}
                  </p>
                  <small style={{ color: "#888" }}>
                    创建时间: {new Date(project.createdAt).toLocaleString()}
                  </small>
                </div>
              ))}
            </React.Fragment>
          ))}

          {/* 加载更多按钮 */}
          <div
            style={{
              marginTop: "30px",
              padding: "20px",
              textAlign: "center",
              borderTop: "2px solid #eee",
            }}
          >
            <button
              onClick={() => fetchNextPage()}
              disabled={!hasNextPage || isFetchingNextPage}
              style={{
                padding: "10px 30px",
                fontSize: "16px",
                backgroundColor: hasNextPage ? "#2196f3" : "#bdbdbd",
                color: "white",
                border: "none",
                borderRadius: "5px",
                cursor: hasNextPage ? "pointer" : "not-allowed",
                minWidth: "200px",
              }}
            >
              {isFetchingNextPage
                ? "正在加载更多..."
                : hasNextPage
                  ? "加载更多"
                  : "没有更多数据了"}
            </button>
          </div>

          {/* 全局加载状态 */}
          <div style={{ textAlign: "center", marginTop: "10px" }}>
            {isFetching && !isFetchingNextPage ? (
              <p style={{ color: "#666" }}>正在获取数据...</p>
            ) : null}
          </div>

          {/* 调试信息 */}
          <details
            style={{
              marginTop: "30px",
              background: "#f5f5f5",
              padding: "10px",
              borderRadius: "5px",
            }}
          >
            <summary>调试信息</summary>
            <pre
              style={{
                background: "#333",
                color: "#fff",
                padding: "10px",
                borderRadius: "5px",
                fontSize: "12px",
                overflow: "auto",
              }}
            >
              {JSON.stringify(
                {
                  状态: status,
                  是否正在获取: isFetching,
                  是否正在获取下一页: isFetchingNextPage,
                  是否有下一页: hasNextPage,
                  总页数: data?.pages.length || 0,
                  当前配置: { pageSize },
                },
                null,
                2,
              )}
            </pre>
          </details>
        </>
      )}
    </div>
  );
};

export default InfiniteQuery;
