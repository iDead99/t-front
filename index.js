const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');

const locationSearchInput = document.getElementById('location-search-input');
const subjectSearchInput = document.getElementById('subject-search-input');

const primaryBtn = document.querySelector('.primary-btn');
const secondaryBtn = document.querySelector('.secondary-btn');

const commentContainer = document.querySelector('.comment-container');
const commentInput = document.getElementById('comment-input');
const submitBtn = document.querySelector('.comment-btn');

const banner1 = document.getElementById('banner-1');
const banner2 = document.getElementById('banner-2');

const bannerNav1 = document.getElementById('banner-nav-1');
const bannerNav2 = document.getElementById('banner-nav-2');

const marqueeText = document.getElementById('marquee-text');

const schoolLevel = document.getElementById('school-level');
const platformSubject = document.getElementById('platform-subject');

const findTeacherBtn = document.querySelector(".primary-btn");
const ctaButtons = document.querySelector(".cta-buttons");
const locationInput = document.getElementById("location-search-input");
const searchBtn = document.getElementById("search-btn");
const searchForm = document.getElementById("search-form");
const teacherSection = document.querySelector(".teacher-list-section");

// ✅ Toggle menu
if (menuToggle) {
    menuToggle.addEventListener('click', () => {
        navLinks?.classList.toggle('show');
        menuToggle.textContent = menuToggle.textContent === '☰' ? '✖' : '☰';
    });
}

// ✅ Start marquee animation safely
if (marqueeText) {
    setTimeout(() => marqueeText.classList.add("animate-marquee"), 3000);
}

// ✅ Banner switching
function showBanner(bannerToShow, bannerToHide, navToHighlight, navToDim) {
    if (!bannerToShow || !bannerToHide || !navToHighlight || !navToDim) return;
    bannerToShow.style.display = 'block';
    bannerToHide.style.display = 'none';
    navToHighlight.style.opacity = '100%';
    navToDim.style.opacity = '40%';
}

bannerNav1?.addEventListener('click', () => showBanner(banner1, banner2, bannerNav1, bannerNav2));
bannerNav2?.addEventListener('click', () => showBanner(banner2, banner1, bannerNav2, bannerNav1));

let toggle = true;
setInterval(() => {
    if (toggle) {
        showBanner(banner2, banner1, bannerNav2, bannerNav1);
    } else {
        showBanner(banner1, banner2, bannerNav1, bannerNav2);
    }
    toggle = !toggle;
}, 8000);

// ✅ Buttons toggle
function hidePrimarySecondaryBtn() {
    if (primaryBtn) primaryBtn.style.display = 'none';
    if (secondaryBtn) secondaryBtn.style.display = 'none';
}
function showPrimarySecondaryBtn() {
    if (primaryBtn) primaryBtn.style.display = 'inline-block';
    if (secondaryBtn) secondaryBtn.style.display = 'inline-block';
}

// ✅ Handle comment submission
document.querySelector('.comment-form')?.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!commentInput.value.trim()) {
        alert("Comment cannot be empty.");
        return;
    }

    submitBtn.disabled = true;
    submitBtn.style.opacity = '50%';
    submitBtn.textContent = 'Adding...';

    addComment();
});

function handleFetchError(error) {
    if (error.message === 'Failed to fetch') {
        alert("🌐 Network error! Please check your internet connection.");
    } else {
        alert(error.message || "❌ Something went wrong.");
    }
}

function addComment() {
    fetch('http://127.0.0.1:8000/manage_tutorlinc/comments/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ comment: commentInput.value })
    })
        .then(res => {
            if (!res.ok) throw new Error("Failed to add comment");
            return res.json();
        })
        .then(() => {
            getComment();
            commentInput.value = '';
        })
        .catch(handleFetchError)
        .finally(() => {
            submitBtn.disabled = false;
            submitBtn.style.opacity = '100%';
            submitBtn.textContent = 'Add comment';
        });
}

function getComment() {
    fetch('http://127.0.0.1:8000/manage_tutorlinc/comments/', {
        headers: { 'Content-Type': 'application/json' }
    })
        .then(res => {
            if (!res.ok) throw new Error("Failed to fetch comments");
            return res.json();
        })
        .then(displayComment)
        .catch(handleFetchError);
}

function displayComment(commentData) {
    if (!commentContainer) return;
    commentContainer.innerHTML = '';
    commentData.forEach(c => {
        const comment = document.createElement('div');
        comment.className = 'comment';
        const commentText = document.createElement('p');
        commentText.textContent = `"${c.comment}"`;
        comment.appendChild(commentText);
        commentContainer.appendChild(comment);
    });
}

