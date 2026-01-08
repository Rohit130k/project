// Student Result View Functionality
document.addEventListener('DOMContentLoaded', function() {
    const resultForm = document.getElementById('resultForm');
    const resultDisplay = document.getElementById('resultDisplay');
    
    if (resultForm) {
        resultForm.addEventListener('submit', handleResultCheck);
    }
});

function handleResultCheck(e) {
    e.preventDefault();
    
    const rollNo = document.getElementById('rollNo').value.trim();
    const dob = document.getElementById('dob').value;
    
    if (!rollNo || !dob) {
        showAlert('Please fill in all fields', 'error');
        return;
    }
    
    showLoading(true);
    
    // Check student exists and DOB matches
    database.ref('students/' + rollNo).once('value')
        .then(function(snapshot) {
            if (snapshot.exists()) {
                const student = snapshot.val();
                if (student.dob === dob) {
                    // Student verified, check if result is published
                    checkResultPublished(student);
                } else {
                    showAlert('Invalid Date of Birth', 'error');
                    showLoading(false);
                }
            } else {
                showAlert('Student not found with this Roll Number', 'error');
                showLoading(false);
            }
        })
        .catch(function(error) {
            console.error('Error checking student:', error);
            showAlert('Error verifying student details', 'error');
            showLoading(false);
        });
}

function checkResultPublished(student) {
    const resultKey = student.class + '_' + student.semester;
    
    database.ref('result_status/' + resultKey).once('value')
        .then(function(snapshot) {
            if (snapshot.exists() && snapshot.val() === 'PUBLISHED') {
                // Result is published, fetch marks
                fetchStudentResult(student);
            } else {
                showAlert('Result not yet published. Please check back later.', 'info');
                showLoading(false);
            }
        })
        .catch(function(error) {
            console.error('Error checking result status:', error);
            showAlert('Error checking result status', 'error');
            showLoading(false);
        });
}

function fetchStudentResult(student) {
    database.ref('marks/' + student.rollNo).once('value')
        .then(function(snapshot) {
            const marks = snapshot.val() || {};
            displayResult(student, marks);
            showLoading(false);
        })
        .catch(function(error) {
            console.error('Error fetching marks:', error);
            showAlert('Error fetching result data', 'error');
            showLoading(false);
        });
}

function displayResult(student, marks) {
    const resultDisplay = document.getElementById('resultDisplay');
    const studentInfo = document.getElementById('studentInfo');
    const marksTable = document.getElementById('marksTable');
    
    // Display student information
    studentInfo.innerHTML = `
        <div class="info-row">
            <span class="info-label">Roll Number:</span>
            <span class="info-value">${student.rollNo}</span>
        </div>
        <div class="info-row">
            <span class="info-label">Name:</span>
            <span class="info-value">${student.name}</span>
        </div>
        <div class="info-row">
            <span class="info-label">Class:</span>
            <span class="info-value">${student.class}</span>
        </div>
        <div class="info-row">
            <span class="info-label">Semester:</span>
            <span class="info-value">${student.semester}</span>
        </div>
    `;
    
    // Create marks table
    let tableHTML = `
        <table class="marks-table">
            <thead>
                <tr>
                    <th>Subject</th>
                    <th>Marks</th>
                    <th>Grade</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    let totalMarks = 0;
    let subjectCount = 0;
    
    for (const [subject, mark] of Object.entries(marks)) {
        const grade = calculateGrade(mark);
        totalMarks += parseInt(mark);
        subjectCount++;
        
        tableHTML += `
            <tr>
                <td>${subject}</td>
                <td>${mark}</td>
                <td>${grade}</td>
            </tr>
        `;
    }
    
    // Add total row
    const average = subjectCount > 0 ? (totalMarks / subjectCount).toFixed(2) : 0;
    const overallGrade = calculateGrade(average);
    
    tableHTML += `
            <tr class="total-row">
                <td><strong>Total/Average</strong></td>
                <td><strong>${totalMarks} / ${average}</strong></td>
                <td><strong>${overallGrade}</strong></td>
            </tr>
        </tbody>
    </table>
    `;
    
    marksTable.innerHTML = tableHTML;
    
    // Show result display
    resultDisplay.style.display = 'block';
    
    // Scroll to result
    resultDisplay.scrollIntoView({ behavior: 'smooth' });
}

function calculateGrade(marks) {
    const mark = parseFloat(marks);
    if (mark >= 90) return 'A+';
    if (mark >= 80) return 'A';
    if (mark >= 70) return 'B+';
    if (mark >= 60) return 'B';
    if (mark >= 50) return 'C+';
    if (mark >= 40) return 'C';
    return 'F';
}

function showAlert(message, type) {
    // Remove existing alerts
    const existingAlert = document.querySelector('.alert');
    if (existingAlert) {
        existingAlert.remove();
    }
    
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    alertDiv.textContent = message;
    
    const form = document.querySelector('.result-form');
    form.insertBefore(alertDiv, form.firstChild);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (alertDiv.parentNode) {
            alertDiv.remove();
        }
    }, 5000);
}

function showLoading(show) {
    const form = document.querySelector('.result-form');
    const existingLoading = document.querySelector('.loading');
    
    if (show && !existingLoading) {
        const loadingDiv = document.createElement('div');
        loadingDiv.className = 'loading';
        loadingDiv.innerHTML = '<p>Checking result...</p>';
        form.appendChild(loadingDiv);
    } else if (!show && existingLoading) {
        existingLoading.remove();
    }
}

// Utility functions for admin and teacher portals
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        window.location.href = '../index.html';
    }
}

function confirmDelete(message) {
    return confirm(message || 'Are you sure you want to delete this item?');
}

// Form validation
function validateForm(formData) {
    for (const [key, value] of Object.entries(formData)) {
        if (!value || value.trim() === '') {
            return false;
        }
    }
    return true;
}

// Format date for display
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// Generate unique ID
function generateId(prefix = '') {
    return prefix + Date.now() + Math.random().toString(36).substr(2, 9);
}
