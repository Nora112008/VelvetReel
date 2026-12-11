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

    $(".reel-badge").text(totalCount);
}

function updateNavAuth(){
    let currentUser = JSON.parse(localStorage.getItem("velvetReelUser"));
    if(currentUser && currentUser.name){
        $(".nav-auth-btn span").text(`Hi, ${currentUser.name}`);
    }else{
        $(".nav-auth-btn span").text("VIP login");
    }
}



function renderHeroMovie(movie) {
  if (!movie) return;
  currentHeroMovie = movie;

  let posterPath = `images/${movie.poster}`,
   releaseYear = movie.releaseDate ? movie.releaseDate.slice(0, 4) : "";

  $(".hero-title").fadeOut(180, function () {
    $(this).text(movie.title).fadeIn(220);
  });

  $(".hero-desc").fadeOut(180, function () {
    $(this).text(movie.description).fadeIn(220);
  });

  $(".hero-meta").html(`
    <span class="meta-item"><i class="fa-solid fa-calendar"></i> ${releaseYear}</span>
    <span class="meta-item"><i class="fa-solid fa-star"></i> ${movie.rating}</span>
    <span class="meta-tag">${movie.category}</span>
  `);

  $(".ticket-main img").attr("src", posterPath).attr("alt", movie.title);
  $(".hero-backdrop").css("background-image", `url("${posterPath}")`);
  $(".stub-code").text(`VIP-${String(movie.id).padStart(2, "0")}`);
  $(".hero-ticket-card").removeClass("ticket-torn");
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

  $(".hero-thumbs").html(thumbsHtml);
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

  $(".trailer-modal .modal-movie-title").text(`${movie.title} - Official Trailer`);
  $(".trailer-modal .trailer-frame-wrap").removeClass("curtains-open screen-shutting-down");
  $(".trailer-modal").addClass("show-modal");

  setTimeout(() => {
    $(".trailer-modal .trailer-frame-wrap").addClass("curtains-open");
  }, 250);

 setTimeout(() => {
    let embedUrl =
      "https://youtube.com/embed/" +
      movie.trailerId +
      "?autoplay=1&rel=0&enablejsapi=1&origin=" +
      window.location.origin;

    $(".trailer-modal .yt-player-container").html(
      '<iframe width="100%" height="100%" src="' +
        embedUrl +
        '" frameborder="0" allow="autoplay; encrypted-media" allowfullscreen></iframe>'
    );
  }, 750);
}

function triggerCinemaShutDown() {
  $(".trailer-modal .trailer-frame-wrap").addClass("screen-shutting-down");

  setTimeout(() => {
    closeTrailerModal();
  }, 900);
}

