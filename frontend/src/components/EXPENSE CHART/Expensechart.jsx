import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";
import { PieChart as PieIcon } from "lucide-react";

import styles from "./Expensechart.module.css";
import { formatINR, isCapitalExpense } from "../../utils/currency";

const CATEGORY_COLORS = {
  Food: "#14917c",
  Travel: "#3e7cc0",
  Education: "#e0a325",
};

const FALLBACK_COLORS = ["#b2557f", "#7a9a3a", "#8a94a6", "#2fb3c9", "#c9772f"];

const formatPercentage = (value, total) => {
  if (!total) return "0%";
  const percentage = (value / total) * 100;
  if (percentage < 0.1) return "<0.1%";
  return `${percentage.toFixed(1)}%`;
};

function Expensechart({ expenses = [], includeCapital = false }) {
  const filteredExpenses = includeCapital
    ? expenses
    : expenses.filter((expense) => !isCapitalExpense(expense));

  const categoryData = {};
  filteredExpenses.forEach((expense) => {
    const category = expense.category;
    categoryData[category] = (categoryData[category] || 0) + Number(expense.amount);
  });

  const data = Object.keys(categoryData)
    .map((category) => ({ name: category, value: categoryData[category] }))
    .sort((a, b) => b.value - a.value);

  const total = data.reduce((sum, item) => sum + item.value, 0);

  const groupedData = [];
  let otherValue = 0;
  data.forEach((item) => {
    const percentage = (item.value / total) * 100;
    if (percentage < 2 && data.length > 3) {
      otherValue += item.value;
    } else {
      groupedData.push(item);
    }
  });
  if (otherValue > 0) {
    groupedData.push({ name: "Other", value: otherValue });
  }

  const colorFor = (name, index) =>
    CATEGORY_COLORS[name] || FALLBACK_COLORS[index % FALLBACK_COLORS.length];

  const hiddenCapitalCount = expenses.length - filteredExpenses.length;

  if (groupedData.length === 0) {
    return (
      <div className={styles.empty}>
        <span className={styles.emptyIcon} aria-hidden="true">
          <PieIcon size={22} />
        </span>
        <h3>Nothing to chart yet</h3>
        <p>
          {hiddenCapitalCount > 0
            ? "Only capital assets match. Turn on “Include capital assets” to see them."
            : "Add your first expense to see where your money goes."}
        </p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.chartWrapper}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={groupedData}
              cx="50%"
              cy="50%"
              innerRadius="68%"
              outerRadius="96%"
              paddingAngle={2}
              cornerRadius={6}
              dataKey="value"
              stroke="none"
              isAnimationActive={!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches}
            >
              {groupedData.map((entry, index) => (
                <Cell key={entry.name} fill={colorFor(entry.name, index)} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value, name) => [formatINR(value), name]}
              contentStyle={{
                background: "var(--surface)",
                border: "1px solid var(--border)",
                borderRadius: "12px",
                padding: "8px 12px",
                color: "var(--text)",
                boxShadow: "var(--shadow-md)",
              }}
              itemStyle={{ color: "var(--text)" }}
            />
          </PieChart>
        </ResponsiveContainer>

        <div className={styles.chartCenter} aria-hidden="true">
          <span>{includeCapital ? "Total spent" : "Operating spend"}</span>
          <strong>{formatINR(total, { whole: true })}</strong>
        </div>
      </div>

      <ul className={styles.categoryBreakdown} aria-label="Spending by category">
        {groupedData.map((item, index) => {
          const percentage = formatPercentage(item.value, total);
          const width = Math.max((item.value / total) * 100, 0.5);
          return (
            <li className={styles.categoryItem} key={item.name}>
              <div className={styles.categoryInfo}>
                <span className={styles.categoryDot} style={{ background: colorFor(item.name, index) }} />
                <span className={styles.categoryName}>{item.name}</span>
                <span className={styles.categoryAmount}>{formatINR(item.value, { whole: true })}</span>
                <strong className={styles.categoryPct}>{percentage}</strong>
              </div>
              <div className={styles.progressTrack}>
                <div
                  className={styles.progressFill}
                  style={{ width: `${width}%`, background: colorFor(item.name, index) }}
                />
              </div>
            </li>
          );
        })}
      </ul>

      {!includeCapital && hiddenCapitalCount > 0 && (
        <p className={styles.note}>
          {hiddenCapitalCount} capital {hiddenCapitalCount === 1 ? "asset is" : "assets are"} hidden from this breakdown.
        </p>
      )}
    </div>
  );
}

export default Expensechart;
