const menuToggle = document.querySelector('.menu-toggle');
const sidebar = document.querySelector('.sidebar');
const schoolLevel = document.getElementById('school-level');
const platformSubject = document.getElementById('platform-subject');
const amount = document.getElementById('amount');
const submitBtn = document.querySelector('.btn-add-subject');
const operationDone = document.getElementById('operation-done');

document.querySelector('.message-modal-container').addEventListener('click', () => {
    document.querySelector('.message-modal-container').style.display = 'none';
})

function displayMessageModal(messageSymbol, message){
    document.querySelector('.message-modal-container').style.display = 'flex';
    document.querySelector('.message-symbol').innerHTML = messageSymbol;
    document.getElementById('message').textContent = message;
}

menuToggle.addEventListener('click', () => {
    if (menuToggle.textContent === '☰') {
        menuToggle.textContent = '✖';
        sidebar.style.display = 'block';
    } else {
        menuToggle.textContent = '☰';
        sidebar.style.display = 'none';
    }
});

const accessToken = localStorage.getItem('accessToken');
if (!accessToken) {
    window.location.href = "login.html";
}

// ===== Fetch School Levels =====
getSchoolLevel();
function getSchoolLevel() {
    fetch('http://127.0.0.1:8000/manage_tutorlinc/school_levels/', {
        headers: { 'Authorization': `JWT ${accessToken}`, 'Content-Type': 'application/json' }
    })
    .then(res => res.json())
    .then(data => {
        data.forEach(item => {
            const option = document.createElement('option');
            option.value = item.id;
            option.text = item.name;
            schoolLevel.appendChild(option);
        });
        getPlatformSubject(schoolLevel.value);
        schoolLevel.addEventListener('change', () => {
            platformSubject.innerHTML = '';
            getPlatformSubject(schoolLevel.value);
        });
    })
    .catch(err => alert(err));
}

let subjectId;
function getPlatformSubject(schoolLevelId) {
    fetch(`http://127.0.0.1:8000/manage_tutorlinc/platform_subjects/?school_level__id=${schoolLevelId}`, {
        headers: { 'Authorization': `JWT ${accessToken}`, 'Content-Type': 'application/json' }
    })
    .then(res => res.json())
    .then(data => {
        data.forEach(item => {
            const option = document.createElement('option');
            option.value = item.id;
            option.text = item.name;
            platformSubject.appendChild(option);
        });
        subjectId = platformSubject.value;
        platformSubject.addEventListener('change', () => subjectId = platformSubject.value);
    })
    .catch(err => alert(err));
}

// ===== Add / Remove schedules =====
const addScheduleBtn = document.getElementById("add-schedule-btn");
const scheduleFields = document.getElementById("schedule-fields");

function addScheduleItem() {
    const newSchedule = document.createElement("div");
    newSchedule.classList.add("schedule-item");
    newSchedule.innerHTML = `
        <label>Day to Teach</label>
        <select class="day">
            <option value="Monday">Monday</option>
            <option value="Tuesday">Tuesday</option>
            <option value="Wednesday">Wednesday</option>
            <option value="Thursday">Thursday</option>
            <option value="Friday">Friday</option>
            <option value="Saturday">Saturday</option>
            <option value="Sunday">Sunday</option>
        </select>

        <label>Start Time</label>
        <input type="time" class="start-time" required>

        <label>End Time</label>
        <input type="time" class="end-time" required>

        <button type="button" class="remove-schedule">Remove</button>
    `;
    newSchedule.querySelector(".remove-schedule").addEventListener("click", () => {
        // Prevent removing last remaining schedule
        if (scheduleFields.querySelectorAll(".schedule-item").length > 1) {
            newSchedule.remove();
        } else {
            displayMessageModal('&#10004', 'At least one schedule is required.');
            // alert("At least one schedule is required.");
        }
    });
    scheduleFields.appendChild(newSchedule);
}

addScheduleBtn.addEventListener("click", addScheduleItem);

// ===== Handle submit =====
document.getElementById('add-subject-form').addEventListener('submit', function (e) {
    e.preventDefault();
    submitBtn.disabled = true;
    submitBtn.style.opacity = '80%';

    const schedules = [];
    let hasError = false;

    document.querySelectorAll(".schedule-item").forEach(item => {
        const day = item.querySelector(".day").value;
        const start = item.querySelector(".start-time").value;
        const end = item.querySelector(".end-time").value;

        if (!start || !end) return;

        if (start >= end) {
            displayMessageModal('X', `Invalid time for ${day}: Start must be earlier than End.`);
            // alert(`Invalid time for ${day}: Start must be earlier than End.`);
            hasError = true;
            return;
        }

        // Format to HH:mm:ss
        const formatTime = (t) => t.length === 5 ? t + ":00" : t;

        schedules.push({
            day: day,
            start_time: formatTime(start),
            end_time: formatTime(end)
        });
    });

    if (hasError) {
        submitBtn.disabled = false;
        submitBtn.style.opacity = '100%';
        return;
    }

    // Extra safeguard: block submission if no schedules
    if (schedules.length === 0) {
        displayMessageModal('&#10004', 'At least one valid schedule is required.');
        // alert("At least one valid schedule is required.");
        submitBtn.disabled = false;
        submitBtn.style.opacity = '100%';
        return;
    }

    const subjectData = {
        price: amount.value,
        platform_subject_id: subjectId,
        schedule: schedules
    };

    console.log("Submitting payload:", subjectData);
    addSubject(subjectData);
});

// ===== POST request =====
function addSubject(subjectData) {
    fetch(`http://127.0.0.1:8000/manage_tutorlinc/teacher_subjects/`, {
        method: 'POST',
        headers: { 'Authorization': `JWT ${accessToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(subjectData)
    })
    .then(async response => {
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));

            // Handle duplicate subject error from backend
            if (errorData.platform_subject && Array.isArray(errorData.platform_subject)) {
                displayMessageModal('&#10006', errorData.platform_subject[0]); 
                throw new Error(errorData.platform_subject[0]);
            }

            // Handle general validation errors
            if (errorData.non_field_errors) {
                displayMessageModal('&#10006', errorData.non_field_errors[0]);
                throw new Error(errorData.non_field_errors[0]);
            }

            throw new Error('Network or validation error');
        }

        return response.json();
    })
    .then(data => {
        displayMessageModal('&#10004', 'Operation done successfully!');
        clearInput();
        console.log("Response:", data);
    })
    .catch(error => {
        console.error(error);
    })
    .finally(() => {
        submitBtn.disabled = false;
        submitBtn.style.opacity = '100%';
    });
}


// ===== Reset form =====
function clearInput() {
    amount.value = '';
    scheduleFields.innerHTML = '';
    addScheduleItem(); // always leave one schedule field
}

// ===== Initialize with one schedule =====
// document.addEventListener("DOMContentLoaded", () => {
//     addScheduleItem();
// });
