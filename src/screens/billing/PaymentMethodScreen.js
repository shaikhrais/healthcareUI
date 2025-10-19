import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Platform, Alert } from 'react-native';
import { Text, Card, Title, Paragraph, Button, TextInput, Switch, Portal, Modal, RadioButton, Chip } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import BillingController from '../../controllers/billing/BillingController';
import BaseView from '../../views/BaseView';
import { MaterialCommunityIcons } from '@expo/vector-icons';

class PaymentMethodScreen extends BaseView {
  constructor(props) {
    super(props);
    this.controller = new BillingController();
    this.state = {
      ...this.state,
      paymentMethods: [],
      showAddModal: false,
      showEditModal: false,
      editingMethod: null,
      loading: false,
      // Form states
      cardNumber: '',
      expiryMonth: '',
      expiryYear: '',
      cvv: '',
      cardholderName: '',
      billingAddress: '',
      city: '',
      state: '',
      zipCode: '',
      country: 'US',
      isDefault: false,
      methodType: 'credit_card', // credit_card, debit_card, bank_account
      // Bank account fields
      accountNumber: '',
      routingNumber: '',
      accountType: 'checking', // checking, savings
      bankName: '',
    };
  }

  componentDidMount() {
    super.componentDidMount();
    this.setupController();
    this.loadPaymentMethods();
  }

  setupController() {
    this.controller.on('loading', (loading) => this.setState({ loading }));
    this.controller.on('paymentMethodsLoaded', (methods) => this.setState({ paymentMethods: methods }));
    this.controller.on('paymentMethodAdded', (method) => {
      this.setState({ showAddModal: false });
      this.resetForm();
      this.showMessage('Payment method added successfully', 'success');
    });
    this.controller.on('paymentMethodUpdated', (method) => {
      this.setState({ showEditModal: false, editingMethod: null });
      this.resetForm();
      this.showMessage('Payment method updated successfully', 'success');
    });
    this.controller.on('paymentMethodRemoved', (methodId) => {
      this.showMessage('Payment method removed successfully', 'success');
    });
    this.controller.on('showMessage', (message) => this.showMessage(message.message, message.type));
  }

  async loadPaymentMethods() {
    try {
      const patientId = this.getCurrentPatientId();
      await this.controller.loadPaymentMethods(patientId);
    } catch (error) {
      this.showMessage('Failed to load payment methods', 'error');
    }
  }

  getCurrentPatientId() {
    return this.props.route?.params?.patientId || 'current_patient';
  }

  resetForm() {
    this.setState({
      cardNumber: '',
      expiryMonth: '',
      expiryYear: '',
      cvv: '',
      cardholderName: '',
      billingAddress: '',
      city: '',
      state: '',
      zipCode: '',
      country: 'US',
      isDefault: false,
      methodType: 'credit_card',
      accountNumber: '',
      routingNumber: '',
      accountType: 'checking',
      bankName: '',
    });
  }

  handleAddMethod = () => {
    this.resetForm();
    this.setState({ showAddModal: true });
  };

  handleEditMethod = (method) => {
    this.setState({
      showEditModal: true,
      editingMethod: method,
      methodType: method.type,
      isDefault: method.isDefault,
      // Populate form based on method type
      ...(method.type === 'credit_card' || method.type === 'debit_card' ? {
        cardNumber: `**** **** **** ${method.lastFour}`,
        expiryMonth: method.expiryMonth?.toString() || '',
        expiryYear: method.expiryYear?.toString() || '',
        cardholderName: method.cardholderName || '',
        billingAddress: method.billingAddress || '',
        city: method.city || '',
        state: method.state || '',
        zipCode: method.zipCode || '',
        country: method.country || 'US',
      } : {
        accountNumber: `****${method.lastFour}`,
        routingNumber: method.routingNumber || '',
        accountType: method.accountType || 'checking',
        bankName: method.bankName || '',
        cardholderName: method.accountHolderName || '',
      })
    });
  };

  handleSaveMethod = async () => {
    const patientId = this.getCurrentPatientId();
    const { methodType, isDefault } = this.state;

    try {
      if (this.state.showAddModal) {
        // Add new method
        const methodData = this.buildMethodData();
        await this.controller.addPaymentMethod(patientId, methodData);
      } else if (this.state.showEditModal) {
        // Update existing method
        const methodData = this.buildMethodData();
        await this.controller.updatePaymentMethod(patientId, this.state.editingMethod.id, methodData);
      }
    } catch (error) {
      this.showMessage('Failed to save payment method', 'error');
    }
  };

