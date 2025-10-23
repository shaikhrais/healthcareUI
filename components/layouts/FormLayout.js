import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { useLayout } from '../Layout';

/**
 * StepIndicator Component - Shows progress through form steps
 */
export const StepIndicator = ({ steps = [], currentStep = 0, onStepPress }) => {
  const { theme, fonts, spacing } = useTheme();
  const layout = useLayout();

  return (
    <View style={[styles.stepIndicator, { marginBottom: spacing[6] }]}>
      {steps.map((step, index) => {
        const isActive = index === currentStep;
        const isCompleted = index < currentStep;
        const isClickable = onStepPress && index <= currentStep;

        return (
          <View key={index} style={[styles.stepItem, { flex: 1 }]}>
            {/* Step Circle */}
            <TouchableOpacity
              style={[
                styles.stepCircle,
                {
                  width: layout.isPhone ? 32 : 40,
                  height: layout.isPhone ? 32 : 40,
                  borderRadius: layout.isPhone ? 16 : 20,
                  backgroundColor: isCompleted
                    ? theme.colors.primary
                    : isActive
                    ? theme.colors.primary
                    : theme.colors.background,
                  borderWidth: 2,
                  borderColor: isActive || isCompleted ? theme.colors.primary : theme.colors.border,
                  justifyContent: 'center',
                  alignItems: 'center',
                },
              ]}
              onPress={() => isClickable && onStepPress(index)}
              disabled={!isClickable}
            >
              {isCompleted ? (
                <MaterialCommunityIcons name="check" size={layout.isPhone ? 16 : 20} color="#FFFFFF" />
              ) : (
                <Text
                  style={[
                    styles.stepNumber,
                    {
                      fontFamily: fonts.semiBold,
                      color: isActive ? '#FFFFFF' : theme.colors.textSecondary,
                      fontSize: layout.isPhone ? 14 : 16,
                    },
                  ]}
                >
                  {index + 1}
                </Text>
              )}
            </TouchableOpacity>

            {/* Step Label */}
            {!layout.isPhone && (
              <Text
                style={[
                  styles.stepLabel,
                  {
                    fontFamily: isActive ? fonts.semiBold : fonts.regular,
                    color: isActive ? theme.colors.primary : theme.colors.textSecondary,
                    fontSize: 13,
                    marginTop: spacing[2],
                    textAlign: 'center',
                  },
                ]}
              >
                {step.label}
              </Text>
            )}

            {/* Connecting Line */}
            {index < steps.length - 1 && (
              <View
                style={[
                  styles.stepLine,
                  {
                    position: 'absolute',
                    top: layout.isPhone ? 16 : 20,
                    left: '50%',
                    right: layout.isPhone ? -16 : -20,
                    height: 2,
                    backgroundColor: isCompleted ? theme.colors.primary : theme.colors.border,
                  },
                ]}
              />
            )}
          </View>
        );
      })}
    </View>
  );
};

/**
 * FormSection Component - Section within a form step
 */
export const FormSection = ({ title, subtitle, children, required = false }) => {
  const { theme, fonts, spacing } = useTheme();

  return (
    <View style={[styles.formSection, { marginBottom: spacing[6] }]}>
      {title && (
        <View style={[styles.formSectionHeader, { marginBottom: spacing[3] }]}>
          <Text style={[styles.formSectionTitle, { fontFamily: fonts.semiBold, color: theme.colors.text, fontSize: 18 }]}>
            {title}
            {required && <Text style={{ color: theme.colors.error }}> *</Text>}
          </Text>
          {subtitle && (
            <Text
              style={[
                styles.formSectionSubtitle,
                {
                  fontFamily: fonts.regular,
                  color: theme.colors.textSecondary,
                  fontSize: 14,
                  marginTop: spacing[1],
                },
              ]}
            >
              {subtitle}
            </Text>
          )}
        </View>
      )}
      <View style={styles.formSectionContent}>{children}</View>
    </View>
  );
};

