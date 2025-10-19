/**
 * Test Results Screen
 * View patient's lab results, imaging reports, and diagnostic test results
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Platform,
  Alert,
  ActivityIndicator,
  RefreshControl,
  Modal,
} from 'react-native';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import CoreLibrary from '../../core/registry';
import { ErrorManager } from '../../shared/ErrorManager';

const TestResultsScreen = ({ navigation, route }) => {
  const { patientId, testType } = route.params || {};

  const [testResults, setTestResults] = useState([]);
  const [filteredResults, setFilteredResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedResult, setSelectedResult] = useState(null);
  const [showResultModal, setShowResultModal] = useState(false);

  const scrollViewRef = useRef(null);

  useEffect(() => {
    loadTestResults();
  }, []);

  useEffect(() => {
    filterResults();
  }, [testResults, selectedCategory]);

  const loadTestResults = async () => {
    setIsLoading(true);
    try {
      const results = await CoreLibrary.getTestResults(patientId || 'current_patient');
      setTestResults(results);
    } catch (error) {
      ErrorManager.logError({
        component: 'TestResultsScreen',
        error: 'Failed to load test results',
        stack: error.stack
      });
      Alert.alert('Error', 'Failed to load test results. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadTestResults();
    setRefreshing(false);
  };

  const filterResults = () => {
    if (selectedCategory === 'all') {
      setFilteredResults(testResults);
    } else {
      const filtered = testResults.filter(result =>
        result.category.toLowerCase() === selectedCategory.toLowerCase()
      );
      setFilteredResults(filtered);
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'normal':
      case 'completed':
        return '#28A745';
      case 'abnormal':
      case 'critical':
        return '#DC3545';
      case 'pending':
        return '#FFC107';
      default:
        return '#6C757D';
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'normal':
      case 'completed':
        return 'check-circle';
      case 'abnormal':
      case 'critical':
        return 'warning';
      case 'pending':
        return 'schedule';
      default:
        return 'help';
    }
  };

  const handleResultPress = (result) => {
    setSelectedResult(result);
    setShowResultModal(true);
  };

  const handleDownloadResult = async (result) => {
    try {
      await CoreLibrary.downloadTestResult(result.id);
      Alert.alert('Success', 'Test result downloaded successfully');
    } catch (error) {
      ErrorManager.logError({
        component: 'TestResultsScreen',
        error: 'Failed to download test result',
        stack: error.stack
      });
      Alert.alert('Error', 'Failed to download test result. Please try again.');
    }
  };

  const handleShareResult = (result) => {
    // In a real app, this would open a share dialog
    Alert.alert('Share', 'Share functionality would be implemented here');
  };

  const renderCategoryTabs = () => {
    const categories = [
      { key: 'all', label: 'All Results', icon: 'list' },
      { key: 'lab', label: 'Lab Tests', icon: 'science' },
      { key: 'imaging', label: 'Imaging', icon: 'image' },
      { key: 'cardiac', label: 'Cardiac', icon: 'favorite' },
      { key: 'other', label: 'Other', icon: 'more-horiz' },
    ];

    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryTabs}
        contentContainerStyle={styles.categoryTabsContent}
      >
        {categories.map((category) => (
          <TouchableOpacity
            key={category.key}
            style={[
              styles.categoryTab,
              selectedCategory === category.key && styles.categoryTabActive
            ]}
            onPress={() => setSelectedCategory(category.key)}
          >
            <MaterialIcons
              name={category.icon}
              size={20}
              color={selectedCategory === category.key ? '#FFF' : '#666'}
            />
            <Text style={[
              styles.categoryTabText,
              selectedCategory === category.key && styles.categoryTabTextActive
            ]}>
              {category.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    );
  };

  const renderResultCard = ({ item: result }) => (
    <TouchableOpacity
      style={styles.resultCard}
      onPress={() => handleResultPress(result)}
    >
      <View style={styles.resultHeader}>
        <View style={styles.resultIcon}>
          <MaterialIcons
            name={getStatusIcon(result.status)}
            size={24}
            color={getStatusColor(result.status)}
          />
        </View>

        <View style={styles.resultInfo}>
          <Text style={styles.resultName}>{result.testName}</Text>
          <Text style={styles.resultCategory}>{result.category}</Text>
          <Text style={styles.resultDate}>
            {new Date(result.datePerformed).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric'
            })}
          </Text>
        </View>

        <View style={styles.resultStatus}>
          <View style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(result.status) }
          ]}>
            <Text style={styles.statusBadgeText}>{result.status}</Text>
          </View>
        </View>
      </View>

      <View style={styles.resultDetails}>
        <View style={styles.detailRow}>
          <MaterialIcons name="local-hospital" size={16} color="#666" />
          <Text style={styles.detailText}>{result.facilityName}</Text>
        </View>

        <View style={styles.detailRow}>
          <MaterialIcons name="person" size={16} color="#666" />
          <Text style={styles.detailText}>{result.providerName}</Text>
        </View>

        {result.keyFindings && (
          <View style={styles.detailRow}>
            <MaterialIcons name="description" size={16} color="#666" />
            <Text style={styles.detailText} numberOfLines={2}>
              {result.keyFindings}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.resultActions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => handleResultPress(result)}
        >
          <Text style={styles.actionButtonText}>View Details</Text>
          <MaterialIcons name="arrow-forward" size={16} color="#007AFF" />
        </TouchableOpacity>

        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.quickAction}
            onPress={() => handleDownloadResult(result)}
          >
            <MaterialIcons name="download" size={20} color="#007AFF" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickAction}
            onPress={() => handleShareResult(result)}
          >
            <MaterialIcons name="share" size={20} color="#007AFF" />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderResultModal = () => (
    <Modal
      visible={showResultModal}
      animationType="slide"
      onRequestClose={() => setShowResultModal(false)}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <TouchableOpacity
            onPress={() => setShowResultModal(false)}
            style={styles.closeButton}
          >
            <MaterialIcons name="close" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.modalTitle}>Test Result Details</Text>
          <View style={{ width: 40 }} />
        </View>

        {selectedResult && (
          <ScrollView style={styles.modalContent}>
            {/* Result Header */}
            <View style={styles.modalResultHeader}>
              <View style={styles.modalResultIcon}>
                <MaterialIcons
                  name={getStatusIcon(selectedResult.status)}
                  size={32}
                  color={getStatusColor(selectedResult.status)}
                />
              </View>
              <View style={styles.modalResultInfo}>
                <Text style={styles.modalResultName}>{selectedResult.testName}</Text>
                <Text style={styles.modalResultCategory}>{selectedResult.category}</Text>
                <Text style={styles.modalResultDate}>
                  Performed: {new Date(selectedResult.datePerformed).toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </Text>
              </View>
              <View style={[
                styles.modalStatusBadge,
                { backgroundColor: getStatusColor(selectedResult.status) }
              ]}>
                <Text style={styles.modalStatusText}>{selectedResult.status}</Text>
              </View>
            </View>

            {/* Test Details */}
            <View style={styles.modalSection}>
              <Text style={styles.modalSectionTitle}>Test Information</Text>

              <View style={styles.modalDetailRow}>
                <Text style={styles.modalDetailLabel}>Test Code:</Text>
                <Text style={styles.modalDetailValue}>{selectedResult.testCode}</Text>
              </View>

              <View style={styles.modalDetailRow}>
                <Text style={styles.modalDetailLabel}>Facility:</Text>
                <Text style={styles.modalDetailValue}>{selectedResult.facilityName}</Text>
              </View>

              <View style={styles.modalDetailRow}>
                <Text style={styles.modalDetailLabel}>Provider:</Text>
                <Text style={styles.modalDetailValue}>{selectedResult.providerName}</Text>
              </View>

              <View style={styles.modalDetailRow}>
                <Text style={styles.modalDetailLabel}>Reported:</Text>
                <Text style={styles.modalDetailValue}>
                  {new Date(selectedResult.dateReported).toLocaleDateString('en-US')}
                </Text>
              </View>
            </View>

            {/* Results */}
            {selectedResult.results && selectedResult.results.length > 0 && (
              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>Test Results</Text>

                {selectedResult.results.map((testResult, index) => (
                  <View key={index} style={styles.testResultItem}>
                    <View style={styles.testResultHeader}>
                      <Text style={styles.testResultName}>{testResult.name}</Text>
                      <View style={styles.testResultValue}>
                        <Text style={styles.testResultValueText}>
                          {testResult.value} {testResult.unit}
                        </Text>
                        {testResult.referenceRange && (
                          <Text style={styles.testResultRange}>
                            (Ref: {testResult.referenceRange})
                          </Text>
                        )}
                      </View>
                    </View>

                    {testResult.flag && (
                      <View style={[
                        styles.testResultFlag,
                        { backgroundColor: getStatusColor(testResult.flag) }
                      ]}>
                        <Text style={styles.testResultFlagText}>{testResult.flag}</Text>
                      </View>
                    )}
                  </View>
                ))}
              </View>
            )}

            {/* Key Findings */}
            {selectedResult.keyFindings && (
              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>Key Findings</Text>
                <Text style={styles.modalFindingsText}>{selectedResult.keyFindings}</Text>
              </View>
            )}

            {/* Recommendations */}
            {selectedResult.recommendations && (
              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>Recommendations</Text>
                <Text style={styles.modalRecommendationsText}>{selectedResult.recommendations}</Text>
              </View>
            )}

            {/* Notes */}
            {selectedResult.notes && (
              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>Additional Notes</Text>
                <Text style={styles.modalNotesText}>{selectedResult.notes}</Text>
              </View>
            )}
          </ScrollView>
        )}

        {/* Modal Actions */}
        <View style={styles.modalActions}>
          <TouchableOpacity
            style={styles.modalActionButton}
            onPress={() => handleDownloadResult(selectedResult)}
          >
            <MaterialIcons name="download" size={20} color="#007AFF" />
            <Text style={styles.modalActionText}>Download PDF</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.modalActionButton}
            onPress={() => handleShareResult(selectedResult)}
          >
            <MaterialIcons name="share" size={20} color="#007AFF" />
            <Text style={styles.modalActionText}>Share</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <MaterialIcons name="assignment" size={64} color="#CCC" />
      <Text style={styles.emptyTitle}>No test results found</Text>
      <Text style={styles.emptyText}>
        Your test results will appear here once they're available from your healthcare provider.
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <MaterialIcons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Test Results</Text>
        <TouchableOpacity
          style={styles.refreshButton}
          onPress={onRefresh}
        >
          <MaterialIcons name="refresh" size={24} color="#007AFF" />
        </TouchableOpacity>
      </View>

      {/* Category Tabs */}
      {renderCategoryTabs()}

      {/* Results List */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Loading test results...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredResults}
          renderItem={renderResultCard}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.resultsList}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={renderEmptyState}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
      )}

      {/* Result Detail Modal */}
      {renderResultModal()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 50 : 20,
    paddingBottom: 20,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  refreshButton: {
    padding: 8,
  },
  categoryTabs: {
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  categoryTabsContent: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  categoryTab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#F8F9FA',
    marginRight: 8,
  },
  categoryTabActive: {
    backgroundColor: '#007AFF',
  },
  categoryTabText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  categoryTabTextActive: {
    color: '#FFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  resultsList: {
    padding: 20,
  },
  resultCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  resultIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F8F9FA',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  resultInfo: {
    flex: 1,
  },
  resultName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  resultCategory: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  resultDate: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  resultStatus: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusBadgeText: {
    fontSize: 12,
    color: '#FFF',
    fontWeight: '500',
  },
  resultDetails: {
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  detailText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
    flex: 1,
  },
  resultActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#E9ECEF',
    paddingTop: 16,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    backgroundColor: '#F8F9FA',
  },
  actionButtonText: {
    fontSize: 14,
    color: '#007AFF',
    marginRight: 4,
  },
  quickActions: {
    flexDirection: 'row',
  },
  quickAction: {
    padding: 8,
    marginLeft: 8,
  },
  separator: {
    height: 12,
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 50 : 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  closeButton: {
    padding: 8,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  modalResultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalResultIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#F8F9FA',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  modalResultInfo: {
    flex: 1,
  },
  modalResultName: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
  },
  modalResultCategory: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
  },
  modalResultDate: {
    fontSize: 14,
    color: '#999',
    marginTop: 4,
  },
  modalStatusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  modalStatusText: {
    fontSize: 14,
    color: '#FFF',
    fontWeight: '500',
  },
  modalSection: {
    marginBottom: 24,
  },
  modalSectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  modalDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  modalDetailLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  modalDetailValue: {
    fontSize: 14,
    color: '#333',
    textAlign: 'right',
    flex: 1,
  },
  testResultItem: {
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  testResultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  testResultName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    flex: 1,
  },
  testResultValue: {
    alignItems: 'flex-end',
  },
  testResultValueText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  testResultRange: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  testResultFlag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  testResultFlagText: {
    fontSize: 12,
    color: '#FFF',
    fontWeight: '500',
  },
  modalFindingsText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  modalRecommendationsText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  modalNotesText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    fontStyle: 'italic',
  },
  modalActions: {
    flexDirection: 'row',
    padding: 20,
    backgroundColor: '#F8F9FA',
    borderTopWidth: 1,
    borderTopColor: '#E9ECEF',
  },
  modalActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    marginHorizontal: 8,
    backgroundColor: '#FFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  modalActionText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
    marginLeft: 8,
  },
});

export default TestResultsScreen;