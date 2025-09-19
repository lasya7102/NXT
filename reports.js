// Reports functionality for CFO Helper

let currentReportId = null;

// Initialize reports page
function initReports() {
    if (!requireAuth()) return;
    
    loadReports();
    setupEventListeners();
    updateUsageBadge();
}

// Load and display reports
function loadReports() {
    const reportsList = document.getElementById('reportsList');
    const scenarios = getScenarios();
    
    if (scenarios.length === 0) {
        reportsList.innerHTML = '<p class="placeholder">No scenarios saved yet. Run simulations in the Simulator to save scenarios.</p>';
        return;
    }
    
    reportsList.innerHTML = '';
    
    scenarios.forEach(scenario => {
        const reportItem = document.createElement('div');
        reportItem.className = 'report-item';
        reportItem.dataset.id = scenario.id;
        
        const date = new Date(scenario.timestamp);
        const formattedDate = date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
        
        reportItem.innerHTML = `
            <div class="report-info">
                <h3>Scenario from ${formattedDate}</h3>
                <div class="report-details">
                    Hiring: ${scenario.inputs.hiring} | Marketing: ${formatCurrencyValue(scenario.inputs.marketing)} | 
                    Price: ${scenario.inputs.price}% | Revenue: ${formatCurrencyValue(scenario.results.revenue)} | 
                    Runway: ${typeof scenario.results.runway === 'number' ? scenario.results.runway.toFixed(1) + ' months' : scenario.results.runway}
                </div>
            </div>
            <div class="report-actions">
                <button class="btn-outline view-report" data-id="${scenario.id}">View</button>
                <button class="btn-primary export-report" data-id="${scenario.id}">Export</button>
                <button class="btn-outline delete-report" data-id="${scenario.id}">Delete</button>
            </div>
        `;
        
        reportsList.appendChild(reportItem);
    });
    
    // Add event listeners to the buttons
    document.querySelectorAll('.view-report').forEach(button => {
        button.addEventListener('click', (e) => {
            const id = e.target.dataset.id;
            viewReport(id);
        });
    });
    
    document.querySelectorAll('.export-report').forEach(button => {
        button.addEventListener('click', (e) => {
            const id = e.target.dataset.id;
            exportReport(id);
        });
    });
    
    document.querySelectorAll('.delete-report').forEach(button => {
        button.addEventListener('click', (e) => {
            const id = e.target.dataset.id;
            deleteReport(id);
        });
    });
}

// Set up event listeners
function setupEventListeners() {
    // Bulk export button
    const bulkExportBtn = document.getElementById('bulkExportBtn');
    if (bulkExportBtn) {
        bulkExportBtn.addEventListener('click', handleBulkExport);
    }
    
    // Select all checkbox
    const selectAll = document.getElementById('selectAllReports');
    if (selectAll) {
        selectAll.addEventListener('change', toggleSelectAll);
    }
    
    // Close modal button
    const closeModalBtn = document.getElementById('closeModalBtn');
    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', closeReportModal);
    }
}

