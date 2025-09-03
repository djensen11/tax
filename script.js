let taxChart = null;

// Test function to verify JavaScript is working
function testFunction() {
    console.log('Test function called - JavaScript is working!');
    alert('JavaScript is working!');
}

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount);
}

// Format percentage
function formatPercentage(rate) {
    return `${rate.toFixed(2)}%`;
}

// Show error message
function showError(message) {
    const errorDiv = document.getElementById('error-message');
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
    
    // Hide error after 5 seconds
    setTimeout(() => {
        errorDiv.style.display = 'none';
    }, 5000);
}

// Hide error message
function hideError() {
    document.getElementById('error-message').style.display = 'none';
}

// Create donut chart
function createDonutChart(taxAmount, income) {
    const ctx = document.getElementById('tax-chart').getContext('2d');
    
    // Destroy existing chart if it exists
    if (taxChart) {
        taxChart.destroy();
    }
    
    const afterTaxIncome = income - taxAmount;
    
    taxChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            datasets: [{
                data: [taxAmount, afterTaxIncome],
                backgroundColor: [
                    '#e74c3c', // Red for tax
                    '#27ae60'  // Green for after-tax income
                ],
                borderWidth: 0,
                cutout: '60%'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const value = context.parsed;
                            const percentage = ((value / income) * 100).toFixed(1);
                            return context.dataIndex === 0 
                                ? `Tax: ${formatCurrency(value)} (${percentage}%)`
                                : `After-Tax Income: ${formatCurrency(value)} (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}

// Update the center text of the donut chart
function updateChartCenter(taxAmount) {
    document.getElementById('tax-amount').textContent = formatCurrency(taxAmount);
}

// Display results
function displayResults(data) {
    const resultsSection = document.getElementById('results-section');
    const income = data.income;
    const taxAmount = data.total_tax;
    const effectiveRate = data.effective_rate;
    const afterTaxIncome = income - taxAmount;
    
    // Show results section
    resultsSection.style.display = 'block';
    
    // Update detail items
    document.getElementById('display-income').textContent = formatCurrency(income);
    document.getElementById('display-tax').textContent = formatCurrency(taxAmount);
    document.getElementById('display-rate').textContent = formatPercentage(effectiveRate);
    document.getElementById('display-after-tax').textContent = formatCurrency(afterTaxIncome);
    
    // Create donut chart
    createDonutChart(taxAmount, income);
    
    // Update chart center
    updateChartCenter(taxAmount);
    
    // Scroll to results
    resultsSection.scrollIntoView({ behavior: 'smooth' });
}

// Calculate tax
async function calculateTax() {
    console.log('Calculate tax function called');
    
    const incomeInput = document.getElementById('income');
    const filingStatusSelect = document.getElementById('filing-status');
    const calculateBtn = document.getElementById('calculate-btn');
    
    const income = parseFloat(incomeInput.value);
    const filingStatus = filingStatusSelect.value;
    
    console.log('Income:', income, 'Filing Status:', filingStatus);
    
    // Validation
    if (!income || income < 0) {
        showError('Please enter a valid income amount');
        return;
    }
    
    if (income > 10000000) {
        showError('Income amount seems unusually high. Please verify your input.');
        return;
    }
    
    // Hide any previous errors
    hideError();
    
    // Show loading state
    calculateBtn.textContent = 'Calculating...';
    calculateBtn.disabled = true;
    document.body.classList.add('loading');
    
    try {
        const response = await fetch('/calculate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                income: income,
                filing_status: filingStatus
            })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error || 'An error occurred during calculation');
        }
        
        // Display results
        displayResults(data);
        
    } catch (error) {
        console.error('Error:', error);
        showError(error.message || 'Failed to calculate tax. Please try again.');
    } finally {
        // Reset button state
        calculateBtn.textContent = 'Calculate Tax';
        calculateBtn.disabled = false;
        document.body.classList.remove('loading');
    }
}

// Add event listeners
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, setting up event listeners');
    
    // Simple test to verify JavaScript is working
    console.log('JavaScript is loaded and working!');
    
    const incomeInput = document.getElementById('income');
    const calculateBtn = document.getElementById('calculate-btn');
    
    console.log('Income input found:', incomeInput);
    console.log('Calculate button found:', calculateBtn);
    
    // Add click event listener as backup to onclick attribute
    if (calculateBtn) {
        calculateBtn.addEventListener('click', function(e) {
            e.preventDefault();
            console.log('Button clicked via event listener');
            calculateTax();
        });
    }
    
    // Allow Enter key to trigger calculation
    incomeInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            calculateTax();
        }
    });
    
    // Add input formatting for income
    incomeInput.addEventListener('input', function(e) {
        // Remove any non-numeric characters except decimal point
        let value = e.target.value.replace(/[^0-9.]/g, '');
        
        // Ensure only one decimal point
        const parts = value.split('.');
        if (parts.length > 2) {
            value = parts[0] + '.' + parts.slice(1).join('');
        }
        
        e.target.value = value;
    });
    
    // Add focus effects
    const inputs = document.querySelectorAll('input, select');
    inputs.forEach(input => {
        input.addEventListener('focus', function() {
            this.parentElement.classList.add('focused');
        });
        
        input.addEventListener('blur', function() {
            this.parentElement.classList.remove('focused');
        });
    });
});

// Add some visual feedback for form interactions
document.addEventListener('DOMContentLoaded', function() {
    const formGroups = document.querySelectorAll('.form-group');
    
    formGroups.forEach(group => {
        const input = group.querySelector('input, select');
        
        input.addEventListener('focus', function() {
            group.classList.add('focused');
        });
        
        input.addEventListener('blur', function() {
            group.classList.remove('focused');
        });
    });
});
