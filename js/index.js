let allMoviesData = [],
currentHeroMovie = null,
 heroAutoTimer = null,
 currentHeroIndex = 0,
  isDraggingOrb = false,
   lastDx = 0,
   originX = 120,
   originY = 60,
   cylinderTween = null,
 cylinderMovies = [];


$(document).ready(function(){
    let savedTheme = localStorage.getItem("velvetReelTheme") || "vanilla";
    setWebTheme(savedTheme);

    $(".theme-dot").on("click", function(){
        let selectedTheme = $(this).attr("data-theme-btn");
        setWebTheme(selectedTheme);
    });
    
    updateReelBadge();
    updateNavAuth();
    
    $(".nav-link").on("click", function(){
        $(".nav-link").removeClass("active");
        $(this).addClass("active");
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

    $("#TearTicketBtn").on("click", function(){
        $("#HeroTicketCard").addClass("ticket-torn");

      setTimeout(() => {
      let targetEl = document.getElementById("Slingshot") || document.getElementById("Trending");
      if (targetEl) {
        window.scrollTo({
          top: targetEl.offsetTop - 80,
          behavior: "smooth",
        });
      }
    }, 950);
  });

    $("#HeroTrailerBtn").on("click", function () {
    openTrailerModal(currentHeroMovie);
  });

  $("#CloseTrailerBtn, #CloseTrailerOverlay").on("click", function () {
    triggerCinemaShutDown();
  });



  $("#SlingshotOrb").on("pointerdown", function (e) {
    isDraggingOrb = true;
    lastDx = 0;
    this.setPointerCapture(e.originalEvent.pointerId);
    $("#AimGuide").css("opacity", 1);
  });

  $(window).on("pointermove", function (e) {
    if (!isDraggingOrb) return;

    let launcherOffset = $("#SlingshotLauncher").offset();
    if (!launcherOffset) return;

    let dx = e.pageX - (launcherOffset.left + originX),
     dy = e.pageY - (launcherOffset.top + originY);

    dx = Math.max(-75, Math.min(75, dx));
    dy = Math.max(10, Math.min(115, dy));
    lastDx = dx;

    let bandX = originX + dx,
     bandY = originY + dy;

    $("#SlingshotOrb").css({
      left: bandX - 22 + "px",
      top: bandY - 22 + "px",
    });

    $("#BandLeft, #BandRight").attr({ x2: bandX, y2: bandY });
    $("#AimGuide").attr({
      x1: bandX,
      y1: bandY,
      x2: originX - dx * 2.4,
      y2: -220,
    });
  });

 $(window).on("pointerup", function () {
  if (!isDraggingOrb) return;
  isDraggingOrb = false;

  let currentTop = parseFloat($("#SlingshotOrb").css("top"));
  $("#AimGuide").css("opacity", 0);

  if (currentTop > 65) {
    let targetX = 98 - lastDx * 2.2,
    aimAngleOffset = -lastDx * 0.65;

    $("#SlingshotOrb").animate({ left: targetX + "px", top: "-170px" }, 260, function () {
      hitCylinderCard(aimAngleOffset);
      $(this).css({ left: "98px", top: "38px" });
    });
  } else {
    $("#SlingshotOrb").animate({ left: "98px", top: "38px" }, 200);
  }

  $("#BandLeft, #BandRight").attr({ x2: originX, y2: originY });
});

$("#QuickLaunchBtn").on("click", function () {
  $("#SlingshotOrb")
    .animate(
      { top: "110px" },
      {
        duration: 220,
        step: function (now) {
          $("#BandLeft, #BandRight").attr({ x2: 120, y2: now + 22 });
        },
        complete: function () {
          $("#BandLeft, #BandRight").attr({ x2: 120, y2: 60 });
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
});


$(".nav-link").on("click", function () {
    $(".nav-link").removeClass("active");
    $(this).addClass("active");

    if ($(".navbar-toggler").is(":visible")) {
      $("#navbarSupportedContent").collapse("hide");
    }
  });

  