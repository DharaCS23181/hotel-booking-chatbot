export default function SuggestionChips({ onSelect }) {
  const suggestions = [
    "Hotels in Goa",
    "4-star hotels in Mumbai",
    "Hotels near Baga Beach",
    "Find a hotel in Delhi under ₹5000"
  ];

  return (
    <div className="flex flex-wrap gap-2 mb-4">
      {suggestions.map((suggestion, index) => (
        <button
          key={index}
          onClick={() => onSelect(suggestion)}
          className="bg-bg-secondary border border-indigo-100 text-brand-red text-sm py-2 px-4 rounded-full hover:bg-brand-red/10 hover:border-indigo-300 transition-colors shadow-sm"
        >
          {suggestion}
        </button>
      ))}
    </div>
  );
}
