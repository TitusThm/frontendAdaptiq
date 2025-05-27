import { useState } from 'react';

export default function FitnessQuestion({ onNext }) {
  const [selectedOption, setSelectedOption] = useState(null);

  const options = [
    {
      id: 'beginner',
      label: 'Beginner - I am at the beginning of my journey'
    },
    {
      id: 'intermediate',
      label: 'Intermediate - I work out a couple of times but missing real guidance'
    },
    {
      id: 'professional',
      label: 'Professional - Looking for a good personalized training plan'
    }
  ];

  const handleOptionClick = (optionId) => {
    setSelectedOption(optionId);
  };

  return (
    <div className="max-w-3xl mx-auto p-8 rounded-2xl border border-purple-200">
      <h1 className="text-3xl font-semibold mb-8 text-center">
        Personal fitness questions
      </h1>

      <div className="space-y-6">
        <div className="mb-8">
          <h2 className="text-2xl mb-2">1. What is your current fitness status?</h2>
          <p className="text-gray-500">Please select one of the boxes below.</p>
        </div>

        <div className="space-y-4">
          {options.map((option) => (
            <button
              key={option.id}
              onClick={() => handleOptionClick(option.id)}
              className={`w-full p-4 text-left rounded-lg transition-all
                ${
                  selectedOption === option.id
                    ? 'bg-purple-600 text-white'
                    : 'bg-purple-100 hover:bg-purple-200 text-gray-800'
                }
              `}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="flex justify-end mt-8">
          <button
            onClick={() => selectedOption && onNext(selectedOption)}
            className={`px-6 py-2 rounded-lg transition-colors
              ${
                selectedOption
                  ? 'bg-purple-200 hover:bg-purple-300 text-gray-800'
                  : 'bg-gray-100 text-gray-400 cursor-not-allowed'
              }
            `}
            disabled={!selectedOption}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
} 