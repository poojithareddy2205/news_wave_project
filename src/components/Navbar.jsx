import React from "react";

export default function Navbar({ onCategoryChange, onSearch }) {
  const categories = [
    "Sports",
    "Politics",
    "Health",
    "Entertainment",
    "Technology",
    "Science",
    "Business",
    "World",
  ];

  const handleCategory = (cat) => {
    onCategoryChange(cat.toLowerCase());
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const query = e.target.search.value.trim();
    if (query) onSearch(query);
  };

  return (
    <header className="bg-sky-200 shadow-md p-4 flex flex-wrap justify-between items-center">
      <h1 className="text-2xl font-bold text-gray-800">Trendy News</h1>

      <nav className="flex gap-4 text-gray-700 text-sm font-medium">
        <button onClick={() => onCategoryChange("general")}>All News</button>
        <button onClick={() => onCategoryChange("top")}>Top Headlines</button>
      </nav>

      <form onSubmit={handleSearch} className="flex items-center gap-2">
        <input
          name="search"
          type="text"
          placeholder="Search topic or country..."
          className="border border-gray-400 rounded-lg px-3 py-1"
        />
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-1 rounded-md hover:bg-blue-700"
        >
          Search
        </button>
      </form>

      <div className="w-full flex flex-wrap justify-center mt-3 gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => handleCategory(cat)}
            className="bg-pink-400 text-white rounded-full px-4 py-1 text-sm hover:bg-pink-500"
          >
            {cat}
          </button>
        ))}
      </div>
    </header>
  );
}
