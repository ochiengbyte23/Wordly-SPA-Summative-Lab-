const searchForm = document.getElementById("word-search-form");
const wordInput = document.getElementById("word-input");
const wordDetails = document.getElementById("word-details");
const messageContainer = document.getElementById("message-container");

let currentAudio = null;
//Event listener
searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const word = wordInput.value.trim();
    if (word) {
        fetchWordData(word);

    }
})

//Fetch function
async function fetchWordData(word) {
    messageContainer.innerHtml = "";
    messageContainer.style.display = "none";
    wordDetails.classList.add("hidden");
    try {
        const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);

        if (!response.ok) {
            throw new Error("Word not found. Please try another search.");
        }

        const data = await response.json();
        displayWord(data[0]);

    } catch (error) {
        showError(error.message);
    }

}

const wordTitle = document.getElementById("word-title");
const phonetic = document.getElementById("phonetic");
const audioBtn = document.getElementById("audio-btn");
//display word
function displayWord(data) {
    wordDetails.classList.remove("hidden");

    //set phonetic and sudio
    wordTitle.textContent = data.word;
    phonetic.textContent = data.phonetic;

    //set audio
    const audioSource = data.phonetic.find(p => p.audio !== "").audio;
    if (audioSource) {
        audioBtn.style.display = "block"
        currentAudio = new Audio(audioSource);
        audioBtn.onclick = () => currentAudio.play();
    } else {
        audioBtn.style.display = "none";
    }

}