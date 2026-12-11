import React, { useState } from 'react';
import { questions } from '../data/questions';
import LoadingScreen from '../components/LoadingScreen';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { callAI } from '../lib/ai';

export default function QuestionnairePage({ userData, onPlanGenerated }) {
  const [answers, setAnswers] = useState(Array(10).fill(null));
  const [problem, setProblem] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const ageGroup = userData?.ageGroup;
  const currentQuestions = questions[ageGroup] || [];

  const handleAnswer = (index, value) => {
    setAnswers(previous => previous.map((answer, i) => i === index ? value : answer));
  };

  const handleSubmit = async () => {
    if (currentQuestions.length !== 10 || answers.length !== currentQuestions.length ||
        answers.some((answer, index) => !currentQuestions[index].o.includes(answer))) {
      setError('Please answer every question using the provided options.');
      return;
    }
    if (problem.trim().length < 10 || problem.trim().length > 1000) {
      setError('Please describe your challenge in 10 to 1000 characters.');
      return;
    }
    if (!userData?.id || !Number.isInteger(Number(userData.age))) {
      setError('Your profile is incomplete. Please sign in again.');
      return;
    }

    setError('');
    setLoading(true);
    try {
      const { plan } = await callAI('/api/plans/generate', {
        age: Number(userData.age),
        ageGroup,
        problem: problem.trim(),
        answers
      });

      await setDoc(doc(db, 'users', userData.id), {
        ...userData,
        questionnaire: {
          answers,
          problem: problem.trim(),
          ageGroup,
          age: Number(userData.age),
          timestamp: new Date().toISOString()
        },
        plan
      });
      onPlanGenerated(plan);
    } catch (err) {
      console.error('Plan generation failed:', err);
      setError(err.message || "Sorry, we couldn't create your plan right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!ageGroup) return <LoadingScreen text="Loading your profile..." />;
  if (loading) return <LoadingScreen text="Crafting your personalized journey..." />;

  return (
    <div className="container mx-auto max-w-3xl p-6 md:py-12">
      <h2 className="text-3xl font-bold text-stone-800 mb-2">A Few Steps to Begin</h2>
      <p className="text-stone-600 mb-8">Your honest answers will help us create a path just for you.</p>
      <div className="space-y-8">
        {currentQuestions.map((item, index) => (
          <div key={index} className="bg-white p-6 rounded-lg shadow-md">
            <p className="font-semibold text-lg mb-4 text-stone-700">{index + 1}. {item.q}</p>
            <div className="flex flex-col md:flex-row md:space-x-4 space-y-2 md:space-y-0">
              {item.o.map(option => (
                <button key={option} onClick={() => handleAnswer(index, option)}
                  className={`flex-1 p-3 rounded-lg border-2 transition ${answers[index] === option ? 'bg-amber-600 text-white border-amber-600' : 'bg-stone-100 hover:bg-stone-200 border-transparent'}`}>
                  {option}
                </button>
              ))}
            </div>
          </div>
        ))}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <label className="font-semibold text-lg mb-4 block text-stone-700">Lastly, in your own words, what is the main challenge you are facing right now?</label>
          <textarea value={problem} onChange={e => setProblem(e.target.value)}
            maxLength={1000}
            className="w-full p-3 mt-2 text-stone-700 bg-stone-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
            rows="4" placeholder="e.g., I feel lost about my career, I struggle with focus..." />
          <p className="text-xs text-stone-500 text-right">{problem.length}/1000</p>
        </div>
        {error && <p role="alert" className="text-red-500 text-center">{error}</p>}
        <button onClick={handleSubmit} disabled={loading} className="w-full py-4 font-bold text-white bg-green-600 rounded-lg hover:bg-green-700 transition duration-300 shadow-lg disabled:opacity-60">
          Create My 14-Day Plan
        </button>
      </div>
    </div>
  );
}