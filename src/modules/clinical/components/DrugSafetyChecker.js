import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  TouchableOpacity,
  ScrollView,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const DrugSafetyChecker = ({ 
  patientId, 
  medication, 
  onSafetyCheckComplete,
  visible = false,
  onClose 
}) => {
  const [loading, setLoading] = useState(false);
  const [safetyResult, setSafetyResult] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    if (visible && patientId && medication) {
      performSafetyCheck();
    }
  }, [visible, patientId, medication]);

  const performSafetyCheck = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/drug-safety/comprehensive-check', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${await getAuthToken()}`, // You'll need to implement this
        },
        body: JSON.stringify({
          patientId,
          medication,
        }),
      });

      const result = await response.json();
      
      if (result.success) {
        setSafetyResult(result.data);
        
        // Auto-close if safe, show alert if unsafe
        if (result.data.safeToAdminister) {
          setTimeout(() => {
            onSafetyCheckComplete?.(result.data);
            onClose?.();
          }, 2000);
        }
      } else {
        Alert.alert('Error', result.message || 'Safety check failed');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to perform safety check');
    } finally {
      setLoading(false);
    }
  };

  const getAuthToken = async () => {
    // Implement your auth token retrieval logic
    return 'your-auth-token';
  };

  const getRiskColor = (risk) => {
    switch (risk) {
      case 'critical': return '#FF5252';
      case 'high': return '#FF9800';
      case 'medium': return '#FFC107';
      case 'low': return '#4CAF50';
      default: return '#4CAF50';
    }
  };

  const getRiskIcon = (risk) => {
    switch (risk) {
      case 'critical': return 'warning';
      case 'high': return 'alert-circle';
      case 'medium': return 'alert';
      case 'low': return 'checkmark-circle';
      default: return 'checkmark-circle';
    }
  };

  const handleProceed = () => {
    if (safetyResult) {
      onSafetyCheckComplete?.(safetyResult);
    }
    onClose?.();
  };

  const handleCancel = () => {
    onClose?.();
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Medication Safety Check</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#666" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content}>
            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#2196F3" />
                <Text style={styles.loadingText}>
                  Checking {medication} for interactions and allergies...
                </Text>
              </View>
            ) : safetyResult ? (
              <>
                {/* Risk Summary */}
                <View style={[styles.riskSummary, { backgroundColor: getRiskColor(safetyResult.overallRisk) + '20' }]}>
                  <View style={styles.riskHeader}>
                    <Ionicons 
                      name={getRiskIcon(safetyResult.overallRisk)} 
                      size={32} 
                      color={getRiskColor(safetyResult.overallRisk)} 
                    />
                    <View style={styles.riskText}>
                      <Text style={[styles.riskLevel, { color: getRiskColor(safetyResult.overallRisk) }]}>
                        {safetyResult.overallRisk.toUpperCase()} RISK
                      </Text>
                      <Text style={styles.medication}>
                        {safetyResult.medication}
                      </Text>
                    </View>
                  </View>
                  
                  <Text style={[styles.safetyStatus, { 
                    color: safetyResult.safeToAdminister ? '#4CAF50' : '#FF5252' 
                  }]}>
                    {safetyResult.safeToAdminister ? '✓ Safe to Administer' : '⚠ Review Required'}
                  </Text>
                </View>

                {/* Drug Interactions */}
                {safetyResult.interactions.hasInteractions && (
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>
                      Drug Interactions ({safetyResult.interactions.interactions.length})
                    </Text>
                    {safetyResult.interactions.interactions.map((interaction, index) => (
                      <View key={index} style={[styles.alertCard, { borderLeftColor: getRiskColor(interaction.severity) }]}>
                        <View style={styles.alertHeader}>
                          <Text style={[styles.severityBadge, { 
                            backgroundColor: getRiskColor(interaction.severity),
                            color: 'white'
                          }]}>
                            {interaction.severity.toUpperCase()}
                          </Text>
                          <Text style={styles.interactionDrugs}>
                            {interaction.medications.join(' + ')}
                          </Text>
                        </View>
                        <Text style={styles.alertDescription}>
                          {interaction.description}
                        </Text>
                        {interaction.management && (
                          <Text style={styles.management}>
                            Management: {interaction.management}
                          </Text>
                        )}
                      </View>
                    ))}
                  </View>
                )}

                {/* Allergy Alerts */}
                {safetyResult.allergies.hasAlerts && (
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>
                      Allergy Alerts ({safetyResult.allergies.alerts.length})
                    </Text>
                    {safetyResult.allergies.alerts.map((alert, index) => (
                      <View key={index} style={[styles.alertCard, styles.allergyCard]}>
                        <View style={styles.alertHeader}>
                          <Ionicons name="warning" size={20} color="#FF5252" />
                          <Text style={styles.allergyText}>
                            Allergic to: {alert.allergy}
                          </Text>
                        </View>
                        <Text style={styles.alertDescription}>
                          {alert.alert}
                        </Text>
                        {alert.alternatives.length > 0 && (
                          <View style={styles.alternatives}>
                            <Text style={styles.alternativesTitle}>Alternatives:</Text>
                            {alert.alternatives.map((alt, altIndex) => (
                              <Text key={altIndex} style={styles.alternativeItem}>
                                • {alt}
                              </Text>
                            ))}
                          </View>
                        )}
                      </View>
                    ))}
                  </View>
                )}

                {/* Recommendations */}
                {safetyResult.recommendations.length > 0 && (
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Recommendations</Text>
                    {safetyResult.recommendations.map((rec, index) => (
                      <View key={index} style={styles.recommendationCard}>
                        <Text style={styles.recommendationText}>
                          {rec}
                        </Text>
                      </View>
                    ))}
                  </View>
                )}

                {/* Details Toggle */}
                <TouchableOpacity 
                  style={styles.detailsToggle}
                  onPress={() => setShowDetails(!showDetails)}
                >
                  <Text style={styles.detailsToggleText}>
                    {showDetails ? 'Hide' : 'Show'} Technical Details
                  </Text>
                  <Ionicons 
                    name={showDetails ? 'chevron-up' : 'chevron-down'} 
                    size={20} 
                    color="#2196F3" 
                  />
                </TouchableOpacity>

                {showDetails && (
                  <View style={styles.technicalDetails}>
                    <Text style={styles.detailsText}>
                      Patient ID: {safetyResult.patientId}
                    </Text>
                    <Text style={styles.detailsText}>
                      Check Time: {new Date(safetyResult.timestamp).toLocaleString()}
                    </Text>
                    <Text style={styles.detailsText}>
                      Risk Level: {safetyResult.overallRisk}
                    </Text>
                  </View>
                )}
              </>
            ) : null}
          </ScrollView>

          {/* Action Buttons */}
          {safetyResult && (
            <View style={styles.actions}>
              <TouchableOpacity 
                style={styles.cancelButton} 
                onPress={handleCancel}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[
                  styles.proceedButton,
                  !safetyResult.safeToAdminister && styles.dangerButton
                ]} 
                onPress={handleProceed}
              >
                <Text style={styles.proceedButtonText}>
                  {safetyResult.safeToAdminister ? 'Proceed' : 'Override & Proceed'}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: '90%',
    maxHeight: '80%',
    backgroundColor: 'white',
    borderRadius: 16,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    padding: 4,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  loadingContainer: {
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  riskSummary: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  riskHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  riskText: {
    marginLeft: 12,
    flex: 1,
  },
  riskLevel: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  medication: {
    fontSize: 16,
    color: '#666',
  },
  safetyStatus: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  alertCard: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
  },
  allergyCard: {
    borderLeftColor: '#FF5252',
    backgroundColor: '#FFEBEE',
  },
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  severityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    fontSize: 12,
    fontWeight: 'bold',
    marginRight: 8,
  },
  interactionDrugs: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  allergyText: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
    color: '#FF5252',
  },
  alertDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 8,
  },
  management: {
    fontSize: 14,
    color: '#333',
    fontStyle: 'italic',
  },
  alternatives: {
    marginTop: 8,
  },
  alternativesTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginBottom: 4,
  },
  alternativeItem: {
    fontSize: 14,
    color: '#4CAF50',
    marginLeft: 8,
  },
  recommendationCard: {
    backgroundColor: '#E3F2FD',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  recommendationText: {
    fontSize: 14,
    color: '#1976D2',
    lineHeight: 20,
  },
  detailsToggle: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
  },
  detailsToggleText: {
    fontSize: 16,
    color: '#2196F3',
    marginRight: 4,
  },
  technicalDetails: {
    backgroundColor: '#F8F9FA',
    padding: 16,
    borderRadius: 8,
    marginTop: 8,
  },
  detailsText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  actions: {
    flexDirection: 'row',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    marginRight: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#666',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#666',
  },
  proceedButton: {
    flex: 1,
    paddingVertical: 12,
    marginLeft: 12,
    borderRadius: 8,
    backgroundColor: '#4CAF50',
    alignItems: 'center',
  },
  dangerButton: {
    backgroundColor: '#FF9800',
  },
  proceedButtonText: {
    fontSize: 16,
    color: 'white',
    fontWeight: '600',
  },
});

export default DrugSafetyChecker;