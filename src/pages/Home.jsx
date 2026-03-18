
import { useState, useEffect } from "react";
import axios from "axios";
import "../css/Home.css"

// 1. SMALL COMPONENT — reusable star display
const Stars = ({ n }) => "★".repeat(Math.round(n)) + "☆".repeat(5 - Math.round(n));

// 2. SMALL COMPONENT — a single recipe card
const RecipeCard = ({ recipe }) => (
  <div className="card">
    <div className="card-img" style={{ padding: 0, overflow: 'hidden' }}>
      {recipe.image ? (
        <img src={recipe.image} alt={recipe.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      ) : (
        <span>🍽️</span>
      )}
    </div>
    <div className="card-body">
      {recipe.tags && recipe.tags.length > 0 && <span className="tag">{recipe.tags[0]}</span>}
      <h3>{recipe.name}</h3>
      <p>⏱ {recipe.time} &nbsp; <span className="stars"><Stars n={recipe.rating} /></span> {recipe.rating}</p>
    </div>
  </div>
);

// 3. MAIN COMPONENT — the full landing page
const Home = () => {
  const [query, setQuery] = useState(""); // tracks what user types in search
  const [dietFilter, setDietFilter] = useState("all"); // show all dishes by default
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const fetchRecipes = async () => {
      try {
        const storedUser = localStorage.getItem("user");
        if (!storedUser) {
          setIsLoggedIn(false);
          setLoading(false);
          return;
        }

        const parsedUser = JSON.parse(storedUser);
        setIsLoggedIn(true);

        const res = await axios.get("http://localhost:4090/api/v1/recepies", {
          headers: {
            Authorization: `Bearer ${parsedUser.token}`
          }
        });

        if (res.data && res.data.results) {
          const formattedRecipes = res.data.results.map(r => ({
            id: r.id,
            image: r.image,
            name: r.title,
            time: `${r.readyInMinutes || 30} min`,
            rating: r.spoonacularScore ? (r.spoonacularScore / 20).toFixed(1) : 4.5,
            tags: r.diets || []
          }));
          setRecipes(formattedRecipes);
        } else {
          setRecipes([]);
        }
      } catch (err) {
        console.error("Error fetching recipes:", err);
        setError("Failed to load recipes. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchRecipes();
  }, []);

  // filter recipes: show all OR only ones matching the search + diet selection
  const filtered = recipes.filter(r => {
    const matchesQuery = r.name.toLowerCase().includes(query.toLowerCase());
    const diet = dietFilter.trim().toLowerCase();
    const matchesDiet = diet === "all" || diet === ""
      ? true
      : (r.tags || []).some(tag => tag.toLowerCase() === diet);
    return matchesQuery && matchesDiet;
  });

  return (
    <main className="page-container">

      {/* HERO */}
      <section className="hero">
        <h1>Find & Rate <em>Delicious</em> Recipes</h1>
        <p>Search thousands of recipes based on your dietary preferences. Cook. Rate. Share.</p>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            placeholder="Search recipes... e.g. pasta, salad"
            value={query}
            onChange={e => setQuery(e.target.value)} // update state on every keystroke
          />
          <select value={dietFilter} onChange={e => setDietFilter(e.target.value)}>
            <option value="all">All diets (show all dishes when none selected)</option>
            <option value="vegetarian">Vegetarian</option>
            <option value="vegan">Vegan</option>
            <option value="gluten free">Gluten Free</option>
            <option value="dairy free">Dairy Free</option>
            <option value="ketogenic">Ketogenic</option>
            <option value="paleo">Paleo</option>
          </select>
        </div>
      </section>

      {/* RECIPE GRID */}
      <section className="grid">
        {!isLoggedIn && !loading ? (
          <p className="empty">Please log in to view your personalized dietary recipes.</p>
        ) : loading ? (
          <p className="empty">Loading your personalized recipes...</p>
        ) : error ? (
          <p className="empty">{error}</p>
        ) : (
          <>
            {filtered.map(r => <RecipeCard key={r.id} recipe={r} />)}
            {filtered.length === 0 && <p className="empty">No recipes found for "{query}"</p>}
          </>
        )}
      </section>
    </main>
  );
};

export default Home;