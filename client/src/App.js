import React from "react";
import BTCChart from "./components/BTCChart";
import { Layout } from "antd";
import "antd/dist/reset.css";

const { Header, Content } = Layout;

function App() {
  return (
    <Layout style={{ backgroundColor: "#0f172a" }}>
      <Header
        style={{
          background: "#0f172a",
          textAlign: "center",
          color: "#38bdf8",
          fontSize: "20px",
          fontWeight: "bold",
        }}
      >
        ⚡ BTC Realtime Dashboard
      </Header>
      <Content>
        <BTCChart />
      </Content>
    </Layout>
  );
}

export default App;
