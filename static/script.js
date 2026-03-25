const backgrounds = [
    'https://assets.nflxext.com/ffe/siteui/vlv3/d1532433-07b1-4e39-a920-0f08b81a489e/67033404-2df8-42e0-a5a0-4c8288b4da2c/IN-en-20231120-popsignuptwoweeks-perspective_alpha_website_large.jpg',
    'https://assets.nflxext.com/ffe/siteui/vlv3/9d3533b2-0e2b-40b2-95e0-eca797975445/778fe7e4-245c-4f7f-a681-67fdff7f6ebd/US-en-20240311-popsignuptwoweeks-perspective_alpha_website_large.jpg',
    'https://assets.nflxext.com/ffe/siteui/vlv3/a73c4363-1dcd-4719-b3b1-3725418fd91d/fe1147dd-78be-44aa-a0e5-2d2994305a13/IN-en-20231016-popsignuptwoweeks-perspective_alpha_website_large.jpg'
];

let currentBgIndex = 0;
const bgOverlay = document.getElementById('dynamic-bg');

// Initialize first background
bgOverlay.style.backgroundImage = `url('${backgrounds[0]}')`;

// Dynamically swap backgrounds every 8 seconds
setInterval(() => {
    currentBgIndex = (currentBgIndex + 1) % backgrounds.length;
    bgOverlay.style.opacity = 0; // Fade out
    
    setTimeout(() => {
        bgOverlay.style.backgroundImage = `url('${backgrounds[currentBgIndex]}')`;
        bgOverlay.style.opacity = 1; // Fade in
    }, 500); // Wait for fade out to complete before swapping
}, 8000);

document.getElementById('churnForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const submitBtn = document.querySelector('.primary-btn');
    const loader = document.getElementById('loader');
    const resultBox = document.getElementById('resultBox');
    const predictionText = document.getElementById('predictionResult');
    
    // UI Loading State
    submitBtn.classList.add('hidden');
    loader.classList.remove('hidden');
    resultBox.classList.add('hidden');
    
    // Gather form data
    const formData = {
        age: document.getElementById('age').value,
        gender: document.getElementById('gender').value,
        country: document.getElementById('country').value,
        account_age_months: document.getElementById('account_age_months').value,
        subscription_type: document.getElementById('subscription_type').value,
        monthly_fee: document.getElementById('monthly_fee').value,
        payment_method: document.getElementById('payment_method').value,
        primary_device: document.getElementById('primary_device').value,
        devices_used: document.getElementById('devices_used').value,
        avg_watch_time_minutes: document.getElementById('avg_watch_time_minutes').value,
        watch_sessions_per_week: document.getElementById('watch_sessions_per_week').value,
        binge_watch_sessions: document.getElementById('binge_watch_sessions').value,
        completion_rate: document.getElementById('completion_rate').value,
        rating_given: document.getElementById('rating_given').value,
        content_interactions: document.getElementById('content_interactions').value,
        recommendation_click_rate: document.getElementById('recommendation_click_rate').value,
        days_since_last_login: document.getElementById('days_since_last_login').value,
    };
    
    try {
        const response = await fetch('/predict', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });
        
        const data = await response.json();
        
        if (data.status === 'success') {
            setTimeout(() => {
                window.location.href = '/result?pred=' + encodeURIComponent(data.prediction);
            }, 800);
            return;
        } else {
            predictionText.textContent = "Error calculating prediction.";
            predictionText.className = "text-red";
            console.error(data.error);
        }
        
    } catch (err) {
        predictionText.textContent = "Server connection failed.";
        predictionText.className = "text-red";
        console.error(err);
    }
    
    // UI Restore State
    setTimeout(() => {
        loader.classList.add('hidden');
        submitBtn.classList.remove('hidden');
        resultBox.classList.remove('hidden');
    }, 800); // Artificial delay to make it feel like "heavy processing"
});

// Report Issue Modal Logic
const reportModal = document.getElementById('reportModal');
const reportBtn = document.getElementById('reportIssueBtn');
const closeBtn = document.querySelector('.close-btn');

reportBtn.addEventListener('click', () => {
    reportModal.classList.remove('hidden');
});

closeBtn.addEventListener('click', () => {
    reportModal.classList.add('hidden');
});

// Close modal when clicking outside
window.addEventListener('click', (e) => {
    if(e.target === reportModal) {
        reportModal.classList.add('hidden');
    }
});

document.getElementById('reportForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const description = document.getElementById('issueDescription').value;
    const submitBtn = document.querySelector('#reportForm .primary-btn');
    
    submitBtn.textContent = 'Submitting...';
    
    try {
        const response = await fetch('/report', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ issue: description })
        });
        const data = await response.json();
        
        if(data.status === 'success') {
            document.getElementById('reportFeedback').classList.remove('hidden');
            setTimeout(() => {
                reportModal.classList.add('hidden');
                document.getElementById('reportFeedback').classList.add('hidden');
                document.getElementById('issueDescription').value = '';
                submitBtn.textContent = 'Submit Report';
            }, 2000);
        }
    } catch (err) {
        console.error('Failed to submit issue', err);
        submitBtn.textContent = 'Submit Report';
    }
});
