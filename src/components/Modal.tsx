import React, { useState } from 'react';
import { AiOutlineClose } from 'react-icons/ai';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    mode: string;
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, mode }) => {
    if (!isOpen) return null;

    const cardClass =
        mode === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-gray-900';
    const inputClass =
        mode === 'dark'
            ? 'bg-gray-700 text-white border-gray-600'
            : 'bg-gray-100 text-gray-900 border-gray-300';
    const buttonClass =
        mode === 'dark'
            ? 'bg-blue-600 hover:bg-blue-700 text-white rounded-2xl'
            : 'bg-blue-500 hover:bg-blue-600 text-white rounded-2xl';

    const [name, setName] = useState('');
    const [address, setAddress] = useState('');
    const [pincode, setPincode] = useState('');
    const [mobile, setMobile] = useState('');

    const [errors, setErrors] = useState({
        name: '',
        address: '',
        pincode: '',
        mobile: '',
    });

    const validateName = (value: string) => /^[A-Za-z ]+$/.test(value);
    const validatePincode = (value: string) => /^[0-9]{6}$/.test(value);
    const validateMobile = (value: string) =>
        /^\+?[0-9]{10,12}$/.test(value);

    const handleOrderNow = () => {
        let newErrors = { name: '', address: '', pincode: '', mobile: '' };

        if (!name.trim()) newErrors.name = 'Name is required';
        else if (!validateName(name))
            newErrors.name = 'Only letters and spaces allowed';

        if (!address.trim()) newErrors.address = 'Address is required';

        if (!pincode.trim()) newErrors.pincode = 'Pincode is required';
        else if (!validatePincode(pincode))
            newErrors.pincode = 'Must be exactly 6 digits';

        if (!mobile.trim()) newErrors.mobile = 'Mobile number is required';
        else if (!validateMobile(mobile))
            newErrors.mobile = 'Must be 10-12 digits and can include +';

        setErrors(newErrors);

        if (
            !newErrors.name &&
            !newErrors.address &&
            !newErrors.pincode &&
            !newErrors.mobile
        ) {
            alert('Order placed successfully!');
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 flex items-center justify-center bg-transparent backdrop-blur-md">
            <div className="relative w-full max-w-md px-4">
                <div className={`relative p-6 rounded-lg shadow-lg ${cardClass} border border-gray-300`}>
                    {/* Close Icon at the Modal Boundary */}
                    <button
                        onClick={onClose}
                        className="absolute -top-3 -right-3 bg-gray-300 p-1 rounded-full hover:bg-gray-400"
                    >
                        <AiOutlineClose size={14} className="text-gray-800" />
                    </button>

                    <h2 className="text-xl font-bold mb-4 text-center">
                        Enter Shipping Details
                    </h2>

                    {/* Name Input */}
                    <label className="block text-sm mb-1">Enter the Name:</label>
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className={`w-full p-2 mb-1 border rounded ${inputClass}`}
                        placeholder="Your Name"
                    />
                    {errors.name && <p className="text-red-500 text-sm">{errors.name}</p>}

                    {/* Address Input */}
                    <label className="block text-sm mt-3 mb-1">Enter Full Address:</label>
                    <textarea
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className={`w-full p-2 mb-1 border rounded ${inputClass}`}
                        placeholder="Your Address"
                    />
                    {errors.address && (
                        <p className="text-red-500 text-sm">{errors.address}</p>
                    )}

                    {/* Pincode Input */}
                    <label className="block text-sm mt-3 mb-1">Enter Pincode:</label>
                    <input
                        type="text"
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value)}
                        className={`w-full p-2 mb-1 border rounded ${inputClass}`}
                        placeholder="6-digit Pincode"
                    />
                    {errors.pincode && (
                        <p className="text-red-500 text-sm">{errors.pincode}</p>
                    )}

                    {/* Mobile Number Input */}
                    <label className="block text-sm mt-3 mb-1">Enter Mobile Number:</label>
                    <input
                        type="text"
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value)}
                        className={`w-full p-2 mb-1 border rounded ${inputClass}`}
                        placeholder="+91XXXXXXXXXX"
                    />
                    {errors.mobile && (
                        <p className="text-red-500 text-sm">{errors.mobile}</p>
                    )}

                    {/* Order Button */}
                    <button
                        onClick={handleOrderNow}
                        className={`w-full mt-4 py-2 text-lg font-semibold ${buttonClass}`}
                    >
                        Order Now
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Modal;
