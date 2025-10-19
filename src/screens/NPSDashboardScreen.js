/**
 * NPS Dashboard Screen
 * TASK-14.14 - Patient surveys Module
 *
 * Comprehensive NPS (Net Promoter Score) analytics dashboard
 * Features:
 * - Current NPS score with trend
 * - Promoters/Passives/Detractors breakdown
 * - Response timeline
 * - Follow-up management
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Dimensions,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');
const API_BASE_URL = 'http://localhost:3001/api';

const NPSDashboardScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [npsData, setNpsData] = useState(null);
  const [trend, setTrend] = useState([]);
  const [detractors, setDetractors] = useState([]);
  const [promoters, setPromoters] = useState([]);
  const [selectedTimeRange, setSelectedTimeRange] = useState('30');

  useEffect(() => {
    fetchNPSData();
  }, [selectedTimeRange]);

  const fetchNPSData = async () => {
    try {
      setLoading(true);

      // Calculate date range
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - parseInt(selectedTimeRange));

      const dateParams = `startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}`;

      // Fetch NPS score
      const scoreResponse = await fetch(
        `${API_BASE_URL}/patient-surveys/nps/score?${dateParams}`
      );
      const scoreData = await scoreResponse.json();

      // Fetch trend
      const trendResponse = await fetch(
        `${API_BASE_URL}/patient-surveys/nps/trend?${dateParams}&interval=week`
      );
      const trendData = await trendResponse.json();

      // Fetch detractors
      const detractorsResponse = await fetch(
        `${API_BASE_URL}/patient-surveys/nps/detractors?${dateParams}`
      );
      const detractorsData = await detractorsResponse.json();

      // Fetch promoters
      const promotersResponse = await fetch(
        `${API_BASE_URL}/patient-surveys/nps/promoters?${dateParams}`
      );
      const promotersData = await promotersResponse.json();

      if (scoreData.success) setNpsData(scoreData.data);
      if (trendData.success) setTrend(trendData.data);
      if (detractorsData.success) setDetractors(detractorsData.data);
      if (promotersData.success) setPromoters(promotersData.data);
    } catch (error) {
      console.error('Error fetching NPS data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchNPSData();
  };

  const getNPSColor = (score) => {
    if (score >= 50) return '#4CAF50'; // Excellent
    if (score >= 30) return '#8BC34A'; // Good
    if (score >= 0) return '#FF9800'; // Fair
    return '#F44336'; // Poor
  };

  const getNPSLabel = (score) => {
    if (score >= 50) return 'Excellent';
    if (score >= 30) return 'Good';
    if (score >= 0) return 'Fair';
    return 'Needs Improvement';
  };

  const renderNPSScoreCard = () => {
    if (!npsData) return null;

    const npsColor = getNPSColor(npsData.npsScore);
    const npsLabel = getNPSLabel(npsData.npsScore);

    return (
      <View style={styles.npsScoreCard}>
        <Text style={styles.cardTitle}>Net Promoter Score</Text>
        <View style={styles.npsScoreContainer}>
          <Text style={[styles.npsScore, { color: npsColor }]}>
            {npsData.npsScore}
          </Text>
          <Text style={[styles.npsLabel, { color: npsColor }]}>{npsLabel}</Text>
        </View>

        <View style={styles.npsBreakdown}>
          <View style={styles.breakdownItem}>
            <View style={[styles.breakdownBar, styles.promoterBar]}>
              <View
                style={[
                  styles.breakdownFill,
                  {
                    width: `${npsData.promoterPercentage}%`,
                    backgroundColor: '#4CAF50',
                  },
                ]}
              />
            </View>
            <View style={styles.breakdownInfo}>
              <Text style={styles.breakdownLabel}>
                Promoters (9-10)
              </Text>
              <Text style={styles.breakdownValue}>
                {npsData.promoters} ({npsData.promoterPercentage}%)
              </Text>
            </View>
          </View>

          <View style={styles.breakdownItem}>
            <View style={[styles.breakdownBar, styles.passiveBar]}>
              <View
                style={[
                  styles.breakdownFill,
                  {
                    width: `${npsData.passivePercentage}%`,
                    backgroundColor: '#FF9800',
                  },
                ]}
              />
            </View>
            <View style={styles.breakdownInfo}>
              <Text style={styles.breakdownLabel}>
                Passives (7-8)
              </Text>
              <Text style={styles.breakdownValue}>
                {npsData.passives} ({npsData.passivePercentage}%)
              </Text>
            </View>
          </View>

          <View style={styles.breakdownItem}>
            <View style={[styles.breakdownBar, styles.detractorBar]}>
              <View
                style={[
                  styles.breakdownFill,
                  {
                    width: `${npsData.detractorPercentage}%`,
                    backgroundColor: '#F44336',
                  },
                ]}
              />
            </View>
            <View style={styles.breakdownInfo}>
              <Text style={styles.breakdownLabel}>
                Detractors (0-6)
              </Text>
              <Text style={styles.breakdownValue}>
                {npsData.detractors} ({npsData.detractorPercentage}%)
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.totalResponses}>
          <Text style={styles.totalResponsesText}>
            Total Responses: {npsData.total}
          </Text>
        </View>
      </View>
    );
  };

  const renderTimeRangeSelector = () => (
    <View style={styles.timeRangeSelector}>
      {['7', '30', '90', '365'].map((days) => (
        <TouchableOpacity
          key={days}
          style={[
            styles.timeRangeButton,
            selectedTimeRange === days && styles.activeTimeRangeButton,
          ]}
          onPress={() => setSelectedTimeRange(days)}
        >
          <Text
            style={[
              styles.timeRangeButtonText,
              selectedTimeRange === days && styles.activeTimeRangeButtonText,
            ]}
          >
            {days === '365' ? '1Y' : `${days}D`}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderTrend = () => {
    if (trend.length === 0) return null;

    return (
      <View style={styles.trendCard}>
        <Text style={styles.cardTitle}>NPS Trend</Text>
        <View style={styles.trendChart}>
          {trend.map((point, index) => {
            const maxScore = Math.max(...trend.map((p) => Math.abs(p.npsScore)));
            const heightPercentage = (Math.abs(point.npsScore) / maxScore) * 100;

            return (
              <View key={index} style={styles.trendBar}>
                <View
                  style={[
                    styles.trendBarFill,
                    {
                      height: `${heightPercentage}%`,
                      backgroundColor: getNPSColor(point.npsScore),
                    },
                  ]}
                >
                  <Text style={styles.trendBarLabel}>{point.npsScore}</Text>
                </View>
                <Text style={styles.trendBarDate}>
                  {new Date(point.period).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                  })}
                </Text>
              </View>
            );
          })}
        </View>
      </View>
    );
  };

  const renderDetractorsList = () => {
    if (detractors.length === 0) return null;

    return (
      <View style={styles.listCard}>
        <View style={styles.listHeader}>
          <Text style={styles.cardTitle}>Recent Detractors</Text>
          <TouchableOpacity
            onPress={() =>
              navigation.navigate('NPSDetractors', { detractors })
            }
          >
            <Text style={styles.viewAllLink}>View All</Text>
          </TouchableOpacity>
        </View>
        {detractors.slice(0, 5).map((detractor, index) => (
          <View key={index} style={styles.listItem}>
            <View style={styles.listItemHeader}>
              <Text style={styles.listItemName}>
                {detractor.patientName || 'Anonymous'}
              </Text>
              <View style={[styles.scoreBadge, styles.detractorBadge]}>
                <Text style={styles.scoreBadgeText}>{detractor.score}</Text>
              </View>
            </View>
            {detractor.feedback?.reason && (
              <Text style={styles.listItemFeedback} numberOfLines={2}>
                {detractor.feedback.reason}
              </Text>
            )}
            <Text style={styles.listItemDate}>
              {new Date(detractor.submittedAt).toLocaleDateString()}
            </Text>
          </View>
        ))}
      </View>
    );
  };

  const renderPromotersList = () => {
    if (promoters.length === 0) return null;

    return (
      <View style={styles.listCard}>
        <View style={styles.listHeader}>
          <Text style={styles.cardTitle}>Recent Promoters</Text>
          <TouchableOpacity
            onPress={() =>
              navigation.navigate('NPSPromoters', { promoters })
            }
          >
            <Text style={styles.viewAllLink}>View All</Text>
          </TouchableOpacity>
        </View>
        {promoters.slice(0, 5).map((promoter, index) => (
          <View key={index} style={styles.listItem}>
            <View style={styles.listItemHeader}>
              <Text style={styles.listItemName}>
                {promoter.patientName || 'Anonymous'}
              </Text>
              <View style={[styles.scoreBadge, styles.promoterBadge]}>
                <Text style={styles.scoreBadgeText}>{promoter.score}</Text>
              </View>
            </View>
            {promoter.feedback?.positiveComments && (
              <Text style={styles.listItemFeedback} numberOfLines={2}>
                {promoter.feedback.positiveComments}
              </Text>
            )}
            <Text style={styles.listItemDate}>
              {new Date(promoter.submittedAt).toLocaleDateString()}
            </Text>
          </View>
        ))}
      </View>
    );
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#00C1CA" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>NPS Dashboard</Text>
        {renderTimeRangeSelector()}
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {renderNPSScoreCard()}
        {renderTrend()}
        {renderDetractorsList()}
        {renderPromotersList()}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  timeRangeSelector: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  timeRangeButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTimeRangeButton: {
    borderBottomColor: '#00C1CA',
  },
  timeRangeButtonText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  activeTimeRangeButtonText: {
    color: '#00C1CA',
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  npsScoreCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  npsScoreContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  npsScore: {
    fontSize: 64,
    fontWeight: 'bold',
  },
  npsLabel: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 8,
  },
  npsBreakdown: {
    marginBottom: 16,
  },
  breakdownItem: {
    marginBottom: 16,
  },
  breakdownBar: {
    height: 8,
    backgroundColor: '#F0F0F0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  breakdownFill: {
    height: '100%',
    borderRadius: 4,
  },
  breakdownInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  breakdownLabel: {
    fontSize: 14,
    color: '#666',
  },
  breakdownValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  totalResponses: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    alignItems: 'center',
  },
  totalResponsesText: {
    fontSize: 14,
    color: '#666',
  },
  trendCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  trendChart: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 200,
  },
  trendBar: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginHorizontal: 2,
  },
  trendBarFill: {
    width: '100%',
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    minHeight: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  trendBarLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  trendBarDate: {
    fontSize: 9,
    color: '#999',
    marginTop: 4,
    transform: [{ rotate: '-45deg' }],
  },
  listCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  viewAllLink: {
    fontSize: 14,
    color: '#00C1CA',
    fontWeight: '600',
  },
  listItem: {
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    paddingVertical: 12,
  },
  listItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  listItemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  scoreBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    minWidth: 40,
    alignItems: 'center',
  },
  promoterBadge: {
    backgroundColor: '#4CAF50',
  },
  detractorBadge: {
    backgroundColor: '#F44336',
  },
  scoreBadgeText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  listItemFeedback: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    lineHeight: 20,
  },
  listItemDate: {
    fontSize: 12,
    color: '#999',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
});

export default NPSDashboardScreen;
