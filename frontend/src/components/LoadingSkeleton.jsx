import styles from "./LoadingSkeleton.module.css";

function LoadingSkeleton({ 
  type = "card", 
  lines = 3, 
  circle = false,
  className = "" 
}) {
  if (type === "stat-card") {
    return (
      <div className={`${styles.statCard} ${className}`} role="status" aria-label="Loading">
        <div className={styles.statTop}>
          <div className={styles.skeletonText} style={{ width: "80px", height: "12px" }} />
          <div className={styles.skeletonCircle} />
        </div>
        <div className={styles.skeletonTextLarge} style={{ width: "120px", height: "24px" }} />
        <div className={styles.skeletonTextSmall} style={{ width: "100px", height: "14px" }} />
      </div>
    );
  }

  if (type === "table-row") {
    return (
      <tr className={styles.tableRowSkeleton} role="status" aria-label="Loading row">
        <td>
          <div className={styles.skeletonText} style={{ width: "120px", height: "14px" }} />
        </td>
        <td>
          <div className={styles.skeletonText} style={{ width: "80px", height: "14px" }} />
        </td>
        <td>
          <div className={styles.skeletonText} style={{ width: "60px", height: "14px" }} />
        </td>
        <td>
          <div className={styles.skeletonBadge} style={{ width: "70px", height: "20px" }} />
        </td>
        <td>
          <div className={styles.skeletonActions} />
        </td>
      </tr>
    );
  }

  if (type === "table-header") {
    return (
      <thead>
        <tr className={styles.tableHeaderSkeleton}>
          <th>
            <div className={styles.skeletonText} style={{ width: "100px", height: "12px" }} />
          </th>
          <th>
            <div className={styles.skeletonText} style={{ width: "60px", height: "12px" }} />
          </th>
          <th>
            <div className={styles.skeletonText} style={{ width: "70px", height: "12px" }} />
          </th>
          <th>
            <div className={styles.skeletonText} style={{ width: "70px", height: "12px" }} />
          </th>
          <th>
            <div className={styles.skeletonText} style={{ width: "50px", height: "12px" }} />
          </th>
        </tr>
      </thead>
    );
  }

  if (type === "chart") {
    // Pre-calculate heights to avoid Math.random during render
    const chartHeights = [70, 45, 85, 55, 65];
    
    return (
      <div className={styles.chartSkeleton} role="status" aria-label="Loading chart">
        <div className={styles.chartPlaceholder} />
        <div className={styles.chartBars}>
          {[...Array(5)].map((_, i) => (
            <div 
              key={i} 
              className={styles.chartBar}
              style={{ 
                animationDelay: `${i * 100}ms`,
                height: `${chartHeights[i]}px`
              }}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={`${styles.card} ${className}`} role="status" aria-label="Loading">
      {circle && (
        <div className={styles.circleSkeleton}>
          <div className={styles.circleSkeletonInner} />
        </div>
      )}
      {Array.from({ length: lines }).map((_, i) => (
        <div 
          key={i} 
          className={styles.skeletonLine}
          style={{ 
            width: i === lines - 1 ? "80%" : "100%",
            animationDelay: `${i * 100}ms`
          }}
        />
      ))}
    </div>
  );
}

export default LoadingSkeleton;