
const teacherAdditionalDataContainer = document.querySelector('.teacher-additional-data-container');

const fullName = document.getElementById('full-name');
const inquirySubject = document.getElementById('inquiry-subject');
const email = document.getElementById('email');
const phone = document.getElementById('phone');
const message = document.getElementById('message');

const formModal = document.getElementById('form-modal');
const operationDoneModal = document.getElementById('operation-done-modal');
const operationDoneBtn = document.getElementById('operation-done-btn');

const inquiryBtn = document.querySelector('.inquiry-btn');
const teacherStatusMessage = document.querySelector('.teacher-status-msg');
const submitBtn = document.querySelector('.btn-submit');

const inactiveModalContainer = document.querySelector('.inactive-modal-container');
const btnYes = document.getElementById('btn-yes');
const btnNo = document.getElementById('btn-no');

// -------------------- Init --------------------
let teacherId;
document.addEventListener('DOMContentLoaded', () => { 
    const params = new URLSearchParams(window.location.search);
    teacherId = params.get('id');
    const type = params.get('type'); 

    if (teacherId) {
        getTeacherWithSubjects(teacherId);
        // getSubjects(teacherId);
        getAddress(teacherId);
    }
});


function getTeacherWithSubjects(teacherId) {
    fetch(`http://127.0.0.1:8000/manage_tutorlinc/teacher_subjects/?teacher__id=${teacherId}`)
        .then(res => res.json())
        .then(data => {
            displayTeacherProfile(data);
        })
        .catch(err => console.error("❌ Error fetching teacher + subjects:", err));
}


function displayTeacherProfile(subjectsData) {
    if (!subjectsData.length) return;

    // ✅ Teacher info is the same for all subjects, just take the first one
    const teacher = subjectsData[0].teacher;

    // Profile Image
    const teacherImageContainer = document.querySelector('.teacher-image-container');
    teacherImageContainer.innerHTML = "";
    const teacherImage = document.createElement('img');
    teacherImage.className = 'teacher-image';
    teacherImage.src = teacher.profile_picture || "./images/logo.png";
    teacherImage.onerror = () => teacherImage.src = "./images/logo.png";
    teacherImageContainer.appendChild(teacherImage);

    // Teacher Name
    const teacherName = document.getElementById('teacher-name');
    const prefix = teacher.gender === 'Female' ? 'Madam' : 'Sir';
    teacherName.textContent = `${prefix} ${teacher.user.first_name} ${teacher.user.last_name}`;

    // Status
    teacherStatusMessage.innerHTML = 
        teacher.availability_status === 'Active' 
        ? `This teacher is <b>Active</b> ✅`
        : `This teacher is <b>Inactive</b> ❌`;

    // Show inquiry button
    document.querySelector('.inquiry-btn-container').style.display = 'flex';
    inquiryBtn.onclick = () => {
        if (teacher.availability_status === 'Active') {
            formModal.style.display = 'flex';
        } else { 
            inactiveModalContainer.style.display = 'flex';

            btnYes.addEventListener('click', () => {
                inactiveModalContainer.style.display = 'none';
                formModal.style.display = 'flex';
            })
            btnNo.addEventListener('click', () => {
                inactiveModalContainer.style.display = 'none';
            })
        }
    };

    // ✅ Now display subjects
    displayTeacherSubjects(subjectsData);    
}

