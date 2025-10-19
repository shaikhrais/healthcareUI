/**
 * API Service Tests
 */

import axios from 'axios';
import api from '../../services/api';

jest.mock('axios');

describe('API Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Patient API', () => {
    it('should fetch patients list', async () => {
      const mockPatients = {
        data: {
          patients: [
            { id: 1, firstName: 'John', lastName: 'Doe' },
            { id: 2, firstName: 'Jane', lastName: 'Smith' }
          ]
        }
      };

      axios.get.mockResolvedValue(mockPatients);

      const result = await api.getPatients();
      expect(result).toEqual(mockPatients.data);
      expect(axios.get).toHaveBeenCalledWith('/api/patients', expect.any(Object));
    });

    it('should create a new patient', async () => {
      const newPatient = {
        firstName: 'Test',
        lastName: 'Patient',
        email: 'test@example.com'
      };

      const mockResponse = {
        data: { patient: { ...newPatient, id: 3 } }
      };

      axios.post.mockResolvedValue(mockResponse);

      const result = await api.createPatient(newPatient);
      expect(result).toEqual(mockResponse.data);
      expect(axios.post).toHaveBeenCalledWith('/api/patients', newPatient, expect.any(Object));
    });
  });

  describe('Appointment API', () => {
    it('should fetch appointments', async () => {
      const mockAppointments = {
        data: {
          appointments: [
            { id: 1, patientId: 1, status: 'scheduled' }
          ]
        }
      };

      axios.get.mockResolvedValue(mockAppointments);

      const result = await api.getAppointments();
      expect(result).toEqual(mockAppointments.data);
    });

    it('should handle API errors', async () => {
      const errorMessage = 'Network Error';
      axios.get.mockRejectedValue(new Error(errorMessage));

      await expect(api.getAppointments()).rejects.toThrow(errorMessage);
    });
  });

  describe('Authentication', () => {
    it('should login successfully', async () => {
      const credentials = {
        email: 'admin@expojane.com',
        password: 'password123'
      };

      const mockResponse = {
        data: {
          token: 'fake-jwt-token',
          user: { id: 1, email: credentials.email }
        }
      };

      axios.post.mockResolvedValue(mockResponse);

      const result = await api.login(credentials);
      expect(result).toEqual(mockResponse.data);
      expect(axios.post).toHaveBeenCalledWith('/api/auth/login', credentials);
    });

    it('should handle login failure', async () => {
      const credentials = {
        email: 'wrong@email.com',
        password: 'wrongpassword'
      };

      axios.post.mockRejectedValue({
        response: {
          status: 401,
          data: { message: 'Invalid credentials' }
        }
      });

      await expect(api.login(credentials)).rejects.toBeTruthy();
    });
  });
});
