'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface College {
    id: number;
    degree: string;
    grade: string;
    collegeName: string;
    stream: string;
    passingYear: string;
}

export default function EducationDetails() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(true);

    const [educationData, setEducationData] = useState({
        tenthPercentage: '',
        tenthBoard: '',
        twelfthPercentage: '',
        twelfthBoard: '',
        colleges: [{
            id: 1,
            degree: '',
            grade: '',
            collegeName: '',
            stream: '',
            passingYear: ''
        }]
    });

    const [errors, setErrors] = useState<Record<string, string>>({});

    // LOAD saved data when page loads - RUNS ONCE
    useEffect(() => {
        const savedEducation = localStorage.getItem('educationData');
        console.log('Loading education data:', savedEducation);

        if (savedEducation) {
            try {
                const parsed = JSON.parse(savedEducation);
                setEducationData(parsed);
            } catch (e) {
                console.error('Error parsing:', e);
            }
        }
        setIsLoading(false);
    }, []); // Empty array = runs only once when page loads

    // Save to localStorage whenever educationData changes
    useEffect(() => {
        if (!isLoading && educationData) {
            console.log('Auto-saving education data:', educationData);
            localStorage.setItem('educationData', JSON.stringify(educationData));
        }
    }, [educationData, isLoading]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const newData = {
            ...educationData,
            [e.target.name]: e.target.value
        };
        setEducationData(newData);
        // Clear error
        if (errors[e.target.name]) {
            setErrors({ ...errors, [e.target.name]: '' });
        }
    };

    const updateCollege = (id: number, field: string, value: string) => {
        const newData = {
            ...educationData,
            colleges: educationData.colleges.map(college =>
                college.id === id ? { ...college, [field]: value } : college
            )
        };
        setEducationData(newData);
        if (errors[`${field}_${id}`]) {
            setErrors({ ...errors, [`${field}_${id}`]: '' });
        }
    };

    const addMoreCollege = () => {
        const newCollege = {
            id: Date.now(),
            degree: '',
            grade: '',
            collegeName: '',
            stream: '',
            passingYear: ''
        };
        setEducationData({
            ...educationData,
            colleges: [...educationData.colleges, newCollege]
        });
    };

    const removeCollege = (id: number) => {
        if (educationData.colleges.length > 1) {
            setEducationData({
                ...educationData,
                colleges: educationData.colleges.filter(c => c.id !== id)
            });
        }
    };

    const validateSection = () => {
        const newErrors: Record<string, string> = {};

        if (!educationData.tenthPercentage) {
            newErrors.tenthPercentage = '10th percentage is required';
        } else if (Number(educationData.tenthPercentage) < 0 || Number(educationData.tenthPercentage) > 100) {
            newErrors.tenthPercentage = 'Must be between 0 and 100';
        }

        if (!educationData.tenthBoard) {
            newErrors.tenthBoard = '10th board is required';
        }

        if (!educationData.twelfthPercentage) {
            newErrors.twelfthPercentage = '12th percentage is required';
        } else if (Number(educationData.twelfthPercentage) < 0 || Number(educationData.twelfthPercentage) > 100) {
            newErrors.twelfthPercentage = 'Must be between 0 and 100';
        }

        if (!educationData.twelfthBoard) {
            newErrors.twelfthBoard = '12th board is required';
        }

        educationData.colleges.forEach((college) => {
            if (!college.degree) newErrors[`degree_${college.id}`] = 'Degree required';
            if (!college.grade) newErrors[`grade_${college.id}`] = 'Grade required';
            if (!college.collegeName) newErrors[`collegeName_${college.id}`] = 'College name required';
            if (!college.stream) newErrors[`stream_${college.id}`] = 'Stream required';
            if (!college.passingYear) newErrors[`passingYear_${college.id}`] = 'Passing year required';
            else if (!/^\d{4}$/.test(college.passingYear)) newErrors[`passingYear_${college.id}`] = 'Enter valid 4-digit year';
        });

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const prevSection = () => {
        window.location.href = '/form/candidate';
    };

    const nextSection = () => {
        if (validateSection()) {
            localStorage.setItem('educationData', JSON.stringify(educationData));
            window.location.href = '/form/upload';
        }
    };

    if (isLoading) {
        return <div className="min-h-screen bg-gray-50 py-8 px-4 text-center">Loading...</div>;
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8 px-4">
            <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg overflow-hidden">
                <div className="border-b border-gray-200">
                    <div className="flex">
                        <div className="flex-1 text-center py-4 text-gray-500">Candidate Details</div>
                        <div className="flex-1 text-center py-4 border-b-2 border-blue-600 text-blue-600 font-semibold">Education Details</div>
                        <div className="flex-1 text-center py-4 text-gray-500">Upload</div>
                    </div>
                </div>

                <div className="p-6">
                    <div className="space-y-6">
                        {/* 10th Standard */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium mb-2">10th Percentage (%) *</label>
                                <input type="number" name="tenthPercentage" value={educationData.tenthPercentage} onChange={handleChange} step="0.01" className={`w-full px-4 py-2 border rounded-lg ${errors.tenthPercentage ? 'border-red-500' : 'border-gray-300'}`} />
                                <p className="text-xs text-gray-500">Out of 100%</p>
                                {errors.tenthPercentage && <p className="text-red-500 text-sm">{errors.tenthPercentage}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-2">10th Board *</label>
                                <select name="tenthBoard" value={educationData.tenthBoard} onChange={handleChange} className={`w-full px-4 py-2 border rounded-lg ${errors.tenthBoard ? 'border-red-500' : 'border-gray-300'}`}>
                                    <option value="">Select Board</option>
                                    <option value="CBSE">CBSE</option>
                                    <option value="ICSE">ICSE</option>
                                    <option value="State Board">State Board</option>
                                </select>
                                {errors.tenthBoard && <p className="text-red-500 text-sm">{errors.tenthBoard}</p>}
                            </div>
                        </div>

                        {/* 12th Standard */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium mb-2">12th Percentage (%) *</label>
                                <input type="number" name="twelfthPercentage" value={educationData.twelfthPercentage} onChange={handleChange} step="0.01" className={`w-full px-4 py-2 border rounded-lg ${errors.twelfthPercentage ? 'border-red-500' : 'border-gray-300'}`} />
                                <p className="text-xs text-gray-500">Out of 100%</p>
                                {errors.twelfthPercentage && <p className="text-red-500 text-sm">{errors.twelfthPercentage}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-2">12th Board *</label>
                                <select name="twelfthBoard" value={educationData.twelfthBoard} onChange={handleChange} className={`w-full px-4 py-2 border rounded-lg ${errors.twelfthBoard ? 'border-red-500' : 'border-gray-300'}`}>
                                    <option value="">Select Board</option>
                                    <option value="CBSE">CBSE</option>
                                    <option value="ICSE">ICSE</option>
                                    <option value="State Board">State Board</option>
                                </select>
                                {errors.twelfthBoard && <p className="text-red-500 text-sm">{errors.twelfthBoard}</p>}
                            </div>
                        </div>

                        {/* College Section */}
                        <div className="border-t pt-6">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-semibold">College Education</h3>
                                <button onClick={addMoreCollege} className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm">+ Add More College</button>
                            </div>
                            {educationData.colleges.map((college, index) => (
                                <div key={college.id} className="border rounded-lg p-4 mb-4 bg-gray-50">
                                    <div className="flex justify-between mb-3">
                                        <h4 className="font-semibold">College {index + 1}</h4>
                                        {educationData.colleges.length > 1 && <button onClick={() => removeCollege(college.id)} className="text-red-600 text-sm">Remove</button>}
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div><label className="block text-sm font-medium mb-2">Degree *
                                        </label>
                                            <input type="text" value={college.degree} onChange={(e) => updateCollege(college.id, 'degree', e.target.value)} className="w-full px-4 py-2 border rounded-lg" />
                                            {errors[`degree_${college.id}`] && <p className="text-red-500 text-sm">{errors[`degree_${college.id}`]}</p>}</div>
                                        <div><label className="block text-sm font-medium mb-2">Grade/CGPA *</label><input type="number" step="0.01" value={college.grade} onChange={(e) => updateCollege(college.id, 'grade', e.target.value)} className="w-full px-4 py-2 border rounded-lg" /><p className="text-xs text-gray-500">Out of 10 grade</p>{errors[`grade_${college.id}`] && <p className="text-red-500 text-sm">{errors[`grade_${college.id}`]}</p>}</div>
                                        <div><label className="block text-sm font-medium mb-2">College Name *</label><input type="text" value={college.collegeName} onChange={(e) => updateCollege(college.id, 'collegeName', e.target.value)} className="w-full px-4 py-2 border rounded-lg" />{errors[`collegeName_${college.id}`] && <p className="text-red-500 text-sm">{errors[`collegeName_${college.id}`]}</p>}</div>
                                        <div><label className="block text-sm font-medium mb-2">Stream *</label><input type="text" value={college.stream} onChange={(e) => updateCollege(college.id, 'stream', e.target.value)} className="w-full px-4 py-2 border rounded-lg" />{errors[`stream_${college.id}`] && <p className="text-red-500 text-sm">{errors[`stream_${college.id}`]}</p>}</div>
                                        <div><label className="block text-sm font-medium mb-2">Passing Year *</label><input type="text" maxLength={4} value={college.passingYear} onChange={(e) => updateCollege(college.id, 'passingYear', e.target.value)} className="w-full px-4 py-2 border rounded-lg" placeholder="YYYY" />{errors[`passingYear_${college.id}`] && <p className="text-red-500 text-sm">{errors[`passingYear_${college.id}`]}</p>}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="border-t p-6 flex justify-between">
                    <button onClick={prevSection} className="bg-gray-500 text-white px-6 py-2 rounded-lg">Previous</button>
                    <button onClick={nextSection} className="bg-blue-600 text-white px-6 py-2 rounded-lg">Save & Next</button>
                </div>
            </div>
        </div>
    );
}