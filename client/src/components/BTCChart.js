import React, { useEffect, useState } from "react";
import {
  Chart as ChartJS,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  Legend,
  Filler
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(LineElement, CategoryScale, LinearScale, PointElement, Tooltip, Legend, Filler);

const BTCChart = () => {
  const [dataPoints, setDataPoints] = useState([]);
  const [latestPrice, setLatestPrice] = useState(null);
  const [priceChange, setPriceChange] = useState(0);
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch("http://127.0.0.1:5000/api/latest");
        const latest = await res.json();
        const sorted = latest.sort((a, b) => a.ts - b.ts);
        
        setDataPoints((prev) => {
          const lastTs = prev.length ? prev[prev.length - 1].ts : 0;
          const newOnes = sorted.filter((d) => d.ts > lastTs);
          
          // Calculate price change
          if (newOnes.length > 0 && prev.length > 0) {
            const oldPrice = prev[prev.length - 1].close;
            const newPrice = newOnes[newOnes.length - 1].close;
            const change = ((newPrice - oldPrice) / oldPrice) * 100;
            setPriceChange(change);
            setLatestPrice(newPrice);
          } else if (newOnes.length > 0) {
            setLatestPrice(newOnes[newOnes.length - 1].close);
          }
          
          setIsLive(newOnes.length > 0);
          setTimeout(() => setIsLive(false), 1000);
          
          return [...prev, ...newOnes].slice(-20);
        });
      } catch (err) {
        console.error("Fetch error:", err);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 3000);
    return () => clearInterval(interval);
  }, []);

  const labels = dataPoints.map((d) => d.ts);
  const prices = dataPoints.map((d) => d.close);

  // Tô màu: đỏ cho điểm cũ, xanh nước biển sáng hơn cho điểm mới nhất
  const pointColors = dataPoints.map((_, i) =>
    i < dataPoints.length - 1 ? "rgba(239,68,68,0.7)" : "#38bdf8"
  );
  
  const pointRadius = dataPoints.map((_, i) =>
    i < dataPoints.length - 1 ? 4 : 7
  );

  const chartData = {
    labels,
    datasets: [
      {
        label: "BTC Close Price",
        data: prices,
        borderColor: "#38bdf8",
        backgroundColor: "rgba(56, 189, 248, 0.1)",
        borderWidth: 2,
        tension: 0.4,
        pointBackgroundColor: pointColors,
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
        pointRadius: pointRadius,
        pointHoverRadius: 8,
        fill: true,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: 500,
      easing: "easeInOutQuart",
    },
    interaction: {
      mode: 'index',
      intersect: false,
    },
    scales: {
      x: {
        ticks: { 
          color: "#94a3b8",
          font: { size: 11 }
        },
        title: { 
          display: true, 
          text: "Timestamp", 
          color: "#cbd5e1",
          font: { size: 12, weight: 'bold' }
        },
        grid: {
          color: "rgba(148, 163, 184, 0.1)",
        }
      },
      y: {
        ticks: { 
          color: "#94a3b8",
          font: { size: 11 },
          callback: function(value) {
            return '$' + value.toLocaleString();
          }
        },
        title: { 
          display: true, 
          text: "Close Price (USD)", 
          color: "#cbd5e1",
          font: { size: 12, weight: 'bold' }
        },
        grid: {
          color: "rgba(148, 163, 184, 0.1)",
        }
      },
    },
    plugins: {
      legend: { 
        labels: { 
          color: "#e2e8f0",
          font: { size: 13 },
          padding: 15,
          usePointStyle: true,
        }
      },
      tooltip: {
        backgroundColor: "rgba(15, 23, 42, 0.95)",
        titleColor: "#38bdf8",
        bodyColor: "#e2e8f0",
        borderColor: "#38bdf8",
        borderWidth: 1,
        padding: 12,
        displayColors: false,
        callbacks: {
          label: function(context) {
            return 'Price: $' + context.parsed.y.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            });
          }
        }
      }
    },
  };

  return (
    <div style={{ 
      backgroundColor: "#0f172a", 
      minHeight: "100vh", 
      padding: "30px 20px"
    }}>
      {/* Header Price Info */}
      <div style={{
        width: "90%",
        margin: "0 auto 20px",
        backgroundColor: "#1e293b",
        padding: "20px 30px",
        borderRadius: "12px",
        boxShadow: "0 4px 6px rgba(0, 0, 0, 0.3)",
        border: "1px solid #334155"
      }}>
        <div style={{ 
          display: "flex", 
          justifyContent: "space-between", 
          alignItems: "center",
          flexWrap: "wrap",
          gap: "15px"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
            <span style={{ fontSize: "36px" }}>₿</span>
            <div>
              <h2 style={{ 
                color: "#e2e8f0", 
                margin: 0, 
                fontSize: "24px",
                fontWeight: "700"
              }}>
                Bitcoin Live
              </h2>
              <p style={{ 
                color: "#94a3b8", 
                margin: "4px 0 0", 
                fontSize: "14px" 
              }}>
                Real-time updates every 3s
              </p>
            </div>
          </div>
          
          {latestPrice && (
            <div style={{ textAlign: "right" }}>
              <div style={{ 
                color: "#38bdf8", 
                fontSize: "32px", 
                fontWeight: "bold",
                marginBottom: "5px"
              }}>
                ${latestPrice.toLocaleString(undefined, { 
                  minimumFractionDigits: 2, 
                  maximumFractionDigits: 2 
                })}
              </div>
              <div style={{ 
                color: priceChange >= 0 ? "#10b981" : "#ef4444",
                fontSize: "16px",
                fontWeight: "600"
              }}>
                {priceChange >= 0 ? "↑" : "↓"} {Math.abs(priceChange).toFixed(3)}%
              </div>
            </div>
          )}
          
          <div style={{ 
            display: "flex", 
            alignItems: "center", 
            gap: "8px",
            padding: "8px 16px",
            backgroundColor: isLive ? "rgba(16, 185, 129, 0.1)" : "rgba(148, 163, 184, 0.1)",
            borderRadius: "20px"
          }}>
            <div style={{
              width: "10px",
              height: "10px",
              borderRadius: "50%",
              backgroundColor: isLive ? "#10b981" : "#64748b",
              animation: isLive ? "pulse 1s ease-in-out infinite" : "none"
            }} />
            <span style={{ 
              color: isLive ? "#10b981" : "#94a3b8",
              fontSize: "13px",
              fontWeight: "600"
            }}>
              {isLive ? "UPDATING" : "LIVE"}
            </span>
          </div>
        </div>
      </div>

      {/* Chart Card */}
      <div style={{
        width: "90%",
        margin: "0 auto",
        backgroundColor: "#1e293b",
        padding: "25px",
        borderRadius: "12px",
        boxShadow: "0 4px 6px rgba(0, 0, 0, 0.3)",
        border: "1px solid #334155"
      }}>
        <div style={{ 
          display: "flex", 
          justifyContent: "space-between", 
          alignItems: "center",
          marginBottom: "20px"
        }}>
          <h3 style={{ 
            color: "#e2e8f0", 
            margin: 0,
            fontSize: "18px",
            fontWeight: "600"
          }}>
            📊 BTC Live Price Chart
            <span style={{ 
              color: "#94a3b8", 
              fontSize: "13px", 
              marginLeft: "12px",
              fontWeight: "normal"
            }}>
              (🔴 Historical → 🔵 Latest)
            </span>
          </h3>
          <div style={{ 
            color: "#64748b", 
            fontSize: "12px",
            backgroundColor: "#0f172a",
            padding: "6px 12px",
            borderRadius: "6px"
          }}>
            {dataPoints.length} data points
          </div>
        </div>

        <div style={{ height: "450px" }}>
          <Line data={chartData} options={options} />
        </div>

        {/* Stats Footer */}
        {dataPoints.length > 0 && (
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
            gap: "15px",
            marginTop: "25px",
            paddingTop: "20px",
            borderTop: "1px solid #334155"
          }}>
            <div style={{ textAlign: "center" }}>
              <p style={{ color: "#94a3b8", fontSize: "12px", margin: "0 0 6px" }}>
                Highest
              </p>
              <p style={{ color: "#10b981", fontSize: "20px", fontWeight: "bold", margin: 0 }}>
                ${Math.max(...prices).toLocaleString(undefined, { 
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2 
                })}
              </p>
            </div>
            <div style={{ textAlign: "center" }}>
              <p style={{ color: "#94a3b8", fontSize: "12px", margin: "0 0 6px" }}>
                Lowest
              </p>
              <p style={{ color: "#ef4444", fontSize: "20px", fontWeight: "bold", margin: 0 }}>
                ${Math.min(...prices).toLocaleString(undefined, { 
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2 
                })}
              </p>
            </div>
            <div style={{ textAlign: "center" }}>
              <p style={{ color: "#94a3b8", fontSize: "12px", margin: "0 0 6px" }}>
                Average
              </p>
              <p style={{ color: "#38bdf8", fontSize: "20px", fontWeight: "bold", margin: 0 }}>
                ${(prices.reduce((a, b) => a + b, 0) / prices.length).toLocaleString(undefined, { 
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2 
                })}
              </p>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
};

export default BTCChart;