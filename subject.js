const menuToggleContainer = document.querySelector('.menu-toggle-container');
const menuToggle = document.querySelector('.menu-toggle');
const sidebar = document.querySelector('.sidebar');

const subjectTable = document.querySelector('.subjects-table');

const deleteSubjectModal = document.querySelector('.delete-subject-modal');
const deleteSubjectDeleteBtn = document.getElementById('delete-subject-delete-btn');
const deleteSubjectCancelBtn = document.getElementById('delete-subject-cancel-btn');

menuToggle.addEventListener('click', () => {
    if(menuToggle.textContent === '☰'){
        menuToggle.textContent = '✖'
        sidebar.style.display = 'block';
        
    }
    else if(menuToggle.textContent === '✖'){
        menuToggle.textContent = '☰'
        sidebar.style.display = 'none';
    }
});

const accessToken=localStorage.getItem('accessToken');

if(!accessToken){
    window.location.href="login.html";
}

document.addEventListener('DOMContentLoaded', function() {
    getTeacher();
})


function getTeacher(){

    fetch('http://127.0.0.1:8000/manage_tutorlinc/teachers/me/', {
        headers: {
            'Authorization': `JWT ${accessToken}`,
            'Content-Type': 'application/json',          
        }
    })
    .then(response => {
        if(!response.ok){
            throw new Error('network not ok!')
        }
        return response.json()
    })
    .then(data => {
        getSubject(data.id);
    })
    .catch(error => {
        alert(error)
    })
}

function getSubject(id) {
    fetch(`http://127.0.0.1:8000/manage_tutorlinc/teacher_subjects/?teacher__id=${id}`, {
        headers: {
            'Authorization': `JWT ${accessToken}`,
            'Content-Type': 'application/json',
        }
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Network was not ok!');
        }
        return response.json();
    })
    .then(data => {
        displaySubject(data);
    })
    .catch(error => {
        alert(error);
    });
}

function displaySubject(subjectData) {
    const tbody = document.getElementById('tbody');
    tbody.innerHTML = '';

    if (subjectData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="3">No subject available</td></tr>';
        return;
    }

    subjectData.forEach(item => {        
        const tr = document.createElement('tr');
        tr.className = 'tr';

        // --- Subject Name ---
        const tdSubject = document.createElement('td');
        tdSubject.textContent = item.platform_subject && item.platform_subject.name 
            ? item.platform_subject.name 
            : 'N/A';
        tr.appendChild(tdSubject);

        // --- Price ---
        const tdPrice = document.createElement('td');
        tdPrice.textContent = item.price ? `GHS ${item.price.toFixed(2)}` : 'N/A';
        tr.appendChild(tdPrice);

        // --- Actions (Edit/Delete) ---
        const tdActions = document.createElement('td');

        const btnEdit = document.createElement('button');
        btnEdit.className = 'btn-edit';
        btnEdit.textContent = 'Edit';
        btnEdit.addEventListener('click', function () {
            if (item.id) {
                window.location.href = `edit-subject.html?id=${item.id}`;
            }
        });

        const btnDelete = document.createElement('button');
        btnDelete.className = 'btn-delete';
        btnDelete.textContent = 'Delete';
        btnDelete.addEventListener('click', function () {
            // Make sure deleteSubjectModal, deleteSubjectDeleteBtn, and deleteSubjectCancelBtn exist in your HTML
            deleteSubjectModal.style.display = 'flex';

            deleteSubjectDeleteBtn.onclick = function () {
                deleteSubject(item.id);
            };
            deleteSubjectCancelBtn.onclick = function () {
                deleteSubjectModal.style.display = 'none';
            };
        });

        tdActions.appendChild(btnEdit);
        tdActions.appendChild(btnDelete);
        tr.appendChild(tdActions);

        tbody.appendChild(tr);
    });
}



function deleteSubject(id){

    fetch(`http://127.0.0.1:8000/manage_tutorlinc/teacher_subjects/${id}/`, {
        method: 'DELETE',
        headers: {
            'Authorization': `JWT ${accessToken}`,
            'Content-Type': 'application/json',
        }
    })
    .then(response => {
        if(!response.ok){
            throw new Error ('Network was not ok!')
        }
        else{
            deleteSubjectModal.style.display='none';
            getTeacher();
        }
    })
    .catch(error => {
        alert(error);
    })
}
