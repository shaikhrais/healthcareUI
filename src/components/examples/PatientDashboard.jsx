/**
 * Example React Component using Healthcare API Data Manager
 * This demonstrates how to use the API manager in real components
 */

import React, { useState, useEffect } from 'react';
import HealthcareAPI from '../services/api';

const PatientDashboard = () => {
  const [patients, setPatients] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load initial patients data
  useEffect(() => {
    loadPatients();
  }, []);

  // Search patients as user types
  useEffect(() => {
    if (searchQuery.length >= 2) {
      searchPatients();
    } else {
      setSearchResults([]);
    }
  }, [searchQuery]);

  const loadPatients = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Using the quick access method
      const patientsData = await HealthcareAPI.patients.getPatients({
        limit: 20,
        page: 1
      });
      
      setPatients(patientsData.patients || []);
    } catch (err) {
      setError(`Failed to load patients: ${err.message}`);
      console.error('Error loading patients:', err);
    } finally {
      setLoading(false);
    }
  };

  const searchPatients = async () => {
    try {
      // Using the quick search method
      const results = await HealthcareAPI.quick.searchPatients(searchQuery);
      setSearchResults(results);
    } catch (err) {
      console.error('Error searching patients:', err);
      setSearchResults([]);
    }
  };

  const createNewPatient = async (patientData) => {
    try {
      setLoading(true);
      
      // Validate data using the API manager
      const newPatient = await HealthcareAPI.patients.createPatient(patientData);
      
      // Refresh the patients list
      await loadPatients();
      
      alert(`Patient created successfully: ${newPatient.firstName} ${newPatient.lastName}`);
      return newPatient;
    } catch (err) {
      setError(`Failed to create patient: ${err.message}`);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const handlePatientSelect = async (patientId) => {
    try {
      // Get patient details
      const patient = await HealthcareAPI.patients.getPatient(patientId);
      
      // Get patient's appointments
      const appointments = await HealthcareAPI.patients.getPatientAppointments(patientId);
      
      console.log('Selected patient:', patient);
      console.log('Patient appointments:', appointments);
      
      // You can navigate to patient details page or show modal
    } catch (err) {
      setError(`Failed to load patient details: ${err.message}`);
    }
  };

  return (
    <div className="patient-dashboard">
      <h2>Patient Dashboard</h2>
      
      {/* Error Display */}
      {error && (
        <div className="error-message" style={{ color: 'red', margin: '10px 0' }}>
          {error}
        </div>
      )}

      {/* Search Section */}
      <div className="search-section" style={{ margin: '20px 0' }}>
        <input
          type="text"
          placeholder="Search patients (min 2 characters)..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{ padding: '10px', width: '300px', marginRight: '10px' }}
        />
        
        {searchResults.length > 0 && (
          <div className="search-results" style={{ 
            border: '1px solid #ccc', 
            maxHeight: '200px', 
            overflowY: 'auto',
            marginTop: '5px'
          }}>
            {searchResults.map((patient) => (
              <div 
                key={patient._id}
                onClick={() => handlePatientSelect(patient._id)}
                style={{ 
                  padding: '10px', 
                  cursor: 'pointer',
                  borderBottom: '1px solid #eee'
                }}
              >
                <strong>{patient.firstName} {patient.lastName}</strong>
                <br />
                <small>{patient.email} | {patient.phone}</small>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Loading Indicator */}
      {loading && <div>Loading...</div>}

      {/* Patients List */}
      <div className="patients-list">
        <h3>Recent Patients ({patients.length})</h3>
        
        {patients.length === 0 ? (
          <p>No patients found.</p>
        ) : (
          <div className="patients-grid" style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', 
            gap: '15px' 
          }}>
            {patients.map((patient) => (
              <div 
                key={patient._id}
                className="patient-card"
                style={{ 
                  border: '1px solid #ddd', 
                  padding: '15px', 
                  borderRadius: '8px',
                  cursor: 'pointer'
                }}
                onClick={() => handlePatientSelect(patient._id)}
              >
                <h4>{patient.firstName} {patient.lastName}</h4>
                <p><strong>Email:</strong> {patient.email}</p>
                <p><strong>Phone:</strong> {patient.phone}</p>
                <p><strong>DOB:</strong> {new Date(patient.dateOfBirth).toLocaleDateString()}</p>
                {patient.address && (
                  <p><strong>City:</strong> {patient.address.city}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="quick-actions" style={{ marginTop: '30px' }}>
        <button 
          onClick={() => {
            // Example: Create a test patient
            createNewPatient({
              firstName: 'Test',
              lastName: 'Patient',
              email: `test.${Date.now()}@example.com`,
              phone: '+1-555-0123',
              dateOfBirth: '1990-01-01',
              gender: 'other'
            });
          }}
          disabled={loading}
          style={{ 
            padding: '10px 20px', 
            marginRight: '10px',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Create Test Patient
        </button>

        <button 
          onClick={loadPatients}
          disabled={loading}
          style={{ 
            padding: '10px 20px',
            backgroundColor: '#28a745',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Refresh List
        </button>
      </div>
    </div>
  );
};

export default PatientDashboard;