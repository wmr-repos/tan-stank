import "./App.css";
import CancelQueries from "./components/CancelQueries";
import InvalidateQuery from "./components/InvalidateQuery";
import OptimisticUpdateUi from "./components/OptimisticUpdateUi";
// import InfiniteQuery from "./components/InfiniteQuery";
// import Mutation from "./components/Mutation";
import QueryClientWrapper from "./components/QueryClient";
import SuspenseQueries from "./components/SuspenseQueries";
// import PersistQueryClientWrapper from "./components/PersistQueryClientWrapper";
// import TestOfflineComponent from "./components/TestOfflineComponent";
// import StatusAndIsFetching from "./components/StatusAndIsFetching";

function App() {
  return (
    <QueryClientWrapper>
      <SuspenseQueries />
    </QueryClientWrapper>
  );
}

export default App;
