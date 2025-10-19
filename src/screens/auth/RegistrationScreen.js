/**
 * Registration Screen - Patient registration with email/phone verification
 */
import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, Alert } from 'react-native';
import { 
  ResponsiveContainer, 
  ResponsiveText, 
  ResponsiveButton 
} from '../../shared/components/ResponsiveComponents';
import { TVNavigationWrapper, TVFocusable } from '../../shared/components/TVNavigationComponents';
import BaseView from '../../views/BaseView';
import PatientController from '../../controllers/patient/PatientController';
import PlatformUtils from '../../shared/utils/PlatformUtils';
import CrossPlatformFixes from '../../shared/utils/CrossPlatformFixes';
import { 
  TextInput, 
  Button, 
  Card, 
  Title, 
  Paragraph,
  HelperText,
  Checkbox,
  RadioButton,
  Divider
} from 'react-native-paper';

export class RegistrationScreen extends BaseView {
  constructor(props) {
    super(props);
    this.state = {
      ...this.state,
      formData: {
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: '',
        dateOfBirth: '',
        gender: '',
        street: '',
        city: '',
        state: '',
        zipCode: '',
        termsAccepted: false,
      },
      step: 1,
      totalSteps: 3,
    };
  }

  setupController() {
    this.controller = new PatientController(this);
  }

  handleInputChange = (field, value) => {
    this.setState(prevState => ({
      formData: {
        ...prevState.formData,
        [field]: value,
      },
    }));
    
    // Clear field error when user starts typing
    if (this.state.errors[field]) {
      this.controller.validateField(field, value);
    }
  };

  handleNextStep = () => {
    if (this.validateCurrentStep()) {
      this.setState(prevState => ({ step: prevState.step + 1 }));
    }
  };

  handlePreviousStep = () => {
    this.setState(prevState => ({ step: prevState.step - 1 }));
  };

  validateCurrentStep = () => {
    const { formData, step } = this.state;
    let isValid = true;

    switch (step) {
      case 1:
        // Personal information
        if (!formData.firstName) {
          this.setError('firstName', 'First name is required');
          isValid = false;
        }
        if (!formData.lastName) {
          this.setError('lastName', 'Last name is required');
          isValid = false;
        }
        if (!formData.email) {
          this.setError('email', 'Email is required');
          isValid = false;
        }
        if (!formData.phone) {
          this.setError('phone', 'Phone number is required');
          isValid = false;
        }
        break;
      
      case 2:
        // Account details
        if (!formData.password) {
          this.setError('password', 'Password is required');
          isValid = false;
        }
        if (!formData.confirmPassword) {
          this.setError('confirmPassword', 'Please confirm your password');
          isValid = false;
        }
        if (formData.password !== formData.confirmPassword) {
          this.setError('confirmPassword', 'Passwords do not match');
          isValid = false;
        }
        if (!formData.dateOfBirth) {
          this.setError('dateOfBirth', 'Date of birth is required');
          isValid = false;
        }
        if (!formData.gender) {
          this.setError('gender', 'Gender is required');
          isValid = false;
        }
        break;
      
      case 3:
        // Terms and conditions
        if (!formData.termsAccepted) {
          this.setError('terms', 'Please accept the terms and conditions');
          isValid = false;
        }
        break;
    }

    return isValid;
  };

  handleSubmit = async () => {
    if (this.validateCurrentStep()) {
      await this.controller.register(this.state.formData);
    }
  };