// ✅ Fetch all teachers
let imageUrlPrefix = '';
function getAllTeachers() {
    fetch(`http://127.0.0.1:8000/manage_tutorlinc/teachers/`, {
        headers: { 'Content-Type': 'application/json' }
    })
        .then(res => {
            if (!res.ok) throw new Error('Failed to fetch teachers');
            return res.json();
        })
        .then(data => {
            if(!data.length || data.length <=0){
                teacherSection.innerHTML = `
                    <div class="no-results">
                        <p>😔 No tutors available yet.</p>
                    </div>
                `;
                return;
            }
            
            displaySearchResult(data, imageUrlPrefix);
            
        })
        .catch(err => console.error("❌ Teacher fetch error:", err));
}
getAllTeachers();

// ✅ Show search form
findTeacherBtn?.addEventListener("click", (e) => {
    e.preventDefault();
    ctaButtons.style.display = "none";
    searchForm.style.display = "block";
    locationInput.focus();
});

// ✅ Fetch school levels
function getSchoolLevel() {
    fetch("http://127.0.0.1:8000/manage_tutorlinc/school_levels/")
        .then(res => {
            if (!res.ok) throw new Error("Failed to fetch school levels");
            return res.json();
        })
        .then(data => {
            schoolLevel.innerHTML = '<option value="">--Select Level--</option>';
            data.forEach(level => {
                const option = document.createElement("option");
                option.value = level.id;
                option.textContent = level.name;
                schoolLevel.appendChild(option);
            });
        })
        .catch(err => console.error("❌ Error fetching levels:", err));
}
window.addEventListener("DOMContentLoaded", getSchoolLevel);

// ✅ Fetch subjects when level changes
schoolLevel?.addEventListener("change", () => {
    platformSubject.innerHTML = '<option value="">--Select Subject--</option>';
    if (!schoolLevel.value) return;

    fetch(`http://127.0.0.1:8000/manage_tutorlinc/platform_subjects/?school_level__id=${schoolLevel.value}`)
        .then(res => {
            if (!res.ok) throw new Error("Failed to fetch subjects");
            return res.json();
        })
        .then(data => {
            data.forEach(subject => {
                const option = document.createElement("option");
                option.value = subject.name;
                option.textContent = subject.name;
                platformSubject.appendChild(option);
            });
        })
        .catch(err => console.error("❌ Error fetching subjects:", err));
});

// ✅ Handle search
searchBtn?.addEventListener("click", () => {
    const location = locationInput.value.trim();
    const subjectName = platformSubject.value;

    if (!location) return alert("Please enter a location (region, town, or street).");
    if (!subjectName) return alert("Please select a subject.");

    const params = new URLSearchParams({ location, subject_name: subjectName });
    const url = `http://127.0.0.1:8000/manage_tutorlinc/teachers/search/?${params.toString()}`;

    fetch(url)
        .then(res => {
            if (!res.ok) throw new Error("Search request failed");
            return res.json();
        })
        .then(data => {
            imageUrlPrefix = 'http://127.0.0.1:8000/';
            displaySearchResult(data, imageUrlPrefix);
            searchForm.style.display = "none";
            ctaButtons.style.display = "flex";
            document.querySelector("#teacher-list-section")?.scrollIntoView({ behavior: "smooth", block: "center" });
        })
        .catch(err => console.error("❌ Search error:", err));
});

