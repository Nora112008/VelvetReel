function setWebTheme(themeName){
    $("html").attr("data-theme", themeName);
    localStorage.setItem("velvetReelTheme", themeName);
    
    $(".theme-dot").removeClass("active-dot");
    $(`.theme-dot[data-theme-btn="${themeName}"]`).addClass("active-dot");
}

function updateReelBadge(){
    let favorites = JSON.parse(localStorage.getItem("velvetReelFav")) || [],
    watchLater = JSON.parse(localStorage.getItem("velvetReelWatchLater")) || [],
    totalCount = favorites.length + watchLater.length; 

    $("#ReelCount").text(totalCount);
}

function updateNavAuth(){
    let currentUser = JSON.parse(localStorage.getItem("velvetReelUser"));
    if(currentUser && currentUser.name){
        $("#NavAuthBtn span").text(`Hi, ${currentUser.name}`);
    }else{
        $("#NavAuthBtn span").text("VIP login");
    }
}



function renderHeroMovie(movie) {
  if (!movie) return;
  currentHeroMovie = movie;

  let posterPath = `images/${movie.poster}`,
   releaseYear = movie.releaseDate ? movie.releaseDate.slice(0, 4) : "";

  $("#HeroTitle").fadeOut(180, function () {
    $(this).text(movie.title).fadeIn(220);
  });

  $("#HeroDesc").fadeOut(180, function () {
    $(this).text(movie.description).fadeIn(220);
  });

  $("#HeroMeta").html(`
    <span class="meta-item"><i class="fa-solid fa-calendar"></i> ${releaseYear}</span>
    <span class="meta-item"><i class="fa-solid fa-star"></i> ${movie.rating}</span>
    <span class="meta-tag">${movie.category}</span>
  `);

  $("#HeroPoster").attr("src", posterPath).attr("alt", movie.title);
  $("#HeroBackDrop").css("background-image", `url("${posterPath}")`);
  $(".stub-code").text(`VIP-${String(movie.id).padStart(2, "0")}`);
  $("#HeroTicketCard").removeClass("ticket-torn");
}

function initHeroSection(movies) {
  let featuredMovies = movies.slice(0, 15);
  if (featuredMovies.length === 0) return;

  currentHeroIndex = 0;
  renderHeroMovie(featuredMovies[0]);

  let loopMovies = [...featuredMovies, ...featuredMovies],
   thumbsHtml = loopMovies
    .map(
      (movie, index) => `
      <button type="button" class="thumb-item ${index === 0 ? "active" : ""}" data-movie-id="${movie.id}">
        <img src="images/${movie.poster}" alt="${movie.title}">
      </button>
    `
    )
    .join("");

  $("#HeroThumbs").html(thumbsHtml);
  startHeroAutoSlide(featuredMovies);
}

function startHeroAutoSlide(featuredMovies) {
  clearInterval(heroAutoTimer);

  heroAutoTimer = setInterval(() => {
    currentHeroIndex = (currentHeroIndex + 1) % featuredMovies.length;
    let nextMovie = featuredMovies[currentHeroIndex];

    $(".thumb-item").removeClass("active");
    $(`.thumb-item[data-movie-id="${nextMovie.id}"]`).addClass("active");
    renderHeroMovie(nextMovie);
  }, 20000);
}

function openTrailerModal(movie) {
  if (!movie || !movie.trailerId) return;

  $("#trailerModalTitle").text(`${movie.title} - Official Trailer`);
  $("#cinemaScreen").removeClass("curtains-open screen-shutting-down");
  $("#trailerModal").addClass("show-modal");

  setTimeout(() => {
    $("#cinemaScreen").addClass("curtains-open");
  }, 250);

 setTimeout(() => {
    let embedUrl =
      "https://youtube.com/embed/" +
      movie.trailerId +
      "?autoplay=1&rel=0&enablejsapi=1&origin=" +
      window.location.origin;

    $("#ytPlayerContainer").html(
      '<iframe id="ytIframeElement" width="100%" height="100%" src="' +
        embedUrl +
        '" frameborder="0" allow="autoplay; encrypted-media" allowfullscreen></iframe>'
    );
  }, 750);
}

