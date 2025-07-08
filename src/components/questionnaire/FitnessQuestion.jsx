import { useState } from 'react';

/**
 * FitnessQuestion Component
 * 
 * First question in the fitness questionnaire that determines the user's current fitness level.
 * This information is crucial for:
 * - Setting appropriate difficulty levels
 * - Determining workout intensity
 * - Customizing the training plan progression
 * 
 * Options:
 * - Beginner: New to fitness or returning after a long break
 * - Intermediate: Regular workouts but needs guidance
 * - Professional: Experienced, seeking optimization
 * 
 * @component
 * @param {Object} props
 * @param {Function} props.onNext - Callback function to proceed to next question
 */
export default function FitnessQuestion({ onNext }) {
  // Track selected fitness level
  const [selectedOption, setSelectedOption] = useState(null);

  // Available fitness level options
  const options = [
    {
      id: 'beginner',
      label: 'Beginner - I am at the beginning of my journey',
      description: 'Perfect for those new to fitness or returning after a break'
    },
    {
      id: 'intermediate',
      label: 'Intermediate - I work out a couple of times but missing real guidance',
      description: 'For regular exercisers seeking structure and improvement'
    },
    {
      id: 'professional',
      label: 'Professional - Looking for a good personalized training plan',
      description: 'For experienced athletes wanting to optimize their training'
    }
  ];

  /**
   * Handle option selection
   * Updates state and automatically proceeds to next question
   * 
   * @param {string} optionId - ID of the selected fitness level
   */
  const handleOptionClick = (optionId) => {
    setSelectedOption(optionId);
    // Do NOT call onNext here; only highlight selection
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
              <div>
                <h3 className="font-medium">{option.label}</h3>
                <p className={`mt-1 ${selectedOption === option.id ? 'text-purple-100' : 'text-gray-600'}`}>
                  {option.description}
                </p>
              </div>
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