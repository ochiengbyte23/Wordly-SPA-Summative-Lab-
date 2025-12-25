const searchForm = document.getElementById("word-search-form");
const wordInput = document.getElementById("word-input");
const wordDetails = document.getElementById("word-details");
const messageContainer = document.getElementById("message-container");
const wordTitle = document.getElementById("word-title");
const phonetic = document.getElementById("phonetic");
const audioBtn = document.getElementById("audio-btn");
const favoriteBtn = document.getElementById("favorite-btn");
const meaningsContainer = document.getElementById("meanings-container");
const sourceContainer = document.getElementById("source-container");

let currentAudio = null;
let savedWords = new Set();

// Event listener for search form
searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const word = wordInput.value.trim();
    if (word) {
        fetchWordData(word);
    }
});

// Event listener for favorite button
favoriteBtn.addEventListener("click", () => {
    const word = wordTitle.textContent.toLowerCase();
    toggleFavorite(word);
});

// Fetch function with improved error handling
async function fetchWordData(word) {
    // Clear previous messages and hide word details
    messageContainer.innerHTML = "";
    messageContainer.style.display = "none";
    wordDetails.classList.add("hidden");

    // Show loading message
    showMessage("Searching for word...", "info");

    try {
        const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);

        if (!response.ok) {
            if (response.status === 404) {
                throw new Error("Word not found. Please try another search.");
            } else {
                throw new Error("API request failed. Please try again later.");
            }
        }

        const data = await response.json();
        messageContainer.style.display = "none";
        displayWord(data[0]);

    } catch (error) {
        if (error.message.includes("Failed to fetch") || error.name === "TypeError") {
            showError("Network error. Please check your internet connection.");
        } else {
            showError(error.message);
        }
    }
}

// Display word with all details
function displayWord(data) {
    wordDetails.classList.remove("hidden");

    // Set word title and phonetic
    wordTitle.textContent = data.word;
    phonetic.textContent = data.phonetic || "";

    // Update favorite button state
    updateFavoriteButton(data.word.toLowerCase());

    // Set audio functionality
    const audioSource = data.phonetics.find(p => p.audio !== "")?.audio;
    if (audioSource) {
        audioBtn.style.display = "inline-block";
        currentAudio = new Audio(audioSource);
        audioBtn.onclick = () => {
            currentAudio.play().catch(err => {
                showError("Unable to play audio.");
            });
        };
    } else {
        audioBtn.style.display = "none";
    }

    // Handle Meanings - show part of speech, definitions, and examples
    meaningsContainer.style.display = "block";
    meaningsContainer.innerHTML = data.meanings.map(meaning => `
        <div class="meaning-section">
            <p class="part-of-speech"><strong>${meaning.partOfSpeech}</strong></p>
            <ul class="definitions-list">
                ${meaning.definitions.map(def => `
                    <li>
                        <span class="definition">${def.definition}</span>
                        ${def.example ? `<p class="example"><em>Example: "${def.example}"</em></p>` : ''}
                    </li>
                `).join('')}
            </ul>
        </div>
    `).join('');

    // Handle Source
    if (data.sourceUrls && data.sourceUrls.length > 0) {
        const sourceUrl = data.sourceUrls[0];
        sourceContainer.innerHTML = `<p>Source: <a href="${sourceUrl}" target="_blank" rel="noopener noreferrer">${sourceUrl}</a></p>`;
    } else {
        sourceContainer.innerHTML = "";
    }

    // Apply dynamic styling to highlight if word is saved
    applyDynamicStyling();
}

// Show error message
function showError(msg) {
    wordDetails.classList.add('hidden');
    messageContainer.style.display = 'block';
    messageContainer.className = 'message-box error';
    messageContainer.innerHTML = `<p class="error-message">⚠️ ${msg}</p>`;
}

// Show info message
function showMessage(msg, type = "info") {
    messageContainer.style.display = 'block';
    messageContainer.className = `message-box ${type}`;
    messageContainer.innerHTML = `<p>${msg}</p>`;
}

// Toggle favorite status
function toggleFavorite(word) {
    if (savedWords.has(word)) {
        savedWords.delete(word);
    } else {
        savedWords.add(word);
    }
    updateFavoriteButton(word);
    applyDynamicStyling();
}

// Update favorite button appearance
function updateFavoriteButton(word) {
    if (savedWords.has(word)) {
        favoriteBtn.textContent = "❤️";
        favoriteBtn.title = "Remove from favorites";
    } else {
        favoriteBtn.textContent = "🤍";
        favoriteBtn.title = "Add to favorites";
    }
}

// Apply dynamic styling based on saved words
function applyDynamicStyling() {
    const currentWord = wordTitle.textContent.toLowerCase();
    const wordHeader = document.querySelector('.word-header');

    if (savedWords.has(currentWord)) {
        // Dynamically update CSS for saved words
        wordHeader.style.backgroundColor = "#fff3cd";
        wordHeader.style.padding = "10px";
        wordHeader.style.borderRadius = "4px";
        wordHeader.style.border = "2px solid #ffc107";
        wordHeader.style.transition = "all 0.3s ease";
    } else {
        // Remove styling for non-saved words
        wordHeader.style.backgroundColor = "";
        wordHeader.style.padding = "";
        wordHeader.style.borderRadius = "";
        wordHeader.style.border = "";
    }
}

// Optional: Theme toggle functionality
function toggleTheme() {
    document.body.classList.toggle('dark-theme');
    const isDark = document.body.classList.contains('dark-theme');

    // Dynamically update CSS variables or styles
    if (isDark) {
        document.body.style.backgroundColor = "#1a1a1a";
        document.body.style.color = "#ffffff";
        document.querySelector('.app-container').style.backgroundColor = "#2d2d2d";
    } else {
        document.body.style.backgroundColor = "#ffffff";
        document.body.style.color = "#000000";
        document.querySelector('.app-container').style.backgroundColor = "#f9f9f9";
    }
}