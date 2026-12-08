const form = document.getElementById("search-form");
const input = document.getElementById("search-input");
const message = document.getElementById("message");
const suggestions = document.getElementById("suggestions");
const results = document.getElementById("results");

form.addEventListener("submit", function (event) {
  event.preventDefault(); 
  const query = input.value.trim();
  if (query === "") {
    message.textContent = "Please type a show name.";
    return;
  }
  searchShows(query);
});

async function searchShows(query) {
  message.textContent = "Searching...";
  results.innerHTML = "";

  try {
    const url = "https://api.tvmaze.com/search/shows?q=" + encodeURIComponent(query);
    const response = await fetch(url);
    const data = await response.json(); 
    displayShows(data, query);
  } catch (error) {
    message.textContent = "Something went wrong. Please try again.";
  }
}

function displayShows(data, query, target = results, updateMessage = true) {
  if (data.length === 0) {
   if (updateMessage) {
  message.textContent = "No shows found for " + query + ".";
} else {
  target.textContent = "No suggestions available.";
}
return;
  }

  if (updateMessage) {
  message.textContent = data.length + " results for " + query;
}

  let html = "";
  
  for (let i = 0; i < data.length; i++) {
    const show = data[i].show;

    let image = '<div class="no-image">No image</div>';
    if (show.image) {
      image = '<img src="' + show.image.medium + '" alt="Poster of ' + show.name + '">';
    }

    let rating = "N/A";
    if (show.rating.average) {
      rating = show.rating.average;
    }

    let year = "Unknown year";
    if (show.premiered) {
      year = show.premiered.slice(0, 4);
    }

    let genres = "No genres";
    if (show.genres.length > 0) {
      genres = show.genres.join(", ");
    }

    let summary = "No description available.";
    if (show.summary) {
      summary = show.summary.replace(/<[^>]*>/g, ""); 
    }

    html +=
      '<article class="card">' +
        image +
        '<div>' +
          '<h2>' + show.name + '</h2>' +
          '<p class="info">Rating: ' + rating + ' | ' + year + ' | ' + genres + '</p>' +
          '<details><summary>Read summary</summary><p>' + summary + '</p></details>' +
          '<p><a href="' + show.url + '" target="_blank">View on TVMaze</a></p>' +
        '</div>' +
      '</article>';
  }
 target.innerHTML = html;
}
async function loadSuggestions() {
  const titles = [
    "Friends",
    "Breaking Bad",
    "The Office",
    "Game of Thrones",
    "Sherlock",
    "The Last of Us"
  ];

  try {
    const requests = titles.map(async function(title) {
      const url = "https://api.tvmaze.com/search/shows?q=" + encodeURIComponent(title);
      const response = await fetch(url);
      const data = await response.json();

      return data.length > 0 ? data[0] : null;
    });

    const data = (await Promise.all(requests)).filter(Boolean);

    displayShows(data, "Suggested shows", suggestions, false);

  } catch (error) {
    suggestions.textContent = "Unable to load suggestions.";
  }
}
loadSuggestions();
