const body = document.getElementById('body');

const menuToggle = document.querySelector('.menu-toggle');
const sidebar = document.querySelector('.sidebar');

const schoolLevel = document.getElementById('school-level');
const platformSubject = document.getElementById('platform-subject');
const amount = document.getElementById('amount');
const submitBtn = document.querySelector('.btn-edit-subject');
const operationDone = document.getElementById('operation-done');

const scheduleFields = document.getElementById("schedule-fields");
const addScheduleBtn = document.getElementById("add-schedule-btn");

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

document.addEventListener('DOMContentLoaded', function () {
    const params = new URLSearchParams(window.location.search);
    const subjectId = params.get('id');

    if (subjectId) {
        getSchoolLevel().then(() => {
            getParticularSubject(subjectId);
        });

        displayMessageModal('&#8505', 'If a schedule is occupied for this subject, please check the box to mark it as occupied, and then click Update Subject to save the changes.')
    }
});

// ============ Fetch School Levels ============
function getSchoolLevel() {
    return fetch('http://127.0.0.1:8000/manage_tutorlinc/school_levels/', {
        headers: {
            'Authorization': `JWT ${accessToken}`,
            'Content-Type': 'application/json',
        }
    })
    .then(res => {
        if (!res.ok) throw new Error('Network was not ok!');
        return res.json();
    })
    .then(data => {
        schoolLevel.innerHTML = '';
        data.forEach(item => {
            const optionElement = document.createElement('option');
            optionElement.value = item.id;
            optionElement.text = item.name;
            schoolLevel.appendChild(optionElement);
        });

        schoolLevel.addEventListener('change', () => {
            platformSubject.innerHTML = '';
            getPlatformSubject(schoolLevel.value);
        });
    });
}

function getPlatformSubject(schoolLevelId) {
    return fetch(`http://127.0.0.1:8000/manage_tutorlinc/platform_subjects/?school_level__id=${schoolLevelId}`, {
        headers: {
            'Authorization': `JWT ${accessToken}`,
            'Content-Type': 'application/json',
        }
    })
    .then(res => {
        if (!res.ok) throw new Error('Network was not ok!');
        return res.json();
    })
    .then(data => {
        platformSubject.innerHTML = '';
        data.forEach(item => {
            const optionElement = document.createElement('option');
            optionElement.value = item.id;
            optionElement.text = item.name;
            platformSubject.appendChild(optionElement);
        });
    });
}

// ============ Fetch Existing Subject ============
function getParticularSubject(id) {
    fetch(`http://127.0.0.1:8000/manage_tutorlinc/teacher_subjects/${id}/`, {
        headers: {
            'Authorization': `JWT ${accessToken}`,
            'Content-Type': 'application/json',
        }
    })
    .then(res => {
        if (!res.ok) throw new Error('Network was not ok!');
        return res.json();
    })
    .then(data => {
        schoolLevel.value = data.platform_subject.school_level.id;

        getPlatformSubject(data.platform_subject.school_level.id).then(() => {
            platformSubject.value = data.platform_subject.id;
        });

        amount.value = data.price;

        // Prefill schedules
        scheduleFields.innerHTML = "";
        data.schedule.forEach(sch => 
            addScheduleRow(sch.day, sch.start_time, sch.end_time, sch.is_occupied)
        );
    })
    .catch(err => alert(err));
}

// ============ Add / Remove Schedules ============
function addScheduleRow(day = "Monday", start = "", end = "", isOccupied = false) {
    const newSchedule = document.createElement("div");
    newSchedule.classList.add("schedule-item");
    newSchedule.innerHTML = `
        <div class="action-container">
            <label class="toggle-label">
                <input type="checkbox" class="is-occupied" ${isOccupied ? "checked" : ""}>
                Occupied
            </label>
            <button type="button" class="remove-schedule">Remove</button>
        </div>

        <label>Day to Teach</label>
        <select class="day">
            <option value="Monday" ${day === "Monday" ? "selected" : ""}>Monday</option>
            <option value="Tuesday" ${day === "Tuesday" ? "selected" : ""}>Tuesday</option>
            <option value="Wednesday" ${day === "Wednesday" ? "selected" : ""}>Wednesday</option>
            <option value="Thursday" ${day === "Thursday" ? "selected" : ""}>Thursday</option>
            <option value="Friday" ${day === "Friday" ? "selected" : ""}>Friday</option>
            <option value="Saturday" ${day === "Saturday" ? "selected" : ""}>Saturday</option>
            <option value="Sunday" ${day === "Sunday" ? "selected" : ""}>Sunday</option>
        </select>

        <label>Start Time</label>
        <input type="time" class="start-time" value="${start}" required>

        <label>End Time</label>
        <input type="time" class="end-time" value="${end}" required>
    `;

    // Prevent removing all schedules
    newSchedule.querySelector(".remove-schedule").addEventListener("click", () => {
        if (scheduleFields.querySelectorAll(".schedule-item").length > 1) {
            newSchedule.remove();
        } else {
            displayMessageModal('X', 'You must have at least one schedule for this subject.')
            // alert("You must have at least one schedule for this subject.");
        }
    });

    scheduleFields.appendChild(newSchedule);
}



addScheduleBtn.addEventListener("click", () => addScheduleRow());

// ============ Handle Submit ============
document.getElementById('edit-subject-form').addEventListener('submit', function (e) {
    e.preventDefault();
    submitBtn.disabled = true;
    submitBtn.style.opacity = '80%';

    const params = new URLSearchParams(window.location.search);
    const teacherSubjectId = params.get('id');

    const schedules = [];
    let hasError = false;

    document.querySelectorAll(".schedule-item").forEach(item => {
        const day = item.querySelector(".day").value;
        const start = item.querySelector(".start-time").value;
        const end = item.querySelector(".end-time").value;
        const isOccupied = item.querySelector(".is-occupied").checked;

        if (!start || !end) return;

        if (start >= end) {
            displayMessageModal('X', `Invalid time for ${day}: Start must be earlier than End.`)
            // alert(`Invalid time for ${day}: Start must be earlier than End.`);
            hasError = true;
            return;
        }

        const formatTime = (t) => t.length === 5 ? t + ":00" : t;

        schedules.push({
            day: day,
            start_time: formatTime(start),
            end_time: formatTime(end),
            is_occupied: isOccupied
        });
    });

    if (hasError) {
        submitBtn.disabled = false;
        submitBtn.style.opacity = '100%';
        return;
    }

    const subjectData = {
        platform_subject_id: parseInt(platformSubject.value),
        price: parseFloat(amount.value),
        schedule: schedules
    };

    if (teacherSubjectId) {
        updateSubject(teacherSubjectId, subjectData);
    }
});

// ============ PUT Request ============
function updateSubject(id, subjectData) {
    fetch(`http://127.0.0.1:8000/manage_tutorlinc/teacher_subjects/${id}/`, {
        method: 'PUT',
        headers: {
            'Authorization': `JWT ${accessToken}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(subjectData)
    })
    .then(res => {
        if (!res.ok) throw new Error('Network was not ok!');
        return res.json();
    })
    .then(data => {
        if(data){
            displayMessageModal('&#10004', 'Operation done successfully!')
            submitBtn.disabled = false;
            submitBtn.style.opacity = '100%';
            getParticularSubject(id);
        }
    })
    .catch(err => {
        alert(err);
        submitBtn.disabled = false;
        submitBtn.style.opacity = '100%';
    });
}
