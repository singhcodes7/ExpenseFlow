import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";

import styles from "./Expensechart.module.css";
import { formatINR } from "../../utils/currency";

const CATEGORY_COLORS = {
  Food: "#20C58A",
  Travel: "#5798F5",
  Education: "#A78BFA",
};

const FALLBACK_COLORS = ["#F59E0B", "#EC6B91", "#38BDF8", "#A3E635", "#F97316"];

function Expensechart({ expenses = [], includeCapital = false }) {
  // Filter out capital assets if toggle is off (default)
  const filteredExpenses = includeCapital 
    ? expenses 
    : expenses.filter(expense => !expense.is_capital_expense);

  const categoryData = {};

  filteredExpenses.forEach((expense) => {
    const category = expense.category;
    const amount = Number(expense.amount);

    categoryData[category] = (categoryData[category] || 0) + amount;
  });

  let data = Object.keys(categoryData).map((category) => ({
    name: category,
    value: categoryData[category],
  }));

  const total = data.reduce((sum, item) => sum + item.value, 0);

  // Group slices under 2% into "Other"
  const groupedData = [];
  let otherValue = 0;

  data.forEach(item => {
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

  // Format percentage with special handling for very small values
  const formatPercentage = (value, total) => {
    const percentage = (value / total) * 100;
    if (percentage < 0.1) return "<0.1%";
    if (percentage < 1) return percentage.toFixed(1);
    return percentage.toFixed(1);
  };

  return (
    <div className={styles.container}>
      {groupedData.length === 0 ? (
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>◔</div>

          <h3>No expenses yet</h3>

          <p>Add your first expense to see your spending breakdown here.</p>
        </div>
      ) : (
        <>
          <div className={styles.chartWrapper}>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={groupedData}
                  cx="50%"
                  cy="50%"
                  innerRadius={75}
                  outerRadius={105}
                  paddingAngle={4}
                  cornerRadius={5}
                  dataKey="value"
                  stroke="none"
                >
                  {groupedData.map((entry, index) => (
                    <Cell key={entry.name} fill={colorFor(entry.name, index)} />
                  ))}
                </Pie>

                <Tooltip
                  formatter={(value) => [formatINR(value), "Amount"]}
                  contentStyle={{
                    background: "var(--surface)",
                    border: "1px solid var(--border)",
                    borderRadius: "12px",
                    padding: "10px 13px",
                    color: "var(--text)",
                    boxShadow: "0 8px 24px rgba(0,0,0,.12)",
                  }}
                />
              </PieChart>

              {/* Legend with percentages */}
              <div className={styles.chartLegend}>
                {groupedData.map((item, index) => {
                  const percentage = formatPercentage(item.value, total);
                  return (
                    <div
                      key={item.name}
                      className={styles.legendItem}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        cursor: 'pointer'
                      }}
                    >
                      <span
                        className={styles.legendDot}
                        style={{
                          background: colorFor(item.name, index),
                        }}
                      />
                      <span>{item.name}</span>
                      <span style={{ fontWeight: 500 }}>{percentage}</span>
                    </div>
                  );
                })}
              </div>
            </ResponsiveContainer>

            <div className={styles.chartCenter}>
              <span>Total spent</span>
              <strong>{formatINR(total)}</strong>
            </div>
          </div>

          <div className={styles.categoryBreakdown}>
            {groupedData.map((item, index) => {
              const percentage = formatPercentage(item.value, total);

              return (
                <div className={styles.categoryItem} key={item.name}>
                  <div className={styles.categoryInfo}>
                    <span
                      className={styles.categoryDot}
                      style={{
                        background: colorFor(item.name, index),
                      }}
                    />

                    <span className={styles.categoryName}>{item.name}</span>

                    <strong>{percentage}</strong>
                  </div>

                  <div className={styles.progressTrack}>
                    <div
                      className={styles.progressFill}
                      style={{
                        width: `${Math.min(percentage === "<0.1%" ? 0.1 : parseFloat(percentage), 100)}%`,
                        background: colorFor(item.name, index),
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {!includeCapital && filteredExpenses.length < expenses.length && (
            <div style={{ textAlign: "center", marginTop: "16px", padding: "12px", backgroundColor: "var(--surface-muted)", borderRadius: "8px" }}>
              <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", margin: 0 }}>
                Showing only operating expenses (excluding capital assets)
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Expensechart;