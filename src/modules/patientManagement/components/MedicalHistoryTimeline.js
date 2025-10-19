import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const MedicalHistoryTimeline = ({
  patientId,
  visible = false,
  onClose,
}) => {
  const [timeline, setTimeline] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [filter, setFilter] = useState('all');

  const filters = [
    { key: 'all', label: 'All Events', icon: 'list-outline' },
    { key: 'appointments', label: 'Appointments', icon: 'calendar-outline' },
    { key: 'medications', label: 'Medications', icon: 'medical-outline' },
    { key: 'tests', label: 'Test Results', icon: 'flask-outline' },
    { key: 'diagnoses', label: 'Diagnoses', icon: 'clipboard-outline' },
    { key: 'procedures', label: 'Procedures', icon: 'cut-outline' },
    { key: 'allergies', label: 'Allergies', icon: 'warning-outline' },
  ];

  // Mock medical history data - in real app, fetch from API
  const generateMockTimeline = () => {
    return [
      {
        id: '1',
        date: new Date('2024-01-15'),
        type: 'appointment',
        title: 'Annual Physical Examination',
        description: 'Routine annual checkup and preventive care assessment',
        provider: 'Dr. Sarah Johnson',
        category: 'appointments',
        status: 'completed',
        details: {
          duration: '45 minutes',
          location: 'Main Office - Room 201',
          vitals: {
            bloodPressure: '120/80',
            heartRate: '72 bpm',
            temperature: '98.6°F',
            weight: '165 lbs'
          },
          notes: 'Patient reports feeling well. No acute concerns. Recommended continue current exercise routine.'
        }
      },
      {
        id: '2',
        date: new Date('2024-01-12'),
        type: 'test-result',
        title: 'Complete Blood Count (CBC)',
        description: 'Routine blood work - all values within normal range',
        provider: 'Quest Diagnostics',
        category: 'tests',
        status: 'normal',
        details: {
          results: {
            'White Blood Cells': '7.2 K/uL (Normal: 4.0-11.0)',
            'Red Blood Cells': '4.8 M/uL (Normal: 4.2-5.4)',
            'Hemoglobin': '14.2 g/dL (Normal: 12.0-16.0)',
            'Platelet Count': '285 K/uL (Normal: 150-450)'
          },
          orderedBy: 'Dr. Sarah Johnson',
          labLocation: 'Quest Lab Center - Downtown'
        }
      },
      {
        id: '3',
        date: new Date('2024-01-10'),
        type: 'medication',
        title: 'Started Lisinopril 10mg',
        description: 'Prescribed for mild hypertension management',
        provider: 'Dr. Sarah Johnson',
        category: 'medications',
        status: 'active',
        details: {
          dosage: '10mg once daily',
          frequency: 'Every morning with breakfast',
          startDate: '2024-01-10',
          prescriptionNumber: 'RX-2024-001234',
          pharmacy: 'CVS Pharmacy - Main St',
          refills: '5 refills remaining',
          sideEffects: 'Monitor for dry cough, dizziness',
          interactions: 'Avoid potassium supplements'
        }
      },
      {
        id: '4',
        date: new Date('2023-12-20'),
        type: 'diagnosis',
        title: 'Mild Hypertension (Stage 1)',
        description: 'Blood pressure consistently 130-139/80-89 mmHg',
        provider: 'Dr. Sarah Johnson',
        category: 'diagnoses',
        status: 'active',
        details: {
          icd10: 'I10 - Essential hypertension',
          severity: 'Mild (Stage 1)',
          onset: 'Gradual over 6 months',
          riskFactors: ['Family history', 'Sedentary lifestyle', 'High sodium diet'],
          treatmentPlan: 'Lifestyle modifications and ACE inhibitor therapy',
          followUp: 'Blood pressure checks every 2 weeks initially'
        }
      },
      {
        id: '5',
        date: new Date('2023-11-15'),
        type: 'allergy',
        title: 'Penicillin Allergy Documented',
        description: 'Patient reported rash after penicillin use in childhood',
        provider: 'Dr. Sarah Johnson',
        category: 'allergies',
        status: 'active',
        details: {
          allergen: 'Penicillin (all forms)',
          reaction: 'Skin rash, hives',
          severity: 'Moderate',
          onset: 'Childhood (age 8)',
          alternatives: 'Cephalexin, Azithromycin safe to use',
          medicalAlert: 'Added to medical alert list'
        }
      },
      {
        id: '6',
        date: new Date('2023-10-05'),
        type: 'procedure',
        title: 'Colonoscopy Screening',
        description: 'Routine colorectal cancer screening - normal results',
        provider: 'Dr. Michael Chen (Gastroenterology)',
        category: 'procedures',
        status: 'completed',
        details: {
          procedure: 'Diagnostic Colonoscopy',
          indication: 'Routine screening (age 50+)',
          findings: 'No polyps or abnormalities detected',
          recommendations: 'Repeat screening in 10 years',
          prepMedication: 'GoLYTELY prep solution',
          anesthesia: 'Conscious sedation (Midazolam)',
          complications: 'None'
        }
      },
      {
        id: '7',
        date: new Date('2023-09-12'),
        type: 'vaccination',
        title: 'Annual Influenza Vaccine',
        description: '2023-2024 seasonal flu shot administered',
        provider: 'Pharmacy (CVS)',
        category: 'medications',
        status: 'completed',
        details: {
          vaccine: 'Influenza Quad 2023-2024',
          manufacturer: 'Sanofi',
          lotNumber: 'FL2023-Q4-789',
          site: 'Left deltoid muscle',
          reaction: 'None reported',
          nextDue: 'September 2024'
        }
      }
    ].sort((a, b) => new Date(b.date) - new Date(a.date));
  };

  useEffect(() => {
    if (visible && patientId) {
      loadTimeline();
    }
  }, [visible, patientId]);

  const loadTimeline = async () => {
    setLoading(true);
    try {
      // In real implementation, fetch from API
      // const response = await fetch(`/api/patients/${patientId}/timeline`);
      // const result = await response.json();
      
      // For now, use mock data
      const mockData = generateMockTimeline();
      setTimeline(mockData);
    } catch (error) {
      Alert.alert('Error', 'Failed to load medical history');
    } finally {
      setLoading(false);
    }
  };

  const getFilteredTimeline = () => {
    if (filter === 'all') return timeline;
    return timeline.filter(item => item.category === filter);
  };

  const getEventIcon = (type) => {
    switch (type) {
      case 'appointment': return 'calendar';
      case 'medication': return 'medical';
      case 'test-result': return 'flask';
      case 'diagnosis': return 'clipboard';
      case 'procedure': return 'cut';
      case 'allergy': return 'warning';
      case 'vaccination': return 'shield-checkmark';
      default: return 'document-text';
    }
  };

  const getEventColor = (type, status) => {
    if (type === 'allergy') return '#F44336';
    
    switch (status) {
      case 'critical': return '#F44336';
      case 'abnormal': return '#FF9800';
      case 'normal': 
      case 'completed': 
      case 'active': return '#4CAF50';
      default: return '#2196F3';
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const renderTimelineItem = (item, index) => (
    <View key={item.id} style={styles.timelineItem}>
      <View style={styles.timelineMeta}>
        <View style={[styles.eventIcon, { backgroundColor: getEventColor(item.type, item.status) }]}>
          <Ionicons 
            name={getEventIcon(item.type)} 
            size={16} 
            color="white" 
          />
        </View>
        {index < getFilteredTimeline().length - 1 && (
          <View style={styles.timelineLine} />
        )}
      </View>
      
      <TouchableOpacity 
        style={styles.timelineContent}
        onPress={() => setSelectedItem(item)}
      >
        <View style={styles.timelineHeader}>
          <Text style={styles.timelineTitle}>{item.title}</Text>
          <Text style={styles.timelineDate}>{formatDate(item.date)}</Text>
        </View>
        
        <Text style={styles.timelineDescription}>{item.description}</Text>
        
        <View style={styles.timelineFooter}>
          <Text style={styles.timelineProvider}>{item.provider}</Text>
          <View style={[styles.statusBadge, { backgroundColor: getEventColor(item.type, item.status) }]}>
            <Text style={styles.statusText}>{item.status}</Text>
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );

  const renderDetailModal = () => (
    <Modal
      visible={!!selectedItem}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setSelectedItem(null)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {selectedItem?.title}
            </Text>
            <TouchableOpacity 
              onPress={() => setSelectedItem(null)}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color="#666" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalBody}>
            <View style={styles.detailSection}>
              <Text style={styles.sectionLabel}>Date & Provider</Text>
              <Text style={styles.detailText}>
                {formatDate(selectedItem?.date)} • {selectedItem?.provider}
              </Text>
            </View>

            <View style={styles.detailSection}>
              <Text style={styles.sectionLabel}>Description</Text>
              <Text style={styles.detailText}>{selectedItem?.description}</Text>
            </View>

            {selectedItem?.details && (
              <View style={styles.detailSection}>
                <Text style={styles.sectionLabel}>Details</Text>
                {Object.entries(selectedItem.details).map(([key, value]) => (
                  <View key={key} style={styles.detailRow}>
                    <Text style={styles.detailKey}>
                      {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}:
                    </Text>
                    {typeof value === 'object' && value !== null ? (
                      <View style={styles.nestedDetails}>
                        {Object.entries(value).map(([nestedKey, nestedValue]) => (
                          <Text key={nestedKey} style={styles.nestedDetailText}>
                            {nestedKey}: {String(nestedValue)}
                          </Text>
                        ))}
                      </View>
                    ) : (
                      <Text style={styles.detailValue}>{String(value)}</Text>
                    )}
                  </View>
                ))}
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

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
            <Text style={styles.title}>Medical History Timeline</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#666" />
            </TouchableOpacity>
          </View>

          {/* Filter Tabs */}
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={styles.filterTabs}
          >
            {filters.map(filterOption => (
              <TouchableOpacity
                key={filterOption.key}
                style={[
                  styles.filterTab,
                  filter === filterOption.key && styles.activeFilterTab
                ]}
                onPress={() => setFilter(filterOption.key)}
              >
                <Ionicons 
                  name={filterOption.icon} 
                  size={16} 
                  color={filter === filterOption.key ? '#2196F3' : '#666'} 
                />
                <Text style={[
                  styles.filterTabText,
                  filter === filterOption.key && styles.activeFilterTabText
                ]}>
                  {filterOption.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Timeline */}
          <ScrollView style={styles.timelineContainer}>
            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#2196F3" />
                <Text style={styles.loadingText}>Loading medical history...</Text>
              </View>
            ) : (
              <View style={styles.timeline}>
                {getFilteredTimeline().length === 0 ? (
                  <View style={styles.emptyState}>
                    <Ionicons name="document-outline" size={48} color="#CCC" />
                    <Text style={styles.emptyStateText}>
                      No medical history records found for the selected filter.
                    </Text>
                  </View>
                ) : (
                  getFilteredTimeline().map((item, index) => 
                    renderTimelineItem(item, index)
                  )
                )}
              </View>
            )}
          </ScrollView>
        </View>
      </View>

      {renderDetailModal()}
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
    width: '95%',
    height: '90%',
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
  filterTabs: {
    backgroundColor: '#F8F9FA',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  filterTab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginHorizontal: 4,
    borderRadius: 20,
  },
  activeFilterTab: {
    backgroundColor: '#E3F2FD',
  },
  filterTabText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 6,
  },
  activeFilterTabText: {
    color: '#2196F3',
    fontWeight: '600',
  },
  timelineContainer: {
    flex: 1,
  },
  loadingContainer: {
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
  },
  emptyStateText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  timeline: {
    padding: 16,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  timelineMeta: {
    alignItems: 'center',
    marginRight: 16,
  },
  eventIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: '#E0E0E0',
    marginTop: 8,
  },
  timelineContent: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  timelineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  timelineTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
    marginRight: 8,
  },
  timelineDate: {
    fontSize: 12,
    color: '#666',
  },
  timelineDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    lineHeight: 20,
  },
  timelineFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timelineProvider: {
    fontSize: 12,
    color: '#999',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: 'white',
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    maxHeight: '80%',
    backgroundColor: 'white',
    borderRadius: 16,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
    marginRight: 16,
  },
  modalBody: {
    flex: 1,
    padding: 20,
  },
  detailSection: {
    marginBottom: 20,
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  detailText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  detailRow: {
    marginBottom: 8,
  },
  detailKey: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  nestedDetails: {
    marginLeft: 8,
    marginTop: 4,
  },
  nestedDetailText: {
    fontSize: 13,
    color: '#666',
    marginBottom: 2,
  },
});

export default MedicalHistoryTimeline;