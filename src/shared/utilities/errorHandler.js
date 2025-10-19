import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

/**
 * Centralized Error Handling Utility
 * Provides consistent error handling patterns across the application
 */

export class AppError extends Error {
  constructor(message, code = 'UNKNOWN_ERROR', statusCode = null, originalError = null) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.statusCode = statusCode;
    this.originalError = originalError;
    this.timestamp = new Date().toISOString();
  }
}

export class NetworkError extends AppError {
  constructor(message, originalError = null) {
    super(message, 'NETWORK_ERROR', null, originalError);
    this.name = 'NetworkError';
  }
}

export class AuthenticationError extends AppError {
  constructor(message, statusCode = 401) {
    super(message, 'AUTHENTICATION_ERROR', statusCode);
    this.name = 'AuthenticationError';
  }
}

export class ValidationError extends AppError {
  constructor(message, field = null) {
    super(message, 'VALIDATION_ERROR', 400);
    this.name = 'ValidationError';
    this.field = field;
  }
}

export class ServerError extends AppError {
  constructor(message, statusCode = 500) {
    super(message, 'SERVER_ERROR', statusCode);
    this.name = 'ServerError';
  }
}

/**
 * Error Handler Class
 * Provides methods for handling different types of errors consistently
 */
export class ErrorHandler {
  static instance = null;

  constructor() {
    if (ErrorHandler.instance) {
      return ErrorHandler.instance;
    }
    ErrorHandler.instance = this;
  }

  /**
   * Handle API response errors
   */
  handleApiError(error, operation = 'API operation') {
    console.error(`${operation} failed:`, error);

    // Handle axios errors
    if (error.response) {
      const { status, data } = error.response;
      return this.handleHttpError(status, data, operation);
    }

    // Handle network errors
    if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
      return new NetworkError('Request timeout. Please check your connection and try again.', error);
    }

    if (!error.response) {
      return new NetworkError('Network error. Please check your internet connection.', error);
    }

    // Handle other errors
    return new AppError(error.message || `Failed to ${operation}`, 'UNKNOWN_ERROR', null, error);
  }

  /**
   * Handle HTTP status code errors
   */
  handleHttpError(statusCode, responseData, operation = 'operation') {
    const message = responseData?.message || responseData?.error || 'An error occurred';

    switch (statusCode) {
      case 400:
        return new ValidationError(message);
      case 401:
        // Clear invalid token
        AsyncStorage.removeItem('token').catch(console.error);
        return new AuthenticationError('Authentication required. Please log in again.');
      case 403:
        return new AppError('Access denied. You do not have permission to perform this action.', 'FORBIDDEN', 403);
      case 404:
        return new AppError('Resource not found.', 'NOT_FOUND', 404);
      case 409:
        return new AppError(message || 'Conflict with existing data.', 'CONFLICT', 409);
      case 422:
        return new ValidationError(message || 'Validation failed. Please check your input.');
      case 429:
        return new AppError('Too many requests. Please wait a moment and try again.', 'RATE_LIMITED', 429);
      case 500:
      case 502:
      case 503:
      case 504:
        return new ServerError('Server error. Please try again later.', statusCode);
      default:
        return new AppError(message || `Request failed with status ${statusCode}`, 'HTTP_ERROR', statusCode);
    }
  }

  /**
   * Handle fetch API errors
   */
  handleFetchError(error, operation = 'Fetch operation') {
    console.error(`${operation} failed:`, error);

    if (error.name === 'AbortError') {
      return new NetworkError('Request timeout. Please check your connection and try again.', error);
    }

    if (error.message.includes('Network request failed') || error.message.includes('Failed to fetch')) {
      return new NetworkError('Network error. Please check your internet connection.', error);
    }

    return new AppError(error.message || `Failed to ${operation}`, 'FETCH_ERROR', null, error);
  }

  /**
   * Handle AsyncStorage errors
   */
  handleStorageError(error, operation = 'Storage operation') {
    console.error(`${operation} failed:`, error);
    return new AppError(`Storage error: ${error.message}`, 'STORAGE_ERROR', null, error);
  }

  /**
   * Get user-friendly error message
   */
  getUserFriendlyMessage(error) {
    if (error instanceof AppError) {
      return error.message;
    }

    if (error instanceof Error) {
      return error.message;
    }

    return 'An unexpected error occurred';
  }

  /**
   * Log error for debugging (development only)
   */
  logError(error, context = {}) {
    if (__DEV__) {
      console.error('Error Details:', {
        name: error.name,
        message: error.message,
        code: error.code,
        statusCode: error.statusCode,
        stack: error.stack,
        timestamp: new Date().toISOString(),
        platform: Platform.OS,
        context,
      });
    }
  }

  /**
   * Check if error is retryable
   */
  isRetryableError(error) {
    if (error instanceof NetworkError) {
      return true;
    }

    if (error instanceof ServerError && error.statusCode >= 500) {
      return true;
    }

    if (error.code === 'RATE_LIMITED') {
      return true;
    }

    return false;
  }

  /**
   * Get retry delay based on attempt number
   */
  getRetryDelay(attemptNumber, baseDelay = 1000) {
    // Exponential backoff with jitter
    const exponentialDelay = baseDelay * Math.pow(2, attemptNumber - 1);
    const jitter = Math.random() * 0.1 * exponentialDelay;
    return Math.min(exponentialDelay + jitter, 30000); // Max 30 seconds
  }
}

/**
 * Retry utility with exponential backoff
 */
export async function withRetry(operation, maxRetries = 3, baseDelay = 1000) {
  const errorHandler = new ErrorHandler();
  let lastError;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      errorHandler.logError(error, { attempt, maxRetries });

      if (!errorHandler.isRetryableError(error) || attempt === maxRetries) {
        throw error;
      }

      const delay = errorHandler.getRetryDelay(attempt, baseDelay);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }

  throw lastError;
}

/**
 * Safe async operation wrapper
 */
export async function safeAsync(operation, fallbackValue = null, operationName = 'operation') {
  try {
    return await operation();
  } catch (error) {
    const errorHandler = new ErrorHandler();
    errorHandler.logError(error, { operationName });
    console.warn(`Safe async ${operationName} failed, using fallback:`, error.message);
    return fallbackValue;
  }
}

/**
 * Validate required parameters
 */
export function validateRequired(params, requiredFields) {
  const missing = requiredFields.filter(field => !params[field]);
  if (missing.length > 0) {
    throw new ValidationError(`Missing required fields: ${missing.join(', ')}`);
  }
}

/**
 * Validate email format
 */
export function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    throw new ValidationError('Please enter a valid email address');
  }
}

/**
 * Validate phone number format
 */
export function validatePhoneNumber(phoneNumber) {
  const cleanPhone = phoneNumber.replace(/[^\d]/g, '');
  if (cleanPhone.length < 10 || cleanPhone.length > 15) {
    throw new ValidationError('Please enter a valid phone number');
  }
}

// Export singleton instance
export const errorHandler = new ErrorHandler();
export default errorHandler;