function closeTrailerModal() {
  $(".trailer-modal .yt-player-container").html("");
  $(".trailer-modal .trailer-frame-wrap").removeClass("curtains-open screen-shutting-down");
  $(".trailer-modal").removeClass("show-modal");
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

  $(".cylinder-spinner").html(cardsHtml);

  if (typeof gsap !== "undefined") {
    if (cylinderTween) cylinderTween.kill();
    cylinderTween = gsap.to(".cylinder-spinner", {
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
    currentRot = gsap.getProperty(".cylinder-spinner", "rotationY") || 0;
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



function updateBookingsUI() {
  let totalTickets = bookedTickets.reduce((sum, item) => sum + item.seats, 0);
  $(".bookings-badge").text(totalTickets);

  if (bookedTickets.length === 0) {
    $(".booked-tickets-list").html(`
      <div class="empty-bookings">
        <i class="fa-solid fa-ticket"></i>
        <p>No cinema tickets booked yet. Tear a hero ticket to book!</p>
      </div>
    `);
    return;
  }

  let listHtml = bookedTickets
    .map(
      (ticket) => `
      <div class="booked-ticket-card">
        <img src="images/${ticket.poster}" alt="${ticket.title}">
        <div class="ticket-details">
          <h5>${ticket.title}</h5>
          <span><i class="fa-regular fa-calendar"></i> ${ticket.date} • ${ticket.time}</span>
          <span><i class="fa-solid fa-couch"></i> ${ticket.seats} Ticket(s) • VIP Hall</span>
        </div>
        <button type="button" class="cancel-booking-btn" data-booking-id="${ticket.bookingId}" title="Cancel Booking">
          <i class="fa-solid fa-trash-can"></i>
        </button>
      </div>
    `
    )
    .join("");

  $(".booked-tickets-list").html(listHtml);
}

function openBookingModal(movie) {
  if (!movie) return;

  $(".booking-modal .booking-poster").attr("src", `images/${movie.poster}`);
  $(".booking-modal .booking-category").text(movie.category);
  $(".booking-modal .booking-title").text(movie.title);

  let today = new Date().toISOString().split("T")[0];
  $(".booking-date-input").val(today).attr("min", today);
  $(".booking-error-msg").removeClass("show-error");
  $(".seats-count").text("1");

  $(".booking-modal").addClass("show-modal");
}

function closeBookingModal() {
  $(".booking-modal").removeClass("show-modal");
  $(".booking-error-msg").removeClass("show-error");
  $(".ticket-card").removeClass("ticket-torn");
}



function renderTrendingGarland(moviesList) {
  if (!moviesList) return;

  let slidesHtml = moviesList
    .map((movie) => {
      return `
        <div class="swiper-slide">
          <div class="garland-card">
            <div class="card-poster-wrap">
              <img src="images/${movie.poster}" alt="${movie.title}">
              <span class="card-rating-badge">
                <i class="fa-solid fa-star"></i> ${movie.rating}
              </span>
              <button type="button" class="card-fav-btn" data-movie-id="${movie.id}" title="Add to Favorites">
                <i class="fa-solid fa-heart"></i>
              </button>
            </div>

            <div class="card-body-info">
              <span class="card-cat-tag">${movie.category}</span>
              <h4 class="card-movie-title">${movie.title}</h4>

              <div class="card-actions-row">
                <a href="movie-details.html?id=${movie.id}" class="btn-details-link">
                  <i class="fa-solid fa-circle-info"></i>
                  <span>Details</span>
                </a>
                <button type="button" class="btn-card-trailer" data-movie-id="${movie.id}" title="Watch Trailer">
                  <i class="fa-solid fa-play"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      `;
    })
    .join("");

  $(".trending-wrapper").html(slidesHtml);

  if (typeof Swiper !== "undefined") {
    if (trendingSwiperInstance) {
      trendingSwiperInstance.destroy(true, true);
    }

    let canLoop = moviesList.length > 5;

    trendingSwiperInstance = new Swiper(".trending-swiper", {
      slidesPerView: 1.3,
      slidesPerGroup: canLoop ? 2 : 1,
      spaceBetween: 20,
      loop: canLoop,
      grabCursor: true,
      pagination: {
        el: ".trending-pagination",
        clickable: true,
      },
      breakpoints: {
        450: { slidesPerView: 2, slidesPerGroup: canLoop ? 2 : 1, spaceBetween: 20 },
        650: { slidesPerView: 3, slidesPerGroup: canLoop ? 3 : 1, spaceBetween: 24 },
        850: { slidesPerView: 4, slidesPerGroup: canLoop ? 4 : 1, spaceBetween: 24 },
        1050: { slidesPerView: 5, slidesPerGroup: canLoop ? 5 : 1, spaceBetween: 26 },
      },
      on: {
        touchMove: function (swiper) {
          let velocity = swiper.touches.diff * 0.06,
          clampedAngle = Math.max(-12, Math.min(12, velocity));
          $(".garland-card").css("transform", `rotate(${clampedAngle}deg)`);
        },
        touchEnd: function () {
          if (typeof gsap !== "undefined") {
            gsap.to(".garland-card", {
              rotation: 0,
              duration: 1.1,
              ease: "elastic.out(1, 0.35)",
            });
          } else {
            $(".garland-card").css("transform", "rotate(0deg)");
          }
        },
        slideChangeTransitionStart: function (swiper) {
          let prevBullet = swiper.pagination?.bullets
            ? Array.from(swiper.pagination.bullets).findIndex((b) =>
                b.classList.contains("swiper-pagination-bullet-active")
              )
            : 0;

          let lastIdx = swiper.lastBulletIndex ?? 0,
          isForward = prevBullet >= lastIdx,
          dirAngle = isForward ? -8 : 8;
          swiper.lastBulletIndex = prevBullet;


          if (typeof gsap !== "undefined") {
            gsap.to(".garland-card", {
              rotation: dirAngle,
              duration: 0.25,
              yoyo: true,
              repeat: 1,
              onComplete: () => {
                gsap.to(".garland-card", {
                  rotation: 0,
                  duration: 0.9,
                  ease: "elastic.out(1, 0.35)",
                });
              },
            });
          }
        },
      },
    });
  }
}