import React from 'react';

const TestComponent = () => {
  return (
    <div className="p-6 max-w-sm mx-auto bg-white rounded-xl shadow-md flex items-center space-x-4 mt-8">
      <div className="flex-shrink-0">
        <div className="h-12 w-12 bg-blue-500 rounded-full flex items-center justify-center text-white">
          <span className="text-xl">T</span>
        </div>
      </div>
      <div>
        <div className="text-xl font-medium text-black">Test Component</div>
        <p className="text-gray-500">This is a test component using Tailwind CSS</p>
      </div>
    </div>
  );
};

export default TestComponent;