  renderPersonalInformation() {
    const { formData } = this.state;
    const textInputProps = CrossPlatformFixes.getTextInputProps();

    return (
      <Card style={styles.card}>
        <Card.Content>
          <Title>Personal Information</Title>
          <Paragraph>Enter your basic information to get started.</Paragraph>
          
          <View style={styles.row}>
            <View style={styles.halfWidth}>
              <TextInput
                label="First Name *"
                value={formData.firstName}
                onChangeText={(text) => this.handleInputChange('firstName', text)}
                error={!!this.state.errors.firstName}
                style={styles.input}
                {...textInputProps}
              />
              <HelperText type="error" visible={!!this.state.errors.firstName}>
                {this.state.errors.firstName}
              </HelperText>
            </View>
            
            <View style={styles.halfWidth}>
              <TextInput
                label="Last Name *"
                value={formData.lastName}
                onChangeText={(text) => this.handleInputChange('lastName', text)}
                error={!!this.state.errors.lastName}
                style={styles.input}
                {...textInputProps}
              />
              <HelperText type="error" visible={!!this.state.errors.lastName}>
                {this.state.errors.lastName}
              </HelperText>
            </View>
          </View>

          <TextInput
            label="Email Address *"
            value={formData.email}
            onChangeText={(text) => this.handleInputChange('email', text)}
            keyboardType="email-address"
            autoCapitalize="none"
            error={!!this.state.errors.email}
            style={styles.input}
            {...textInputProps}
          />
          <HelperText type="error" visible={!!this.state.errors.email}>
            {this.state.errors.email}
          </HelperText>

          <TextInput
            label="Phone Number *"
            value={formData.phone}
            onChangeText={(text) => this.handleInputChange('phone', text)}
            keyboardType="phone-pad"
            error={!!this.state.errors.phone}
            style={styles.input}
            {...textInputProps}
          />
          <HelperText type="error" visible={!!this.state.errors.phone}>
            {this.state.errors.phone}
          </HelperText>
        </Card.Content>
      </Card>
    );
  }

  renderAccountDetails() {
    const { formData } = this.state;
    const textInputProps = CrossPlatformFixes.getTextInputProps();

    return (
      <Card style={styles.card}>
        <Card.Content>
          <Title>Account Details</Title>
          <Paragraph>Set up your account credentials and personal details.</Paragraph>

          <TextInput
            label="Password *"
            value={formData.password}
            onChangeText={(text) => this.handleInputChange('password', text)}
            secureTextEntry
            error={!!this.state.errors.password}
            style={styles.input}
            {...textInputProps}
          />
          <HelperText type="error" visible={!!this.state.errors.password}>
            {this.state.errors.password}
          </HelperText>

          <TextInput
            label="Confirm Password *"
            value={formData.confirmPassword}
            onChangeText={(text) => this.handleInputChange('confirmPassword', text)}
            secureTextEntry
            error={!!this.state.errors.confirmPassword}
            style={styles.input}
            {...textInputProps}
          />
          <HelperText type="error" visible={!!this.state.errors.confirmPassword}>
            {this.state.errors.confirmPassword}
          </HelperText>

          <TextInput
            label="Date of Birth *"
            value={formData.dateOfBirth}
            onChangeText={(text) => this.handleInputChange('dateOfBirth', text)}
            placeholder="MM/DD/YYYY"
            error={!!this.state.errors.dateOfBirth}
            style={styles.input}
            {...textInputProps}
          />
          <HelperText type="error" visible={!!this.state.errors.dateOfBirth}>
            {this.state.errors.dateOfBirth}
          </HelperText>

          <ResponsiveText style={styles.label}>Gender *</ResponsiveText>
          <RadioButton.Group
            onValueChange={(value) => this.handleInputChange('gender', value)}
            value={formData.gender}
          >
            <View style={styles.radioRow}>
              <RadioButton.Item label="Male" value="male" />
              <RadioButton.Item label="Female" value="female" />
              <RadioButton.Item label="Other" value="other" />
            </View>
          </RadioButton.Group>
          <HelperText type="error" visible={!!this.state.errors.gender}>
            {this.state.errors.gender}
          </HelperText>
        </Card.Content>
      </Card>
    );
  }

