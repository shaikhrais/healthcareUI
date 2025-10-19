import React, { useState, useRef } from 'react';
import {
  View,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Alert,
  Dimensions,
  Platform,
  TextInput,
} from 'react-native';
import {
  Text,
  Button,
  ActivityIndicator,
  Card,
  Switch,
} from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';
import { PanGestureHandler, State } from 'react-native-gesture-handler';
import { format } from 'date-fns';
import { spacing, colors } from '../../theme/janeTheme';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export default function SignatureModal({ 
  visible, 
  onClose, 
  onSign, 
  noteData = {},
  providerName = 'Provider',
}) {
  const [signing, setSigning] = useState(false);
  const [signature, setSignature] = useState('');
  const [signaturePaths, setSignaturePaths] = useState([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentPath, setCurrentPath] = useState('');
  const [useElectronicSignature, setUseElectronicSignature] = useState(false);
  const [password, setPassword] = useState('');
  
  const signaturePadRef = useRef();
  
  const handleGestureEvent = (event) => {
    const { x, y } = event.nativeEvent;
    
    if (!isDrawing) {
      setIsDrawing(true);
      setCurrentPath(`M${x},${y}`);
    } else {
      setCurrentPath(prev => `${prev} L${x},${y}`);
    }
  };

  const handleGestureStateChange = (event) => {
    if (event.nativeEvent.state === State.BEGAN) {
      setIsDrawing(true);
    } else if (event.nativeEvent.state === State.END) {
      if (currentPath) {
        setSignaturePaths(prev => [...prev, currentPath]);
        setCurrentPath('');
      }
      setIsDrawing(false);
    }
  };

  const clearSignature = () => {
    setSignaturePaths([]);
    setCurrentPath('');
    setSignature('');
    setIsDrawing(false);
  };

  const handleElectronicSign = async () => {
    if (!password.trim()) {
      Alert.alert('Error', 'Password is required for electronic signature');
      return;
    }
    
    try {
      setSigning(true);
      
      // Mock password verification - replace with actual API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const signatureData = {
        type: 'electronic',
        provider: providerName,
        timestamp: new Date().toISOString(),
        password: password, // In production, this should be hashed
        noteId: noteData.id,
      };
      
      onSign(signatureData);
    } catch (error) {
      console.error('Error with electronic signature:', error);
      Alert.alert('Error', 'Failed to apply electronic signature');
    } finally {
      setSigning(false);
    }
  };

  const handleHandwrittenSign = async () => {
    if (signaturePaths.length === 0) {
      Alert.alert('Error', 'Please draw your signature');
      return;
    }
    
    try {
      setSigning(true);
      
      // Convert signature paths to SVG data
      const svgData = signaturePaths.join(' ');
      
      // Mock signature processing - replace with actual API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const signatureData = {
        type: 'handwritten',
        provider: providerName,
        timestamp: new Date().toISOString(),
        svgData: svgData,
        noteId: noteData.id,
      };
      
      onSign(signatureData);
    } catch (error) {
      console.error('Error with handwritten signature:', error);
      Alert.alert('Error', 'Failed to apply signature');
    } finally {
      setSigning(false);
    }
  };

  const handleCancel = () => {
    clearSignature();
    setPassword('');
    setUseElectronicSignature(false);
    onClose();
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleCancel}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={handleCancel}
          >
            <Ionicons name="close" size={24} color={colors.text} />
          </TouchableOpacity>
          
          <View style={styles.headerContent}>
            <Text style={styles.title}>Electronic Signature</Text>
            <Text style={styles.subtitle}>Sign clinical note</Text>
          </View>
          
          <View style={styles.headerRight} />
        </View>

        {/* Note Information */}
        <Card style={styles.noteInfoCard}>
          <Card.Content>
            <Text style={styles.noteInfoTitle}>Note Details</Text>
            
            <View style={styles.noteInfoRow}>
              <Text style={styles.noteInfoLabel}>Patient:</Text>
              <Text style={styles.noteInfoValue}>
                {noteData.patientName || 'Unknown Patient'}
              </Text>
            </View>
            
            <View style={styles.noteInfoRow}>
              <Text style={styles.noteInfoLabel}>Note Type:</Text>
              <Text style={styles.noteInfoValue}>
                {noteData.type?.toUpperCase() || 'CLINICAL'} Note
              </Text>
            </View>
            
            <View style={styles.noteInfoRow}>
              <Text style={styles.noteInfoLabel}>Date:</Text>
              <Text style={styles.noteInfoValue}>
                {noteData.date ? format(new Date(noteData.date), 'MMM d, yyyy') : format(new Date(), 'MMM d, yyyy')}
              </Text>
            </View>
            
            <View style={styles.noteInfoRow}>
              <Text style={styles.noteInfoLabel}>Provider:</Text>
              <Text style={styles.noteInfoValue}>{providerName}</Text>
            </View>
          </Card.Content>
        </Card>

        {/* Signature Method Toggle */}
        <Card style={styles.methodCard}>
          <Card.Content>
            <View style={styles.methodToggle}>
              <Text style={styles.methodLabel}>
                {useElectronicSignature ? 'Electronic Signature' : 'Handwritten Signature'}
              </Text>
              <Switch
                value={useElectronicSignature}
                onValueChange={setUseElectronicSignature}
                color={colors.primary}
              />
            </View>
            
            <Text style={styles.methodDescription}>
              {useElectronicSignature 
                ? 'Use your password to electronically sign this note'
                : 'Draw your signature on the pad below'
              }
            </Text>
          </Card.Content>
        </Card>

        {/* Signature Input Area */}
        <Card style={styles.signatureCard}>
          <Card.Content>
            {useElectronicSignature ? (
              // Electronic Signature
              <View style={styles.electronicSignature}>
                <Text style={styles.signatureTitle}>Enter Your Password</Text>
                <Text style={styles.signatureSubtitle}>
                  This will serve as your electronic signature
                </Text>
                
                <View style={styles.passwordInputContainer}>
                  <Ionicons name="lock-closed" size={20} color={colors.textSecondary} />
                  <TextInput
                    style={styles.passwordInput}
                    placeholder="Enter password"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                    autoFocus
                  />
                </View>
                
                <View style={styles.electronicSignatureDisplay}>
                  <Text style={styles.electronicSignatureText}>
                    Electronically signed by:
                  </Text>
                  <Text style={styles.providerSignature}>{providerName}</Text>
                  <Text style={styles.signatureTimestamp}>
                    {format(new Date(), 'MMM d, yyyy h:mm a')}
                  </Text>
                </View>
              </View>
            ) : (
              // Handwritten Signature
              <View style={styles.handwrittenSignature}>
                <View style={styles.signaturePadHeader}>
                  <Text style={styles.signatureTitle}>Draw Your Signature</Text>
                  <TouchableOpacity
                    style={styles.clearButton}
                    onPress={clearSignature}
                  >
                    <Ionicons name="refresh" size={16} color={colors.primary} />
                    <Text style={styles.clearButtonText}>Clear</Text>
                  </TouchableOpacity>
                </View>
                
                <View style={styles.signaturePad}>
                  <PanGestureHandler
                    onGestureEvent={handleGestureEvent}
                    onHandlerStateChange={handleGestureStateChange}
                  >
                    <View style={styles.signatureCanvas}>
                      <Svg
                        width="100%"
                        height="100%"
                        style={StyleSheet.absoluteFillObject}
                      >
                        {signaturePaths.map((path, index) => (
                          <Path
                            key={index}
                            d={path}
                            stroke={colors.primary}
                            strokeWidth={2}
                            fill="none"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        ))}
                        {currentPath && (
                          <Path
                            d={currentPath}
                            stroke={colors.primary}
                            strokeWidth={2}
                            fill="none"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        )}
                      </Svg>
                      
                      {signaturePaths.length === 0 && !currentPath && (
                        <View style={styles.signaturePlaceholder}>
                          <Ionicons name="create-outline" size={32} color={colors.textSecondary} />
                          <Text style={styles.signaturePlaceholderText}>
                            Sign here
                          </Text>
                        </View>
                      )}
                    </View>
                  </PanGestureHandler>
                </View>
                
                <Text style={styles.signatureNote}>
                  Your signature will be permanently attached to this note
                </Text>
              </View>
            )}
          </Card.Content>
        </Card>

        {/* Legal Notice */}
        <Card style={styles.legalCard}>
          <Card.Content>
            <View style={styles.legalNotice}>
              <Ionicons name="information-circle" size={16} color={colors.primary} />
              <Text style={styles.legalText}>
                By signing, you certify that this note accurately reflects the patient encounter 
                and that you are the provider who created this documentation.
              </Text>
            </View>
          </Card.Content>
        </Card>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <Button
            mode="outlined"
            onPress={handleCancel}
            style={styles.cancelActionButton}
            disabled={signing}
          >
            Cancel
          </Button>
          
          <Button
            mode="contained"
            onPress={useElectronicSignature ? handleElectronicSign : handleHandwrittenSign}
            style={styles.signActionButton}
            loading={signing}
            disabled={signing || (useElectronicSignature ? !password.trim() : signaturePaths.length === 0)}
            icon="draw"
          >
            {signing ? 'Signing...' : 'Sign Note'}
          </Button>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    ...Platform.select({
      ios: {
        paddingTop: spacing.xl,
      },
    }),
  },
  cancelButton: {
    padding: spacing.sm,
  },
  headerContent: {
    flex: 1,
    alignItems: 'center',
  },
  headerRight: {
    width: 40, // Balance the cancel button
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  noteInfoCard: {
    margin: spacing.md,
    marginBottom: spacing.sm,
  },
  noteInfoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.md,
  },
  noteInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  noteInfoLabel: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  noteInfoValue: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '500',
  },
  methodCard: {
    margin: spacing.md,
    marginBottom: spacing.sm,
  },
  methodToggle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  methodLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  methodDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  signatureCard: {
    margin: spacing.md,
    marginBottom: spacing.sm,
    flex: 1,
  },
  electronicSignature: {
    alignItems: 'center',
  },
  signatureTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  signatureSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
    textAlign: 'center',
  },
  passwordInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.xl,
    width: '100%',
  },
  passwordInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: spacing.md,
    paddingLeft: spacing.sm,
  },
  electronicSignatureDisplay: {
    backgroundColor: '#f8f9fa',
    padding: spacing.lg,
    borderRadius: 8,
    alignItems: 'center',
    width: '100%',
  },
  electronicSignatureText: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  providerSignature: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primary,
    fontStyle: 'italic',
    marginBottom: spacing.xs,
  },
  signatureTimestamp: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  handwrittenSignature: {
    flex: 1,
  },
  signaturePadHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  clearButtonText: {
    fontSize: 14,
    color: colors.primary,
  },
  signaturePad: {
    flex: 1,
    backgroundColor: 'white',
    borderWidth: 2,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    borderStyle: 'dashed',
    minHeight: 200,
    position: 'relative',
  },
  signatureCanvas: {
    flex: 1,
  },
  signaturePlaceholder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  signaturePlaceholderText: {
    fontSize: 16,
    color: colors.textSecondary,
    marginTop: spacing.sm,
  },
  signatureNote: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.md,
  },
  legalCard: {
    margin: spacing.md,
    marginBottom: spacing.sm,
  },
  legalNotice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  legalText: {
    flex: 1,
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 16,
  },
  actionButtons: {
    flexDirection: 'row',
    padding: spacing.lg,
    gap: spacing.md,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  cancelActionButton: {
    flex: 1,
    borderColor: '#666',
  },
  signActionButton: {
    flex: 2,
    backgroundColor: colors.primary,
  },
});