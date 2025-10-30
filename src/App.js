import React, { useEffect, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell
} from "recharts";
import "./App.css";

const COLORS = ["#facc15", "#38bdf8"]; // yellow & sky blue

function App() {
  const [sentimentData, setSentimentData] = useState([]);
  const [summary, setSummary] = useState({});
  const [theme, setTheme] = useState("light");

  // Load JSON + Theme
  useEffect(() => {
    fetch("/sentiment_results.json")
      .then(res => res.json())
      .then(data => setSentimentData(data))
      .catch(err => console.error("Error loading sentiment data:", err));

    fetch("/sentiment_summary.json")
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) setSummary(data[0]);
        else setSummary(data);
      })
      .catch(err => console.error("Error loading summary data:", err));

    const savedTheme = localStorage.getItem("theme");
    if (savedTheme) setTheme(savedTheme);
  }, []);

  // Apply theme to body
  useEffect(() => {
    document.body.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => setTheme(theme === "light" ? "dark" : "light");

  // Pie Data
  const totalPositive = sentimentData.reduce((sum, d) => sum + (d.positive || 0), 0);
  const totalNegative = sentimentData.reduce((sum, d) => sum + (d.negative || 0), 0);
  const pieData = [
    { name: "Positive", value: totalPositive },
    { name: "Negative", value: totalNegative },
  ];

  // Dynamic colors for chart and text
  const textColor = theme === "dark" ? "#f8fafc" : "#1f2937";
  const gridColor = theme === "dark" ? "#334155" : "#e5e7eb";

  // Tooltip style for Bar charts
  const tooltipStyle = {
    backgroundColor: theme === "dark" ? "#1e293b" : "#ffffff",
    color: textColor,
    border: theme === "dark" ? "1px solid #475569" : "1px solid #e5e7eb",
    borderRadius: "8px",
    padding: "8px 10px",
    boxShadow:
      theme === "dark"
        ? "0 2px 6px rgba(255,255,255,0.15)"
        : "0 2px 6px rgba(0,0,0,0.1)",
  };

  // ✅ Pie chart tooltip always white background with black text
  const pieTooltipStyle = {
    backgroundColor: "#ffffff",
    color: "#000000",
    border: "1px solid #e5e7eb",
    borderRadius: "8px",
    padding: "8px 10px",
    boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
  };

  // ✅ Card background gradient (same for light & dark)
  const cardStyle = {
    background: "linear-gradient(135deg, rgb(235, 178, 34), rgb(236, 31, 120))",
    color: "white",
    borderRadius: "16px",
    padding: "20px",
    textAlign: "center",
    boxShadow: "0 6px 14px rgba(0, 0, 0, 0.15)",
    transition: "transform 0.2s ease, box-shadow 0.2s ease",
  };

  const cardHoverStyle = {
    transform: "translateY(-4px)",
    boxShadow: "0 10px 20px rgba(0, 0, 0, 0.25)",
  };

  return (
    <div className="dashboard">
      {/* ===== HEADER ===== */}
      <header>
        <div className="header-title">
          <h1>🛍️ E-Commerce Sentiment Analysis Dashboard</h1>
          <p>Visualizing customer satisfaction trends by product category</p>
        </div>

        {/* 🌗 Theme Toggle */}
        <div className="theme-toggle-container">
          <input
            type="checkbox"
            id="theme-toggle"
            className="theme-switch"
            checked={theme === "dark"}
            onChange={toggleTheme}
          />
          <label htmlFor="theme-toggle" className="toggle-label">
            <span className="toggle-thumb">{theme === "light" ? "🌞" : "🌙"}</span>
          </label>
        </div>
      </header>

      {/* ===== KPI CARDS ===== */}
      <section className="stats">
        {[
          { title: "Avg Positive Reviews", value: summary.avg_positive },
          { title: "Avg Negative Reviews", value: summary.avg_negative },
          { title: "Avg Net Sentiment", value: summary.avg_overall },
          { title: "Total Categories", value: summary.total_categories },
        ].map((card, idx) => (
          <div
            key={idx}
            className="card"
            style={cardStyle}
            onMouseEnter={(e) => Object.assign(e.currentTarget.style, cardHoverStyle)}
            onMouseLeave={(e) =>
              Object.assign(e.currentTarget.style, cardStyle)
            }
          >
            <h3>{card.title}</h3>
            <p>{card.value ? card.value.toFixed?.(2) || card.value : "-"}</p>
          </div>
        ))}
      </section>

      {/* ===== BAR CHART ===== */}
      <section className="chart">
        <h2>📊 Overall Sentiment by Product Category</h2>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={sentimentData}>
            <defs>
              <linearGradient id="sentimentGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#4f46e5" stopOpacity={0.9} />
                <stop offset="100%" stopColor="#a855f7" stopOpacity={0.9} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
            <XAxis dataKey="Category" stroke={textColor} />
            <YAxis stroke={textColor} />
            <Tooltip contentStyle={tooltipStyle} />
            <Legend wrapperStyle={{ color: textColor }} />
            <Bar dataKey="overall_sentiment" fill="url(#sentimentGradient)" radius={[10, 10, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </section>

      {/* ===== STACKED BAR CHART ===== */}
      <section className="chart">
        <h2>🟩 Positive vs 🟥 Negative Reviews</h2>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={sentimentData}>
            <defs>
              <linearGradient id="positiveGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22c55e" stopOpacity={0.9} />
                <stop offset="100%" stopColor="#16a34a" stopOpacity={0.9} />
              </linearGradient>
              <linearGradient id="negativeGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ef4444" stopOpacity={0.9} />
                <stop offset="100%" stopColor="#b91c1c" stopOpacity={0.9} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
            <XAxis dataKey="Category" stroke={textColor} />
            <YAxis stroke={textColor} />
            <Tooltip contentStyle={tooltipStyle} />
            <Legend wrapperStyle={{ color: textColor }} />
            <Bar dataKey="positive" stackId="a" fill="url(#positiveGradient)" />
            <Bar dataKey="negative" stackId="a" fill="url(#negativeGradient)" />
          </BarChart>
        </ResponsiveContainer>
      </section>

      {/* ===== PIE CHART ===== */}
      <section className="chart">
        <h2>🧁 Overall Sentiment Distribution</h2>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
              outerRadius={120}
              dataKey="value"
            >
              {pieData.map((entry, index) => (
                <Cell key={index} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            {/* ✅ Pie Tooltip fixed */}
            <Tooltip contentStyle={pieTooltipStyle} />
            <Legend wrapperStyle={{ color: textColor }} />
          </PieChart>
        </ResponsiveContainer>
      </section>

      {/* ===== INSIGHTS ===== */}
      <section className="insights">
        <h2>💡 Insights for Product Improvement</h2>
        <ul>
          <li>🟠 Focus on products with high negative sentiment for improvement.</li>
          <li>🟢 Highlight high-positive sentiment items in campaigns.</li>
          <li>📈 Analyze net sentiment over time to monitor satisfaction trends.</li>
        </ul>
      </section>

      {/* ===== FOOTER ===== */}
      <footer>
        © {new Date().getFullYear()} E-Commerce Sentiment Dashboard
        <div className="creators">
          Created by <strong>Dhvaj A. Patel</strong> & <strong>Tanish More</strong>
        </div>
      </footer>
    </div>
  );
}

export default App;
