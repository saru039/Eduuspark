$(function () {
  // --- Global page load effects  ---
  document.body.classList.add("page-ready");

  // --- Section reveal on scroll  ---
  var revealTargets = document.querySelectorAll(
    "section, .card, .feature-card, .blog-card, .course-card, .category-card, .instructor-card, .event-card, .contact-card, .testimonial-card2, .admin-card, .admin-metric-card, .pricing-card, .review-item"
  );
  revealTargets.forEach(function (el) {
    if (!el.classList.contains("reveal")) {
      el.classList.add("reveal");
    }
  });
  if ("IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -10% 0px" });
    revealTargets.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealTargets.forEach(function (el) { el.classList.add("is-visible"); });
  }

  // --- Custom cursor (dot + ring)  ---
  var cursor = document.createElement("div");
  var ring = document.createElement("div");
  cursor.className = "custom-cursor";
  ring.className = "custom-cursor-ring";
  document.body.appendChild(cursor);
  document.body.appendChild(ring);

  var mouseX = window.innerWidth / 2;
  var mouseY = window.innerHeight / 2;
  var ringX = mouseX;
  var ringY = mouseY;
  var rafId = null;

  function renderCursor() {
    cursor.style.transform = "translate3d(" + mouseX + "px," + mouseY + "px,0)";
    ringX += (mouseX - ringX) * 0.15;
    ringY += (mouseY - ringY) * 0.15;
    ring.style.transform = "translate3d(" + ringX + "px," + ringY + "px,0)";
    rafId = requestAnimationFrame(renderCursor);
  }
  rafId = requestAnimationFrame(renderCursor);

  document.addEventListener("mousemove", function (e) {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  document.addEventListener("mousedown", function () {
    cursor.classList.add("is-clicking");
    ring.classList.add("is-clicking");
  });

  document.addEventListener("mouseup", function () {
    cursor.classList.remove("is-clicking");
    ring.classList.remove("is-clicking");
  });

  var hoverSelectors = "a, button, .btn, input, textarea, select, [role='button']";
  document.addEventListener("mouseover", function (e) {
    if (e.target.closest(hoverSelectors)) {
      ring.classList.add("is-hovering");
    }
  });
  document.addEventListener("mouseout", function (e) {
    if (e.target.closest(hoverSelectors)) {
      ring.classList.remove("is-hovering");
    }
  });

  document.addEventListener("touchstart", function () {
    cursor.style.display = "none";
    ring.style.display = "none";
    if (rafId) cancelAnimationFrame(rafId);
  }, { passive: true });

  // --- Header shadow on scroll  ---
  var $nav = $(".main-nav");
  $(window).on("scroll", function () {
    if ($(window).scrollTop() > 20) {
      $nav.addClass("nav-shadow");
    } else {
      $nav.removeClass("nav-shadow");
    }
  });

  // --- Stat counters (home/about)  ---
  var counters = document.querySelectorAll(".stat-number");
  if ("IntersectionObserver" in window && counters.length) {
    var observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var el = entry.target;
          var target = parseInt(el.getAttribute("data-count"), 10);
          var current = 0;
          var step = Math.max(1, Math.floor(target / 60));
          var timer = setInterval(function () {
            current += step;
            if (current >= target) {
              current = target;
              clearInterval(timer);
            }
            el.textContent = current;
          }, 20);
          obs.unobserve(el);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(function (el) { observer.observe(el); });
  } else {
    counters.forEach(function (el) { el.textContent = el.getAttribute("data-count"); });
  }


  // --- Site search overlay  ---
  var $overlay = $("#siteSearch");
  var $searchInput = $overlay.find("input");

  $(".js-open-search").on("click", function () {
    $overlay.addClass("is-open").attr("aria-hidden", "false");
    setTimeout(function () { $searchInput.trigger("focus"); }, 50);
  });

  $(".js-close-search").on("click", function () {
    $overlay.removeClass("is-open").attr("aria-hidden", "true");
  });

  $(document).on("keydown", function (e) {
    if (e.key === "Escape") {
      $overlay.removeClass("is-open").attr("aria-hidden", "true");
    }
  });

  $overlay.on("click", function (e) {
    if (e.target === this) {
      $overlay.removeClass("is-open").attr("aria-hidden", "true");
    }
  });

  $("#siteSearchForm").on("submit", function (e) {
    e.preventDefault();
    var query = $searchInput.val().trim().toLowerCase();
    if (!query) return;

    $(".course-card, .blog-card, .feature-card, .category-card, .instructor-card, .event-card, .contact-card").each(function () {
      var text = $(this).text().toLowerCase();
      $(this).toggle(text.indexOf(query) !== -1);
    });
  });

  // --- Theme toggle (light/dark)  ---
  function applyTheme(theme) {
    if (theme === "dark") {
      $("html").attr("data-theme", "dark");
    } else {
      $("html").removeAttr("data-theme");
    }
    localStorage.setItem("theme", theme);
  }

  $(".theme-toggle").on("click", function () {
    var isDark = $("html").attr("data-theme") === "dark";
    applyTheme(isDark ? "light" : "dark");
  });

  var savedTheme = localStorage.getItem("theme");
  if (savedTheme) {
    applyTheme(savedTheme);
  }

  // --- Course detail tabs  ---
  $(".course-tabs").each(function () {
    var $tabs = $(this);
    var $buttons = $tabs.find(".course-tab");
    var $scope = $tabs.closest("section");
    var $panes = $scope.find(".course-tab-content");

    function activateTab(target) {
      if (!target) return;
      $buttons.removeClass("active").attr("aria-selected", "false");
      $buttons.filter("[data-tab='" + target + "']").addClass("active").attr("aria-selected", "true");

      $panes.removeClass("active").hide();
      $panes.filter("#" + target).addClass("active").show();
    }

    var initialTarget = $buttons.filter(".active").data("tab") || $buttons.first().data("tab");
    activateTab(initialTarget);

    $buttons.on("click", function () {
      var target = $(this).data("tab");
      activateTab(target);
    });
  });

  // --- Course content accordion  ---
  $(".course-content-list").each(function () {
    var $list = $(this);
    $list.find(".course-section-head").on("click", function () {
      var $section = $(this).closest(".course-section");
      var isOpen = $section.hasClass("open");
      $list.find(".course-section").removeClass("open")
        .find(".course-section-head").attr("aria-expanded", "false");
      if (!isOpen) {
        $section.addClass("open");
        $(this).attr("aria-expanded", "true");
      }
    });
  });

  // --- Course filters/sort  ---
  var $courseGrid = $("#courseGrid");
  if ($courseGrid.length) {
    var $courseSearch = $("#courseSearch");
    var $courseCategory = $("#courseCategory");
    var $courseLevel = $("#courseLevel");
    var $courseSort = $("#courseSort");
    var $courseFilterBtn = $("#courseFilterBtn");
    var $courseEmpty = $("#courseEmpty");

    function normalize(text) {
      return (text || "").toString().toLowerCase().trim();
    }

    function getCourseData($card) {
      return {
        title: normalize($card.data("title")),
        author: normalize($card.data("author")),
        tags: normalize($card.data("tags")),
        category: normalize($card.data("category")),
        level: normalize($card.data("level")),
        rating: parseFloat($card.data("rating")) || 0,
        students: parseInt($card.data("students"), 10) || 0,
        date: new Date($card.data("date") || "1970-01-01").getTime()
      };
    }

    function applyCourseFilters() {
      var query = normalize($courseSearch.val());
      var category = normalize($courseCategory.val());
      var level = normalize($courseLevel.val());
      var sortBy = normalize($courseSort.val());

      var $items = $courseGrid.find(".course-card").map(function () {
        var $card = $(this);
        var $col = $card.closest("[class*='col-']");
        var data = getCourseData($card);
        var searchable = [data.title, data.author, data.tags].join(" ");

        var matchesQuery = !query || searchable.indexOf(query) !== -1;
        var matchesCategory = category === "all categories" || data.category === category;
        var matchesLevel = level === "all levels" || data.level === level;
        var matches = matchesQuery && matchesCategory && matchesLevel;

        $col.toggle(matches);

        return {
          col: $col.get(0),
          card: $card.get(0),
          data: data,
          visible: matches
        };
      }).get();

      var visibleItems = $items.filter(function (item) { return item.visible; });

      visibleItems.sort(function (a, b) {
        if (sortBy === "highest rated") {
          return b.data.rating - a.data.rating;
        }
        if (sortBy === "newest") {
          return b.data.date - a.data.date;
        }
        return b.data.students - a.data.students;
      });

      visibleItems.forEach(function (item) {
        $courseGrid.append(item.col);
      });

      $courseEmpty.toggleClass("is-visible", visibleItems.length === 0);
    }

    $courseSearch.on("input", applyCourseFilters);
    $courseCategory.on("change", applyCourseFilters);
    $courseLevel.on("change", applyCourseFilters);
    $courseSort.on("change", applyCourseFilters);
    $courseFilterBtn.on("click", function () {
      applyCourseFilters();
    });

    applyCourseFilters();
  }


  // --- Contact form validation  ---
  var contactForm = document.getElementById("contactForm");
  if (contactForm) {
    var successBox = document.getElementById("contactSuccess");
    var errorBox = document.getElementById("contactError");

    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var isValid = contactForm.checkValidity();

      contactForm.querySelectorAll(".form-control").forEach(function (input) {
        if (!input.checkValidity()) {
          input.classList.add("is-invalid");
        } else {
          input.classList.remove("is-invalid");
        }
      });

      if (isValid) {
        if (successBox) successBox.classList.remove("d-none");
        if (errorBox) errorBox.classList.add("d-none");
        contactForm.reset();
      } else {
        if (errorBox) errorBox.classList.remove("d-none");
        if (successBox) successBox.classList.add("d-none");
      }
    });
  }
  function setFieldValidity(input, isValid) {
    if (!input) return;
    if (isValid) {
      input.classList.remove("is-invalid");
    } else {
      input.classList.add("is-invalid");
    }
  }

  // --- Login form validation  ---
  var loginForm = document.getElementById("loginForm");
  if (loginForm) {
    var loginSuccess = document.getElementById("loginSuccess");
    var loginError = document.getElementById("loginError");

    loginForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var isValid = loginForm.checkValidity();
      loginForm.querySelectorAll(".form-control").forEach(function (input) {
        setFieldValidity(input, input.checkValidity());
      });

      if (isValid) {
        if (loginSuccess) loginSuccess.classList.remove("d-none");
        if (loginError) loginError.classList.add("d-none");
        loginForm.reset();
      } else {
        if (loginError) loginError.classList.remove("d-none");
        if (loginSuccess) loginSuccess.classList.add("d-none");
      }
    });
  }

  // --- Signup form validation  ---
  var signupForm = document.getElementById("signupForm");
  if (signupForm) {
    var signupSuccess = document.getElementById("signupSuccess");
    var signupError = document.getElementById("signupError");

    signupForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var password = signupForm.querySelector("input[name='signup_password']");
      var confirm = signupForm.querySelector("input[name='signup_confirm']");
      var terms = signupForm.querySelector("#agreeTerms");

      var passwordsMatch = password && confirm && password.value === confirm.value && confirm.value.length > 0;
      setFieldValidity(confirm, passwordsMatch);
      if (terms) setFieldValidity(terms, terms.checked);

      var isValid = signupForm.checkValidity() && passwordsMatch && (!terms || terms.checked);
      signupForm.querySelectorAll(".form-control").forEach(function (input) {
        setFieldValidity(input, input.checkValidity());
      });

      if (isValid) {
        if (signupSuccess) signupSuccess.classList.remove("d-none");
        if (signupError) signupError.classList.add("d-none");
        signupForm.reset();
      } else {
        if (signupError) signupError.classList.remove("d-none");
        if (signupSuccess) signupSuccess.classList.add("d-none");
      }
    });
  }

  // --- Categories scroller (home)  ---
  var $catScroll = $(".categories-scroll");
  if ($catScroll.length) {
    var $catCards = $catScroll.find(".category-card");
    var $catControls = $(".categories-controls");
    var $catDots = $catControls.find(".cat-dots");
    var $catPrev = $catControls.find(".cat-prev");
    var $catNext = $catControls.find(".cat-next");
    var scrollEl = $catScroll.get(0);
    var originalCount = $catCards.length;
    var originalWidth = 0;
    var originalOffsets = [];
    var baseOffset = 0;

    if (originalCount) {
      $catCards.clone().addClass("is-clone").prependTo($catScroll);
      $catCards.clone().addClass("is-clone").appendTo($catScroll);
      scrollEl.scrollLeft = scrollEl.scrollWidth / 3;
    }

    function updateLoopMetrics() {
      var $allCards = $catScroll.find(".category-card");
      if (!originalCount || $allCards.length < originalCount * 2) return;
      var middleStart = originalCount;
      baseOffset = $allCards.get(middleStart).offsetLeft;
      var nextBase = $allCards.get(middleStart + originalCount).offsetLeft;
      originalWidth = Math.max(1, nextBase - baseOffset);
      originalOffsets = [];
      for (var i = 0; i < originalCount; i += 1) {
        originalOffsets.push($allCards.get(middleStart + i).offsetLeft - baseOffset);
      }
    }

    updateLoopMetrics();

    $catDots.empty();
    $catCards.each(function (idx) {
      var $dot = $('<button class="cat-dot" type="button" aria-label="Go to category ' + (idx + 1) + '"></button>');
      $dot.on("click", function () {
        var target = baseOffset + (originalOffsets[idx] || 0);
        scrollEl.scrollTo({ left: target, behavior: "smooth" });
      });
      $catDots.append($dot);
    });

    function getStep() {
      if (originalOffsets.length > 1) {
        return Math.max(1, originalOffsets[1] - originalOffsets[0]);
      }
      return $catCards.first().outerWidth(true) || 240;
    }

    function setActiveDot() {
      var scrollLeft = scrollEl.scrollLeft;
      if (originalWidth) {
        scrollLeft = scrollLeft % originalWidth;
        if (scrollLeft < 0) scrollLeft += originalWidth;
      }
      var closest = 0;
      var minDiff = Infinity;
      originalOffsets.forEach(function (offset, idx) {
        var diff = Math.abs(offset - scrollLeft);
        if (diff < minDiff) {
          minDiff = diff;
          closest = idx;
        }
      });
      $catDots.find(".cat-dot").removeClass("is-active").eq(closest).addClass("is-active");
    }

    $catPrev.on("click", function () {
      var step = getStep();
      var current = scrollEl.scrollLeft;
      scrollEl.scrollTo({ left: current - step, behavior: "smooth" });
    });

    $catNext.on("click", function () {
      var step = getStep();
      var current = scrollEl.scrollLeft;
      scrollEl.scrollTo({ left: current + step, behavior: "smooth" });
    });

    $catScroll.on("scroll", function () {
      if (originalWidth) {
        var current = scrollEl.scrollLeft;
        if (current <= 0) {
          scrollEl.scrollLeft = current + originalWidth;
        } else if (current >= originalWidth * 2) {
          scrollEl.scrollLeft = current - originalWidth;
        }
      }
      window.requestAnimationFrame(setActiveDot);
    });

    $catScroll.on("wheel", function (e) {
      e.preventDefault();
      var delta = e.originalEvent.deltaY || e.originalEvent.deltaX || 0;
      this.scrollLeft += delta;
    });

    $(window).on("resize", function () {
      updateLoopMetrics();
      setActiveDot();
    });
    setActiveDot();
  }
});

// --- Fallback tab handler (if jQuery fails to load)  ---
document.addEventListener("DOMContentLoaded", function () {
  var tabGroups = document.querySelectorAll(".course-tabs");
  if (!tabGroups.length) return;

  tabGroups.forEach(function (tabs) {
    var buttons = tabs.querySelectorAll(".course-tab");
    var scope = tabs.closest("section") || document;
    var panes = scope.querySelectorAll(".course-tab-content");
    if (!buttons.length || !panes.length) return;

    function activate(target) {
      if (!target) return;
      buttons.forEach(function (btn) {
        var isActive = btn.getAttribute("data-tab") === target;
        btn.classList.toggle("active", isActive);
        btn.setAttribute("aria-selected", isActive ? "true" : "false");
      });

      panes.forEach(function (pane) {
        var isActivePane = pane.id === target;
        pane.classList.toggle("active", isActivePane);
        pane.style.display = isActivePane ? "block" : "none";
      });
    }

    var activeBtn = tabs.querySelector(".course-tab.active") || buttons[0];
    if (activeBtn) activate(activeBtn.getAttribute("data-tab"));

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activate(btn.getAttribute("data-tab"));
      });
    });
  });
});

