import React from "react";

export default function NewsCard({ article }) {
  return (
    <div className="card">
      {article.urlToImage && (
        <img src={article.urlToImage} alt="news" className="card-img" />
      )}
      <div className="card-body">
        <h3>{article.title}</h3>
        <p>{article.description || "No description available."}</p>
        <a href={article.url} target="_blank" rel="noreferrer" className="read-more">
          Read More →
        </a>
      </div>
    </div>
  );
}