  buildMethodData() {
    const { methodType, isDefault } = this.state;

    const baseData = {
      type: methodType,
      isDefault,
    };

    if (methodType === 'credit_card' || methodType === 'debit_card') {
      return {
        ...baseData,
        cardNumber: this.state.cardNumber.replace(/\s/g, ''),
        expiryMonth: parseInt(this.state.expiryMonth),
        expiryYear: parseInt(this.state.expiryYear),
        cvv: this.state.cvv,
        cardholderName: this.state.cardholderName,
        billingAddress: this.state.billingAddress,
        city: this.state.city,
        state: this.state.state,
        zipCode: this.state.zipCode,
        country: this.state.country,
      };
    } else {
      return {
        ...baseData,
        accountNumber: this.state.accountNumber,
        routingNumber: this.state.routingNumber,
        accountType: this.state.accountType,
        bankName: this.state.bankName,
        accountHolderName: this.state.cardholderName,
      };
    }
  }

  handleRemoveMethod = async (methodId) => {
    Alert.alert(
      'Remove Payment Method',
      'Are you sure you want to remove this payment method?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              const patientId = this.getCurrentPatientId();
              await this.controller.removePaymentMethod(patientId, methodId);
            } catch (error) {
              this.showMessage('Failed to remove payment method', 'error');
            }
          }
        }
      ]
    );
  };

  handleSetDefault = async (methodId) => {
    try {
      const patientId = this.getCurrentPatientId();
      await this.controller.setDefaultPaymentMethod(patientId, methodId);
    } catch (error) {
      this.showMessage('Failed to set default payment method', 'error');
    }
  };

  validateForm() {
    const { methodType, cardNumber, expiryMonth, expiryYear, cvv, cardholderName } = this.state;

    if (methodType === 'credit_card' || methodType === 'debit_card') {
      if (!cardNumber || cardNumber.length < 16) {
        return 'Please enter a valid card number';
      }
      if (!expiryMonth || !expiryYear) {
        return 'Please enter expiry date';
      }
      if (!cvv || cvv.length < 3) {
        return 'Please enter CVV';
      }
      if (!cardholderName) {
        return 'Please enter cardholder name';
      }
    } else {
      if (!this.state.accountNumber) {
        return 'Please enter account number';
      }
      if (!this.state.routingNumber) {
        return 'Please enter routing number';
      }
      if (!this.state.bankName) {
        return 'Please enter bank name';
      }
      if (!cardholderName) {
        return 'Please enter account holder name';
      }
    }

    return null;
  }

  formatCardNumber = (text) => {
    // Remove all non-digit characters
    const cleaned = text.replace(/\D+/g, '');
    // Add spaces every 4 digits
    const formatted = cleaned.replace(/(\d{4})(?=\d)/g, '$1 ');
    this.setState({ cardNumber: formatted });
  };

  renderPaymentMethods() {
    const { paymentMethods } = this.state;

    if (paymentMethods.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <MaterialCommunityIcons name="credit-card-off" size={64} color="#BDBDBD" />
          <Title style={styles.emptyTitle}>No Payment Methods</Title>
          <Paragraph style={styles.emptyText}>
            Add a payment method to make payments quickly and easily.
          </Paragraph>
          <Button
            mode="contained"
            onPress={this.handleAddMethod}
            style={styles.addFirstButton}
          >
            Add Payment Method
          </Button>
        </View>
      );
    }

    return (
      <ScrollView style={styles.scrollView}>
        {paymentMethods.map((method, index) => (
          <Card key={index} style={styles.methodCard}>
            <Card.Content>
              <View style={styles.methodHeader}>
                <MaterialCommunityIcons
                  name={method.displayInfo.icon}
                  size={32}
                  color="#1976D2"
                />
                <View style={styles.methodInfo}>
                  <Text style={styles.methodLabel}>{method.displayInfo.label}</Text>
                  <Text style={styles.methodType}>{method.displayInfo.type}</Text>
                  {method.isDefault && (
                    <Chip size="small" style={styles.defaultChip}>
                      Default
                    </Chip>
                  )}
                </View>
                <View style={styles.methodActions}>
                  {!method.isDefault && (
                    <Button
                      mode="text"
                      onPress={() => this.handleSetDefault(method.id)}
                      style={styles.actionButton}
                    >
                      Set Default
                    </Button>
                  )}
                  <Button
                    mode="text"
                    onPress={() => this.handleEditMethod(method)}
                    style={styles.actionButton}
                  >
                    Edit
                  </Button>
                  <Button
                    mode="text"
                    onPress={() => this.handleRemoveMethod(method.id)}
                    style={[styles.actionButton, styles.removeButton]}
                  >
                    Remove
                  </Button>
                </View>
              </View>
            </Card.Content>
          </Card>
        ))}
      </ScrollView>
    );
  }

  renderAddEditModal() {
    const { showAddModal, showEditModal, methodType } = this.state;
    const isVisible = showAddModal || showEditModal;
    const isEditing = showEditModal;

    return (
      <Portal>
        <Modal
          visible={isVisible}
          onDismiss={() => this.setState({
            showAddModal: false,
            showEditModal: false,
            editingMethod: null
          })}
          contentContainerStyle={styles.modalContainer}
        >
          <Title style={styles.modalTitle}>
            {isEditing ? 'Edit Payment Method' : 'Add Payment Method'}
          </Title>

          <ScrollView style={styles.modalScrollView}>
            {/* Method Type Selection */}
            <Text style={styles.sectionTitle}>Payment Method Type</Text>
            <RadioButton.Group
              onValueChange={value => this.setState({ methodType: value })}
              value={methodType}
            >
              <View style={styles.radioOption}>
                <RadioButton value="credit_card" />
                <Text>Credit Card</Text>
              </View>
              <View style={styles.radioOption}>
                <RadioButton value="debit_card" />
                <Text>Debit Card</Text>
              </View>
              <View style={styles.radioOption}>
                <RadioButton value="bank_account" />
                <Text>Bank Account</Text>
              </View>
            </RadioButton.Group>

            {/* Card/Bank Account Fields */}
            {(methodType === 'credit_card' || methodType === 'debit_card') ? (
              this.renderCardFields()
            ) : (
              this.renderBankFields()
            )}

            {/* Billing/Account Holder Info */}
            <TextInput
              label={methodType === 'bank_account' ? 'Account Holder Name' : 'Cardholder Name'}
              value={this.state.cardholderName}
              onChangeText={(text) => this.setState({ cardholderName: text })}
              style={styles.input}
            />

            {/* Address Fields */}
            {methodType !== 'bank_account' && this.renderAddressFields()}

            {/* Default Method Toggle */}
            <View style={styles.defaultToggle}>
              <Text style={styles.toggleLabel}>Set as default payment method</Text>
              <Switch
                value={this.state.isDefault}
                onValueChange={(value) => this.setState({ isDefault: value })}
              />
            </View>
          </ScrollView>

          <View style={styles.modalActions}>
            <Button
              onPress={() => this.setState({
                showAddModal: false,
                showEditModal: false,
                editingMethod: null
              })}
              style={styles.cancelButton}
            >
              Cancel
            </Button>
            <Button
              mode="contained"
              onPress={this.handleSaveMethod}
              disabled={!!this.validateForm()}
              style={styles.saveButton}
            >
              {isEditing ? 'Update' : 'Add'} Method
            </Button>
          </View>
        </Modal>
      </Portal>
    );
  }

  renderCardFields() {
    return (
      <View>
        <TextInput
          label="Card Number"
          value={this.state.cardNumber}
          onChangeText={this.formatCardNumber}
          keyboardType="numeric"
          maxLength={19}
          style={styles.input}
          placeholder="1234 5678 9012 3456"
        />

        <View style={styles.row}>
          <TextInput
            label="Expiry Month"
            value={this.state.expiryMonth}
            onChangeText={(text) => this.setState({ expiryMonth: text.replace(/\D/g, '') })}
            keyboardType="numeric"
            maxLength={2}
            style={[styles.input, styles.halfInput]}
            placeholder="MM"
          />
          <TextInput
            label="Expiry Year"
            value={this.state.expiryYear}
            onChangeText={(text) => this.setState({ expiryYear: text.replace(/\D/g, '') })}
            keyboardType="numeric"
            maxLength={4}
            style={[styles.input, styles.halfInput]}
            placeholder="YYYY"
          />
        </View>

        <TextInput
          label="CVV"
          value={this.state.cvv}
          onChangeText={(text) => this.setState({ cvv: text.replace(/\D/g, '') })}
          keyboardType="numeric"
          maxLength={4}
          style={styles.input}
          secureTextEntry
        />
      </View>
    );
  }

  renderBankFields() {
    return (
      <View>
        <TextInput
          label="Bank Name"
          value={this.state.bankName}
          onChangeText={(text) => this.setState({ bankName: text })}
          style={styles.input}
        />

        <TextInput
          label="Routing Number"
          value={this.state.routingNumber}
          onChangeText={(text) => this.setState({ routingNumber: text.replace(/\D/g, '') })}
          keyboardType="numeric"
          maxLength={9}
          style={styles.input}
        />

        <TextInput
          label="Account Number"
          value={this.state.accountNumber}
          onChangeText={(text) => this.setState({ accountNumber: text.replace(/\D/g, '') })}
          keyboardType="numeric"
          style={styles.input}
          secureTextEntry
        />

        <Text style={styles.sectionTitle}>Account Type</Text>
        <RadioButton.Group
          onValueChange={value => this.setState({ accountType: value })}
          value={this.state.accountType}
        >
          <View style={styles.radioOption}>
            <RadioButton value="checking" />
            <Text>Checking</Text>
          </View>
          <View style={styles.radioOption}>
            <RadioButton value="savings" />
            <Text>Savings</Text>
          </View>
        </RadioButton.Group>
      </View>
    );
  }

  renderAddressFields() {
    return (
      <View>
        <TextInput
          label="Billing Address"
          value={this.state.billingAddress}
          onChangeText={(text) => this.setState({ billingAddress: text })}
          style={styles.input}
        />

        <View style={styles.row}>
          <TextInput
            label="City"
            value={this.state.city}
            onChangeText={(text) => this.setState({ city: text })}
            style={[styles.input, styles.halfInput]}
          />
          <TextInput
            label="State"
            value={this.state.state}
            onChangeText={(text) => this.setState({ state: text })}
            style={[styles.input, styles.halfInput]}
          />
        </View>

        <View style={styles.row}>
          <TextInput
            label="ZIP Code"
            value={this.state.zipCode}
            onChangeText={(text) => this.setState({ zipCode: text })}
            keyboardType="numeric"
            style={[styles.input, styles.halfInput]}
          />
          <TextInput
            label="Country"
            value={this.state.country}
            onChangeText={(text) => this.setState({ country: text })}
            style={[styles.input, styles.halfInput]}
          />
        </View>
      </View>
    );
  }

  render() {
    const { loading } = this.state;

    return (
      <SafeAreaView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Title style={styles.headerTitle}>Payment Methods</Title>
          <Button
            mode="contained"
            onPress={this.handleAddMethod}
            icon="plus"
            style={styles.addButton}
          >
            Add Method
          </Button>
        </View>

        {/* Content */}
        <View style={styles.content}>
          {this.renderPaymentMethods()}
        </View>

        {/* Add/Edit Modal */}
        {this.renderAddEditModal()}

        {/* Loading Overlay */}
        {loading && (
          <View style={styles.loadingOverlay}>
            <Text>Loading...</Text>
          </View>
        )}
      </SafeAreaView>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFFFFF',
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
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  addButton: {
    marginLeft: 16,
  },
  content: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  methodCard: {
    marginBottom: 12,
  },
  methodHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  methodInfo: {
    flex: 1,
    marginLeft: 16,
  },
  methodLabel: {
    fontSize: 18,
    fontWeight: '500',
  },
  methodType: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  defaultChip: {
    backgroundColor: '#E8F5E8',
    marginTop: 8,
  },
  methodActions: {
    alignItems: 'flex-end',
  },
  actionButton: {
    marginVertical: 2,
  },
  removeButton: {
    color: '#F44336',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#666',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  addFirstButton: {
    marginTop: 16,
  },
  modalContainer: {
    backgroundColor: 'white',
    margin: 20,
    borderRadius: 12,
    maxHeight: '90%',
  },
  modalTitle: {
    textAlign: 'center',
    marginBottom: 16,
    padding: 16,
    paddingBottom: 0,
  },
  modalScrollView: {
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
  },
  radioOption: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4,
  },
  input: {
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfInput: {
    flex: 0.48,
  },
  defaultToggle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 16,
  },
  toggleLabel: {
    fontSize: 16,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  cancelButton: {
    flex: 1,
    marginRight: 8,
  },
  saveButton: {
    flex: 1,
    marginLeft: 8,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default PaymentMethodScreen;