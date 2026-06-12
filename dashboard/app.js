/* 6G Telecom Money Dashboard Controller */

document.addEventListener("DOMContentLoaded", () => {
    // Clock update
    updateClock();
    setInterval(updateClock, 60000);

    // Tab Switching Navigation
    const navItems = document.querySelectorAll(".nav-item");
    const tabContents = document.querySelectorAll(".tab-content");
    const tabTitle = document.getElementById("current-tab-title");
    const tabDesc = document.getElementById("current-tab-desc");

    const tabMetadata = {
        "tab-overview": {
            title: "6G Market Overview",
            desc: "Global forecast models, investment data, and research timelines."
        },
        "tab-simulator": {
            title: "CapEx/OpEx ROI Simulator",
            desc: "Simulate and project the financials of multi-site 6G network deployments."
        },
        "tab-monetization": {
            title: "6G Monetization Models",
            desc: "Model long-term revenue growth across next-generation service verticals."
        }
    };

    navItems.forEach(item => {
        item.addEventListener("click", () => {
            const targetTab = item.getAttribute("data-tab");
            
            navItems.forEach(nav => nav.classList.remove("active"));
            tabContents.forEach(tab => tab.classList.remove("active"));

            item.classList.add("active");
            document.getElementById(targetTab).classList.add("active");

            // Update Header Text
            tabTitle.textContent = tabMetadata[targetTab].title;
            tabDesc.textContent = tabMetadata[targetTab].desc;
        });
    });

    // Chart.js Default Configurations (for premium dark mode theme)
    Chart.defaults.color = '#9ca3af';
    Chart.defaults.font.family = "'Plus Jakarta Sans', sans-serif";
    Chart.defaults.font.size = 12;

    // --- CHART 1: MARKET GROWTH ---
    const ctxMarket = document.getElementById("marketGrowthChart").getContext("2d");
    const marketGrowthChart = new Chart(ctxMarket, {
        type: 'line',
        data: {
            labels: ['2030', '2031', '2032', '2033', '2034', '2035', '2036'],
            datasets: [{
                label: 'MarketsandMarkets Project (Billions USD)',
                data: [11.40, 19.80, 31.50, 48.20, 68.90, 88.50, 110.46],
                borderColor: '#00f2fe',
                backgroundColor: 'rgba(0, 242, 254, 0.08)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#00f2fe',
                pointHoverRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: { callback: value => '$' + value + 'B' }
                },
                x: { grid: { display: false } }
            }
        }
    });

    // --- CHART 2: FUNDING BY NATION ---
    const ctxFunding = document.getElementById("fundingChart").getContext("2d");
    const fundingChart = new Chart(ctxFunding, {
        type: 'bar',
        data: {
            labels: ['European Union', 'South Korea', 'United States*', 'India', 'China*'],
            datasets: [{
                data: [1950, 324.5, 180, 32, 500],
                backgroundColor: [
                    'rgba(0, 242, 254, 0.75)',
                    'rgba(192, 132, 252, 0.75)',
                    'rgba(244, 114, 182, 0.75)',
                    'rgba(251, 146, 60, 0.75)',
                    'rgba(52, 211, 153, 0.75)'
                ],
                borderColor: 'rgba(255, 255, 255, 0.1)',
                borderWidth: 1,
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return ' Commitments: $' + context.raw + 'M';
                        }
                    }
                }
            },
            scales: {
                y: {
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: { callback: value => '$' + value + 'M' }
                },
                x: { grid: { display: false } }
            }
        }
    });

    // --- TAB 2: ROI SIMULATOR CORE LOGIC ---
    const inputs = {
        sites: document.getElementById("input-sites"),
        capexCell: document.getElementById("input-capex-cell"),
        opexCell: document.getElementById("input-opex-cell"),
        oranSavings: document.getElementById("input-oran-savings"),
        ricSavings: document.getElementById("input-ric-savings"),
        arpuGrowth: document.getElementById("input-arpu-growth"),
        discountRate: document.getElementById("input-discount-rate")
    };

    const displays = {
        sites: document.getElementById("val-sites"),
        capexCell: document.getElementById("val-capex-cell"),
        opexCell: document.getElementById("val-opex-cell"),
        oranSavings: document.getElementById("val-oran-savings"),
        ricSavings: document.getElementById("val-ric-savings"),
        arpuGrowth: document.getElementById("val-arpu-growth"),
        discountRate: document.getElementById("val-discount-rate")
    };

    const results = {
        totalCapex: document.getElementById("res-total-capex"),
        baselineComparison: document.getElementById("res-baseline-comparison"),
        npv: document.getElementById("res-npv"),
        npvStatus: document.getElementById("res-npv-status"),
        roi: document.getElementById("res-roi"),
        payback: document.getElementById("res-payback")
    };

    const ctxRoi = document.getElementById("roiChart").getContext("2d");
    let roiChart;

    function runSimulation() {
        const sites = parseInt(inputs.sites.value);
        const capexCell = parseInt(inputs.capexCell.value);
        const opexCell = parseInt(inputs.opexCell.value);
        const oranSavings = parseInt(inputs.oranSavings.value) / 100;
        const ricSavings = parseInt(inputs.ricSavings.value) / 100;
        const arpuGrowth = parseInt(inputs.arpuGrowth.value) / 100;
        const discountRate = parseFloat(inputs.discountRate.value) / 100;

        // Calculate initial expenditures
        const baselineCapex = sites * capexCell;
        const actualCapex = baselineCapex * (1 - oranSavings);
        const capexSavingsAmt = baselineCapex - actualCapex;

        // Calculate baseline opEx and dynamic opEx
        const actualOpexYr1 = (sites * opexCell) * (1 - ricSavings);

        // Model 10-year cash inflows
        // Assume Year 1 starting revenue is 30% of Capex value, then growing
        let startingRevenue = actualCapex * 0.28;
        
        let cashFlows = [-actualCapex];
        let dcfSum = 0;
        let cumulativeFlows = [-actualCapex];
        let years = ['Y0', 'Y1', 'Y2', 'Y3', 'Y4', 'Y5', 'Y6', 'Y7', 'Y8', 'Y9', 'Y10'];

        let paybackYear = -1;

        for (let yr = 1; yr <= 10; yr++) {
            const revenue = startingRevenue * Math.pow(1 + arpuGrowth, yr - 1);
            // OpEx increases slightly due to densification expansion over time (2% inflation/year)
            const opex = actualOpexYr1 * Math.pow(1.02, yr - 1);
            const netCashFlow = revenue - opex;
            
            cashFlows.push(netCashFlow);
            
            const discountedCashFlow = netCashFlow / Math.pow(1 + discountRate, yr);
            dcfSum += discountedCashFlow;

            const previousCumulative = cumulativeFlows[yr - 1];
            const currentCumulative = previousCumulative + netCashFlow;
            cumulativeFlows.push(currentCumulative);

            if (previousCumulative < 0 && currentCumulative >= 0 && paybackYear === -1) {
                // Linear interpolation for fractional payback year
                paybackYear = (yr - 1) + (-previousCumulative / netCashFlow);
            }
        }

        const npvVal = dcfSum - actualCapex;
        const totalNetInflow = cumulativeFlows[cumulativeFlows.length - 1] + actualCapex;
        const roiVal = (totalNetInflow - actualCapex) / actualCapex * 100;

        // Format and render outputs
        results.totalCapex.textContent = formatCurrency(actualCapex);
        results.baselineComparison.textContent = `Save ${formatCurrency(capexSavingsAmt)} vs. Traditional`;
        
        results.npv.textContent = formatCurrency(npvVal);
        if (npvVal > 0) {
            results.npv.className = "val text-green";
            results.npvStatus.textContent = "Feasible Project (NPV > 0)";
            results.npvStatus.className = "sub text-green";
        } else {
            results.npv.className = "val text-orange";
            results.npvStatus.textContent = "Unfeasible Project (NPV < 0)";
            results.npvStatus.className = "sub text-orange";
        }

        results.roi.textContent = roiVal.toFixed(0) + "%";
        results.payback.textContent = paybackYear !== -1 
            ? `Payback: ${paybackYear.toFixed(1)} Years` 
            : 'Payback: > 10 Years';

        // Render cumulative chart
        if (roiChart) {
            roiChart.destroy();
        }

        roiChart = new Chart(ctxRoi, {
            type: 'line',
            data: {
                labels: years,
                datasets: [
                    {
                        label: 'Cumulative Cash Flow',
                        data: cumulativeFlows,
                        borderColor: '#00f2fe',
                        backgroundColor: 'rgba(0, 242, 254, 0.05)',
                        borderWidth: 3,
                        fill: true,
                        tension: 0.3,
                        pointBackgroundColor: '#00f2fe'
                    },
                    {
                        label: 'Break-Even Line',
                        data: Array(11).fill(0),
                        borderColor: 'rgba(255, 255, 255, 0.2)',
                        borderWidth: 1,
                        borderDash: [5, 5],
                        fill: false,
                        pointRadius: 0
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: {
                        grid: { color: 'rgba(255, 255, 255, 0.05)' },
                        ticks: { callback: value => formatShortCurrency(value) }
                    },
                    x: { grid: { display: false } }
                }
            }
        });
    }

    // --- TAB 3: MONETIZATION CHART MODELING ---
    const monInputs = {
        isac: document.getElementById("input-rev-isac"),
        ntn: document.getElementById("input-rev-ntn"),
        qoe: document.getElementById("input-rev-qoe"),
        api: document.getElementById("input-rev-api"),
        gpu: document.getElementById("input-rev-gpu"),
        cagr: document.getElementById("input-mon-cagr")
    };

    const monDisplays = {
        isac: document.getElementById("val-rev-isac"),
        ntn: document.getElementById("val-rev-ntn"),
        qoe: document.getElementById("val-rev-qoe"),
        api: document.getElementById("val-rev-api"),
        gpu: document.getElementById("val-rev-gpu"),
        cagr: document.getElementById("val-mon-cagr")
    };

    const ctxMonetization = document.getElementById("monetizationChart").getContext("2d");
    let monetizationChart;

    function runMonetizationSimulation() {
        const isacBase = parseFloat(monInputs.isac.value);
        const ntnBase = parseFloat(monInputs.ntn.value);
        const qoeBase = parseFloat(monInputs.qoe.value);
        const apiBase = parseFloat(monInputs.api.value);
        const gpuBase = parseFloat(monInputs.gpu.value);
        const cagr = parseFloat(monInputs.cagr.value) / 100;

        let dataIsac = [];
        let dataNtn = [];
        let dataQoe = [];
        let dataApi = [];
        let dataGpu = [];
        let years = [];

        for (let yr = 1; yr <= 10; yr++) {
            years.push('Year ' + yr);
            const multiplier = Math.pow(1 + cagr, yr - 1);
            
            dataIsac.push(parseFloat((isacBase * multiplier).toFixed(2)));
            dataNtn.push(parseFloat((ntnBase * multiplier).toFixed(2)));
            dataQoe.push(parseFloat((qoeBase * multiplier).toFixed(2)));
            dataApi.push(parseFloat((apiBase * multiplier).toFixed(2)));
            dataGpu.push(parseFloat((gpuBase * multiplier).toFixed(2)));
        }

        if (monetizationChart) {
            monetizationChart.destroy();
        }

        monetizationChart = new Chart(ctxMonetization, {
            type: 'bar',
            data: {
                labels: years,
                datasets: [
                    {
                        label: 'Sensing (ISAC)',
                        data: dataIsac,
                        backgroundColor: 'rgba(0, 242, 254, 0.75)',
                    },
                    {
                        label: 'Satellite (NTN)',
                        data: dataNtn,
                        backgroundColor: 'rgba(192, 132, 252, 0.75)',
                    },
                    {
                        label: 'Outcome Slicing',
                        data: dataQoe,
                        backgroundColor: 'rgba(244, 114, 182, 0.75)',
                    },
                    {
                        label: 'Open Gateway APIs',
                        data: dataApi,
                        backgroundColor: 'rgba(251, 146, 60, 0.75)',
                    },
                    {
                        label: 'AI-RAN Compute Shared',
                        data: dataGpu,
                        backgroundColor: 'rgba(52, 211, 153, 0.75)',
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top',
                        labels: { boxWidth: 12, padding: 15 }
                    }
                },
                scales: {
                    y: {
                        stacked: true,
                        grid: { color: 'rgba(255, 255, 255, 0.05)' },
                        ticks: { callback: value => '$' + value + 'M' }
                    },
                    x: {
                        stacked: true,
                        grid: { display: false }
                    }
                }
            }
        });
    }

    // --- UI EVENT BINDINGS & HANDLERS ---
    
    // Sliders UI displays updater helper
    function updateDisplayVal(inputId, displayId, prefix = '', suffix = '') {
        const input = document.getElementById(inputId);
        const display = document.getElementById(displayId);
        
        input.addEventListener("input", () => {
            let val = parseFloat(input.value);
            if (inputId === "input-sites") {
                display.textContent = val.toLocaleString();
            } else if (inputId === "input-capex-cell" || inputId === "input-opex-cell") {
                display.textContent = prefix + val.toLocaleString() + suffix;
            } else if (inputId === "input-rev-isac" || inputId === "input-rev-ntn" || inputId === "input-rev-qoe" || inputId === "input-rev-api" || inputId === "input-rev-gpu") {
                display.textContent = prefix + val.toFixed(1) + suffix;
            } else if (inputId === "input-discount-rate") {
                display.textContent = val.toFixed(1) + suffix;
            } else {
                display.textContent = val + suffix;
            }
        });
    }

    // Bind UI slider display updates
    updateDisplayVal("input-sites", "val-sites");
    updateDisplayVal("input-capex-cell", "val-capex-cell", "$");
    updateDisplayVal("input-opex-cell", "val-opex-cell", "$");
    updateDisplayVal("input-oran-savings", "val-oran-savings", "", "%");
    updateDisplayVal("input-ric-savings", "val-ric-savings", "", "%");
    updateDisplayVal("input-arpu-growth", "val-arpu-growth", "", "%");
    updateDisplayVal("input-discount-rate", "val-discount-rate", "", "%");

    updateDisplayVal("input-rev-isac", "val-rev-isac", "$", "M");
    updateDisplayVal("input-rev-ntn", "val-rev-ntn", "$", "M");
    updateDisplayVal("input-rev-qoe", "val-rev-qoe", "$", "M");
    updateDisplayVal("input-rev-api", "val-rev-api", "$", "M");
    updateDisplayVal("input-rev-gpu", "val-rev-gpu", "$", "M");
    updateDisplayVal("input-mon-cagr", "val-mon-cagr", "", "%");

    // Recalculate simulation triggers
    const simControls = ["input-sites", "input-capex-cell", "input-opex-cell", "input-oran-savings", "input-ric-savings", "input-arpu-growth", "input-discount-rate"];
    simControls.forEach(ctrlId => {
        document.getElementById(ctrlId).addEventListener("input", runSimulation);
    });

    const monControls = ["input-rev-isac", "input-rev-ntn", "input-rev-qoe", "input-rev-api", "input-rev-gpu", "input-mon-cagr"];
    monControls.forEach(ctrlId => {
        document.getElementById(ctrlId).addEventListener("input", runMonetizationSimulation);
    });

    // Reset Button Trigger
    document.getElementById("btn-reset").addEventListener("click", () => {
        inputs.sites.value = 1000;
        inputs.capexCell.value = 15000;
        inputs.opexCell.value = 3000;
        inputs.oranSavings.value = 8;
        inputs.ricSavings.value = 15;
        inputs.arpuGrowth.value = 6;
        inputs.discountRate.value = 8.0;

        // Manually trigger text display updates
        displays.sites.textContent = "1,000";
        displays.capexCell.textContent = "$15,000";
        displays.opexCell.textContent = "$3,000";
        displays.oranSavings.textContent = "8%";
        displays.ricSavings.textContent = "15%";
        displays.arpuGrowth.textContent = "6%";
        displays.discountRate.textContent = "8.0%";

        runSimulation();
    });

    // Initial runs
    runSimulation();
    runMonetizationSimulation();

    // --- FORMATTER HELPERS ---
    function formatCurrency(value) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            maximumFractionDigits: 2,
            minimumFractionDigits: 0
        }).format(value / 1000000) + 'M';
    }

    function formatShortCurrency(value) {
        const isNeg = value < 0;
        const absVal = Math.abs(value);
        let strVal = '';
        if (absVal >= 1000000) {
            strVal = (absVal / 1000000).toFixed(1) + 'M';
        } else if (absVal >= 1000) {
            strVal = (absVal / 1000).toFixed(0) + 'K';
        } else {
            strVal = absVal.toString();
        }
        return (isNeg ? '-$' : '$') + strVal;
    }

    function updateClock() {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        
        const clockStr = `${year}-${month}-${day} ${hours}:${minutes}`;
        document.getElementById("clock-display").textContent = clockStr;
    }
});