  renderAddressAndTerms() {
    const { formData } = this.state;
    const textInputProps = CrossPlatformFixes.getTextInputProps();

    return (
      <Card style={styles.card}>
        <Card.Content>
          <Title>Address & Terms</Title>
          <Paragraph>Complete your registration by providing your address and accepting our terms.</Paragraph>

          <TextInput
            label="Street Address"
            value={formData.street}
            onChangeText={(text) => this.handleInputChange('street', text)}
            style={styles.input}
            {...textInputProps}
          />

          <View style={styles.row}>
            <View style={styles.halfWidth}>
              <TextInput
                label="City"
                value={formData.city}
                onChangeText={(text) => this.handleInputChange('city', text)}
                style={styles.input}
                {...textInputProps}
              />
            </View>
            
            <View style={styles.quarterWidth}>
              <TextInput
                label="State"
                value={formData.state}
                onChangeText={(text) => this.handleInputChange('state', text)}
                style={styles.input}
                {...textInputProps}
              />
            </View>
            
            <View style={styles.quarterWidth}>
              <TextInput
                label="ZIP Code"
                value={formData.zipCode}
                onChangeText={(text) => this.handleInputChange('zipCode', text)}
                keyboardType="numeric"
                style={styles.input}
                {...textInputProps}
              />
            </View>
          </View>

          <Divider style={styles.divider} />

          <View style={styles.checkboxRow}>
            <Checkbox
              status={formData.termsAccepted ? 'checked' : 'unchecked'}
              onPress={() => this.handleInputChange('termsAccepted', !formData.termsAccepted)}
            />
            <ResponsiveText style={styles.termsText}>
              I accept the Terms of Service and Privacy Policy *
            </ResponsiveText>
          </View>
          <HelperText type="error" visible={!!this.state.errors.terms}>
            {this.state.errors.terms}
          </HelperText>
        </Card.Content>
      </Card>
    );
  }

  renderStepIndicator() {
    const { step, totalSteps } = this.state;
    
    return (
      <View style={styles.stepIndicator}>
        {Array.from({ length: totalSteps }, (_, i) => (
          <View
            key={i}
            style={[
              styles.stepDot,
              i + 1 <= step && styles.stepDotActive,
            ]}
          />
        ))}
      </View>
    );
  }

  renderNavigationButtons() {
    const { step, totalSteps } = this.state;
    const buttonProps = CrossPlatformFixes.getTouchableProps();

    return (
      <View style={styles.buttonContainer}>
        {step > 1 && (
          <TVFocusable style={buttonProps}>
            <ResponsiveButton
              onPress={this.handlePreviousStep}
              variant="secondary"
              style={styles.button}
            >
              <ResponsiveText>Previous</ResponsiveText>
            </ResponsiveButton>
          </TVFocusable>
        )}
        
        <TVFocusable style={buttonProps}>
          <ResponsiveButton
            onPress={step === totalSteps ? this.handleSubmit : this.handleNextStep}
            variant="primary"
            disabled={this.state.isLoading}
            style={styles.button}
          >
            <ResponsiveText style={{ color: 'white' }}>
              {step === totalSteps ? 'Register' : 'Next'}
            </ResponsiveText>
          </ResponsiveButton>
        </TVFocusable>
      </View>
    );
  }

  render() {
    const { step } = this.state;
    const scrollProps = CrossPlatformFixes.getScrollViewProps();
    
    if (this.state.isLoading) {
      return this.renderLoading();
    }

    return this.renderWithWrapper(
      <View style={this.getCommonStyles().container}>
        <View style={this.getCommonStyles().header}>
          <ResponsiveText style={this.getCommonStyles().headerTitle}>
            Create Your Account
          </ResponsiveText>
          {this.renderStepIndicator()}
        </View>

        <ScrollView style={styles.content} {...scrollProps}>
          {step === 1 && this.renderPersonalInformation()}
          {step === 2 && this.renderAccountDetails()}
          {step === 3 && this.renderAddressAndTerms()}
          
          {this.state.errors.general && (
            <HelperText type="error" visible style={styles.generalError}>
              {this.state.errors.general}
            </HelperText>
          )}
        </ScrollView>

        {this.renderNavigationButtons()}
      </View>
    );
  }
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    padding: 16,
  },
  card: {
    marginBottom: 16,
    elevation: 2,
  },
  input: {
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  halfWidth: {
    flex: 1,
    marginRight: 8,
  },
  quarterWidth: {
    flex: 0.5,
    marginRight: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 16,
  },
  radioRow: {
    flexDirection: PlatformUtils.isTV ? 'column' : 'row',
  },
  stepIndicator: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 16,
  },
  stepDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#e0e0e0',
    marginHorizontal: 4,
  },
  stepDotActive: {
    backgroundColor: '#667eea',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    paddingBottom: PlatformUtils.isTV ? 40 : 16,
  },
  button: {
    flex: 1,
    marginHorizontal: 8,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
  },
  termsText: {
    flex: 1,
    marginLeft: 8,
  },
  divider: {
    marginVertical: 16,
  },
  generalError: {
    textAlign: 'center',
    marginTop: 16,
  },
});

export default RegistrationScreen;