// View report details
function viewReport(id) {
    const scenarios = getScenarios();
    const scenario = scenarios.find(s => s.id === id);
    
    if (!scenario) {
        showToast('Report not found', 'error');
        return;
    }
    
    currentReportId = id;
    
    // Populate modal with report details
    const modal = document.getElementById('reportModal');
    const modalContent = document.getElementById('modalContent');
    
    const date = new Date(scenario.timestamp);
    const formattedDate = date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
    
    modalContent.innerHTML = `
        <h2>Scenario Report</h2>
        <p><strong>Generated on:</strong> ${formattedDate}</p>
        
        <div class="report-section">
            <h3>Initial Financial Data</h3>
            <p>Cash in Bank: ${formatCurrency(scenario.initial.cash)}</p>
            <p>Monthly Revenue: ${formatCurrency(scenario.initial.revenue)}</p>
            <p>Monthly Expenses: ${formatCurrency(scenario.initial.expenses)}</p>
        </div>
        
        <div class="report-section">
            <h3>Scenario Inputs</h3>
            <p>Hiring: ${scenario.inputs.hiring} employees</p>
            <p>Marketing Spend: ${formatCurrency(scenario.inputs.marketing)}</p>
            <p>Price Increase: ${scenario.inputs.price}%</p>
        </div>
        
        <div class="report-section">
            <h3>Results</h3>
            <p>Updated Monthly Revenue: ${formatCurrency(scenario.results.revenue)}</p>
            <p>Updated Monthly Expenses: ${formatCurrency(scenario.results.expenses)}</p>
            <p>Runway: ${typeof scenario.results.runway === 'number' ? scenario.results.runway.toFixed(1) + ' months' : scenario.results.runway}</p>
            <p>Cumulative 12-Month Profit: ${formatCurrency(scenario.results.cumulativeProfit)}</p>
        </div>
        
        <div class="report-section">
            <h3>12-Month Projection</h3>
            <table class="table">
                <thead>
                    <tr>
                        <th>Month</th>
                        <th>Revenue</th>
                        <th>Expenses</th>
                        <th>Profit</th>
                        <th>Runway</th>
                    </tr>
                </thead>
                <tbody>
                    ${scenario.projection.revenues.map((revenue, i) => `
                        <tr>
                            <td>${i + 1}</td>
                            <td>${formatCurrencyValue(revenue)}</td>
                            <td>${formatCurrencyValue(scenario.projection.expenses[i])}</td>
                            <td>${formatCurrencyValue(scenario.projection.profits[i])}</td>
                            <td>${scenario.projection.runways[i] === Infinity ? "∞" : scenario.projection.runways[i].toFixed(1)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
    
    // Show the modal
    modal.style.display = 'block';
}

// Close report modal
function closeReportModal() {
    const modal = document.getElementById('reportModal');
    modal.style.display = 'none';
    currentReportId = null;
}

// Export a single report
function exportReport(id) {
    const scenarios = getScenarios();
    const scenario = scenarios.find(s => s.id === id);
    
    if (!scenario) {
        showToast('Report not found', 'error');
        return;
    }
    
    // Generate report content
    const date = new Date(scenario.timestamp);
    const formattedDate = date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
    
    let reportContent = `CFO Helper – Scenario Report\n`;
    reportContent += `Generated on: ${formattedDate}\n`;
    reportContent += `Scenario ID: ${scenario.id}\n\n`;
    
    reportContent += `INITIAL FINANCIAL DATA\n`;
    reportContent += `=====================\n`;
    reportContent += `Cash in Bank: ${formatCurrency(scenario.initial.cash)}\n`;
    reportContent += `Monthly Revenue: ${formatCurrency(scenario.initial.revenue)}\n`;
    reportContent += `Monthly Expenses: ${formatCurrency(scenario.initial.expenses)}\n\n`;
    
    reportContent += `SCENARIO INPUTS\n`;
    reportContent += `===============\n`;
    reportContent += `Hiring: ${scenario.inputs.hiring} employees\n`;
    reportContent += `Marketing Spend: ${formatCurrency(scenario.inputs.marketing)}\n`;
    reportContent += `Price Increase: ${scenario.inputs.price}%\n\n`;
    
    reportContent += `RESULTS\n`;
    reportContent += `=======\n`;
    reportContent += `Updated Monthly Revenue: ${formatCurrency(scenario.results.revenue)}\n`;
    reportContent += `Updated Monthly Expenses: ${formatCurrency(scenario.results.expenses)}\n`;
    reportContent += `Runway: ${typeof scenario.results.runway === 'number' ? scenario.results.runway.toFixed(1) + ' months' : scenario.results.runway}\n`;
    reportContent += `Cumulative 12-Month Profit: ${formatCurrency(scenario.results.cumulativeProfit)}\n\n`;
    
    reportContent += `12-MONTH PROJECTION\n`;
    reportContent += `==================\n`;
    reportContent += `Month\tRevenue\t\tExpenses\tProfit\t\tRunway\n`;
    scenario.projection.revenues.forEach((revenue, i) => {
        reportContent += `${i + 1}\t${formatCurrencyValue(revenue)}\t${formatCurrencyValue(scenario.projection.expenses[i])}\t${formatCurrencyValue(scenario.projection.profits[i])}\t${scenario.projection.runways[i] === Infinity ? "∞" : scenario.projection.runways[i].toFixed(1)}\n`;
    });
    
    reportContent += `\nBILLING SUMMARY\n`;
    reportContent += `===============\n`;
    const usage = JSON.parse(localStorage.getItem('cfo_usage') || '{"scenarios": 0, "reports": 0, "billing": 0}');
    reportContent += `Scenarios Tested: ${usage.scenarios}\n`;
    reportContent += `Reports Exported: ${usage.reports}\n`;
    reportContent += `Total Billing: ${formatCurrency(usage.billing)}\n`;
    
    // Create filename with timestamp
    const filename = `cfo-scenario-${scenario.id}-${date.getTime()}.txt`;
    
    // Export the file
    exportToTextFile(reportContent, filename);
    
    // Update usage stats
    updateUsageStats('reports');
    
    showToast('Report exported successfully', 'success');
}

// Handle bulk export
function handleBulkExport() {
    const checkboxes = document.querySelectorAll('.report-checkbox:checked');
    
    if (checkboxes.length === 0) {
        showToast('Please select at least one report to export', 'error');
        return;
    }
    
    const scenarios = getScenarios();
    let bulkContent = `CFO Helper – Bulk Scenario Report\n`;
    bulkContent += `Generated on: ${new Date().toLocaleDateString()}\n`;
    bulkContent += `Total Reports: ${checkboxes.length}\n\n`;
    
    checkboxes.forEach((checkbox, index) => {
        const scenario = scenarios.find(s => s.id === checkbox.value);
        if (scenario) {
            const date = new Date(scenario.timestamp);
            const formattedDate = date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
            
            bulkContent += `REPORT ${index + 1}\n`;
            bulkContent += `==========\n`;
            bulkContent += `Scenario ID: ${scenario.id}\n`;
            bulkContent += `Generated on: ${formattedDate}\n\n`;
            
            bulkContent += `Inputs: Hiring ${scenario.inputs.hiring}, Marketing ${formatCurrency(scenario.inputs.marketing)}, Price +${scenario.inputs.price}%\n`;
            bulkContent += `Results: Revenue ${formatCurrency(scenario.results.revenue)}, Expenses ${formatCurrency(scenario.results.expenses)}, Runway ${typeof scenario.results.runway === 'number' ? scenario.results.runway.toFixed(1) + ' months' : scenario.results.runway}\n\n`;
        }
    });
    
    // Create filename with timestamp
    const filename = `cfo-bulk-report-${Date.now()}.txt`;
    
    // Export the file
    exportToTextFile(bulkContent, filename);
    
    // Update usage stats for each exported report
    for (let i = 0; i < checkboxes.length; i++) {
        updateUsageStats('reports');
    }
    
    showToast(`Exported ${checkboxes.length} reports successfully`, 'success');
}

// Toggle select all reports
function toggleSelectAll() {
    const selectAll = document.getElementById('selectAllReports');
    const checkboxes = document.querySelectorAll('.report-checkbox');
    
    checkboxes.forEach(checkbox => {
        checkbox.checked = selectAll.checked;
    });
}

// Delete a report
function deleteReport(id) {
    if (!confirm('Are you sure you want to delete this report? This action cannot be undone.')) {
        return;
    }
    
    let scenarios = getScenarios();
    scenarios = scenarios.filter(s => s.id !== id);
    
    localStorage.setItem('cfo_scenarios', JSON.stringify(scenarios));
    
    showToast('Report deleted successfully', 'success');
    loadReports(); // Refresh the list
}

// Get all scenarios from localStorage
function getScenarios() {
    return JSON.parse(localStorage.getItem('cfo_scenarios') || '[]');
}

// Update usage statistics
function updateUsageStats(type) {
    const usage = JSON.parse(localStorage.getItem('cfo_usage') || '{"scenarios": 0, "reports": 0, "billing": 0}');
    const costPerSim = 5; // ₹5 per simulation
    const costPerReport = 10; // ₹10 per report
    
    if (type === 'scenarios') {
        usage.scenarios += 1;
        usage.billing += costPerSim;
    } else if (type === 'reports') {
        usage.reports += 1;
        usage.billing += costPerReport;
    }
    
    localStorage.setItem('cfo_usage', JSON.stringify(usage));
    updateUsageBadge();
}

// Initialize when page loads
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initReports);
} else {
    initReports();
}