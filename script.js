        document.addEventListener('DOMContentLoaded', function() {
            // Current date
            let currentDate = new Date();
            let currentMonth = currentDate.getMonth();
            let currentYear = currentDate.getFullYear();
            
            // Teachers data
            let teachers = JSON.parse(localStorage.getItem('teachers')) || [];
            let selectedTeacher = null;
            
            // Leaves data
            let leavesData = JSON.parse(localStorage.getItem('leavesData')) || {};
            
            // DOM elements
            const monthYearElement = document.getElementById('month-year');
            const calendarGrid = document.getElementById('calendar-grid');
            const prevMonthBtn = document.getElementById('prev-month');
            const nextMonthBtn = document.getElementById('next-month');
            const todayBtn = document.getElementById('today-btn');
            const teacherNameInput = document.getElementById('teacher-name');
            const teacherSalaryInput = document.getElementById('teacher-salary');
            const teacherJMInput = document.getElementById("joiningMonth");
            const addTeacherBtn = document.getElementById('add-teacher');
            const teacherList = document.getElementById('teacher-list');
            const selectedTeacherDropdown = document.getElementById('selected-teacher');
            const selectedMonthDropdown = document.getElementById('selected-month');
            const calculateBtn = document.getElementById('calculate-btn');
            const salaryResult = document.getElementById('salary-result');
            const leavesInfo = document.getElementById('leaves-info');
            
            // Initialize the app
            function init() {
                renderCalendar(currentMonth, currentYear);
                renderTeacherList();
                populateTeacherDropdown();
                populateMonthDropdown();
                
                // Load leaves for selected teacher if any
                if (selectedTeacher) {
                    loadLeavesForTeacher(selectedTeacher.id);
                }
            }
            
            // Render calendar
            function renderCalendar(month, year) {
                // Update month/year display
                const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
                monthYearElement.textContent = `${monthNames[month]} ${year}`;
                
                // Get first day of month and total days
                const firstDay = new Date(year, month, 1).getDay();
                const daysInMonth = new Date(year, month + 1, 0).getDate();
                
                // Clear previous calendar
                calendarGrid.innerHTML = '';
                
                // Add day headers
                const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
                dayNames.forEach(day => {
                    const dayHeader = document.createElement('div');
                    dayHeader.className = 'day-header';
                    dayHeader.textContent = day;
                    calendarGrid.appendChild(dayHeader);
                });
                
                // Add empty cells for days before first day of month
                for (let i = 0; i < firstDay; i++) {
                    const emptyCell = document.createElement('div');
                    emptyCell.className = 'day-cell empty';
                    calendarGrid.appendChild(emptyCell);
                }
                
                // Add day cells
                const today = new Date();
                for (let day = 1; day <= daysInMonth; day++) {
                    const dayCell = document.createElement('div');
                    dayCell.className = 'day-cell';
                    dayCell.textContent = day;
                    dayCell.dataset.day = day;
                    
                    // Check if today
                    if (year === today.getFullYear() && month === today.getMonth() && day === today.getDate()) {
                        dayCell.classList.add('today');
                    }
                    
                    // Check if leave day for selected teacher
                    if (selectedTeacher) {
                        const dateKey = `${year}-${month}-${day}`;
                        if (leavesData[selectedTeacher.id] && leavesData[selectedTeacher.id].includes(dateKey)) {
                            dayCell.classList.add('leave');
                        }
                    }
                    
                    // Add click event to mark/unmark leave                             
                    dayCell.addEventListener('click', function() {
                        if (!selectedTeacher) {
                            alert('Please select a teacher first');
                            return;
                        }
                        
                        const dateKey = `${year}-${month}-${day}`;
                        toggleLeave(selectedTeacher.id, dateKey, dayCell);
                    });
                    
                    calendarGrid.appendChild(dayCell);
                }
            }
            
            // Toggle leave for a teacher on a specific date
            function toggleLeave(teacherId, dateKey, dayCell) {
                if (!leavesData[teacherId]) {
                    leavesData[teacherId] = [];
                }
                
                const leaveIndex = leavesData[teacherId].indexOf(dateKey);
                
                if (leaveIndex === -1) {
                    // Add leave
                    leavesData[teacherId].push(dateKey);
                    dayCell.classList.add('leave');
                } else {
                    // Remove leave
                    leavesData[teacherId].splice(leaveIndex, 1);
                    dayCell.classList.remove('leave');
                }
                
                // Save to local storage
                localStorage.setItem('leavesData', JSON.stringify(leavesData));
            }
            
            // Load leaves for a teacher
            function loadLeavesForTeacher(teacherId) {
                if (!teacherId) return;
                
                // Clear any existing leave marks
                const dayCells = document.querySelectorAll('.day-cell.leave');
                dayCells.forEach(cell => cell.classList.remove('leave'));
                
                // Mark leaves for this teacher
                if (leavesData[teacherId]) {
                    leavesData[teacherId].forEach(dateKey => {
                        const [year, month, day] = dateKey.split('-');
                        if (parseInt(year) === currentYear && parseInt(month) === currentMonth) {
                            const dayCells = document.querySelectorAll(`.day-cell[data-day="${day}"]`);
                            if (dayCells.length > 0) {
                                dayCells[0].classList.add('leave');
                            }
                        }
                    });
                }
            }
            
            // Render teacher list
            function renderTeacherList() {
                teacherList.innerHTML = '';
                
                if (teachers.length === 0) {
                    const emptyMsg = document.createElement('div');
                    emptyMsg.className = 'teacher-item';
                    emptyMsg.textContent = 'No teachers added yet';
                    teacherList.appendChild(emptyMsg);
                    return;
                }
                
                teachers.forEach(teacher => {
                    const teacherItem = document.createElement('div');
                    teacherItem.className = 'teacher-item';
                    
                    const teacherInfo = document.createElement('div');
                    teacherInfo.innerHTML = `<strong>${teacher.name}</strong> - ₹${teacher.salary.toLocaleString()}`;
                    
                    const teacherActions = document.createElement('div');
                    teacherActions.className = 'teacher-actions';
                    
                    const selectBtn = document.createElement('button');
                    selectBtn.className = 'secondary';
                    selectBtn.innerHTML = '<i class="fas fa-check"></i>';
                    selectBtn.title = 'Select';
                    selectBtn.addEventListener('click', () => {
                        selectedTeacher = teacher;
                        loadLeavesForTeacher(teacher.id);
                        highlightSelectedTeacher();
                    });
                    
                    const deleteBtn = document.createElement('button');
                    deleteBtn.className = 'danger';
                    deleteBtn.innerHTML = '<i class="fas fa-trash"></i>';
                    deleteBtn.title = 'Delete';
                    deleteBtn.addEventListener('click', () => {
                        if (confirm(`Are you sure you want to delete ${teacher.name}?`)) {
                            deleteTeacher(teacher.id);
                        }
                    });
                    
                    teacherActions.appendChild(selectBtn);
                    teacherActions.appendChild(deleteBtn);
                    teacherItem.appendChild(teacherInfo);
                    teacherItem.appendChild(teacherActions);
                    teacherList.appendChild(teacherItem);
                });
                
                highlightSelectedTeacher();
            }
            
            // Highlight selected teacher
            function highlightSelectedTeacher() {
                const teacherItems = document.querySelectorAll('.teacher-item');
                teacherItems.forEach(item => {
                    item.style.backgroundColor = '';
                });
                
                if (selectedTeacher) {
                    teacherItems.forEach(item => {
                        if (item.textContent.includes(selectedTeacher.name)) {
                            item.style.backgroundColor = '#f0f4ff';
                        }
                    });
                }
            }
            
            // Add a new teacher
            function addTeacher() {
                const name = teacherNameInput.value.trim();
                const salary = parseFloat(teacherSalaryInput.value);
                const joiningMonth = teacherJMInput.value; 
                
                if (!name || isNaN(salary) || salary <= 0 || !joiningMonth) {
                    alert('Please enter name or joining month or valid salary ');
                    return;
                }
                
                const newTeacher = {
                    id: Date.now().toString(),
                    name: name,
                    salary: salary,
                    JoiningMonth: joiningMonth
                };
                
                teachers.push(newTeacher);
                localStorage.setItem('teachers', JSON.stringify(teachers));
                
                teacherNameInput.value = '';
                teacherSalaryInput.value = '';
                
                renderTeacherList();
                populateTeacherDropdown();
                
                // Select the newly added teacher
                selectedTeacher = newTeacher;
                loadLeavesForTeacher(newTeacher.id);
                highlightSelectedTeacher();
            }
            
            // Delete a teacher
            function deleteTeacher(teacherId) {
                teachers = teachers.filter(teacher => teacher.id !== teacherId);
                
                // Remove leaves data for this teacher
                if (leavesData[teacherId]) {
                    delete leavesData[teacherId];
                    localStorage.setItem('leavesData', JSON.stringify(leavesData));
                }
                
                localStorage.setItem('teachers', JSON.stringify(teachers));
                
                if (selectedTeacher && selectedTeacher.id === teacherId) {
                    selectedTeacher = null;
                }
                
                renderTeacherList();
                populateTeacherDropdown();
                
                // Clear salary result if showing for deleted teacher
                if (!selectedTeacher) {
                    salaryResult.style.display = 'none';
                    leavesInfo.style.display = 'none';
                }
            }
            
            // Populate teacher dropdown
            function populateTeacherDropdown() {
                selectedTeacherDropdown.innerHTML = '<option value="">-- Select a teacher --</option>';
                
                teachers.forEach(teacher => {
                    const option = document.createElement('option');
                    option.value = teacher.id;
                    option.textContent = `${teacher.name} (₹${teacher.salary.toLocaleString()})`;
                    selectedTeacherDropdown.appendChild(option);
                });
            }
            
            // Populate month dropdown
            function populateMonthDropdown() {
    selectedMonthDropdown.innerHTML = '';

    const monthNames = ["January", "February", "March", "April", "May", "June",
                        "July", "August", "September", "October", "November", "December"];
    const currentDate = new Date();

    // Show previous 11 months + current month (1-year range backward)
    for (let i = 11; i >= 0; i--) {
        const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
        const option = document.createElement('option');
        option.value = `${date.getFullYear()}-${date.getMonth()}`;
        option.textContent = `${monthNames[date.getMonth()]} ${date.getFullYear()}`;

        // Select current month by default
        if (i === 0) {
            option.selected = true;
        }

        selectedMonthDropdown.appendChild(option);
    }
}

            
            // Calculate salary
            // Save data to local storage

 function calculateSalary() {
    const teacherId = selectedTeacherDropdown.value;
    const [year, month] = selectedMonthDropdown.value.split('-').map(Number);
    
    if (!teacherId) {
        alert('Please select a teacher');
        return;
    }
    
    const teacher = teachers.find(t => t.id === teacherId);
    if (!teacher) {
        alert('Teacher not found');
        return;
    }
    
    // Get month info
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const workingDays = daysInMonth; // Simplified - could subtract weekends if needed
    const dailyRate = teacher.salary / workingDays;
    
    // Calculate leaves for current month
    const monthLeaves = getLeavesForMonth(teacherId, year, month);
    
    // Calculate earned leaves (1 per month, but only if month >= joining month)
    const [joinYear, joinMonth] = teacher.JoiningMonth.split('-').map(Number);
    let earnedLeaves = 0;
    
    // Check if current month is joining month or later
    if (year > joinYear || (year === joinYear && month >= joinMonth)) {
        earnedLeaves = 1;
    }
    
    // Calculate carried leaves from previous months
    const carriedLeaves = calculateCarriedLeaves(teacherId, year, month);
    
    // Total available leaves (earned + carried)
    const totalLeaves = earnedLeaves + carriedLeaves;
    
    // Calculate used leaves (only deduct if leaves taken exceed available leaves)
    let usedLeaves = Math.max(0, monthLeaves - totalLeaves);
    let leaveDeductions = usedLeaves * dailyRate;
    
    // Net salary
    let netSalary = teacher.salary - leaveDeductions;
    
    // Display results
    document.getElementById('monthly-salary').textContent = `₹${teacher.salary.toLocaleString()}`;
    document.getElementById('working-days').textContent = workingDays;
    document.getElementById('daily-rate').textContent = `₹${dailyRate.toFixed(2)}`;
    document.getElementById('leaves-taken').textContent = monthLeaves;
    document.getElementById('leave-deductions').textContent = `₹${leaveDeductions.toFixed(2)}`;
    document.getElementById('net-salary').textContent = `₹${netSalary.toFixed(2)}`;
    
    // Display leaves info
    document.getElementById('earned-leaves').textContent = earnedLeaves;
    document.getElementById('used-leaves').textContent = usedLeaves;
    document.getElementById('carried-leaves').textContent = carriedLeaves;
    document.getElementById('total-leaves').textContent = totalLeaves;
    
    salaryResult.style.display = 'block';
    leavesInfo.style.display = 'block';
}
            
            // Get leaves for a specific month
            function getLeavesForMonth(teacherId, year, month) {
                if (!leavesData[teacherId]) return 0;
                
                return leavesData[teacherId].filter(dateKey => {
                    const [leaveYear, leaveMonth] = dateKey.split('-').map(Number);
                    return leaveYear === year && leaveMonth === month;
                }).length;
            }
            
            // Calculate carried leaves from previous months
          function calculateCarriedLeaves(teacherId, currentYear, currentMonth) {
    if (!leavesData[teacherId]) return 0;
    
    const teacher = teachers.find(t => t.id === teacherId);
    if (!teacher) return 0;
    
    // Parse joining month (format: "YYYY-MM")
    const [joinYear, joinMonth] = teacher.JoiningMonth.split('-').map(Number);
    
    let carriedLeaves = 0;
    let earnedLeaves = 0;
    
    // Get all leave dates for this teacher
    const allLeaveDates = leavesData[teacherId].map(dateKey => {
        const parts = dateKey.split('-').map(Number);
        return new Date(parts[0], parts[1], parts[2]);
    }).sort((a, b) => a - b);
    
    // Group leaves by month
    const leavesByMonth = {};
    allLeaveDates.forEach(date => {
        const key = `${date.getFullYear()}-${date.getMonth()}`;
        if (!leavesByMonth[key]) {
            leavesByMonth[key] = 0;
        }
        leavesByMonth[key]++;
    });
    
    // Calculate carried leaves month by month
    for (let year = joinYear; year <= currentYear; year++) {
        const startMonth = (year === joinYear) ? joinMonth : 0;
        const endMonth = (year === currentYear) ? currentMonth - 1 : 11;
        
        for (let month = startMonth; month <= endMonth; month++) {
            const key = `${year}-${month}`;
            const leavesTaken = leavesByMonth[key] || 0;
            
            // Only accumulate earned leaves for months after joining month
            if (year > joinYear || (year === joinYear && month >= joinMonth)) {
                earnedLeaves += 1; // Add 1 earned leave per month
            }
            
            // Use leaves from the available pool (earned + carried)
            const availableLeaves = earnedLeaves + carriedLeaves;
            const usedLeaves = Math.min(leavesTaken, availableLeaves);
            
            // If no leaves were taken in this month, carry forward all earned leaves
            if (leavesTaken === 0) {
                carriedLeaves += earnedLeaves;
                earnedLeaves = 0;
            } else {
                // Deduct used leaves from the pool
                if (usedLeaves > earnedLeaves) {
                    // Use up all earned leaves first, then use carried leaves
                    const remaining = usedLeaves - earnedLeaves;
                    earnedLeaves = 0;
                    carriedLeaves -= remaining;
                } else {
                    earnedLeaves -= usedLeaves;
                }
            }
        }
    }
    
    return carriedLeaves + earnedLeaves;
}
            
            // Event listeners
            prevMonthBtn.addEventListener('click', () => {
                currentMonth--;
                if (currentMonth < 0) {
                    currentMonth = 11;
                    currentYear--;
                }
                renderCalendar(currentMonth, currentYear);
            });
            
            nextMonthBtn.addEventListener('click', () => {
                currentMonth++;
                if (currentMonth > 11) {
                    currentMonth = 0;
                    currentYear++;
                }
                renderCalendar(currentMonth, currentYear);
            });
            
            todayBtn.addEventListener('click', () => {
                currentDate = new Date();
                currentMonth = currentDate.getMonth();
                currentYear = currentDate.getFullYear();
                renderCalendar(currentMonth, currentYear);
            });
            
            addTeacherBtn.addEventListener('click', addTeacher);
            
            // Allow adding teacher with Enter key
            teacherNameInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    addTeacher();
                }
            });
            
            teacherSalaryInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    addTeacher();
                }
            });
            
            calculateBtn.addEventListener('click', calculateSalary);
            
            // Initialize the app
            init();
        });