/**
 * FormActions Component - Navigation buttons for form
 */
export const FormActions = ({
  currentStep,
  totalSteps,
  onPrevious,
  onNext,
  onSubmit,
  previousLabel = 'Back',
  nextLabel = 'Next',
  submitLabel = 'Submit',
  isSubmitting = false,
  isValid = true,
}) => {
  const { theme, fonts, spacing, shadows } = useTheme();
  const isFirstStep = currentStep === 0;
  const isLastStep = currentStep === totalSteps - 1;

  return (
    <View
      style={[
        styles.formActions,
        {
          flexDirection: 'row',
          justifyContent: 'space-between',
          gap: spacing[3],
          paddingTop: spacing[4],
          borderTopWidth: 1,
          borderTopColor: theme.colors.border,
        },
      ]}
    >
      {/* Previous Button */}
      {!isFirstStep && (
        <TouchableOpacity
          style={[
            styles.actionButton,
            {
              flex: 1,
              backgroundColor: theme.colors.surface,
              borderWidth: 1,
              borderColor: theme.colors.border,
              borderRadius: spacing[2],
              paddingVertical: spacing[3],
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: spacing[2],
            },
          ]}
          onPress={onPrevious}
          disabled={isSubmitting}
        >
          <MaterialCommunityIcons name="chevron-left" size={20} color={theme.colors.text} />
          <Text style={[styles.actionButtonText, { fontFamily: fonts.semiBold, color: theme.colors.text, fontSize: 15 }]}>
            {previousLabel}
          </Text>
        </TouchableOpacity>
      )}

      {/* Next/Submit Button */}
      <TouchableOpacity
        style={[
          styles.actionButton,
          {
            flex: 1,
            backgroundColor: isValid ? theme.colors.primary : theme.colors.disabled,
            borderRadius: spacing[2],
            paddingVertical: spacing[3],
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: spacing[2],
            ...shadows.sm,
          },
        ]}
        onPress={isLastStep ? onSubmit : onNext}
        disabled={!isValid || isSubmitting}
      >
        {isSubmitting ? (
          <MaterialCommunityIcons name="loading" size={20} color="#FFFFFF" />
        ) : (
          <>
            <Text style={[styles.actionButtonText, { fontFamily: fonts.semiBold, color: '#FFFFFF', fontSize: 15 }]}>
              {isLastStep ? submitLabel : nextLabel}
            </Text>
            {!isLastStep && <MaterialCommunityIcons name="chevron-right" size={20} color="#FFFFFF" />}
          </>
        )}
      </TouchableOpacity>
    </View>
  );
};

/**
 * FormSummary Component - Review summary before submission
 */
export const FormSummary = ({ sections = [], onEdit }) => {
  const { theme, fonts, spacing, shadows } = useTheme();

  return (
    <View style={styles.formSummary}>
      {sections.map((section, index) => (
        <View
          key={index}
          style={[
            styles.summarySection,
            {
              backgroundColor: theme.colors.surface,
              borderRadius: spacing[2],
              padding: spacing[4],
              marginBottom: spacing[3],
              ...shadows.sm,
            },
          ]}
        >
          <View style={[styles.summarySectionHeader, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing[3] }]}>
            <Text style={[styles.summarySectionTitle, { fontFamily: fonts.semiBold, color: theme.colors.text, fontSize: 16 }]}>
              {section.title}
            </Text>
            {onEdit && (
              <TouchableOpacity onPress={() => onEdit(section.step || index)}>
                <Text style={{ color: theme.colors.primary, fontFamily: fonts.medium, fontSize: 14 }}>Edit</Text>
              </TouchableOpacity>
            )}
          </View>

          {section.items.map((item, itemIndex) => (
            <View
              key={itemIndex}
              style={[
                styles.summaryItem,
                {
                  flexDirection: 'row',
                  paddingVertical: spacing[2],
                  borderBottomWidth: itemIndex < section.items.length - 1 ? 1 : 0,
                  borderBottomColor: theme.colors.border,
                },
              ]}
            >
              <Text style={[styles.summaryLabel, { fontFamily: fonts.regular, color: theme.colors.textSecondary, fontSize: 14, flex: 1 }]}>
                {item.label}:
              </Text>
              <Text style={[styles.summaryValue, { fontFamily: fonts.medium, color: theme.colors.text, fontSize: 14, flex: 2, textAlign: 'right' }]}>
                {item.value}
              </Text>
            </View>
          ))}
        </View>
      ))}
    </View>
  );
};

