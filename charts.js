// Chart.js configuration and helpers

let monthlyChartInstance;
let projectionChartInstance;

// Initialize charts
function initCharts() {
    const monthlyCtx = document.getElementById('monthlyChart').getContext('2d');
    const projectionCtx = document.getElementById('projectionChart').getContext('2d');
    
    // Monthly financials chart (bar chart)
    monthlyChartInstance = new Chart(monthlyCtx, {
        type: 'bar',
        data: {
            labels: ['Revenue', 'Expenses', 'Profit'],
            datasets: [{
                label: 'Current (₹)',
                data: [0, 0, 0],
                backgroundColor: [
                    'rgba(46, 125, 50, 0.7)',
                    'rgba(244, 67, 54, 0.7)',
                    'rgba(33, 150, 243, 0.7)'
                ],
                borderColor: [
                    'rgba(46, 125, 50, 1)',
                    'rgba(244, 67, 54, 1)',
                    'rgba(33, 150, 243, 1)'
                ],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: 'Monthly Financial Overview'
                },
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Amount (₹)'
                    }
                }
            }
        }
    });
    
    // 12-month projection chart (line chart)
    projectionChartInstance = new Chart(projectionCtx, {
        type: 'line',
        data: {
            labels: Array.from({length: 12}, (_, i) => `Month ${i+1}`),
            datasets: [
                {
                    label: 'Revenue',
                    data: [],
                    borderColor: 'rgba(46, 125, 50, 1)',
                    backgroundColor: 'rgba(46, 125, 50, 0.1)',
                    tension: 0.3,
                    fill: true
                },
                {
                    label: 'Expenses',
                    data: [],
                    borderColor: 'rgba(244, 67, 54, 1)',
                    backgroundColor: 'rgba(244, 67, 54, 0.1)',
                    tension: 0.3,
                    fill: true
                },
                {
                    label: 'Cash Balance',
                    data: [],
                    borderColor: 'rgba(33, 150, 243, 1)',
                    backgroundColor: 'rgba(33, 150, 243, 0.1)',
                    tension: 0.3,
                    fill: true
                }
            ]
        },
        options: {
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: '12-Month Projection'
                }
            },
            scales: {
                y: {
                    title: {
                        display: true,
                        text: 'Amount (₹)'
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Months'
                    }
                }
            }
        }
    });
}

// Update charts with new data
function updateCharts(results, projection) {
    // Update monthly chart
    monthlyChartInstance.data.datasets[0].data = [
        results.revenue, 
        results.expenses, 
        results.revenue - results.expenses
    ];
    monthlyChartInstance.update();
    
    // Update projection chart
    projectionChartInstance.data.datasets[0].data = projection.map(p => p.revenue);
    projectionChartInstance.data.datasets[1].data = projection.map(p => p.expenses);
    projectionChartInstance.data.datasets[2].data = projection.map(p => p.cash);
    projectionChartInstance.update();
}

// Export chart as image (for reports)
function exportChartAsImage(chartInstance, filename) {
    const imageLink = document.createElement('a');
    imageLink.href = chartInstance.toBase64Image();
    imageLink.download = filename;
    imageLink.click();
}