// ✅ Render teacher search results
function displaySearchResult(searchResult, imageUrlPrefix) {
    teacherSection.innerHTML = "";

    if (!searchResult?.length) {
        teacherSection.innerHTML = `
            <div class="no-results">
                <p>😔 No tutors found. Try another search.</p>
            </div>
        `;
        return;
    }

    searchResult.forEach(teacher => {
        const teacherContainer = document.createElement('div');
        teacherContainer.className = 'teacher-container';

        teacherContainer.addEventListener('click', () => {
            if (teacher.id) {
                // ✅ Save subject + level only when a teacher is clicked
                const subjectName = platformSubject.value;
                const schoolLevelName = schoolLevel.options[schoolLevel.selectedIndex]?.textContent || "";
                if (subjectName && schoolLevelName) {
                    localStorage.setItem('searchedSubject', `${subjectName} (${schoolLevelName})`);
                    console.log(localStorage.getItem('searchedSubject'));
                    
                }

                window.location.href = `teacher-preview.html?id=${teacher.id}&type=teacher`;
            }
        });

        // Status
        const statusContainer = document.createElement('div');
        statusContainer.className = 'status-container';
        const activationStatus = document.createElement('span');
        activationStatus.textContent = teacher.availability_status || "Unknown";
        activationStatus.classList.add(
            activationStatus.textContent === 'Active' ? 'activation-status-active' : 'activation-status-inactive'
        );
        statusContainer.appendChild(activationStatus);
        teacherContainer.appendChild(statusContainer);

        // Image
        const teacherImage = document.createElement('img');
        teacherImage.className = 'teacher-image';
        teacherImage.src = `${imageUrlPrefix}${teacher.profile_picture}`;
        teacherImage.alt = "Teacher profile";
        teacherContainer.appendChild(teacherImage);

        // Name
        const teacherName = document.createElement('span');
        teacherName.className = 'teacher-name';
        const teacherGender = teacher.gender === 'Female' ? 'Madam' : 'Sir';
        teacherName.textContent = `${teacherGender} ${teacher.user?.first_name || ''}`;
        teacherContainer.appendChild(teacherName);

        // Location
        const teacherLocationContainer = document.createElement('div');
        teacherLocationContainer.className = 'teacher-location-container';
        const teacherLocation = document.createElement('span');
        teacherLocation.className = 'teacher-location';
        teacherLocation.textContent = `📍${teacher.address?.region || ''} - ${teacher.address?.town || ''} - ${teacher.address?.street || ''}`;
        teacherLocationContainer.appendChild(teacherLocation);
        teacherContainer.appendChild(teacherLocationContainer);

        // Subjects
        const subjectListContainer = document.createElement('div');
        subjectListContainer.className = 'subject-list-container';
        teacher.teacher_subjects?.forEach(subject => {
            const subjectSpan = document.createElement('span');
            subjectSpan.className = 'subject-list';
            subjectSpan.textContent = subject.platform_subject?.name || '';
            subjectListContainer.appendChild(subjectSpan);
        });
        teacherContainer.appendChild(subjectListContainer);

        teacherSection.appendChild(teacherContainer);
    });
}

document.addEventListener("DOMContentLoaded", () => {
  const chatBtn = document.querySelector(".chat-icon");
  const modal = document.getElementById("feedbackModal");
  const closeBtn = modal.querySelector(".close-btn");
  const feedbackForm = document.querySelector(".feedback-form");

  const emailInput = document.getElementById("student-email");
  const feedbackTextarea = document.getElementById("student-feedback");

  const sendingStatus = document.querySelector(".sending-status");
  const sendingStatusMessage = document.getElementById("sending-status-message");

  const submitBtn = document.querySelector(".feedback-submit-btn");
  const btnText = submitBtn.querySelector(".btn-text");
  const btnLoader = submitBtn.querySelector(".btn-loader");

  // Show feedback status
  function displaySendingStatus(message) {
    sendingStatus.style.display = "block";
    sendingStatusMessage.textContent = message;
  }

  // Hide status
  function hideSendingStatus() {
    sendingStatus.style.display = "none";
    sendingStatusMessage.textContent = "";
  }

  // Set loading state
  const setLoading = (isLoading) => {
    submitBtn.disabled = false; // ✅ Always enabled
    btnText.style.display = isLoading ? "none" : "inline";
    btnLoader.style.display = isLoading ? "inline" : "none";
  };

  // Reset success/error when typing
  [emailInput, feedbackTextarea].forEach((input) => {
    input.addEventListener("input", hideSendingStatus);
  });

  // Open modal
  chatBtn?.addEventListener("click", () => modal.classList.add("active"));

  // Close modal
  closeBtn?.addEventListener("click", () => {
        modal.classList.remove("active");
        hideSendingStatus();
    });
  window.addEventListener("click", (e) => {
    if (e.target === modal) {
        modal.classList.remove("active");
        hideSendingStatus();
    }
  });

  // Handle feedback submission
  feedbackForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    setLoading(true);
    hideSendingStatus();

    try {
      const response = await fetch("http://127.0.0.1:8000/manage_tutorlinc/feedbacks/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: emailInput.value.trim(),
          message: feedbackTextarea.value.trim(),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));

        let errorMsg = "❌ Failed to send feedback.";
        if (errorData.email) {
          errorMsg = `❌ Feedback not sent from "${emailInput.value.trim()}": ${errorData.email.join(", ")}`;
        } else if (errorData.message) {
          errorMsg = `❌ Feedback not sent: ${errorData.message.join(", ")}`;
        } else if (errorData.detail) {
          errorMsg = `❌ ${errorData.detail}`;
        }

        throw new Error(errorMsg);
      }

      feedbackForm.reset();
      displaySendingStatus("✅ Feedback sent successfully!");
    } catch (error) {
      displaySendingStatus(error.message);
      console.error("Feedback error:", error);
    } finally {
      setLoading(false);
    }
  });
});