function displayTeacherSubjects(subjectsData) {
    const subjectContainer = document.querySelector('.subject-container');
    subjectContainer.innerHTML = "";

    const subjectTitle = document.createElement('h4');
    subjectTitle.className = 'subject-title';
    subjectTitle.textContent = 'Subjects Offered';
    subjectContainer.appendChild(subjectTitle);

    // ✅ Get searched subject from localStorage
    const searchedSubject = localStorage.getItem('searchedSubject');

    subjectsData.forEach(subject => {
        const card = document.createElement('div');
        card.className = 'subject-card';

        // Subject base info
        card.innerHTML = `
            <h4 class="subject-name">${subject.platform_subject.name}</h4>
            <p><b>Level:</b> ${subject.platform_subject.school_level.name}</p>
            <p><b>Price per Day:</b> ₵${subject.price}</p>
        `;

        // ===== Populating Teacher Subjects in Inquiry Form =====
        const option = document.createElement('option');
        option.value = subject.platform_subject.id;
        option.text = `${subject.platform_subject.name} (${subject.platform_subject.school_level.name})`;
        inquirySubject.appendChild(option);

        // ✅ Set focus if it matches the saved subject
        if (searchedSubject && option.text === searchedSubject) {
            inquirySubject.value = option.value;
        }

        // Add schedules if available
        if (subject.schedule && subject.schedule.length > 0) {
            const scheduleSection = document.createElement('div');
            scheduleSection.className = 'subject-schedule';

            const scheduleHeading = document.createElement('h5');
            scheduleHeading.className = 'schedule-title';
            scheduleHeading.textContent = 'Available Schedule 📅';
            scheduleSection.appendChild(scheduleHeading);

            subject.schedule.forEach(schedule => {
                const scheduleItem = document.createElement('div');
                scheduleItem.className = `schedule-item ${schedule.is_occupied ? 'occupied' : ''}`;

                const dayBadge = `<span class="badge day">${schedule.day}</span>`;
                const timeBadge = `<span class="badge time">${schedule.start_time} - ${schedule.end_time}</span>`;
                const availability = `
                    <span class="availability ${schedule.is_occupied ? 'no' : 'yes'}">
                        ${schedule.is_occupied ? "❌ Occupied" : "✅ Available"}
                    </span>
                `;

                scheduleItem.innerHTML = `${dayBadge} ${timeBadge} ${availability}`;
                scheduleSection.appendChild(scheduleItem);
            });

            card.appendChild(scheduleSection);
        }

        subjectContainer.appendChild(card);
    });
}


// -------------------- Get Address --------------------
function getAddress(teacher_id) {
    fetch(`http://127.0.0.1:8000/manage_tutorlinc/addresses/?teacher__id=${teacher_id}`)
        .then(res => res.json())
        .then(data => {
            const addressContainer = document.querySelector('.address-container');
            addressContainer.innerHTML = "";

            // Title
            const addressTitle = document.createElement('h4');
            addressTitle.className = 'address-title';
            addressTitle.textContent = '📍 Address';
            addressContainer.appendChild(addressTitle);

            // No address case
            if (!data.length) {
                const noAddress = document.createElement('p');
                noAddress.className = 'no-address';
                noAddress.textContent = "No address available";
                addressContainer.appendChild(noAddress);
                return;
            }

            // Loop through addresses
            data.forEach(address => {
                const teacherAddress = document.createElement('div');
                teacherAddress.className = 'teacher-address';
                teacherAddress.innerHTML = `
                    <span class="address">
                        ${address.region}, ${address.town}, ${address.street}
                    </span>
                `;
                addressContainer.appendChild(teacherAddress);
            });
        })
        .catch(err => {
            console.error("Error fetching address:", err);
            alert("Error fetching address. Please try again later.");
        });
}


// -------------------- Send Inquiry --------------------
document.querySelector('.modal-form').addEventListener('submit', function(e) {
    e.preventDefault();

    // submitBtn.disabled=true;
    // if(submitBtn.disabled===true){
    //     submitBtn.style.opacity='50%';
    // }
    const inquiryData = {
        student_name: fullName.value,
        email: email.value,
        phone: phone.value,
        message: message.value,
        teacher: teacherId,
        subject_id: inquirySubject.value
    }
    sendInquiry(inquiryData);        
    
})

function sendInquiry(inquiryData) {
    fetch('http://127.0.0.1:8000/manage_tutorlinc/inquiries/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(inquiryData)
    })
    .then(r => {
        if (!r.ok) throw new Error("Failed to send inquiry");
        return r.json();
    })
    .then(() => {
        localStorage.removeItem('searchedSubject'); // ✅ clear after inquiry
        formModal.style.display = 'none';
        operationDoneModal.style.display = 'flex';
        resetForm();
    })
    .catch(err => {
        alert("Error sending inquiry: " + err);
        submitBtn.disabled = false;
        submitBtn.style.opacity = '100%';
    });
}

// -------------------- Helpers --------------------
function resetForm() {
    fullName.value = '';
    email.value = '';
    phone.value = '';
    message.value = '';
    submitBtn.disabled = false;
    submitBtn.style.opacity = '100%';
}

document.querySelector('.btn-cancel').addEventListener('click', () => {
    formModal.style.display = 'none';
});

operationDoneBtn.addEventListener('click', () => {
    operationDoneModal.style.display = 'none';
});