/**
 * FormLayout Component - Multi-step form wizard
 */
const FormLayout = ({
  steps = [],
  initialStep = 0,
  onSubmit,
  onStepChange,
  showSummary = true,
  title,
  subtitle,
}) => {
  const { theme, spacing } = useTheme();
  const layout = useLayout();
  const [currentStep, setCurrentStep] = useState(initialStep);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      const nextStep = currentStep + 1;
      setCurrentStep(nextStep);
      onStepChange?.(nextStep);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      const prevStep = currentStep - 1;
      setCurrentStep(prevStep);
      onStepChange?.(prevStep);
    }
  };

  const handleStepPress = (stepIndex) => {
    setCurrentStep(stepIndex);
    onStepChange?.(stepIndex);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      await onSubmit?.();
    } finally {
      setIsSubmitting(false);
    }
  };

  const currentStepData = steps[currentStep] || {};

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.colors.background, flex: 1 }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={{
          padding: spacing[layout.isPhone ? 4 : 6],
          maxWidth: layout.isPhone ? '100%' : 800,
          width: '100%',
          alignSelf: 'center',
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Title */}
        {title && (
          <View style={[styles.header, { marginBottom: spacing[6] }]}>
            <Text style={[styles.title, { fontFamily: fonts.bold, color: theme.colors.text, fontSize: 24 }]}>
              {title}
            </Text>
            {subtitle && (
              <Text style={[styles.subtitle, { fontFamily: fonts.regular, color: theme.colors.textSecondary, fontSize: 15, marginTop: spacing[2] }]}>
                {subtitle}
              </Text>
            )}
          </View>
        )}

        {/* Step Indicator */}
        <StepIndicator steps={steps} currentStep={currentStep} onStepPress={handleStepPress} />

        {/* Step Content */}
        <View style={styles.stepContent}>
          {typeof currentStepData.content === 'function'
            ? currentStepData.content({ currentStep, totalSteps: steps.length })
            : currentStepData.content}
        </View>

        {/* Form Actions */}
        <FormActions
          currentStep={currentStep}
          totalSteps={steps.length}
          onPrevious={handlePrevious}
          onNext={handleNext}
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
          isValid={currentStepData.isValid !== false}
          previousLabel={currentStepData.previousLabel}
          nextLabel={currentStepData.nextLabel}
          submitLabel={currentStepData.submitLabel}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {},
  title: {},
  subtitle: {},

  // StepIndicator Styles
  stepIndicator: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    position: 'relative',
  },
  stepItem: {
    alignItems: 'center',
    position: 'relative',
  },
  stepCircle: {},
  stepNumber: {},
  stepLabel: {},
  stepLine: {},

  // FormSection Styles
  formSection: {},
  formSectionHeader: {},
  formSectionTitle: {},
  formSectionSubtitle: {},
  formSectionContent: {},

  // FormActions Styles
  formActions: {},
  actionButton: {},
  actionButtonText: {},

  // FormSummary Styles
  formSummary: {},
  summarySection: {},
  summarySectionHeader: {},
  summarySectionTitle: {},
  summaryItem: {},
  summaryLabel: {},
  summaryValue: {},

  // Content
  stepContent: {
    flex: 1,
  },
});

export default FormLayout;
