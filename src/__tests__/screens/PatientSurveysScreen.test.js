/**
 * Patient Surveys Screen Tests
 * TASK-14.14 - Patient surveys Module
 */

import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import PatientSurveysScreen from '../../screens/PatientSurveysScreen';

// Mock navigation
const mockNavigate = jest.fn();
const mockNavigation = {
  navigate: mockNavigate,
};

// Mock fetch
global.fetch = jest.fn();

describe('PatientSurveysScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockNavigate.mockClear();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  const mockSurveys = [
    {
      _id: 'survey1',
      title: 'Post-Appointment Survey',
      description: 'Help us improve your experience',
      status: 'active',
      surveyType: 'post_appointment',
      analytics: {
        totalSent: 100,
        totalResponses: 75,
        responseRate: 75,
        npsScore: 45,
      },
    },
    {
      _id: 'survey2',
      title: 'General Satisfaction Survey',
      description: 'Tell us what you think',
      status: 'draft',
      surveyType: 'general_satisfaction',
      analytics: {
        totalSent: 0,
        totalResponses: 0,
        responseRate: 0,
      },
    },
  ];

  const mockStats = {
    total: 5,
    active: 2,
    draft: 2,
    paused: 0,
    archived: 1,
    totalSent: 500,
    totalResponses: 375,
    avgResponseRate: 75,
    avgScore: 82,
  };

  it('should render loading state initially', () => {
    fetch.mockImplementation(() => new Promise(() => {})); // Never resolves

    const { getByTestId } = render(
      <PatientSurveysScreen navigation={mockNavigation} />
    );

    expect(fetch).toHaveBeenCalled();
  });

  it('should render surveys after loading', async () => {
    fetch
      .mockResolvedValueOnce({
        json: async () => ({
          success: true,
          data: mockSurveys,
          pagination: { page: 1, limit: 20, total: 2, pages: 1 },
        }),
      })
      .mockResolvedValueOnce({
        json: async () => ({
          success: true,
          data: mockStats,
        }),
      });

    const { getByText, getAllByText } = render(
      <PatientSurveysScreen navigation={mockNavigation} />
    );

    await waitFor(() => {
      expect(getByText('Post-Appointment Survey')).toBeTruthy();
      expect(getByText('General Satisfaction Survey')).toBeTruthy();
    });
  });

  it('should display survey statistics', async () => {
    fetch
      .mockResolvedValueOnce({
        json: async () => ({
          success: true,
          data: mockSurveys,
          pagination: { page: 1, limit: 20, total: 2, pages: 1 },
        }),
      })
      .mockResolvedValueOnce({
        json: async () => ({
          success: true,
          data: mockStats,
        }),
      });

    const { getByText } = render(
      <PatientSurveysScreen navigation={mockNavigation} />
    );

    await waitFor(() => {
      expect(getByText('Overview')).toBeTruthy();
      expect(getByText('Total Surveys')).toBeTruthy();
      expect(getByText('5')).toBeTruthy(); // Total
      expect(getByText('500')).toBeTruthy(); // Total Sent
    });
  });

  it('should filter surveys by tab', async () => {
    const activeSurveys = [mockSurveys[0]];
    const draftSurveys = [mockSurveys[1]];

    fetch
      .mockResolvedValueOnce({
        json: async () => ({
          success: true,
          data: activeSurveys,
          pagination: { page: 1, limit: 20, total: 1, pages: 1 },
        }),
      })
      .mockResolvedValueOnce({
        json: async () => ({
          success: true,
          data: mockStats,
        }),
      });

    const { getByText } = render(
      <PatientSurveysScreen navigation={mockNavigation} />
    );

    await waitFor(() => {
      expect(getByText('Post-Appointment Survey')).toBeTruthy();
    });

    // Click on Draft tab
    fetch
      .mockResolvedValueOnce({
        json: async () => ({
          success: true,
          data: draftSurveys,
          pagination: { page: 1, limit: 20, total: 1, pages: 1 },
        }),
      });

    fireEvent.press(getByText('Draft'));

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('status=draft')
      );
    });
  });

  it('should open create modal when create button is pressed', async () => {
    fetch
      .mockResolvedValueOnce({
        json: async () => ({
          success: true,
          data: mockSurveys,
          pagination: { page: 1, limit: 20, total: 2, pages: 1 },
        }),
      })
      .mockResolvedValueOnce({
        json: async () => ({
          success: true,
          data: mockStats,
        }),
      });

    const { getByText } = render(
      <PatientSurveysScreen navigation={mockNavigation} />
    );

    await waitFor(() => {
      expect(getByText('Patient Surveys')).toBeTruthy();
    });

    fireEvent.press(getByText('+ Create Survey'));

    await waitFor(() => {
      expect(getByText('Create Survey')).toBeTruthy();
      expect(getByText('Default Post-Appointment Survey')).toBeTruthy();
      expect(getByText('Custom Survey')).toBeTruthy();
    });
  });

  it('should create default survey', async () => {
    fetch
      .mockResolvedValueOnce({
        json: async () => ({
          success: true,
          data: mockSurveys,
          pagination: { page: 1, limit: 20, total: 2, pages: 1 },
        }),
      })
      .mockResolvedValueOnce({
        json: async () => ({
          success: true,
          data: mockStats,
        }),
      });

    const { getByText } = render(
      <PatientSurveysScreen navigation={mockNavigation} />
    );

    await waitFor(() => {
      expect(getByText('+ Create Survey')).toBeTruthy();
    });

    // Open modal
    fireEvent.press(getByText('+ Create Survey'));

    await waitFor(() => {
      expect(getByText('Default Post-Appointment Survey')).toBeTruthy();
    });

    // Mock create default survey
    fetch.mockResolvedValueOnce({
      json: async () => ({
        success: true,
        data: {
          _id: 'new-survey',
          title: 'Post-Appointment Satisfaction Survey',
        },
      }),
    });

    // Click default survey option
    fireEvent.press(getByText('Default Post-Appointment Survey'));

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/default'),
        expect.objectContaining({
          method: 'POST',
        })
      );
    });
  });

  it('should publish a draft survey', async () => {
    fetch
      .mockResolvedValueOnce({
        json: async () => ({
          success: true,
          data: mockSurveys,
          pagination: { page: 1, limit: 20, total: 2, pages: 1 },
        }),
      })
      .mockResolvedValueOnce({
        json: async () => ({
          success: true,
          data: mockStats,
        }),
      });

    const { getAllByText } = render(
      <PatientSurveysScreen navigation={mockNavigation} />
    );

    await waitFor(() => {
      const publishButtons = getAllByText('Publish');
      expect(publishButtons.length).toBeGreaterThan(0);
    });

    // Mock publish response
    fetch.mockResolvedValueOnce({
      json: async () => ({
        success: true,
        data: { ...mockSurveys[1], status: 'active' },
      }),
    });

    const publishButtons = getAllByText('Publish');
    fireEvent.press(publishButtons[0]);

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/publish'),
        expect.objectContaining({
          method: 'POST',
        })
      );
    });
  });

  it('should navigate to survey details', async () => {
    fetch
      .mockResolvedValueOnce({
        json: async () => ({
          success: true,
          data: mockSurveys,
          pagination: { page: 1, limit: 20, total: 2, pages: 1 },
        }),
      })
      .mockResolvedValueOnce({
        json: async () => ({
          success: true,
          data: mockStats,
        }),
      });

    const { getByText } = render(
      <PatientSurveysScreen navigation={mockNavigation} />
    );

    await waitFor(() => {
      expect(getByText('Post-Appointment Survey')).toBeTruthy();
    });

    fireEvent.press(getByText('Post-Appointment Survey'));

    expect(mockNavigate).toHaveBeenCalledWith('SurveyDetail', {
      surveyId: 'survey1',
    });
  });

  it('should navigate to survey responses', async () => {
    fetch
      .mockResolvedValueOnce({
        json: async () => ({
          success: true,
          data: mockSurveys,
          pagination: { page: 1, limit: 20, total: 2, pages: 1 },
        }),
      })
      .mockResolvedValueOnce({
        json: async () => ({
          success: true,
          data: mockStats,
        }),
      });

    const { getAllByText } = render(
      <PatientSurveysScreen navigation={mockNavigation} />
    );

    await waitFor(() => {
      const viewResponsesButtons = getAllByText('View Responses');
      expect(viewResponsesButtons.length).toBeGreaterThan(0);
    });

    const viewResponsesButtons = getAllByText('View Responses');
    fireEvent.press(viewResponsesButtons[0]);

    expect(mockNavigate).toHaveBeenCalledWith('SurveyResponses', {
      surveyId: 'survey1',
    });
  });

  it('should display empty state when no surveys', async () => {
    fetch
      .mockResolvedValueOnce({
        json: async () => ({
          success: true,
          data: [],
          pagination: { page: 1, limit: 20, total: 0, pages: 0 },
        }),
      })
      .mockResolvedValueOnce({
        json: async () => ({
          success: true,
          data: mockStats,
        }),
      });

    const { getByText } = render(
      <PatientSurveysScreen navigation={mockNavigation} />
    );

    await waitFor(() => {
      expect(getByText('No active surveys found')).toBeTruthy();
      expect(getByText('Create Your First Survey')).toBeTruthy();
    });
  });

  it('should handle API errors gracefully', async () => {
    fetch.mockRejectedValueOnce(new Error('Network error'));

    const { getByText } = render(
      <PatientSurveysScreen navigation={mockNavigation} />
    );

    // Component should still render even with error
    await waitFor(() => {
      expect(getByText('Patient Surveys')).toBeTruthy();
    });
  });

  it('should display survey metrics correctly', async () => {
    fetch
      .mockResolvedValueOnce({
        json: async () => ({
          success: true,
          data: [mockSurveys[0]],
          pagination: { page: 1, limit: 20, total: 1, pages: 1 },
        }),
      })
      .mockResolvedValueOnce({
        json: async () => ({
          success: true,
          data: mockStats,
        }),
      });

    const { getByText } = render(
      <PatientSurveysScreen navigation={mockNavigation} />
    );

    await waitFor(() => {
      expect(getByText('100')).toBeTruthy(); // Total sent
      expect(getByText('75')).toBeTruthy(); // Total responses
      expect(getByText('75.0%')).toBeTruthy(); // Response rate
      expect(getByText('45')).toBeTruthy(); // NPS score
    });
  });
});
