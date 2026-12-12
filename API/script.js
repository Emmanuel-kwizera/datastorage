const FAV_KEY = "favorite_products";
let favorites = JSON.parse(localStorage.getItem(FAV_KEY)) || [];

const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const message = document.getElementById("message");
const resultsGrid = document.getElementById("resultsGrid");
const favoritesGrid = document.getElementById("favoritesGrid");

function saveFavorites() {
  localStorage.setItem(FAV_KEY, JSON.stringify(favorites));
}

async function searchProducts() {
  const query = searchInput.value.trim();
  if (!query) return;

  message.innerText = "Fetching live data...";
  resultsGrid.innerHTML = "";

  try {
    const res = await fetch(`https://dummyjson.com/products/search?q=${encodeURIComponent(query)}`);
    if (!res.ok) throw new Error("Failed to fetch");

    const data = await res.json();
    const products = data.products;

    if (products.length === 0) {
      message.innerText = "No products matched your search.";
      return;
    }

    message.innerText = `Found ${products.length} result(s).`;

    resultsGrid.innerHTML = products.map(product => `
      <div class="card">
        <img src="${product.thumbnail}" alt="${product.title}">
        <h3>${product.title}</h3>
        <p><strong>Category:</strong> ${product.category}</p>
        <p><strong>Price:</strong> $${product.price}</p>
        <button onclick='addFavorite(${JSON.stringify({
          id: product.id,
          title: product.title,
          category: product.category,
          price: product.price,
          thumbnail: product.thumbnail
        })})'>
          Save Favorite
        </button>
      </div>
    `).join("");
  } catch (err) {
    message.innerText = "Failed to load data. Check your internet connection.";
    console.error(err);
  }
}

function addFavorite(product) {
  const exists = favorites.some(item => item.id === product.id);
  if (exists) {
    alert(`${product.title} is already in your favorites!`);
    return;
  }

  favorites.push(product);
  saveFavorites();
  renderFavorites();
}

function removeFavorite(id) {
  favorites = favorites.filter(item => item.id !== id);
  saveFavorites();
  renderFavorites();
}

function renderFavorites() {
  if (favorites.length === 0) {
    favoritesGrid.innerHTML = "<p>No saved products yet.</p>";
    return;
  }

  favoritesGrid.innerHTML = favorites.map(product => `
    <div class="card">
      <img src="${product.thumbnail}" alt="${product.title}">
      <h3>${product.title}</h3>
      <p><strong>Category:</strong> ${product.category}</p>
      <p><strong>Price:</strong> $${product.price}</p>
      <button class="remove" onclick="removeFavorite(${product.id})">
        Remove
      </button>
    </div>
  `).join("");
}

searchBtn.addEventListener("click", searchProducts);
searchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") searchProducts();
});

renderFavorites();