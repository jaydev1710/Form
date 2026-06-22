'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function UploadSection() {
  const router = useRouter();
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Upload Data State
  const [uploadData, setUploadData] = useState({
    resume: null as File | null,
    photo: null as File | null,
    signature: null as File | null,
    consent: false
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [previewUrls, setPreviewUrls] = useState({
    photo: '',
    signature: ''
  });

  // Load saved upload data if any
  // Load saved upload data when page loads
  useEffect(() => {
    const savedUpload = localStorage.getItem('uploadData');
    if (savedUpload) {
      try {
        const parsed = JSON.parse(savedUpload);
        setUploadData(parsed);

        // Recreate preview URLs for images if files exist
        if (parsed.photo && parsed.photo.name) {
          // Since File object can't be fully restored, we need to check if it's a valid file
          console.log('Photo file found:', parsed.photo.name);
          // Preview won't work after refresh because File object is lost
        }
        if (parsed.signature && parsed.signature.name) {
          console.log('Signature file found:', parsed.signature.name);
        }
      } catch (e) {
        console.error('Error loading upload data:', e);
      }
    }
  }, []);

  // Validate file
  const validateFile = (file: File, type: string) => {
    // Check file size (500KB = 500 * 1024 bytes)
    if (file.size > 500 * 1024) {
      return `${type} size must be less than 500KB`;
    }

    // Check file type
    const validTypes = {
      resume: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
      photo: ['image/jpeg', 'image/png', 'image/jpg'],
      signature: ['image/jpeg', 'image/png', 'image/jpg']
    };

    if (!validTypes[type as keyof typeof validTypes].includes(file.type)) {
      if (type === 'resume') {
        return 'Resume must be PDF or DOC/DOCX file';
      }
      return `${type} must be JPEG, PNG, or JPG format`;
    }

    return null;
  };

  // Handle file upload
  const handleFileUpload = (file: File | null, type: string) => {
    if (!file) return;

    // Validate file
    const error = validateFile(file, type);
    if (error) {
      setErrors({ ...errors, [type]: error });
      return;
    }

    // Clear error for this field
    setErrors({ ...errors, [type]: '' });

    // Update state
    setUploadData({ ...uploadData, [type]: file });

    // Create preview URL for images
    if (type === 'photo' || type === 'signature') {
      const url = URL.createObjectURL(file);
      setPreviewUrls({ ...previewUrls, [type]: url });
    }

    // Save to localStorage
    const updatedData = { ...uploadData, [type]: file };
    localStorage.setItem('uploadData', JSON.stringify(updatedData));
  };

  // Validate all fields before preview/submit
  const validateSection = () => {
    const newErrors: Record<string, string> = {};

    if (!uploadData.resume) {
      newErrors.resume = 'Resume is required';
    }

    if (!uploadData.photo) {
      newErrors.photo = 'Applicant photo is required';
    }

    if (!uploadData.signature) {
      newErrors.signature = 'Signature is required';
    }

    if (!uploadData.consent) {
      newErrors.consent = 'You must accept the consent to proceed';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle final submission to backend
  const handleFinalSubmit = async () => {
    if (!validateSection()) {
        return;
    }
    
    setIsSubmitting(true);
    
    try {
        // Get data from localStorage
        const applicantData = localStorage.getItem('applicantData');
        const educationData = localStorage.getItem('educationData');
        
        if (!applicantData || !educationData) {
            alert('Missing data. Please go back and complete all sections.');
            setIsSubmitting(false);
            return;
        }
        
        // Create FormData for file upload
        const formDataToSend = new FormData();
        formDataToSend.append('applicant', applicantData);
        formDataToSend.append('education', educationData);
        formDataToSend.append('resume', uploadData.resume as File);
        formDataToSend.append('photo', uploadData.photo as File);
        formDataToSend.append('signature', uploadData.signature as File);
        formDataToSend.append('consent', String(uploadData.consent));
        
        // Send to Flask backend
        const response = await fetch('http://localhost:5000/api/applications', {
            method: 'POST',
            body: formDataToSend
        });
        
        if (response.ok) {
            const result = await response.json();
            console.log('Submission successful:', result);
            
            // Clear localStorage after successful submission
            localStorage.removeItem('applicantData');
            localStorage.removeItem('educationData');
            localStorage.removeItem('uploadData');
            
            // Show success message
            setSubmitSuccess(true);
        } else {
            const error = await response.json();
            alert('Submission failed: ' + (error.message || 'Please try again'));
            setIsSubmitting(false); // Reset on error
        }
    } catch (error) {
        console.error('Submission error:', error);
        alert('Network error. Please check if backend server is running.');
        setIsSubmitting(false); // Reset on error
    }
};

  const prevSection = () => {
    router.push('/form/education');
  };

  // Success Page
  if (submitSuccess) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4">
        <div className="bg-white rounded-lg shadow-lg p-8 text-center max-w-md">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold mb-2">Application Submitted Successfully!</h2>
          <p className="text-gray-600 mb-6">
            Thank you for submitting your application. Our team will review it and get back to you soon.
          </p>
          <button
            onClick={() => router.push('/')}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Go Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg overflow-hidden">

        {/* Header with 3 sections */}
        <div className="border-b border-gray-200">
          <div className="flex">
            <div className="flex-1 text-center py-4 text-gray-500">
              Candidate Details
            </div>
            <div className="flex-1 text-center py-4 text-gray-500">
              Education Details
            </div>
            <div className="flex-1 text-center py-4 border-b-2 border-blue-600 text-blue-600 font-semibold">
              Upload
            </div>
          </div>
        </div>

        {/* Form Content */}
        <div className="p-6">
          <div className="space-y-6">

            {/* Resume Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Resume / CV <span className="text-red-500">*</span>
              </label>
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={(e) => handleFileUpload(e.target.files?.[0] || null, 'resume')}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 ${errors.resume ? 'border-red-500' : 'border-gray-300'
                  }`}
              />
              <p className="text-xs text-gray-500 mt-1">
                Accepted formats: PDF, DOC, DOCX (Max size: 500KB)
              </p>
              {uploadData.resume && (
                <p className="text-sm text-green-600 mt-1">
                  ✓ {uploadData.resume.name} ({(uploadData.resume.size / 1024).toFixed(2)} KB)
                </p>
              )}
              {errors.resume && <p className="text-red-500 text-sm mt-1">{errors.resume}</p>}
            </div>

            {/* Applicant Photo Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Applicant Photo <span className="text-red-500">*</span>
              </label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/jpg"
                onChange={(e) => handleFileUpload(e.target.files?.[0] || null, 'photo')}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 ${errors.photo ? 'border-red-500' : 'border-gray-300'
                  }`}
              />
              <p className="text-xs text-gray-500 mt-1">
                Accepted formats: JPEG, PNG, JPG (Max size: 500KB)
              </p>
              {uploadData.photo && (
                <div className="mt-2">
                  <p className="text-sm text-green-600">
                    ✓ {uploadData.photo.name} ({(uploadData.photo.size / 1024).toFixed(2)} KB)
                  </p>
                  {previewUrls.photo && (
                    <img src={previewUrls.photo} alt="Preview" className="mt-2 w-32 h-32 object-cover rounded-lg border" />
                  )}
                </div>
              )}
              {errors.photo && <p className="text-red-500 text-sm mt-1">{errors.photo}</p>}
            </div>

            {/* Signature Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Signature <span className="text-red-500">*</span>
              </label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/jpg"
                onChange={(e) => handleFileUpload(e.target.files?.[0] || null, 'signature')}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 ${errors.signature ? 'border-red-500' : 'border-gray-300'
                  }`}
              />
              <p className="text-xs text-gray-500 mt-1">
                Accepted formats: JPEG, PNG, JPG (Max size: 500KB)
              </p>
              {uploadData.signature && (
                <div className="mt-2">
                  <p className="text-sm text-green-600">
                    ✓ {uploadData.signature.name} ({(uploadData.signature.size / 1024).toFixed(2)} KB)
                  </p>
                  {previewUrls.signature && (
                    <img src={previewUrls.signature} alt="Signature Preview" className="mt-2 w-32 h-16 object-contain border rounded" />
                  )}
                </div>
              )}
              {errors.signature && <p className="text-red-500 text-sm mt-1">{errors.signature}</p>}
            </div>

            {/* Consent Checkbox */}
            <div className="border-t pt-4">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={uploadData.consent}
                  onChange={(e) => {
                    setUploadData({ ...uploadData, consent: e.target.checked });
                    if (errors.consent) setErrors({ ...errors, consent: '' });
                  }}
                  className="w-4 h-4 mt-1"
                />
                <span className="text-sm text-gray-700">
                  I hereby confirm that all the information provided in this application is true, complete, and accurate to the best of my knowledge.
                  I understand that any false information may lead to rejection of my application. <span className="text-red-500">*</span>
                </span>
              </label>
              {errors.consent && <p className="text-red-500 text-sm mt-1">{errors.consent}</p>}
            </div>

            {/* Info Box */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-800">
                <strong>Note:</strong> Please review all your details before submitting.
                Once submitted, you cannot make changes to your application.
              </p>
            </div>
          </div>
        </div>

        {/* Footer Buttons */}
        <div className="border-t border-gray-200 p-6 flex justify-between">
          <button
            onClick={prevSection}
            className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-700 transition-colors"
          >
            Previous
          </button>

          <button
            onClick={handleFinalSubmit}
            disabled={isSubmitting}
            className={`bg-green-600 text-white px-6 py-2 rounded-lg transition-colors ${isSubmitting ? 'opacity-50 cursor-not-allowed' : 'hover:bg-green-700'
              }`}
          >
            {isSubmitting ? 'Submitting...' : 'Submit Application'}
          </button>
        </div>
      </div>
    </div>
  );
}