import {
  Download,
  Pencil,
  Trash2,
  Repeat,
  CreditCard,
  Landmark,
  Receipt,
  AlertTriangle,
} from "lucide-react";
import styles from "./Expenselist.module.css";
import {
  formatINR,
  formatDate,
  isCapitalExpense,
  todayISO,
} from "../../utils/currency";

const CATEGORY_CLASS = {
  Food: "food",
  Travel: "travel",
  Education: "education",
};

function Expenselist({
  expenses = [],
  categories = [],
  confirmDeleteExpense,
  editingId,
  startEditing,
  saveExpense,
  editedName,
  setEditedName,
  editedAmount,
  setEditedAmount,
  editedCategory,
  setEditedCategory,
  editedDate,
  setEditedDate,
  expensesLoading,
  expensesError,
  onCancelEdit,
  showToast,
}) {
  const exportExpensesCSV = () => {
    if (expenses.length === 0) {
      showToast?.("No expenses to export.", "error");
      return;
    }

    const headers = ["Name", "Amount", "Category", "Date"];
    const rows = expenses.map((expense) => [
      expense.name ?? "",
      expense.amount ?? 0,
      expense.category ?? "General",
      expense.created_at
        ? new Date(expense.created_at).toISOString().slice(0, 10)
        : "",
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(","),
      )
      .join("\r\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `expenseflow-expenses-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast?.(
      `Exported ${expenses.length} ${expenses.length === 1 ? "expense" : "expenses"}.`,
    );
  };

  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <div>
          <h3 className={styles.title}>Expenses</h3>
          <p className={styles.subtitle}>
            {expenses.length} {expenses.length === 1 ? "entry" : "entries"}{" "}
            match your filters
          </p>
        </div>
        <button
          type="button"
          onClick={exportExpensesCSV}
          className={styles.exportButton}
        >
          <Download size={16} aria-hidden="true" />
          Export CSV
        </button>
      </div>

      {expensesLoading ? (
        <div
          className={styles.skeletonList}
          role="status"
          aria-label="Loading expenses"
        >
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className={styles.skeletonRow}>
              <span className={styles.skeletonDot} />
              <span className={styles.skeletonLine} />
              <span className={styles.skeletonShort} />
            </div>
          ))}
        </div>
      ) : expensesError ? (
        <div className={styles.empty} role="alert">
          <span
            className={`${styles.emptyIcon} ${styles.emptyIconDanger}`}
            aria-hidden="true"
          >
            <AlertTriangle size={20} />
          </span>
          <p>Couldn&apos;t load expenses</p>
          <span>{expensesError}</span>
        </div>
      ) : expenses.length === 0 ? (
        <div className={styles.empty}>
          <span className={styles.emptyIcon} aria-hidden="true">
            <Receipt size={20} />
          </span>
          <p>No expenses here</p>
          <span>
            Add an expense or loosen your filters to see transactions.
          </span>
        </div>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Description</th>
                <th scope="col">Date</th>
                <th scope="col">Category</th>
                <th scope="col" className={styles.alignRight}>
                  Amount
                </th>
                <th scope="col" className={styles.alignRight}>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>

            <tbody>
              {expenses.map((expense) => {
                const isEditing = editingId === expense.id;
                const capital = isCapitalExpense(expense);

                return (
                  <tr
                    key={expense.id}
                    className={`${styles.tableRow} ${isEditing ? styles.editingRow : ""}`}
                  >
                    <td className={styles.nameTd} data-label="Description">
                      {isEditing ? (
                        <input
                          className={styles.editInput}
                          value={editedName}
                          onChange={(e) => setEditedName(e.target.value)}
                          aria-label="Expense name"
                        />
                      ) : (
                        <div className={styles.nameCell}>
                          <span
                            className={`${styles.transactionIcon} ${capital ? styles.iconCapital : ""}`}
                            aria-hidden="true"
                          >
                            {capital ? (
                              <Landmark size={16} />
                            ) : (
                              expense.name?.charAt(0)?.toUpperCase() || "E"
                            )}
                          </span>
                          <div className={styles.nameStack}>
                            <span className={styles.expenseName}>
                              {expense.name}
                            </span>
                            <span className={styles.tags}>
                              {capital && (
                                <span
                                  className={`${styles.statusTag} ${styles.statusTagCapital}`}
                                  title="Excluded from monthly limit"
                                >
                                  Capital asset
                                </span>
                              )}
                              {expense.is_recurring && (
                                <span className={styles.statusTag}>
                                  <Repeat size={12} aria-hidden="true" />
                                  {expense.recurrence_interval || "recurring"}
                                </span>
                              )}
                              {expense.payment_mode && (
                                <span className={styles.statusTag}>
                                  <CreditCard size={12} aria-hidden="true" />
                                  {expense.payment_mode}
                                </span>
                              )}
                            </span>
                          </div>
                        </div>
                      )}
                    </td>

                    <td className={styles.dateCell} data-label="Date">
                      {isEditing ? (
                        <input
                          className={styles.editInput}
                          type="date"
                          value={editedDate}
                          max={todayISO()}
                          onChange={(e) => setEditedDate(e.target.value)}
                          aria-label="Expense date"
                        />
                      ) : (
                        formatDate(expense.created_at)
                      )}
                    </td>

                    <td data-label="Category">
                      {isEditing ? (
                        <select
                          className={styles.editInput}
                          value={editedCategory}
                          onChange={(e) => setEditedCategory(e.target.value)}
                          aria-label="Expense category"
                        >
                          {categories.map((item) => {
                            const value =
                              typeof item === "string" ? item : item.name;
                            return (
                              <option key={value} value={value}>
                                {value}
                              </option>
                            );
                          })}
                        </select>
                      ) : (
                        <span
                          className={`${styles.badge} ${styles[CATEGORY_CLASS[expense.category]] || styles.other}`}
                        >
                          {expense.category}
                        </span>
                      )}
                    </td>

                    <td className={styles.amountCell} data-label="Amount">
                      {isEditing ? (
                        <input
                          className={styles.editInput}
                          type="number"
                          inputMode="decimal"
                          min="0.01"
                          step="0.01"
                          value={editedAmount}
                          onChange={(e) => setEditedAmount(e.target.value)}
                          aria-label="Expense amount"
                        />
                      ) : (
                        <span className={styles.amountOut}>
                          −{formatINR(expense.amount)}
                        </span>
                      )}
                    </td>

                    <td className={styles.actions}>
                      {isEditing ? (
                        <div className={styles.editActions}>
                          <button
                            type="button"
                            className={styles.cancelButton}
                            onClick={onCancelEdit}
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            className={styles.saveButton}
                            onClick={() => saveExpense(expense.id)}
                          >
                            Save
                          </button>
                        </div>
                      ) : (
                        <div className={styles.actionGroup}>
                          <button
                            type="button"
                            className={styles.iconButton}
                            onClick={() => startEditing(expense)}
                            aria-label={`Edit ${expense.name}`}
                            title="Edit"
                          >
                            <Pencil size={16} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className={`${styles.iconButton} ${styles.iconButtonDanger}`}
                            onClick={() =>
                              confirmDeleteExpense?.(expense.id, expense.name)
                            }
                            aria-label={`Delete ${expense.name}`}
                            title="Delete"
                          >
                            <Trash2 size={16} aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Expenselist;
