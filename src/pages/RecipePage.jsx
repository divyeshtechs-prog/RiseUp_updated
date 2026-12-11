import React, { useState } from 'react';
import { callAI } from '../lib/ai';

export default function RecipePage() {
  const [ingredients, setIngredients] = useState('');
  const [recipe, setRecipe] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerateRecipe = async () => {
    const text = ingredients.trim();
    if (!text || text.length > 4000 || isLoading) {
      setError('Enter ingredients between 1 and 4000 characters.');
      return;
    }
    setError('');
    setIsLoading(true);
    setRecipe('');
    try {
      const result = await callAI('/api/ai/recipe', { text });
      setRecipe(result.text);
    } catch (err) {
      setError(err.message || 'Sorry, an error occurred while generating your recipe.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto max-w-3xl p-6 md:py-12">
      <h2 className="text-4xl font-bold text-center text-stone-800 mb-4">AI Sattvic Recipe Generator</h2>
      <p className="text-center text-stone-600 max-w-2xl mx-auto mb-8">Nourish your body and mind. Enter the ingredients you have, and our AI will create a simple, calming Sattvic recipe for you.</p>
      <div className="bg-white p-6 rounded-2xl shadow-xl">
        <label className="text-sm font-bold text-stone-600 block mb-2">Your Ingredients</label>
        <textarea value={ingredients} onChange={e => setIngredients(e.target.value)} maxLength={4000}
          className="w-full p-3 text-stone-700 bg-stone-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
          rows="3" placeholder="rice, lentils, spinach, tomato..." />
        <button onClick={handleGenerateRecipe} disabled={isLoading || !ingredients.trim()}
          className="mt-4 w-full py-3 font-bold text-white bg-green-600 rounded-lg hover:bg-green-700 transition disabled:bg-stone-400">
          {isLoading ? 'Creating...' : 'Generate Recipe ✨'}
        </button>
        {error && <p role="alert" className="text-red-500 text-sm text-center mt-4">{error}</p>}
      </div>
      {recipe && <div className="mt-8 bg-white p-8 rounded-2xl shadow-xl whitespace-pre-wrap text-stone-700">{recipe}</div>}
    </div>
  );
}
