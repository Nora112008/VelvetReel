let allMoviesData = [],
currentHeroMovie = null,
heroAutoTimer = null,
currentHeroIndex = 0,
isDraggingOrb = false,
lastDx = 0,
originX = 120,
originY = 60,
cylinderTween = null,
cylinderMovies = [],
bookedTickets = JSON.parse(localStorage.getItem("velvetBookedTickets")) || [],
trendingSwiperInstance = null;



$(document).ready(function(){
    let savedTheme = localStorage.getItem("velvetReelTheme") || "vanilla";
    setWebTheme(savedTheme);
    
    $(".theme-dot").on("click", function(){
      let selectedTheme = $(this).attr("data-theme-btn");
      setWebTheme(selectedTheme);
    });
    
    updateReelBadge();
    updateNavAuth();
    updateBookingsUI();

  $(".nav-link").on("click", function (e) {
    let targetHref = $(this).attr("href");

    if (targetHref && targetHref.startsWith("#")) {
      let $targetSection = $(targetHref);
      if ($targetSection.length) {
        e.preventDefault();
        let navHeight = $(".navbar").outerHeight() || 80;

        window.scrollTo({
          top: $targetSection.offset().top - navHeight,
          behavior: "smooth",
        });

        if ($(".navbar-toggler").is(":visible")) {
          $(".navbar-collapse").collapse("hide");
        }
      }
    }
  });

  $(window).on("scroll", function () {
    let navHeight = $(".navbar").outerHeight() || 80,
     scrollPos = $(window).scrollTop() + navHeight + 25;

    $("header[id], section[id]").each(function () {
      let sectionTop = $(this).offset().top,
       sectionBottom = sectionTop + $(this).outerHeight(),
       sectionId = $(this).attr("id");

      if (scrollPos >= sectionTop && scrollPos < sectionBottom) {
        $(".nav-link").removeClass("active");
        $(`.nav-link[href="#${sectionId}"]`).addClass("active");
      }
    });
  });

    fetch("https://nora112008.github.io/velvetReel_data/movies.json")
    .then((response) => response.json())
    .then((data) => {
        allMoviesData = data.movies.filter((movie) => {
          return (
            movie.isAppropriate === true && 
            movie.poster &&
            movie.poster.trim() !== "" &&
            movie.category !== "Restricted"
          );
        });
        initHeroSection(allMoviesData);
        initMysteryCylinder(allMoviesData);
        renderTrendingGarland(allMoviesData);
    })
    .catch((error) => console.error("Error loading movies:", error));

    $(document).on("click", ".thumb-item", function () {
    let selectedId = Number($(this).attr("data-movie-id")),
     featuredMovies = allMoviesData.slice(0, 15),
     foundIndex = featuredMovies.findIndex((item) => item.id === selectedId);

    if (foundIndex !== -1) {
      currentHeroIndex = foundIndex;
      $(".thumb-item").removeClass("active");
      $(`.thumb-item[data-movie-id="${selectedId}"]`).addClass("active");
      renderHeroMovie(featuredMovies[foundIndex]);
      startHeroAutoSlide(featuredMovies);
    }
  });

  $(".btn-ticket-tear").on("click", function () {
    $(".hero-ticket-card").addClass("ticket-torn");

    setTimeout(() => {
      openBookingModal(currentHeroMovie);
    }, 850);
  });

  $(".booking-modal .modal-close-btn, .booking-modal .modal-backdrop-layer").on("click", function () {
    closeBookingModal();
  });

  $(".time-pill").on("click", function () {
    $(".time-pill").removeClass("active");
    $(this).addClass("active");
  });

  $(".seat-plus-btn").on("click", function () {
    let count = Number($(".seats-count").text());
    if (count < 10) $(".seats-count").text(count + 1);
  });

  $(".seat-minus-btn").on("click", function () {
    let count = Number($(".seats-count").text());
    if (count > 1) $(".seats-count").text(count - 1);
  });


  $(".booking-form").on("submit", function (e) {
    e.preventDefault();
    if (!currentHeroMovie) return;

    let selectedDate = $(".booking-date-input").val(),
    today = new Date().toISOString().split("T")[0];

    if (!selectedDate || selectedDate < today) {
      $(".booking-error-msg").addClass("show-error");
      return;
    }

    $(".booking-error-msg").removeClass("show-error");

    let newBooking = {
      bookingId: Date.now(),
      title: currentHeroMovie.title,
      poster: currentHeroMovie.poster,
      date: selectedDate,
      time: $(".time-pill.active").attr("data-time"),
      seats: Number($(".seats-count").text()),
    };

    bookedTickets.unshift(newBooking);
    localStorage.setItem("velvetBookedTickets", JSON.stringify(bookedTickets));
    updateBookingsUI();
    closeBookingModal();
    triggerConfettiCelebration();

    setTimeout(() => {
      $(".bookings-drawer").addClass("open-drawer");
    }, 350);
  });

  $(".nav-bookings-btn").on("click", function () {
    $(".bookings-drawer").addClass("open-drawer");
  });

  $(".drawer-close-btn, .drawer-backdrop").on("click", function () {
    $(".bookings-drawer").removeClass("open-drawer");
  });

  $(document).on("click", ".cancel-booking-btn", function () {
    let idToRemove = Number($(this).attr("data-booking-id"));
    bookedTickets = bookedTickets.filter((item) => item.bookingId !== idToRemove);
    localStorage.setItem("velvetBookedTickets", JSON.stringify(bookedTickets));
    updateBookingsUI();
  });

    $(".hero-trailer-btn").on("click", function () {
    openTrailerModal(currentHeroMovie);
  });

  $(".modal-close-btn, .modal-backdrop-layer").on("click", function () {
    triggerCinemaShutDown();
  });



  $(".slingshot-orb").on("pointerdown", function (e) {
    isDraggingOrb = true;
    lastDx = 0;
    this.setPointerCapture(e.originalEvent.pointerId);
    $(".aim-guide").css("opacity", 1);
  });

  $(window).on("pointermove", function (e) {
    if (!isDraggingOrb) return;

    let launcherOffset = $(".slingshot-launcher").offset();
    if (!launcherOffset) return;

    let dx = e.pageX - (launcherOffset.left + originX),
     dy = e.pageY - (launcherOffset.top + originY);

    dx = Math.max(-75, Math.min(75, dx));
    dy = Math.max(10, Math.min(115, dy));
    lastDx = dx;

    let bandX = originX + dx,
     bandY = originY + dy;

    $(".slingshot-orb").css({
      left: bandX - 22 + "px",
      top: bandY - 22 + "px",
    });

    $(".rubber-band").attr({ x2: bandX, y2: bandY });
    $(".aim-guide").attr({
      x1: bandX,
      y1: bandY,
      x2: originX - dx * 2.4,
      y2: -220,
    });
  });

 $(window).on("pointerup", function () {
  if (!isDraggingOrb) return;
  isDraggingOrb = false;

  let currentTop = parseFloat($(".slingshot-orb").css("top"));
  $(".aim-guide").css("opacity", 0);

  if (currentTop > 65) {
    let targetX = 98 - lastDx * 2.2,
    aimAngleOffset = -lastDx * 0.65;

    $(".slingshot-orb").animate({ left: targetX + "px", top: "-170px" }, 260, function () {
      hitCylinderCard(aimAngleOffset);
      $(this).css({ left: "98px", top: "38px" });
    });
  } else {
    $(".slingshot-orb").animate({ left: "98px", top: "38px" }, 200);
  }

  $(".rubber-band").attr({ x2: originX, y2: originY });
});

$(".quick-launch-btn").on("click", function () {
  $(".slingshot-orb")
    .animate(
      { top: "110px" },
      {
        duration: 220,
        step: function (now) {
          $(".rubber-band").attr({ x2: 120, y2: now + 22 });
        },
        complete: function () {
          $(".rubber-band").attr({ x2: 120, y2: 60 });
        },
      }
    )
    .animate({ top: "-170px" }, 240, function () {
      hitCylinderCard(0);
      $(this).css({ left: "98px", top: "38px" });
    });
});
    
    $(document).on("click", ".surprise-trailer-btn", function () {
      let movieId = Number($(this).attr("data-movie-id")),
       selectedMovie = allMoviesData.find((m) => m.id === movieId);
      openTrailerModal(selectedMovie);
    });

$(".filter-pill").on("click", function () {
  $(".filter-pill").removeClass("active");
  $(this).addClass("active");

  let selectedCat = $(this).attr("data-category");
  if (selectedCat === "All") {
    renderTrendingGarland(allMoviesData);
  } else {
    let filtered = allMoviesData.filter((m) => m.category && m.category.includes(selectedCat));
    renderTrendingGarland(filtered);
  }
});

$(document).on("click", ".btn-card-trailer", function () {
  let movieId = Number($(this).attr("data-movie-id")),
  movie = allMoviesData.find((m) => m.id === movieId);
  openTrailerModal(movie);
});
});




  