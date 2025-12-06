// performanceMetrics.js
// Track and log performance metrics for blockchain operations

class PerformanceMetrics {
  constructor() {
    this.metrics = {
      gatewayRegistration: [],
      deviceRegistration: [],
      deviceAuthentication: [],
      ipfsStorage: [],
      ipfsRetrieval: [],
      userRegistration: [],
      userAuthentication: [],
    };
  }

  /**
   * Start timing an operation
   * @returns {number} Start timestamp
   */
  startTimer() {
    return Date.now();
  }

  /**
   * End timing and calculate duration
   * @param {number} startTime - Start timestamp from startTimer()
   * @returns {number} Duration in milliseconds
   */
  endTimer(startTime) {
    return Date.now() - startTime;
  }

  /**
   * Record a transaction metric
   * @param {string} operation - Type of operation
   * @param {Object} data - Metric data {duration, gasUsed, gasPrice, txHash}
   */
  record(operation, data) {
    const metric = {
      timestamp: new Date().toISOString(),
      duration: data.duration,
      gasUsed: data.gasUsed ? data.gasUsed.toString() : "N/A",
      gasPrice: data.gasPrice ? data.gasPrice.toString() : "N/A",
      txHash: data.txHash || "N/A",
      costWei:
        data.gasUsed && data.gasPrice
          ? (BigInt(data.gasUsed) * BigInt(data.gasPrice)).toString()
          : "N/A",
      costEth:
        data.gasUsed && data.gasPrice
          ? this.weiToEth(BigInt(data.gasUsed) * BigInt(data.gasPrice))
          : "N/A",
    };

    if (this.metrics[operation]) {
      this.metrics[operation].push(metric);
    }

    this.logMetric(operation, metric);
  }

  /**
   * Convert Wei to ETH
   * @param {BigInt} wei - Amount in Wei
   * @returns {string} Amount in ETH
   */
  weiToEth(wei) {
    return (Number(wei) / 1e18).toFixed(6);
  }

  /**
   * Log metric to console
   * @param {string} operation - Operation name
   * @param {Object} metric - Metric data
   */
  logMetric(operation, metric) {
    console.log("\n📊 Performance Metric:");
    console.log(`   Operation: ${operation}`);
    console.log(`   Duration: ${metric.duration}ms`);
    console.log(`   Gas Used: ${metric.gasUsed}`);
    console.log(`   Gas Price: ${metric.gasPrice} Wei`);
    console.log(`   Cost: ${metric.costEth} ETH`);
    console.log(`   TX Hash: ${metric.txHash}`);
  }

  /**
   * Get average metrics for an operation
   * @param {string} operation - Operation name
   * @returns {Object} Average metrics
   */
  getAverageMetrics(operation) {
    const records = this.metrics[operation];
    if (!records || records.length === 0) {
      return null;
    }

    const sum = records.reduce(
      (acc, record) => {
        return {
          duration: acc.duration + record.duration,
          gasUsed:
            acc.gasUsed +
            (record.gasUsed !== "N/A" ? BigInt(record.gasUsed) : 0n),
          count: acc.count + 1,
        };
      },
      { duration: 0, gasUsed: 0n, count: 0 }
    );

    return {
      operation,
      avgDuration: (sum.duration / sum.count).toFixed(2) + "ms",
      avgGasUsed: (sum.gasUsed / BigInt(sum.count)).toString(),
      totalTransactions: sum.count,
    };
  }

  /**
   * Get summary of all metrics
   * @returns {Object} Summary of all operations
   */
  getSummary() {
    const summary = {};
    for (const operation in this.metrics) {
      const avg = this.getAverageMetrics(operation);
      if (avg) {
        summary[operation] = avg;
      }
    }
    return summary;
  }

  /**
   * Print summary report
   */
  printSummary() {
    console.log("\n╔════════════════════════════════════════════════════════╗");
    console.log("║         PERFORMANCE METRICS SUMMARY REPORT            ║");
    console.log("╚════════════════════════════════════════════════════════╝\n");

    const summary = this.getSummary();

    if (Object.keys(summary).length === 0) {
      console.log("   No metrics recorded yet.\n");
      return;
    }

    for (const [operation, metrics] of Object.entries(summary)) {
      console.log(`📌 ${operation}:`);
      console.log(`   Average Duration: ${metrics.avgDuration}`);
      console.log(`   Average Gas Used: ${metrics.avgGasUsed}`);
      console.log(`   Total Transactions: ${metrics.totalTransactions}`);
      console.log("");
    }

    // Calculate total cost
    let totalGas = 0n;
    let totalTransactions = 0;

    for (const operation in this.metrics) {
      for (const record of this.metrics[operation]) {
        if (record.gasUsed !== "N/A") {
          totalGas += BigInt(record.gasUsed);
          totalTransactions++;
        }
      }
    }

    console.log("═════════════════════════════════════════════════════════");
    console.log(`   Total Gas Used: ${totalGas.toString()}`);
    console.log(`   Total Transactions: ${totalTransactions}`);
    console.log("═════════════════════════════════════════════════════════\n");
  }

  /**
   * Export metrics to JSON
   * @returns {string} JSON string of all metrics
   */
  exportJSON() {
    return JSON.stringify(this.metrics, null, 2);
  }

  /**
   * Reset all metrics
   */
  reset() {
    for (const operation in this.metrics) {
      this.metrics[operation] = [];
    }
    console.log("✅ All metrics have been reset.");
  }
}

// Singleton instance
const metricsInstance = new PerformanceMetrics();

module.exports = metricsInstance;
