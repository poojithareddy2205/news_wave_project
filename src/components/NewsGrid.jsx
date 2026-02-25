import React from "react";

export default function NewsGrid({ news }) {
  const fallbackImage =
    "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ac/No_image_available.svg/480px-No_image_available.svg.png";

  const safeImage = (url) =>
    url ? `https://images.weserv.nl/?url=${encodeURIComponent(url)}` : fallbackImage;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 px-6 py-8 bg-gray-50">
      {news && news.length > 0 ? (
        news.map((item, i) => (
          <div
            key={i}
            className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-200"
          >
            <div className="w-full h-52 overflow-hidden">
              <img
                src={safeImage(item.image)}
                alt={item.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-4">
              <h2 className="font-semibold text-lg text-gray-800 line-clamp-2 mb-2">
                {item.title}
              </h2>
              <p className="text-gray-600 text-sm line-clamp-3 mb-3">
                {item.description || "No description available."}
              </p>
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-sky-600 text-white px-3 py-1 rounded-md text-sm hover:bg-sky-700"
              >
                Read More
              </a>
            </div>
          </div>
        ))
      ) : (
        <p className="col-span-3 text-center text-gray-500 text-lg mt-10">
          No news available
        </p>
      )}
    </div>
  );
}
