'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';


export default function ApplicationForm() {
  const router = useRouter();

  // Section 1: Candidate Details
  const [formData, setFormData] = useState({
    fullName: '',
    fatherName: '',
    permanentAddress: '',
    localAddress: '',
    state: '',
    gender: '',
    mobileNumber: '',
    emailId: '',
    dateOfBirth: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Load saved data when page loads
  useEffect(() => {
    const savedData = localStorage.getItem('applicantData');
    if (savedData) {
      setFormData(JSON.parse(savedData));
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const validateSection1 = () => {
  const newErrors: Record<string, string> = {};

  // Full Name
  if (!formData.fullName) {
    newErrors.fullName = 'Full name is required';
  } else if (formData.fullName.length < 3) {
    newErrors.fullName = 'Full name must be at least 3 characters';
  }

  // Father's Name
  if (!formData.fatherName) {
    newErrors.fatherName = "Father's name is required";
  } else if (formData.fatherName.length < 3) {
    newErrors.fatherName = "Father's name must be at least 3 characters";
  }

  // Permanent Address
  if (!formData.permanentAddress) {
    newErrors.permanentAddress = 'Permanent address is required';
  } else if (formData.permanentAddress.length < 10) {
    newErrors.permanentAddress = 'Please enter complete address (min 10 characters)';
  }

  // State
  if (!formData.state) {
    newErrors.state = 'Please select a state';
  }

  // Gender
  if (!formData.gender) {
    newErrors.gender = 'Please select gender';
  }

  // Mobile Number
  if (!formData.mobileNumber) {
    newErrors.mobileNumber = 'Mobile number is required';
  } else if (!/^\d{10}$/.test(formData.mobileNumber)) {
    newErrors.mobileNumber = 'Mobile number must be exactly 10 digits';
  }

  // Email ID
  if (!formData.emailId) {
    newErrors.emailId = 'Email ID is required';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.emailId)) {
    newErrors.emailId = 'Enter a valid email address';
  }

  // Date of Birth
  if (!formData.dateOfBirth) {
    newErrors.dateOfBirth = 'Date of birth is required';
  } else {
    const age = new Date().getFullYear() - new Date(formData.dateOfBirth).getFullYear();
    if (age < 16) {
      newErrors.dateOfBirth = 'Age must be at least 16 years';
    }
  }

  setErrors(newErrors);
  console.log('Validation errors:', newErrors);
  return Object.keys(newErrors).length === 0;
};

  const nextSection = () => {
    console.log('Next button clicked');
    const isValid = validateSection1();
    console.log('Is valid?', isValid);

    if (isValid) {
        console.log('Saving to localStorage:', formData);
        localStorage.setItem('applicantData', JSON.stringify(formData));
        console.log('Navigating to /form/education');
        // Use window.location instead of router
        window.location.href = '/form/education';
    } else {
        console.log('Validation failed - please fill all fields');
    }
};



  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg overflow-hidden">

        {/* Header with 3 sections */}
        <div className="border-b border-gray-200">
          <div className="flex">
            <div className="flex-1 text-center py-4 border-b-2 border-blue-600 text-blue-600 font-semibold">
              Candidate Details
            </div>
            <div className="flex-1 text-center py-4 text-gray-500">
              Education Details
            </div>
            <div className="flex-1 text-center py-4 text-gray-500">
              Upload
            </div>
          </div>
        </div>

        {/* Form Content */}
        <div className="p-6">
          <div className="space-y-6">
            {/* Full Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${errors.fullName ? 'border-red-500' : 'border-gray-300'
                  }`}
              />
              {errors.fullName && <p className="text-red-500 text-sm mt-1">{errors.fullName}</p>}
            </div>

            {/* Father's Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Father's Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="fatherName"
                value={formData.fatherName}
                onChange={handleChange}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${errors.fatherName ? 'border-red-500' : 'border-gray-300'
                  }`}
              />
              {errors.fatherName && <p className="text-red-500 text-sm mt-1">{errors.fatherName}</p>}
            </div>

            {/* Permanent Address */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Permanent Address with 6-digit Pin code <span className="text-red-500">*</span>
              </label>
              <textarea
                name="permanentAddress"
                value={formData.permanentAddress}
                onChange={handleChange}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Local Address */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Local Address with 6-digit Pin code (If Any)
              </label>
              <textarea
                name="localAddress"
                value={formData.localAddress}
                onChange={handleChange}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* State and Gender Row */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select State <span className="text-red-500">*</span>
                </label>
                <select
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select State</option>
                  <option value="Andhra Pradesh">Andhra Pradesh</option>
                  <option value="Bihar">Bihar</option>
                  <option value="Delhi">Delhi</option>
                  <option value="Gujarat">Gujarat</option>
                  <option value="Karnataka">Karnataka</option>
                  <option value="Maharashtra">Maharashtra</option>
                  <option value="Tamil Nadu">Tamil Nadu</option>
                  <option value="Uttar Pradesh">Uttar Pradesh</option>
                  <option value="West Bengal">West Bengal</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Gender <span className="text-red-500">*</span>
                </label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            {/* Mobile Number and Email Row */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mobile Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  name="mobileNumber"
                  value={formData.mobileNumber}
                  onChange={handleChange}
                  onInput={(e) => {
                    e.currentTarget.value = e.currentTarget.value.replace(/[^0-9]/g, '').slice(0, 10);
                  }}
                  onBlur={() => {
                    if (formData.mobileNumber && !/^\d{10}$/.test(formData.mobileNumber)) {
                      setErrors({ ...errors, mobileNumber: 'Mobile number must be exactly 10 digits' });
                    } else if (!formData.mobileNumber) {
                      setErrors({ ...errors, mobileNumber: 'Mobile number is required' });
                    } else {
                      setErrors({ ...errors, mobileNumber: '' });
                    }
                  }}
                  placeholder="10-digit mobile number"
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${errors.mobileNumber ? 'border-red-500' : 'border-gray-300'
                    }`}
                />
                {errors.mobileNumber && <p className="text-red-500 text-sm mt-1">{errors.mobileNumber}</p>}

              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email ID <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="emailId"
                  value={formData.emailId}
                  onChange={handleChange}
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${errors.emailId ? 'border-red-500' : 'border-gray-300'
                    }`}
                />
                {errors.emailId && <p className="text-red-500 text-sm mt-1">{errors.emailId}</p>}
              </div>
            </div>

            {/* Date of Birth */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date of Birth <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                name="dateOfBirth"
                value={formData.dateOfBirth}
                onChange={handleChange}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${errors.dateOfBirth ? 'border-red-500' : 'border-gray-300'
                  }`}
              />
              {errors.dateOfBirth && <p className="text-red-500 text-sm mt-1">{errors.dateOfBirth}</p>}
            </div>
          </div>

        </div>

        {/* Footer Buttons */}
        <div className="border-t border-gray-200 p-6 flex justify-end">
          <button
            onClick={nextSection}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Save & Next
          </button>
        </div>
      </div>
    </div>
  );
}