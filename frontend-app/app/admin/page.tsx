'use client';

import { useState, useEffect } from 'react';

interface Application {
    id: number;
    applicant_data: {
        fullName: string;
        fatherName: string;
        mobileNumber: string;
        emailId: string;
        permanentAddress: string;
        state: string;
        gender: string;
        dateOfBirth: string;
    };
    education_data: any;
    resume_filename: string | null;
    photo_filename: string | null;
    signature_filename: string | null;
    submitted_at: string;
}

export default function AdminDashboard() {
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loginError, setLoginError] = useState('');
    const [applications, setApplications] = useState<Application[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedApp, setSelectedApp] = useState<number | null>(null);

    // Check if already logged in on page load
    useEffect(() => {
        const savedAuth = localStorage.getItem('adminAuth');
        if (savedAuth === 'true') {
            setIsLoggedIn(true);
            fetchApplications();
        } else {
            setLoading(false);
        }
    }, []);

    // Fetch applications from backend
    const fetchApplications = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/applications');
            const data = await response.json();
            if (data.success) {
                setApplications(data.applications);
            }
        } catch (error) {
            console.error('Error fetching applications:', error);
        } finally {
            setLoading(false);
        }
    };

    // Handle Login
    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        // Simple hardcoded credentials (change these as needed)
        if (username === 'admin' && password === 'admin123') {
            localStorage.setItem('adminAuth', 'true');
            setIsLoggedIn(true);
            setLoginError('');
            fetchApplications();
        } else {
            setLoginError('Invalid username or password');
        }
    };

    // Handle Logout
    const handleLogout = () => {
        localStorage.removeItem('adminAuth');
        setIsLoggedIn(false);
        setApplications([]);
        setSelectedApp(null);
    };

    // Delete application
    const deleteApplication = async (id: number) => {
        if (confirm('Are you sure you want to delete this application?')) {
            try {
                const response = await fetch(`http://localhost:5000/api/applications/${id}`, {
                    method: 'DELETE'
                });
                if (response.ok) {
                    fetchApplications();
                    alert('Application deleted successfully');
                }
            } catch (error) {
                console.error('Error deleting:', error);
            }
        }
    };

    // Download file
    const downloadFile = (filename: string) => {
        window.open(`http://localhost:5000/api/download/${filename}`, '_blank');
    };

    // Show Login Screen
    if (!isLoggedIn) {
        return (
            <div className="min-h-screen bg-gray-100 flex items-center justify-center py-12 px-4">
                <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8">
                    <div className="text-center mb-8">
                        <h1 className="text-3xl font-bold text-gray-800">Admin Login</h1>
                        <p className="text-gray-600 mt-2">Access the applications dashboard</p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Username
                            </label>
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                placeholder="Enter username"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Password
                            </label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                placeholder="Enter password"
                                required
                            />
                        </div>

                        {loginError && (
                            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-2 rounded-lg text-sm">
                                {loginError}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors"
                        >
                            Login
                        </button>
                    </form>

                    <div className="mt-6 text-center text-sm text-gray-500">
                        <p>Demo credentials: admin / admin123</p>
                    </div>
                </div>
            </div>
        );
    }

    // Show Loading
    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-xl">Loading applications...</div>
            </div>
        );
    }

    // Show Admin Dashboard
    return (
        <div className="min-h-screen bg-gray-50 py-8 px-4">
            <div className="max-w-7xl mx-auto">
                {/* Header with Logout button */}
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800">Admin Dashboard</h1>
                        <p className="text-gray-600 mt-1">Manage student applications</p>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
                    >
                        Logout
                    </button>
                </div>

                {/* Stats Summary */}
                <div className="bg-white rounded-lg shadow p-4 mb-6">
                    <p className="text-gray-600">
                        Total Applications: <span className="font-bold text-2xl text-blue-600">{applications.length}</span>
                    </p>
                </div>

                {applications.length === 0 ? (
                    <div className="bg-white rounded-lg shadow p-8 text-center">
                        <p className="text-gray-500">No applications submitted yet.</p>
                    </div>
                ) : (
                    <div className="grid gap-6">
                        {applications.map((app) => (
                            <div key={app.id} className="bg-white rounded-lg shadow overflow-hidden hover:shadow-lg transition-shadow">
                                <div className="p-6">
                                    <div className="flex justify-between items-start">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-2">
                                                <h2 className="text-xl font-semibold text-gray-800">{app.applicant_data.fullName}</h2>
                                                <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
                                                    ID: {app.id}
                                                </span>
                                            </div>
                                            <div className="grid grid-cols-2 gap-2 text-sm">
                                                <p className="text-gray-600">📞 {app.applicant_data.mobileNumber}</p>
                                                <p className="text-gray-600">✉️ {app.applicant_data.emailId}</p>
                                                <p className="text-gray-600">📍 {app.applicant_data.state}</p>
                                                <p className="text-gray-600">🎂 {app.applicant_data.dateOfBirth}</p>
                                            </div>
                                            <p className="text-xs text-gray-400 mt-2">
                                                Submitted: {new Date(app.submitted_at).toLocaleString()}
                                            </p>
                                        </div>

                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => setSelectedApp(selectedApp === app.id ? null : app.id)}
                                                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm"
                                            >
                                                {selectedApp === app.id ? 'Hide Details' : 'View Details'}
                                            </button>
                                            <button
                                                onClick={() => deleteApplication(app.id)}
                                                className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 text-sm"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </div>

                                    {selectedApp === app.id && (
                                        <div className="mt-6 border-t pt-4">
                                            <h3 className="font-semibold text-gray-800 mb-3">Complete Details</h3>
                                            <div className="grid grid-cols-2 gap-4 text-sm">
                                                <div className="space-y-2">
                                                    <p><strong className="text-gray-700">Father's Name:</strong> {app.applicant_data.fatherName}</p>
                                                    <p><strong className="text-gray-700">Permanent Address:</strong> {app.applicant_data.permanentAddress}</p>
                                                    <p><strong className="text-gray-700">Gender:</strong> {app.applicant_data.gender}</p>
                                                </div>
                                                <div className="space-y-2">
                                                    <p><strong className="text-gray-700">Email:</strong> {app.applicant_data.emailId}</p>
                                                    <p><strong className="text-gray-700">Phone:</strong> {app.applicant_data.mobileNumber}</p>
                                                </div>
                                            </div>

                                            <div className="mt-4">
                                                <h3 className="font-semibold text-gray-800 mb-2">Download Documents</h3>
                                                <div className="flex gap-3 flex-wrap">
                                                    {app.resume_filename && (
                                                        <button
                                                            onClick={() => downloadFile(app.resume_filename!)}
                                                            className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
                                                        >
                                                            📄 Download Resume
                                                        </button>
                                                    )}
                                                    {app.photo_filename && (
                                                        <button
                                                            onClick={() => downloadFile(app.photo_filename!)}
                                                            className="bg-purple-600 text-white px-3 py-1 rounded text-sm hover:bg-purple-700"
                                                        >
                                                            🖼️ Download Photo
                                                        </button>
                                                    )}
                                                    {app.signature_filename && (
                                                        <button
                                                            onClick={() => downloadFile(app.signature_filename!)}
                                                            className="bg-orange-600 text-white px-3 py-1 rounded text-sm hover:bg-orange-700"
                                                        >
                                                            ✍️ Download Signature
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}