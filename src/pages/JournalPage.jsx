import React, { useState } from 'react';
import { callAI } from '../lib/ai';

const EnergyFlowTracker = ({ entries }) => {
  const today = new Date();
  const days = Array.from({ length: 30 }, (_, i) => {
    const date = new Date();
    date.setDate(today.getDate() - i);
    return date.toLocaleDateString();
  }).reverse();

  const getColor = flow => ({
    'Positive Flow': 'bg-amber-400',
    'Turbulent Flow': 'bg-red-400',
    'Stagnant Flow': 'bg-blue-400'
  }[flow] || 'bg-stone-200');

  return (
    <div className="mt-8">
      <h3 className="text-2xl font-bold text-stone-800 mb-4">Your 30-Day Energy Flow</h3>
      <div className="grid grid-cols-10 gap-2">
        {days.map(day => {
          const entry = entries.find(item => item.date === day);
          return <div key={day} title={entry ? `${day}: ${entry.flow}` : `${day}: No Entry`}>
            <div className={`w-full h-8 rounded ${getColor(entry?.flow)}`} />
          </div>;
        })}
      </div>
      <div className="flex justify-end space-x-4 mt-4 text-sm">
        <span>🟡 Positive</span><span>🔴 Turbulent</span><span>🔵 Stagnant</span>
      </div>
    </div>
  );
};

export default function JournalPage() {
  const [entries, setEntries] = useState([]);
  const [newEntry, setNewEntry] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async event => {
    event.preventDefault();
    const text = newEntry.trim();
    if (!text || text.length > 4000 || isLoading) {
      setError('Write an entry between 1 and 4000 characters.');
      return;
    }
    setIsLoading(true);
    setError('');
    try {
      const { text: flow } = await callAI('/api/ai/journal-flow', { text });
      const entry = { id: Date.now(), date: new Date().toLocaleDateString(), text, flow };
      setEntries(previous => [entry, ...previous]);
      setNewEntry('');
    } catch (err) {
      setError(err.message || 'Could not analyze this entry. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto max-w-4xl p-6 md:py-12">
      <h2 className="text-3xl font-bold text-stone-800 mb-2">My Journal</h2>
      <p className="text-stone-600 mb-8">A private space for your thoughts, reflections, and energy tracking.</p>
      <div className="bg-white p-6 rounded-2xl shadow-xl mb-8">
        <form onSubmit={handleSubmit}>
          <textarea value={newEntry} onChange={e => setNewEntry(e.target.value)}
            maxLength={4000}
            className="w-full p-3 text-stone-700 bg-stone-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
            rows="6" placeholder="What's on your mind today?" />
          <button type="submit" disabled={isLoading || !newEntry.trim()}
            className="w-full mt-4 py-3 font-bold text-white bg-amber-600 rounded-lg hover:bg-amber-700 transition disabled:bg-stone-400">
            {isLoading ? 'Analyzing...' : 'Save Entry'}
          </button>
          {error && <p role="alert" className="text-sm text-center text-red-500 mt-2">{error}</p>}
        </form>
      </div>
      <EnergyFlowTracker entries={entries} />
      <div className="space-y-6 mt-12">
        <h3 className="text-2xl font-bold text-stone-800">Past Entries</h3>
        {entries.length ? entries.map(entry => (
          <div key={entry.id} className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex justify-between items-center mb-2">
              <p className="text-sm text-stone-500 font-semibold">{entry.date}</p>
              <span className="text-xs font-bold">{entry.flow}</span>
            </div>
            <p className="text-stone-700 whitespace-pre-wrap">{entry.text}</p>
          </div>
        )) : <p className="text-stone-500 text-center">You have no journal entries yet.</p>}
      </div>
    </div>
  );
}
