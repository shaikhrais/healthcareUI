import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  TextInput,
} from 'react-native';
import JaneLayout from '../components/JaneLayout';
import { LineChart, BarChart, PieChart, DonutChart } from '../components/charts';

const JANE_CYAN = '#00C1CA';
const API_BASE_URL = 'http://localhost:3001/api';

export default function InventoryTurnoverScreen() {
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('dashboard'); // dashboard, item, comparison
  const [dashboardData, setDashboardData] = useState(null);
  const [items, setItems] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [turnoverData, setTurnoverData] = useState(null);
  const [trendsData, setTrendsData] = useState(null);
  const [comparisonData, setComparisonData] = useState(null);
  const [alerts, setAlerts] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateRange, setDateRange] = useState({
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    fetchDashboard();
    fetchItems();
    fetchAlerts();
  }, []);

  useEffect(() => {
    if (selectedItem && view === 'item') {
      fetchItemTurnover();
      fetchItemTrends();
    }
  }, [selectedItem, dateRange, view]);

  useEffect(() => {
    if (view === 'comparison') {
      fetchComparison();
    }
  }, [view, dateRange]);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const token = 'dummy-token';
      const response = await fetch(`${API_BASE_URL}/inventory/turnover/dashboard`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (data.success) {
        setDashboardData(data.dashboard);
      }
    } catch (error) {
      console.error('Error fetching dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchItems = async () => {
    try {
      const token = 'dummy-token';
      const response = await fetch(`${API_BASE_URL}/inventory/items?active=true`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (data.success) {
        setItems(data.data);
      }
    } catch (error) {
      console.error('Error fetching items:', error);
    }
  };

  const fetchAlerts = async () => {
    try {
      const token = 'dummy-token';
      const response = await fetch(`${API_BASE_URL}/inventory/alerts`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (data.success) {
        setAlerts(data);
      }
    } catch (error) {
      console.error('Error fetching alerts:', error);
    }
  };

  const fetchItemTurnover = async () => {
    try {
      setLoading(true);
      const token = 'dummy-token';
      const response = await fetch(`${API_BASE_URL}/inventory/turnover/generate`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          itemId: selectedItem._id,
          periodStart: dateRange.start,
          periodEnd: dateRange.end,
          periodType: 'custom',
        }),
      });
      const data = await response.json();
      if (data.success) {
        setTurnoverData(data.data);
      }
    } catch (error) {
      console.error('Error fetching turnover:', error);
      Alert.alert('Error', 'Failed to generate turnover analysis');
    } finally {
      setLoading(false);
    }
  };

  const fetchItemTrends = async () => {
    try {
      const token = 'dummy-token';
      const response = await fetch(
        `${API_BASE_URL}/inventory/turnover/trends?itemId=${selectedItem._id}&periodType=monthly`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const data = await response.json();
      if (data.success) {
        setTrendsData(data.trends);
      }
    } catch (error) {
      console.error('Error fetching trends:', error);
    }
  };

  const fetchComparison = async () => {
    try {
      setLoading(true);
      const token = 'dummy-token';
      const response = await fetch(
        `${API_BASE_URL}/inventory/turnover/comparison?periodStart=${dateRange.start}&periodEnd=${dateRange.end}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const data = await response.json();
      if (data.success) {
        setComparisonData(data);
      }
    } catch (error) {
      console.error('Error fetching comparison:', error);
      Alert.alert('Error', 'Failed to load comparison data');
    } finally {
      setLoading(false);
    }
  };

  const renderLeftSidebar = () => {
    const filteredItems = items.filter((item) =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
      <View style={styles.sidebar}>
        <View style={styles.sidebarHeader}>
          <Text style={styles.sidebarTitle}>Inventory Items</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search items..."
            value={searchTerm}
            onChangeText={setSearchTerm}
          />
        </View>

        <View style={styles.viewTabs}>
          <TouchableOpacity
            style={[styles.viewTab, view === 'dashboard' && styles.viewTabActive]}
            onPress={() => setView('dashboard')}
          >
            <Text style={[styles.viewTabText, view === 'dashboard' && styles.viewTabTextActive]}>
              Dashboard
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.viewTab, view === 'comparison' && styles.viewTabActive]}
            onPress={() => setView('comparison')}
          >
            <Text style={[styles.viewTabText, view === 'comparison' && styles.viewTabTextActive]}>
              Compare All
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.itemList}>
          {filteredItems.map((item) => (
            <TouchableOpacity
              key={item._id}
              style={[styles.itemCard, selectedItem?._id === item._id && styles.itemCardActive]}
              onPress={() => {
                setSelectedItem(item);
                setView('item');
              }}
            >
              <View style={styles.itemHeader}>
                <Text style={styles.itemName}>{item.name}</Text>
                {item.currentStock <= item.reorderPoint && (
                  <View style={styles.lowStockBadge}>
                    <Text style={styles.lowStockText}>Low</Text>
                  </View>
                )}
              </View>
              <Text style={styles.itemSku}>{item.sku || 'No SKU'}</Text>
              <Text style={styles.itemCategory}>{item.category}</Text>
              <View style={styles.itemStock}>
                <Text style={styles.itemStockLabel}>Stock:</Text>
                <Text style={styles.itemStockValue}>{item.currentStock} {item.unit}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    );
  };

  const renderDashboard = () => {
    if (!dashboardData) return null;

    const { overview, stockByCategory } = dashboardData;

    return (
      <ScrollView style={styles.content}>
        <View style={styles.contentHeader}>
          <Text style={styles.contentTitle}>Inventory Dashboard</Text>
          <Text style={styles.contentSubtitle}>Overview of inventory performance</Text>
        </View>

        {/* Overview Cards */}
        <View style={styles.metricsGrid}>
          <View style={styles.metricCard}>
            <Text style={styles.metricIcon}>📦</Text>
            <Text style={styles.metricLabel}>Total Items</Text>
            <Text style={styles.metricValue}>{overview.totalItems}</Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricIcon}>💰</Text>
            <Text style={styles.metricLabel}>Stock Value</Text>
            <Text style={styles.metricValue}>${overview.totalStockValue.toFixed(0)}</Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricIcon}>⚠️</Text>
            <Text style={styles.metricLabel}>Low Stock</Text>
            <Text style={styles.metricValue}>{overview.lowStockItems}</Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricIcon}>🔔</Text>
            <Text style={styles.metricLabel}>Needs Reorder</Text>
            <Text style={styles.metricValue}>{overview.itemsNeedingReorder}</Text>
          </View>
        </View>

        {/* Stock by Category */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Stock by Category</Text>
          <View style={styles.categoryList}>
            {stockByCategory.map((cat, idx) => (
              <View key={idx} style={styles.categoryItem}>
                <View style={styles.categoryInfo}>
                  <Text style={styles.categoryName}>{cat._id}</Text>
                  <Text style={styles.categoryStats}>
                    {cat.itemCount} items • {cat.totalStock} units
                  </Text>
                </View>
                <Text style={styles.categoryValue}>${cat.totalValue.toFixed(0)}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Alerts Summary */}
        {alerts && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Inventory Alerts</Text>
            <View style={styles.alertsGrid}>
              {alerts.summary.lowStockCount > 0 && (
                <View style={[styles.alertCard, { borderLeftColor: '#ffc107' }]}>
                  <Text style={styles.alertTitle}>Low Stock</Text>
                  <Text style={styles.alertCount}>{alerts.summary.lowStockCount}</Text>
                </View>
              )}
              {alerts.summary.outOfStockCount > 0 && (
                <View style={[styles.alertCard, { borderLeftColor: '#dc3545' }]}>
                  <Text style={styles.alertTitle}>Out of Stock</Text>
                  <Text style={styles.alertCount}>{alerts.summary.outOfStockCount}</Text>
                </View>
              )}
              {alerts.summary.reorderNeededCount > 0 && (
                <View style={[styles.alertCard, { borderLeftColor: '#00C1CA' }]}>
                  <Text style={styles.alertTitle}>Reorder Needed</Text>
                  <Text style={styles.alertCount}>{alerts.summary.reorderNeededCount}</Text>
                </View>
              )}
              {alerts.summary.nearExpiryCount > 0 && (
                <View style={[styles.alertCard, { borderLeftColor: '#ff6b6b' }]}>
                  <Text style={styles.alertTitle}>Near Expiry</Text>
                  <Text style={styles.alertCount}>{alerts.summary.nearExpiryCount}</Text>
                </View>
              )}
            </View>
          </View>
        )}
      </ScrollView>
    );
  };

  const renderItemAnalysis = () => {
    if (!turnoverData) return null;

    const { stockLevels, movement, financialMetrics, turnoverMetrics, performance, insights } =
      turnoverData;

    return (
      <ScrollView style={styles.content}>
        <View style={styles.contentHeader}>
          <View>
            <Text style={styles.contentTitle}>{selectedItem.name} Analysis</Text>
            <Text style={styles.contentSubtitle}>
              {dateRange.start} to {dateRange.end}
            </Text>
          </View>
          <TouchableOpacity style={styles.refreshButton} onPress={fetchItemTurnover}>
            <Text style={styles.refreshButtonText}>🔄 Refresh</Text>
          </TouchableOpacity>
        </View>

        {/* Key Metrics */}
        <View style={styles.metricsGrid}>
          <View style={styles.metricCard}>
            <Text style={styles.metricIcon}>🔄</Text>
            <Text style={styles.metricLabel}>Turnover Ratio</Text>
            <Text style={styles.metricValue}>
              {turnoverMetrics.inventoryTurnoverRatio.toFixed(2)}
            </Text>
            <Text style={styles.metricChange}>
              {turnoverMetrics.averageDaysToSell.toFixed(0)} days to sell
            </Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricIcon}>💵</Text>
            <Text style={styles.metricLabel}>Revenue</Text>
            <Text style={styles.metricValue}>${financialMetrics.totalRevenue.toFixed(0)}</Text>
            <Text style={styles.metricChange}>
              {financialMetrics.grossMargin.toFixed(1)}% margin
            </Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricIcon}>📊</Text>
            <Text style={styles.metricLabel}>Total Sales</Text>
            <Text style={styles.metricValue}>{movement.totalSales}</Text>
            <Text style={styles.metricChange}>{movement.totalPurchases} purchased</Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricIcon}>📦</Text>
            <Text style={styles.metricLabel}>Avg Stock</Text>
            <Text style={styles.metricValue}>{stockLevels.averageStock.toFixed(0)}</Text>
            <Text style={styles.metricChange}>
              {stockLevels.closingStock} current
            </Text>
          </View>
        </View>

        {/* Performance Indicators */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Performance Indicators</Text>
          <View style={styles.performanceGrid}>
            <View
              style={[
                styles.performanceCard,
                performance.fastMoving && styles.performanceCardActive,
              ]}
            >
              <Text style={styles.performanceLabel}>Fast Moving</Text>
              <Text style={styles.performanceValue}>
                {performance.fastMoving ? '✓' : '✗'}
              </Text>
            </View>
            <View
              style={[
                styles.performanceCard,
                performance.slowMoving && styles.performanceCardWarning,
              ]}
            >
              <Text style={styles.performanceLabel}>Slow Moving</Text>
              <Text style={styles.performanceValue}>
                {performance.slowMoving ? '!' : '✓'}
              </Text>
            </View>
            <View
              style={[
                styles.performanceCard,
                performance.deadStock && styles.performanceCardDanger,
              ]}
            >
              <Text style={styles.performanceLabel}>Dead Stock</Text>
              <Text style={styles.performanceValue}>
                {performance.deadStock ? '⚠' : '✓'}
              </Text>
            </View>
            <View
              style={[
                styles.performanceCard,
                performance.excessStock && styles.performanceCardInfo,
              ]}
            >
              <Text style={styles.performanceLabel}>Excess Stock</Text>
              <Text style={styles.performanceValue}>
                {performance.excessStock ? '!' : '✓'}
              </Text>
            </View>
          </View>
        </View>

        {/* Insights & Recommendations */}
        {insights.alerts && insights.alerts.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Alerts & Recommendations</Text>
            {insights.alerts.map((alert, idx) => (
              <View
                key={idx}
                style={[
                  styles.insightCard,
                  alert.severity === 'critical' && styles.insightCardCritical,
                  alert.severity === 'high' && styles.insightCardHigh,
                  alert.severity === 'medium' && styles.insightCardMedium,
                ]}
              >
                <Text style={styles.insightType}>{alert.type.replace('_', ' ').toUpperCase()}</Text>
                <Text style={styles.insightMessage}>{alert.message}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Trends Chart */}
        {trendsData && trendsData.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Turnover Trends</Text>
            <View style={styles.trendsTable}>
              {trendsData.slice(0, 5).map((trend, idx) => (
                <View key={idx} style={styles.trendRow}>
                  <Text style={styles.trendPeriod}>{trend.period}</Text>
                  <Text style={styles.trendMetric}>Ratio: {trend.turnoverRatio.toFixed(2)}</Text>
                  <Text style={styles.trendMetric}>${trend.revenue.toFixed(0)}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    );
  };

  const renderComparison = () => {
    if (!comparisonData) return null;

    const { summary, data } = comparisonData;

    return (
      <ScrollView style={styles.content}>
        <View style={styles.contentHeader}>
          <View>
            <Text style={styles.contentTitle}>Inventory Comparison</Text>
            <Text style={styles.contentSubtitle}>
              {dateRange.start} to {dateRange.end}
            </Text>
          </View>
        </View>

        {/* Summary Cards */}
        <View style={styles.metricsGrid}>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Total Items</Text>
            <Text style={styles.metricValue}>{summary.totalItems}</Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Total Revenue</Text>
            <Text style={styles.metricValue}>${summary.totalRevenue.toFixed(0)}</Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Avg Turnover</Text>
            <Text style={styles.metricValue}>{summary.averageTurnoverRatio.toFixed(2)}</Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Fast Moving</Text>
            <Text style={styles.metricValue}>{summary.fastMovingItems}</Text>
          </View>
        </View>

        {/* Comparison Table */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Item Performance</Text>
          <View style={styles.comparisonTable}>
            <View style={styles.comparisonTableHeader}>
              <Text style={[styles.comparisonTableHeaderCell, { flex: 2 }]}>Item</Text>
              <Text style={styles.comparisonTableHeaderCell}>Turnover</Text>
              <Text style={styles.comparisonTableHeaderCell}>Revenue</Text>
              <Text style={styles.comparisonTableHeaderCell}>Status</Text>
            </View>
            {data.slice(0, 20).map((item, idx) => (
              <View key={idx} style={styles.comparisonTableRow}>
                <View style={{ flex: 2 }}>
                  <Text style={styles.comparisonItemName}>{item.itemName}</Text>
                  <Text style={styles.comparisonItemCategory}>{item.category}</Text>
                </View>
                <Text style={styles.comparisonTableCell}>{item.turnoverRatio.toFixed(2)}</Text>
                <Text style={styles.comparisonTableCell}>${item.revenue.toFixed(0)}</Text>
                <View style={styles.comparisonTableCell}>
                  {item.performance.fastMoving && (
                    <View style={[styles.statusBadge, { backgroundColor: '#28a745' }]}>
                      <Text style={styles.statusText}>Fast</Text>
                    </View>
                  )}
                  {item.performance.slowMoving && (
                    <View style={[styles.statusBadge, { backgroundColor: '#ffc107' }]}>
                      <Text style={styles.statusText}>Slow</Text>
                    </View>
                  )}
                  {item.performance.deadStock && (
                    <View style={[styles.statusBadge, { backgroundColor: '#dc3545' }]}>
                      <Text style={styles.statusText}>Dead</Text>
                    </View>
                  )}
                </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    );
  };

  const renderContent = () => {
    if (loading) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={JANE_CYAN} />
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      );
    }

    switch (view) {
      case 'dashboard':
        return renderDashboard();
      case 'item':
        return renderItemAnalysis();
      case 'comparison':
        return renderComparison();
      default:
        return renderDashboard();
    }
  };

  return (
    <JaneLayout
      currentPage="Inventory Turnover"
      showLeftSidebar={true}
      leftSidebarContent={renderLeftSidebar()}
    >
      {renderContent()}
    </JaneLayout>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    flex: 1,
    backgroundColor: 'white',
  },
  sidebarHeader: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  sidebarTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  searchInput: {
    backgroundColor: '#f5f5f5',
    padding: 10,
    borderRadius: 6,
    fontSize: 14,
  },
  viewTabs: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  viewTab: {
    flex: 1,
    padding: 12,
    alignItems: 'center',
  },
  viewTabActive: {
    borderBottomWidth: 2,
    borderBottomColor: JANE_CYAN,
  },
  viewTabText: {
    fontSize: 14,
    color: '#666',
  },
  viewTabTextActive: {
    color: JANE_CYAN,
    fontWeight: '600',
  },
  itemList: {
    flex: 1,
  },
  itemCard: {
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  itemCardActive: {
    backgroundColor: '#e8f8f9',
    borderLeftWidth: 3,
    borderLeftColor: JANE_CYAN,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  itemName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  lowStockBadge: {
    backgroundColor: '#ffc107',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  lowStockText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '600',
  },
  itemSku: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  itemCategory: {
    fontSize: 12,
    color: '#999',
    marginBottom: 6,
  },
  itemStock: {
    flexDirection: 'row',
  },
  itemStockLabel: {
    fontSize: 13,
    color: '#666',
    marginRight: 6,
  },
  itemStockValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
  },
  content: {
    flex: 1,
    backgroundColor: 'white',
  },
  contentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  contentTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  contentSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  refreshButton: {
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  refreshButtonText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
    gap: 16,
  },
  metricCard: {
    flex: 1,
    minWidth: 160,
    padding: 16,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  metricIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  metricLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  metricValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  metricChange: {
    fontSize: 13,
    color: '#666',
  },
  section: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  categoryList: {
    gap: 12,
  },
  categoryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f9f9f9',
    borderRadius: 6,
  },
  categoryInfo: {
    flex: 1,
  },
  categoryName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  categoryStats: {
    fontSize: 12,
    color: '#666',
  },
  categoryValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: JANE_CYAN,
  },
  alertsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  alertCard: {
    flex: 1,
    minWidth: 120,
    padding: 16,
    backgroundColor: '#f9f9f9',
    borderRadius: 6,
    borderLeftWidth: 4,
  },
  alertTitle: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  alertCount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  performanceGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  performanceCard: {
    flex: 1,
    minWidth: 100,
    padding: 16,
    backgroundColor: '#f9f9f9',
    borderRadius: 6,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e0e0e0',
  },
  performanceCardActive: {
    borderColor: '#28a745',
    backgroundColor: '#d4edda',
  },
  performanceCardWarning: {
    borderColor: '#ffc107',
    backgroundColor: '#fff3cd',
  },
  performanceCardDanger: {
    borderColor: '#dc3545',
    backgroundColor: '#f8d7da',
  },
  performanceCardInfo: {
    borderColor: '#00C1CA',
    backgroundColor: '#e8f8f9',
  },
  performanceLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
    textAlign: 'center',
  },
  performanceValue: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  insightCard: {
    padding: 12,
    marginBottom: 12,
    backgroundColor: '#f9f9f9',
    borderRadius: 6,
    borderLeftWidth: 4,
    borderLeftColor: '#00C1CA',
  },
  insightCardCritical: {
    borderLeftColor: '#dc3545',
    backgroundColor: '#f8d7da',
  },
  insightCardHigh: {
    borderLeftColor: '#ff6b6b',
  },
  insightCardMedium: {
    borderLeftColor: '#ffc107',
  },
  insightType: {
    fontSize: 11,
    fontWeight: '600',
    color: '#666',
    marginBottom: 4,
  },
  insightMessage: {
    fontSize: 14,
    color: '#333',
  },
  trendsTable: {
    gap: 8,
  },
  trendRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 12,
    backgroundColor: '#f9f9f9',
    borderRadius: 6,
  },
  trendPeriod: {
    flex: 2,
    fontSize: 13,
    color: '#333',
  },
  trendMetric: {
    flex: 1,
    fontSize: 13,
    color: '#666',
    textAlign: 'right',
  },
  comparisonTable: {
    gap: 8,
  },
  comparisonTableHeader: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: '#e0e0e0',
  },
  comparisonTableHeaderCell: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    textTransform: 'uppercase',
  },
  comparisonTableRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    alignItems: 'center',
  },
  comparisonTableCell: {
    flex: 1,
    fontSize: 14,
    color: '#333',
  },
  comparisonItemName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  comparisonItemCategory: {
    fontSize: 12,
    color: '#666',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  statusText: {
    color: 'white',
    fontSize: 11,
    fontWeight: '600',
  },
});
