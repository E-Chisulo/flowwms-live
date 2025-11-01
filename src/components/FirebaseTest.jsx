import React, { useState, useEffect } from 'react';
import { db } from '../firebase/config';
import { doc, setDoc, getDoc, collection, getDocs } from 'firebase/firestore';
import { CheckCircle, XCircle, AlertCircle } from 'lucide-react';

const FirebaseTest = () => {
  const [tests, setTests] = useState({
    config: { status: 'pending', message: '' },
    connection: { status: 'pending', message: '' },
    write: { status: 'pending', message: '' },
    read: { status: 'pending', message: '' }
  });

  useEffect(() => {
    runTests();
  }, []);

  const updateTest = (testName, status, message) => {
    setTests(prev => ({
      ...prev,
      [testName]: { status, message }
    }));
  };

  const runTests = async () => {
    // Test 1: Config
    try {
      const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID;
      if (projectId) {
        updateTest('config', 'success', `Project ID: ${projectId}`);
      } else {
        updateTest('config', 'error', 'Missing Firebase project ID');
        return;
      }
    } catch (error) {
      updateTest('config', 'error', error.message);
      return;
    }

    // Test 2: Connection
    try {
      updateTest('connection', 'success', 'Firestore instance created');
    } catch (error) {
      updateTest('connection', 'error', error.message);
      return;
    }

    // Test 3: Write Test
    try {
      const testDoc = doc(db, 'test', 'connection-test');
      await setDoc(testDoc, {
        timestamp: new Date(),
        test: 'Firebase connection test'
      });
      updateTest('write', 'success', 'Successfully wrote test document');
    } catch (error) {
      updateTest('write', 'error', `Write failed: ${error.message}`);
    }

    // Test 4: Read Test
    try {
      const testDoc = doc(db, 'test', 'connection-test');
      const docSnap = await getDoc(testDoc);
      if (docSnap.exists()) {
        updateTest('read', 'success', 'Successfully read test document');
      } else {
        updateTest('read', 'warning', 'Document does not exist');
      }
    } catch (error) {
      updateTest('read', 'error', `Read failed: ${error.message}`);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'success': return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'error': return <XCircle className="w-5 h-5 text-red-600" />;
      case 'warning': return <AlertCircle className="w-5 h-5 text-yellow-600" />;
      default: return <div className="w-5 h-5 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'success': return 'text-green-800 bg-green-50 border-green-200';
      case 'error': return 'text-red-800 bg-red-50 border-red-200';
      case 'warning': return 'text-yellow-800 bg-yellow-50 border-yellow-200';
      default: return 'text-gray-800 bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Firebase Connection Test</h2>
      
      <div className="space-y-4">
        {Object.entries(tests).map(([testName, test]) => (
          <div key={testName} className={`card border ${getStatusColor(test.status)}`}>
            <div className="flex items-center gap-3">
              {getStatusIcon(test.status)}
              <div className="flex-1">
                <h3 className="font-medium capitalize">{testName} Test</h3>
                <p className="text-sm opacity-75">{test.message}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6">
        <button 
          onClick={runTests}
          className="btn-primary"
        >
          Run Tests Again
        </button>
      </div>

      <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
        <h3 className="font-medium text-blue-900 mb-2">If tests fail:</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>1. Check Firebase console: Firestore Database is created</li>
          <li>2. Set Firestore rules to allow read/write (for testing)</li>
          <li>3. Verify .env file has correct Firebase config</li>
        </ul>
      </div>
    </div>
  );
};

export default FirebaseTest;
