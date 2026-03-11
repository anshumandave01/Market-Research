document.addEventListener('DOMContentLoaded', () => {
    // 1. AI Typing Suggestion
    const suggestions = [
        "Product A vs Product B demand",
        "Market growth 2023 vs 2025",
        "Brand A vs Brand B search trends",
        "City A vs City B market demand",
        "AI Software vs Traditional Software",
        "Electric Vehicles vs Hybrid Vehicles"
    ];

    const typeWriterElement = document.getElementById('typewriter');
    const useSuggestionBtn = document.getElementById('useSuggestionBtn');
    const input1 = document.getElementById('dataPoint1');
    const input2 = document.getElementById('dataPoint2');

    let suggestionIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typingSpeed = 100;

    function typeEffect() {
        const currentSuggestion = suggestions[suggestionIndex];

        if (isDeleting) {
            charIndex--;
            typingSpeed = 50;
        } else {
            charIndex++;
            typingSpeed = 100;
        }

        typeWriterElement.textContent = currentSuggestion.substring(0, charIndex);

        if (!isDeleting && charIndex === currentSuggestion.length) {
            typingSpeed = 2000; // Pause at end
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            suggestionIndex = (suggestionIndex + 1) % suggestions.length;
            typingSpeed = 500; // Pause before start
        }

        setTimeout(typeEffect, typingSpeed);
    }

    // Start typing effect
    setTimeout(typeEffect, 1000);

    // Apply suggestion to inputs
    useSuggestionBtn.addEventListener('click', () => {
        const currentText = suggestions[suggestionIndex];
        const parts = currentText.toLowerCase().split(' vs ');

        if (parts.length === 2) {
            // Add typing animation effect to inputs
            simulateTyping(input1, parts[0].trim());
            simulateTyping(input2, parts[1].replace(' demand', '').replace(' search trends', '').trim());
        }
    });

    function simulateTyping(inputElement, text) {
        inputElement.value = '';
        let i = 0;
        const interval = setInterval(() => {
            inputElement.value += text.charAt(i);
            i++;
            if (i >= text.length) clearInterval(interval);
        }, 50);
    }

    // 2. Fetch Data from Python Backend & Chart.js Integration
    const analyzeBtn = document.getElementById('analyzeBtn');
    const analysisOverlay = document.getElementById('analysisOverlay');
    const progressFill = document.getElementById('progressFill');
    const loaderText = document.getElementById('loaderText');
    const resultsSection = document.getElementById('resultsSection');
    const marketChartCtx = document.getElementById('marketChart').getContext('2d');
    const insightSummary = document.getElementById('insightSummary');

    let currentChart = null;
    let analysisDataStore = null; // Store data for CSV download

    const loadingStates = [
        "Fetching Google analytics signals...",
        "Connecting to Analysis Engine...",
        "Processing time-series data...",
        "Calculated growth trajectories..."
    ];

    analyzeBtn.addEventListener('click', async () => {
        const val1 = input1.value.trim();
        const val2 = input2.value.trim();

        if (!val1 || !val2) {
            // Shake effect
            analyzeBtn.style.transform = 'translateX(10px)';
            setTimeout(() => analyzeBtn.style.transform = 'translateX(-10px)', 100);
            setTimeout(() => analyzeBtn.style.transform = 'translateX(10px)', 200);
            setTimeout(() => analyzeBtn.style.transform = 'translateX(0)', 300);
            return;
        }

        // Show overlay & simulate early loader
        analysisOverlay.classList.add('active');
        let progress = 0;
        let isFetching = true;

        // Loader interval to keep the user engaged
        const loaderInterval = setInterval(() => {
            if (!isFetching) {
                clearInterval(loaderInterval);
                return;
            }
            progress += Math.random() * 5;
            if (progress > 85) progress = 85; // cap until real data returns
            progressFill.style.width = `${progress}%`;

            const stateIndex = Math.floor((progress / 85) * (loadingStates.length - 1));
            loaderText.textContent = loadingStates[stateIndex];
        }, 300);

        try {
            // Call Python API
            const response = await fetch('http://127.0.0.1:5000/api/analyze', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ dataPoint1: val1, dataPoint2: val2 })
            });

            if (!response.ok) throw new Error("Network response was not ok");
            const data = await response.json();

            if (data.status !== "success") throw new Error(data.message);

            analysisDataStore = data; // Save for CSV

            // Finish loader
            isFetching = false;
            progressFill.style.width = '100%';
            loaderText.textContent = "Generating Insights...";

            setTimeout(() => {
                analysisOverlay.classList.remove('active');
                progressFill.style.width = '0%';
                loaderText.textContent = loadingStates[0];

                renderChartAndResults(data);

                // Scroll to results
                resultsSection.scrollIntoView({ behavior: 'smooth' });
            }, 800);

        } catch (error) {
            console.error("Analysis Error:", error);
            isFetching = false;
            analysisOverlay.classList.remove('active');
            alert("Error connecting to Analysis Engine. Ensure the Python server is running.");
        }
    });

    function renderChartAndResults(apiData) {
        resultsSection.classList.remove('hidden');
        insightSummary.textContent = apiData.insights.summary;

        if (currentChart) {
            currentChart.destroy();
        }

        currentChart = new Chart(marketChartCtx, {
            type: 'line',
            data: {
                labels: apiData.labels,
                datasets: [
                    {
                        label: apiData.datasets[0].label + ` (+${apiData.datasets[0].growth}%)`,
                        data: apiData.datasets[0].data,
                        borderColor: '#8b5cf6', // purple-main
                        backgroundColor: 'rgba(139, 92, 246, 0.2)',
                        borderWidth: 3,
                        tension: 0.4,
                        fill: true
                    },
                    {
                        label: apiData.datasets[1].label + ` (+${apiData.datasets[1].growth}%)`,
                        data: apiData.datasets[1].data,
                        borderColor: '#ec4899', // pink-main
                        backgroundColor: 'rgba(236, 72, 153, 0.2)',
                        borderWidth: 3,
                        tension: 0.4,
                        fill: true
                    }
                ]
            },
            options: {
                responsive: true,
                color: '#f8fafc',
                scales: {
                    x: {
                        grid: { color: 'rgba(255,255,255,0.1)' },
                        ticks: { color: '#94a3b8' }
                    },
                    y: {
                        grid: { color: 'rgba(255,255,255,0.1)' },
                        ticks: { color: '#94a3b8' }
                    }
                },
                plugins: {
                    legend: {
                        labels: { color: '#f8fafc', font: { family: "'Outfit', sans-serif", size: 14 } }
                    }
                }
            }
        });
    }

    // 3. Lead Capture & CSV Download
    const downloadCsvBtn = document.getElementById('downloadCsvBtn');
    const leadCaptureModal = document.getElementById('leadCaptureModal');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const leadCaptureForm = document.getElementById('leadCaptureForm');

    downloadCsvBtn.addEventListener('click', () => {
        leadCaptureModal.classList.add('active');
    });

    closeModalBtn.addEventListener('click', () => {
        leadCaptureModal.classList.remove('active');
    });

    leadCaptureForm.addEventListener('submit', (e) => {
        e.preventDefault();

        // Grab inputs
        const name = document.getElementById('leadName').value;
        const phone = document.getElementById('leadPhone').value;
        const email = document.getElementById('leadEmail').value;

        if (!analysisDataStore) return;

        // Generate CSV content
        let csvContent = "data:text/csv;charset=utf-8,";

        // Header
        const dataset1Label = analysisDataStore.datasets[0].label;
        const dataset2Label = analysisDataStore.datasets[1].label;
        csvContent += `Month,${dataset1Label},${dataset2Label}\n`;

        // Data rows
        analysisDataStore.labels.forEach((month, index) => {
            const val1 = analysisDataStore.datasets[0].data[index];
            const val2 = analysisDataStore.datasets[1].data[index];
            csvContent += `${month},${val1},${val2}\n`;
        });

        // Create invisible link to download
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `market_analysis_${dataset1Label}_vs_${dataset2Label}.csv`.replace(/\s+/g, '_'));
        document.body.appendChild(link); // Required for FF

        // Download and clean up
        link.click();
        document.body.removeChild(link);

        // Close modal and reset form
        leadCaptureModal.classList.remove('active');
        leadCaptureForm.reset();

        alert(`Thanks ${name}! Your CSV file has been downloaded.`);
    });

    // Intersection Observer for scroll animations
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in-up');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Apply animation classes to elements that aren't already animated
    document.querySelectorAll('.step-card, .example-card, .benefits-content, .mock-chart').forEach(el => {
        // Reset opacity initially for scroll items
        el.style.opacity = 0;
        observer.observe(el);
    });
});