function triggerCinemaShutDown() {
  $("#cinemaScreen").addClass("screen-shutting-down");

  setTimeout(() => {
    closeTrailerModal();
  }, 900);
}

function closeTrailerModal() {
  $("#ytPlayerContainer").html("");
  $("#cinemaScreen").removeClass("curtains-open screen-shutting-down");
  $("#trailerModal").removeClass("show-modal");
}

function triggerConfettiCelebration() {
  if (typeof confetti === "function") {
    confetti({
      particleCount: 90,
      spread: 75,
      origin: { y: 0.6 },
      colors: ["#e06d93", "#e8a550", "#c95b80", "#ffffff"],
    });
    return;
  }

  let colors = ["#e06d93", "#e8a550", "#c95b80", "#ffd166"];
  for (let i = 0; i < 45; i++) {
     let piece = $('<span class="confetti-piece"></span>'),
     moveX = (Math.random() - 0.5) * 360,
     moveY = (Math.random() - 0.8) * 320;
    piece.css({
      position: "fixed",
      left: "50%",
      top: "55%",
      width: "9px",
      height: "9px",
      borderRadius: "2px",
      backgroundColor: colors[i % colors.length],
      zIndex: 9999,
      pointerEvents: "none",
    });
    $("body").append(piece);
    piece.animate(
      {
        left: `+=${moveX}px`,
        top: `+=${moveY}px`,
        opacity: 0,
      },
      900,
      function () {
        $(this).remove();
      }
    );
  }
}

function initMysteryCylinder(movies) {
  if (!movies || movies.length < 8) return;

  let shuffled = [...movies].sort(() => Math.random() - 0.5);
  cylinderMovies = shuffled.slice(0, 8);
  let radius = window.innerWidth < 650 ? 118 : 210;

  let cardsHtml = cylinderMovies
    .map((movie, index) => {
      let angle = index * 45;
      return `
        <div class="mystery-card" data-index="${index}" style="transform: rotateY(${angle}deg) translateZ(210px);">
          <div class="card-face card-front-mystery">
            <i class="fa-solid fa-question"></i>
            <span>Mystery #${index + 1}</span>
          </div>
          <div class="card-face card-back-reveal">
            <img src="images/${movie.poster}" alt="${movie.title}">
            <h5>${movie.title}</h5>
            <button type="button" class="btn-mini-trailer surprise-trailer-btn" data-movie-id="${movie.id}">
              <i class="fa-solid fa-play"></i> Trailer
            </button>
          </div>
        </div>
      `;
    })
    .join("");

  $("#cylinderSpinner").html(cardsHtml);

  if (typeof gsap !== "undefined") {
    if (cylinderTween) cylinderTween.kill();
    cylinderTween = gsap.to("#cylinderSpinner", {
      rotationY: "+=360",
      duration: 14,
      ease: "none",
      repeat: -1,
    });
  }
}

function hitCylinderCard(aimOffset = 0) {
  if (cylinderMovies.length === 0) return;

  if (cylinderTween) {
    cylinderTween.pause();
  }

  let currentRot = 0;
  if (typeof gsap !== "undefined") {
    currentRot = gsap.getProperty("#cylinderSpinner", "rotationY") || 0;
  }

  let normalizedAngle = (((-currentRot + aimOffset) % 360) + 360) % 360,
   hitIndex = Math.round(normalizedAngle / 45) % 8;

  let $hitCard = $(`.mystery-card[data-index="${hitIndex}"]`);
  $hitCard.addClass("is-revealed");
  triggerConfettiCelebration();

  setTimeout(() => {
    $hitCard.removeClass("is-revealed");

    setTimeout(() => {
      let randomMovie = allMoviesData[Math.floor(Math.random() * allMoviesData.length)];
      cylinderMovies[hitIndex] = randomMovie;

      $hitCard.find(".card-back-reveal img").attr("src", `images/${randomMovie.poster}`).attr("alt", randomMovie.title);
      $hitCard.find(".card-back-reveal h5").text(randomMovie.title);
      $hitCard.find(".surprise-trailer-btn").attr("data-movie-id", randomMovie.id);
    }, 350);

    if (cylinderTween) {
      cylinderTween.resume();
    }
  }, 4500);
}