$(document).ready(function () {
  let urlParams = new URLSearchParams(window.location.search),
    movieId = Number(urlParams.get("id")),
    currentDetailMovie = null,
    selectedStarRate = 5;

  let savedTheme = localStorage.getItem("velvetTheme") || "vanilla";
  $("html").attr("data-theme", savedTheme);

  let themesOrder = ["vanilla", "pink", "velvet"];
  $(".theme-cycle-btn").on("click", function () {
    let current = $("html").attr("data-theme") || "vanilla",
    next = themesOrder[(themesOrder.indexOf(current) + 1) % themesOrder.length];
    $("html").attr("data-theme", next);
    localStorage.setItem("velvetTheme", next);
  });

  fetch("https://nora112008.github.io/velvetReel_data/movies.json")
    .then((res) => res.json())
    .then((data) => {
      let validMovies = data.movies.filter(
        (m) => m.isAppropriate === true && m.poster && m.poster.trim() !== ""
      );

      currentDetailMovie = validMovies.find((m) => m.id === movieId) || validMovies[0];
      if (!currentDetailMovie) return;

      renderMovieDetails(currentDetailMovie);
      renderMovieReviews(currentDetailMovie);
    })
    .catch((err) => console.error("Error loading details:", err));

  function renderMovieDetails(movie) {
    let posterPath = `images/${movie.poster}`;
    $(".showcase-backdrop").css("background-image", `url("${posterPath}")`);
    $(".detail-poster").attr("src", posterPath).attr("alt", movie.title);
    $(".detail-cat-badge").text(movie.category);
    $(".detail-rate-badge").html(`<i class="fa-solid fa-star"></i> ${movie.rating}`);
    $(".detail-year-badge").html(`<i class="fa-regular fa-calendar"></i> ${movie.year || "2024"}`);
    $(".detail-title").text(movie.title);
    $(".detail-desc").text(movie.description);
    $(".book-movie-name").text(movie.title);
    document.title = `VelvetReel | ${movie.title}`;
  }

  $(".detail-trailer-btn").on("click", function () {
    openTrailerModal(currentDetailMovie);
  });

  $(".trailer-modal .modal-close-btn, .trailer-modal .modal-backdrop-layer").on("click", function () {
    triggerCinemaShutDown();
  });

  $(".review-book-trigger").on("click", function () {
    $(".review-book-modal").addClass("book-opened");
  });

  $(".close-book-btn, .book-backdrop-layer").on("click", function () {
    $(".review-book-modal").removeClass("book-opened");
    $(".review-form-error").removeClass("show-err");
  });

  $(".star-rating-picker i").on("click", function () {
    selectedStarRate = Number($(this).attr("data-rate"));
    $(".star-rating-picker i").each(function () {
      let starVal = Number($(this).attr("data-rate"));
      $(this).toggleClass("active", starVal <= selectedStarRate);
    });
  });

  function renderMovieReviews(movie) {
  let allReviews = JSON.parse(localStorage.getItem("velvetMovieReviews")) || {},
        userReviews = allReviews[movie.id] || [],
        apiReviews = Array.isArray(movie.reviews) ? movie.reviews : [];

  let combinedReviews = [...userReviews, ...apiReviews];

  $(".reviews-count-pill").text(combinedReviews.length);

  if (combinedReviews.length === 0) {
    $(".reviews-pages-list").html(`
      <div class="empty-book-msg">
        <i class="fa-regular fa-note-sticky"></i>
        <p>No reviews yet for this cartoon. Be the first to sign the album!</p>
      </div>
    `);
    return;
  }

  let html = combinedReviews
    .map((rev) => {
      let author = rev.name || rev.user || rev.author || "Viewer",
        rate = Math.min(5, Math.max(1, Math.round(Number(rev.rating) || 5))),
        text = rev.comment || rev.review || rev.text || "",
        dateText = rev.date || "Verified Audience",
        starsHtml = "★".repeat(rate) + "☆".repeat(5 - rate);

      return `
        <div class="review-note-card">
          <div class="note-top">
            <strong>${author}</strong>
            <span class="note-stars">${starsHtml}</span>
          </div>
          <p>${text}</p>
          <small>${dateText}</small>
        </div>
      `;
    })
    .join("");

  $(".reviews-pages-list").html(html);
}

  $(".add-review-form").on("submit", function (e) {
    e.preventDefault();
    if (!currentDetailMovie) return;

    let name = $(".reviewer-name-input").val().trim(),
    comment = $(".reviewer-comment-input").val().trim();

    if (!name || !comment) {
      $(".review-form-error").addClass("show-err");
      return;
    }

    $(".review-form-error").removeClass("show-err");

    let allReviews = JSON.parse(localStorage.getItem("velvetMovieReviews")) || {};
    if (!allReviews[currentDetailMovie.id]) {
      allReviews[currentDetailMovie.id] = [];
    }

    allReviews[currentDetailMovie.id].unshift({
      name: name,
      rating: selectedStarRate,
      comment: comment,
      date: new Date().toLocaleDateString(),
    });

    localStorage.setItem("velvetMovieReviews", JSON.stringify(allReviews));
    renderMovieReviews(currentDetailMovie);

    $(".reviewer-name-input").val("");
    $(".reviewer-comment-input").val("");
  });
});