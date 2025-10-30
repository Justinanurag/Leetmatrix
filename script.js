document.addEventListener("DOMContentLoaded", function () {
  const searchButton = document.getElementById("search-btn");
  const userInput = document.getElementById("user-input");
  const statsCards = document.getElementById("stats-cards");
  const profileCard = document.getElementById("profile-card");

  const easyLabel = document.getElementById("easy-label");
  const mediumLabel = document.getElementById("medium-label");
  const hardLabel = document.getElementById("hard-label");

  const easyCircle = document.getElementById("easy-circle");
  const mediumCircle = document.getElementById("medium-circle");
  const hardCircle = document.getElementById("hard-circle");

  const profileImg = document.getElementById("profile-img");
  const profileUsername = document.getElementById("profile-username");
  const profileName = document.getElementById("profile-name");

  async function fetchUserDetails(username) {
    searchButton.classList.add("loading");
    searchButton.disabled = true;
    profileCard.style.display = "none";

    try {
      const response = await fetch(`https://leetcode-stats-api.herokuapp.com/${username}`);
      console.log(response)
      if (!response.ok) throw new Error("User not found");

      const data = await response.json();
      if (data.status !== "success") throw new Error("Invalid response");

      displayUserData(data);
    } catch (error) {
      alert("User not found or API error. Try again.");
      statsCards.innerHTML = "";
    } finally {
      searchButton.classList.remove("loading");
      searchButton.disabled = false;
    }
  }

  function updateProgress(solved, total, labelEl, circleEl) {
    if (total === 0) return;
    const progress = (solved / total) * 100;
    circleEl.style.setProperty("--progress", `${progress}%`);
    labelEl.textContent = `${solved}/${total}`;
  }

  function displayUserData(data) {
    // Profile
    const avatar = data.avatar || "https://assets.leetcode.com/users/default.png";
    profileImg.src = avatar;

    profileUsername.textContent = `@${data.username || data.matchedUser?.username}`;
    profileName.textContent = data.realName || "—";
    profileCard.style.display = "flex";
    setTimeout(() => profileCard.classList.add("show"), 10);

    // Progress
    const easyTotal = data.totalEasy || 1;
    const mediumTotal = data.totalMedium || 1;
    const hardTotal = data.totalHard || 1;

    updateProgress(data.easySolved, easyTotal, easyLabel, easyCircle);
    updateProgress(data.mediumSolved, mediumTotal, mediumLabel, mediumCircle);
    updateProgress(data.hardSolved, hardTotal, hardLabel, hardCircle);

    // Stats Cards
    const acceptanceRate = data.acceptanceRate ? data.acceptanceRate.toFixed(1) + "%" : "N/A";
    const ranking = data.ranking ? `#${data.ranking.toLocaleString()}` : "N/A";
    const contribution = data.contributionPoints || 0;

    const cards = [
      { label: "Total Solved", value: data.totalSolved || 0 },
      { label: "Easy", value: data.easySolved || 0 },
      { label: "Medium", value: data.mediumSolved || 0 },
      { label: "Hard", value: data.hardSolved || 0 },
      { label: "Acceptance", value: acceptanceRate },
      { label: "Global Rank", value: ranking },
      { label: "Contribution", value: contribution },
      { label: "Badges", value: data.badges?.length || 0 },
    ];

    statsCards.innerHTML = cards.map(card => `
      <div class="card">
        <h3>${card.label}</h3>
        <p>${card.value}</p>
      </div>
    `).join("");
  }

  searchButton.addEventListener("click", () => {
    const username = userInput.value.trim();
    if (!username) {
      alert("Please enter a username.");
      return;
    }
    fetchUserDetails(username);
  });

  userInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") searchButton.click();
  });
});