document.addEventListener("DOMContentLoaded", () => {
  const loginBtn = document.getElementById("login-btn");
  const fetchBtn = document.getElementById("fetch-btn");
  const resultsDiv = document.getElementById("results");
  const statusDiv = document.getElementById("status-message");
  const userInfoDiv = document.getElementById("user-info");

  // Check for login query params (simple client-side check)
  const urlParams = new URLSearchParams(window.location.search);
  const loggedIn = urlParams.get("loggedIn");
  const name = urlParams.get("name");

  if (loggedIn === "true") {
    userInfoDiv.innerHTML = `Welcome back, <strong>${name}</strong>!`;
    loginBtn.style.display = "none";
  }

  fetchBtn.addEventListener("click", async () => {
    statusDiv.className = "status-message";
    statusDiv.style.display = "none";
    resultsDiv.innerHTML =
      '<p style="text-align:center; color: #94a3b8;">Loading...</p>';

    try {
      const response = await fetch("/api/external-data");

      if (!response.ok) {
        // Handle rate limiting and other errors
        if (response.status === 429) {
          throw new Error("Rate limit exceeded! You are clicking too fast.");
        }
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to fetch data");
      }

      const data = await response.json();
      renderData(data.data);
    } catch (error) {
      showError(error.message);
      resultsDiv.innerHTML = "";
    }
  });

  function renderData(posts) {
    resultsDiv.innerHTML = "";
    const grid = document.createElement("div");
    grid.className = "card-grid";

    posts.forEach((post) => {
      const card = document.createElement("div");
      card.className = "card";
      card.innerHTML = `
        <h3>${post.title.substring(0, 30)}...</h3>
        <p>${post.body.substring(0, 100)}...</p>
      `;
      grid.appendChild(card);
    });

    resultsDiv.appendChild(grid);
  }

  function showError(message) {
    statusDiv.textContent = message;
    statusDiv.className = "status-message error";
    statusDiv.style.display = "block";
  }
});
