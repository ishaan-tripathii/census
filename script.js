document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('prediction-form');
    const resultValue = document.getElementById('result-value');
    const trendIndicator = document.getElementById('trend-indicator');
    const trendText = document.getElementById('trend-text');
    const insightText = document.getElementById('insight-text');

    const migSlider = document.getElementById('migration-trend');
    const migVal = document.getElementById('migration-val');

    const crsSlider = document.getElementById('crs-trend');
    const crsVal = document.getElementById('crs-val');

    // Live update slider displays
    migSlider.addEventListener('input', (e) => {
        migVal.textContent = `${e.target.value > 0 ? '+' : ''}${e.target.value}%`;
    });

    crsSlider.addEventListener('input', (e) => {
        const val = parseInt(e.target.value);
        let status = 'Stable';
        if (val < -15) status = 'Declining Ratio';
        else if (val > 15) status = 'Rising Ratio';
        crsVal.textContent = `${status} (${val > 0 ? '+' : ''}${val})`;
    });

    // Handle form submission and mock model computation
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        // Add calculating state
        resultValue.textContent = '...';
        resultValue.classList.remove('animate-value');

        // Mock API lag to enhance realism
        setTimeout(() => {
            calculatePrediction();
        }, 800);
    });

    function calculatePrediction() {
        // Retrieve factors
        const migrationTrend = parseFloat(document.getElementById('migration-trend').value);
        const gdpFactor = parseFloat(document.getElementById('gdp-area').value);
        const crsTrend = parseFloat(document.getElementById('crs-trend').value);
        const educationFactor = parseFloat(document.getElementById('education').value);

        // Base baseline for UP yearly emigration estimate
        let baseCount = 2000000;

        // Synthetic Model Logic
        // 1. Historical migration directly scales the base
        let projection = baseCount * (1 + (migrationTrend / 100));

        // 2. GDP: Lower GDP (0.8) increases emigration, High GDP (1.5) lowers it
        let gdpImpact = (1 / gdpFactor);
        projection = projection * gdpImpact;

        // 3. CRS Trend: Rising ratio implies higher population pressure, slightly increasing emigration
        let crsImpact = 1 + (crsTrend / 500);
        projection = projection * crsImpact;

        // 4. Education: Higher education (1.4) increases specific job-seeking emigration
        projection = projection * (0.8 + (educationFactor * 0.2));

        // Format Result
        const finalNumber = Math.max(10000, Math.round(projection));

        // Update UI properties
        void resultValue.offsetWidth; // trigger reflow
        resultValue.classList.add('animate-value');
        resultValue.textContent = formatNumber(finalNumber);

        // Calculate insight percentages
        let percentageChange = ((finalNumber - baseCount) / baseCount) * 100;

        if (percentageChange > 5) {
            trendIndicator.textContent = '↑';
            trendIndicator.className = 'trend up';
            trendText.textContent = `Expected increase of ${percentageChange.toFixed(1)}% vs baseline`;
        } else if (percentageChange < -5) {
            trendIndicator.textContent = '↓';
            trendIndicator.className = 'trend down';
            trendText.textContent = `Expected decrease of ${Math.abs(percentageChange).toFixed(1)}% vs baseline`;
        } else {
            trendIndicator.textContent = '→';
            trendIndicator.className = 'trend neutral';
            trendText.textContent = `Relatively stable output`;
        }

        // Generate dynamic insight text explanations
        let insight = `The model projects ~${formatNumber(finalNumber)} emigrants. `;
        if (gdpFactor < 1) {
            insight += `The lower localized GDP acts as a strong push factor. `;
        } else {
            insight += `Economic growth is helping retain the population. `;
        }

        if (educationFactor > 1) {
            insight += `Higher education levels are also driving mobility for better opportunities outside the state.`;
        } else {
            insight += `Educational constraints may limit long-distance skilled migration, though localized shifts remain active.`;
        }

        insightText.textContent = insight;
    }

    function formatNumber(num) {
        if (num >= 1000000) {
            return (num / 1000000).toFixed(2) + 'M';
        } else if (num >= 1000) {
            return (num / 1000).toFixed(1) + 'K';
        }
        return num.toString();
    }
});
