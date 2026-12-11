import React, { useState } from 'react';
import { articlesData } from '../data/articles';
import { callAI } from '../lib/ai';

export default function ArticlesPage() {
  const [expandedId, setExpandedId] = useState(null);
  const [summaries, setSummaries] = useState({});
  const [loadingSummary, setLoadingSummary] = useState(null);
  const [error, setError] = useState('');

  const handleArticleSummary = async (articleId, content) => {
    if (summaries[articleId] || loadingSummary === articleId) return;
    setLoadingSummary(articleId);
    setError('');
    try {
      const { text } = await callAI('/api/ai/article-summary', { text: content });
      setSummaries(previous => ({ ...previous, [articleId]: text }));
    } catch (err) {
      setError(err.message || 'Error generating summary.');
    } finally {
      setLoadingSummary(null);
    }
  };

  return (
    <div className="container mx-auto max-w-4xl p-6 md:py-12">
      <h2 className="text-3xl font-bold text-stone-800 mb-2">Wisdom for the Path</h2>
      <p className="text-stone-600 mb-8">Read and reflect on articles designed to support your journey.</p>
      {error && <p role="alert" className="text-red-500 mb-4">{error}</p>}
      <div className="space-y-6">
        {articlesData.map(article => (
          <div key={article.id} className="bg-white p-6 rounded-2xl shadow-lg">
            <h3 className="text-2xl font-bold text-stone-800 mb-2">{article.title}</h3>
            <p className="text-stone-600 mb-4 whitespace-pre-wrap">{expandedId === article.id ? article.content : article.excerpt}</p>
            {summaries[article.id] && (
              <div className="my-4 p-4 bg-blue-50 border-l-4 border-blue-500 text-blue-800 rounded-r-lg">
                <h4 className="font-bold mb-2">✨ AI Summary</h4>
                <p className="whitespace-pre-wrap">{summaries[article.id]}</p>
              </div>
            )}
            <div className="flex items-center gap-4">
              <button onClick={() => setExpandedId(expandedId === article.id ? null : article.id)}
                className="font-semibold text-amber-600 hover:text-amber-700">
                {expandedId === article.id ? 'Read Less' : 'Read More'} →
              </button>
              <button onClick={() => handleArticleSummary(article.id, article.content)}
                disabled={loadingSummary === article.id || Boolean(summaries[article.id])}
                className="font-semibold text-blue-600 disabled:text-stone-400">
                {loadingSummary === article.id ? 'Summarizing...' : summaries[article.id] ? '✓ Summarized' : 'Summarize with AI ✨'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
