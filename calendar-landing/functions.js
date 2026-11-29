//Lindsey Bell made this
const hamburger = document.querySelector(".hamburgerbox"); //defines the hamburger box as the "hamburger"
const dropdown = document.querySelector(".dropdown"); // defines the dropdown menu as "dropdown"

function change(x) {                    //This covers the animation in the hamburger function.
    x.classList.toggle("change")
};

hamburger.addEventListener("click", function() { //This toggles the drop-down menu
    dropdown.classList.toggle("open");
});

// The section below concerns the logic involving the calendar.
document.addEventListener('DOMContentLoaded', () => {
  const daysGrid = document.getElementById('days-grid');
  const monthYearLabel = document.getElementById('month-year');
  const prevBtn = document.getElementById('prev-month');
  const nextBtn = document.getElementById('next-month');

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let currentMonth = today.getMonth();
  let currentYear = today.getFullYear();

  // Mood Assets + labels for descriptions
  const moodAssets = {
    happy: { src: 'calendaricons/smile.png', label: 'Happy' },
    neutral: { src: 'calendaricons/meh.png', label: 'Neutral' },
    sad: { src: 'calendaricons/sad.png', label: 'Sad' },
  };

  // Example Survey Responses
  const surveyResponses = {
    [`${currentYear}-${currentMonth + 1}-1`]: 'happy',
    [`${currentYear}-${currentMonth + 1}-2`]: 'sad',
    [`${currentYear}-${currentMonth + 1}-12`]: 'sad'
  };

  function renderCalendar(month, year) {
    daysGrid.innerHTML = '';

    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    monthYearLabel.textContent = `${monthNames[month]} ${year}`;

    const firstDayIndex = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // Empty slots for previous month
    for (let i = 0; i < firstDayIndex; i++) {
      const emptySlot = document.createElement('div');
      emptySlot.classList.add('day-circle', 'empty');
      emptySlot.setAttribute('aria-hidden', 'true');
      daysGrid.appendChild(emptySlot);
    }

    // Actual, visible dates for the current month.
    for (let day = 1; day <= daysInMonth; day++) {
      const cellDate = new Date(year, month, day);
      const dateKey = `${year}-${month + 1}-${day}`;
      const isFuture = cellDate > today;
      const isToday = cellDate.getTime() === today.getTime();
      const moodKey = surveyResponses[dateKey];
      const moodData = moodAssets[moodKey];

      const dayCircle = document.createElement('div');
      dayCircle.classList.add('day-circle');
      dayCircle.setAttribute('role', 'group');

      const formattedDate = cellDate.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      });

      if (isFuture) {
        dayCircle.classList.add('future');
        dayCircle.setAttribute('aria-label', `${formattedDate}, future date, unavailable`);
      } else {
        if (isToday) {
          dayCircle.setAttribute('aria-current', 'date');
        }
        const moodDescription = moodData ? moodData.label : 'No survey response logged';
        dayCircle.setAttribute('aria-label', `${formattedDate}, mood: ${moodDescription}`);
      }

      // The number of the day in the month
      const numberSpan = document.createElement('span');
      numberSpan.classList.add('date-number');
      numberSpan.setAttribute('aria-hidden', 'true');
      numberSpan.textContent = day;
      dayCircle.appendChild(numberSpan);

      // Mood icon is added if moodData exists for that day
      if (!isFuture && moodData) {
        const moodImg = document.createElement('img');
        moodImg.src = moodData.src;
        moodImg.alt = '';
        moodImg.classList.add('mood-icon');
        dayCircle.appendChild(moodImg);
      }

      daysGrid.appendChild(dayCircle);
    }
  }

  prevBtn.addEventListener('click', () => {
    currentMonth--;
    if (currentMonth < 0) {
      currentMonth = 11;
      currentYear--;
    }
    renderCalendar(currentMonth, currentYear);
  });

  nextBtn.addEventListener('click', () => {
    currentMonth++;
    if (currentMonth > 11) {
      currentMonth = 0;
      currentYear++;
    }
    renderCalendar(currentMonth, currentYear);
  });

  renderCalendar(currentMonth, currentYear);
});