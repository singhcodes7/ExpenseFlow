import { Pencil, Trash2, Wallet, AlertTriangle } from "lucide-react";
import styles from "../EXPENSE LIST/Expenselist.module.css";
import { formatINR, formatDate, todayISO } from "../../utils/currency";

function IncomeList({
  income = [],
  categories = [],
  confirmDeleteIncome,
  editingId,
  startEditing,
  saveIncome,
  editedName,
  setEditedName,
  editedAmount,
  setEditedAmount,
  editedCategory,
  setEditedCategory,
  incomeLoading,
  incomeError,
  onCancelEdit,
  editedDate,
  setEditedDate,
}) {
  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <div>
          <h3 className={styles.title}>Income entries</h3>
          <p className={styles.subtitle}>
            {income.length} {income.length === 1 ? "entry" : "entries"} recorded
          </p>
        </div>
      </div>

      {incomeLoading ? (
        <div
          className={styles.skeletonList}
          role="status"
          aria-label="Loading income"
        >
          {[0, 1, 2].map((i) => (
            <div key={i} className={styles.skeletonRow}>
              <span className={styles.skeletonDot} />
              <span className={styles.skeletonLine} />
              <span className={styles.skeletonShort} />
            </div>
          ))}
        </div>
      ) : incomeError ? (
        <div className={styles.empty} role="alert">
          <span
            className={`${styles.emptyIcon} ${styles.emptyIconDanger}`}
            aria-hidden="true"
          >
            <AlertTriangle size={20} />
          </span>
          <p>Couldn&apos;t load income</p>
          <span>{incomeError}</span>
        </div>
      ) : income.length === 0 ? (
        <div className={styles.empty}>
          <span className={styles.emptyIcon} aria-hidden="true">
            <Wallet size={20} />
          </span>
          <p>No income yet</p>
          <span>
            Add your salary or other earnings to see your full picture.
          </span>
        </div>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Source</th>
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
              {income.map((item) => {
                const isEditing = editingId === item.id;

                return (
                  <tr
                    key={item.id}
                    className={`${styles.tableRow} ${isEditing ? styles.editingRow : ""}`}
                  >
                    <td className={styles.nameTd} data-label="Source">
                      {isEditing ? (
                        <input
                          className={styles.editInput}
                          value={editedName}
                          onChange={(e) => setEditedName(e.target.value)}
                          aria-label="Income name"
                        />
                      ) : (
                        <div className={styles.nameCell}>
                          <span
                            className={`${styles.transactionIcon} ${styles.iconIncome}`}
                            aria-hidden="true"
                          >
                            {item.name?.charAt(0)?.toUpperCase() || "I"}
                          </span>
                          <div className={styles.nameStack}>
                            <span className={styles.expenseName}>
                              {item.name}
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
                          aria-label="Income date"
                        />
                      ) : (
                        formatDate(item.created_at)
                      )}
                    </td>

                    <td data-label="Category">
                      {isEditing ? (
                        <select
                          className={styles.editInput}
                          value={editedCategory}
                          onChange={(e) => setEditedCategory(e.target.value)}
                          aria-label="Income category"
                        >
                          {categories.map((category) => {
                            const value =
                              typeof category === "string"
                                ? category
                                : category.name;
                            return (
                              <option key={value} value={value}>
                                {value}
                              </option>
                            );
                          })}
                        </select>
                      ) : (
                        <span className={`${styles.badge} ${styles.other}`}>
                          {item.category}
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
                          aria-label="Income amount"
                        />
                      ) : (
                        <span className={styles.amountIn}>
                          +{formatINR(item.amount)}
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
                            onClick={() => saveIncome(item.id)}
                          >
                            Save
                          </button>
                        </div>
                      ) : (
                        <div className={styles.actionGroup}>
                          <button
                            type="button"
                            className={styles.iconButton}
                            onClick={() => startEditing(item)}
                            aria-label={`Edit ${item.name}`}
                            title="Edit"
                          >
                            <Pencil size={16} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className={`${styles.iconButton} ${styles.iconButtonDanger}`}
                            onClick={() =>
                              confirmDeleteIncome?.(item.id, item.name)
                            }
                            aria-label={`Delete ${item.name}`}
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

export default IncomeList;
