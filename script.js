// TV Search - uses the TVMaze API (https://www.tvmaze.com/api)

const form = document.getElementById("search-form");
const input = document.getElementById("search-input");
const message = document.getElementById("message");
const results = document.getElementById("results");

// When the user submits the form, search for what they typed
form.addEventListener("submit", function (event) {
  event.preventDefault(); // stop the page from reloading
  const query = input.value.trim();
  if (query === "") {
    message.textContent = "Please type a show name.";
    return;
  }
  searchShows(query);
});

// Step 1: ask the API for shows that match the text
async function searchShows(query) {
  message.textContent = "Searching...";
  results.innerHTML = "";

  try {
    const url = "https://api.tvmaze.com/search/shows?q=" + encodeURIComponent(query);
    const response = await fetch(url);
    const data = await response.json(); // Step 2: read the JSON
    displayShows(data, query);
  } catch (error) {
    message.textContent = "Something went wrong. Please try again.";
  }
}

// Step 3: build one card for each show and put them on the page
function displayShows(data, query) {
  if (data.length === 0) {
    message.textContent = "No shows found for " + query + ".";
    return;
  }

  message.textContent = data.length + " results for " + query;

  let html = "";

  for (let i = 0; i < data.length; i++) {
    const show = data[i].show;

    // Some shows are missing information, so we use a backup value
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
      summary = show.summary.replace(/<[^>]*>/g, ""); // remove HTML tags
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

  results.innerHTML = html;
}