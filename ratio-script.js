class RatioAnalysisApp {
    constructor() {
        this.currentSection = 'welcome';
        this.currentModule = 'module1';
        this.currentDifficulty = 'beginner';
        this.financialData = {};
        this.calculatedRatios = {};
        this.completedModules = new Set();
        this.masteredRatios = new Set();
        this.chart = null;
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadFromStorage();
        this.updateProgress();
        this.loadModuleContent();
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchSection(e.target.dataset.section);
            });
        });

        // Module Selection
        document.querySelectorAll('.module-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchModule(e.target.dataset.module);
            });
        });

        // Difficulty Selection
        document.querySelectorAll('.difficulty-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchDifficulty(e.target.dataset.level);
            });
        });

        // Data Input Event Listeners
        this.setupDataInputListeners();

        // Modal Event Listeners
        this.setupModalListeners();

        // Chart Controls
        document.querySelectorAll('.chart-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchChart(e.target.dataset.chart);
            });
        });

        // Help FAB
        document.getElementById('help-fab').addEventListener('click', () => {
            this.showHelp();
        });
    }

    setupDataInputListeners() {
        // Balance Sheet inputs
        const bsInputs = ['cash', 'accounts-receivable', 'inventory', 'ppe', 
                         'accounts-payable', 'short-term-debt', 'long-term-debt', 'equity'];
        
        bsInputs.forEach(id => {
            const input = document.getElementById(id);
            if (input) {
                input.addEventListener('input', () => {
                    this.updateBalanceCheck();
                    this.saveFinancialData();
                });
            }
        });

        // Income Statement inputs
        const isInputs = ['revenue', 'cogs', 'operating-expenses', 'interest-expense'];
        
        isInputs.forEach(id => {
            const input = document.getElementById(id);
            if (input) {
                input.addEventListener('input', () => {
                    this.updateIncomeStatement();
                    this.saveFinancialData();
                });
            }
        });

        // Company info inputs
        ['company-name', 'company-industry'].forEach(id => {
            const input = document.getElementById(id);
            if (input) {
                input.addEventListener('change', () => {
                    this.saveFinancialData();
                });
            }
        });

        // Action buttons
        document.getElementById('save-data-btn').addEventListener('click', () => {
            this.saveDataAndProceed();
        });

        document.getElementById('load-example-btn').addEventListener('click', () => {
            this.loadExampleData();
        });
    }

    setupModalListeners() {
        // Close modals
        document.querySelectorAll('.modal-close').forEach(closeBtn => {
            closeBtn.addEventListener('click', (e) => {
                e.target.closest('.modal').style.display = 'none';
            });
        });

        // Click outside modal to close
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.style.display = 'none';
            }
        });

        // Modal navigation buttons
        const tutorialPrev = document.getElementById('tutorial-prev-btn');
        const tutorialNext = document.getElementById('tutorial-next-btn');
        const feedbackContinue = document.getElementById('feedback-continue-btn');

        if (tutorialPrev) tutorialPrev.addEventListener('click', () => this.previousTutorial());
        if (tutorialNext) tutorialNext.addEventListener('click', () => this.nextTutorial());
        if (feedbackContinue) feedbackContinue.addEventListener('click', () => this.closeFeedback());
    }

    switchSection(section) {
        // Update navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-section="${section}"]`).classList.add('active');

        // Update sections
        document.querySelectorAll('.section').forEach(sec => {
            sec.classList.remove('active');
        });
        
        const targetSection = document.getElementById(section);
        if (targetSection) {
            targetSection.classList.add('active');
        }

        this.currentSection = section;

        // Load section-specific content
        this.loadSectionContent(section);
    }

    loadSectionContent(section) {
        switch(section) {
            case 'analyze':
                this.loadAnalysisView();
                break;
            case 'practice':
                this.loadPracticeContent();
                break;
            case 'learn':
                this.loadModuleContent();
                break;
        }
    }

    switchModule(module) {
        document.querySelectorAll('.module-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-module="${module}"]`).classList.add('active');

        this.currentModule = module;
        this.loadModuleContent();
    }

    switchDifficulty(level) {
        document.querySelectorAll('.difficulty-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-level="${level}"]`).classList.add('active');

        this.currentDifficulty = level;
        this.loadPracticeContent();
    }

    loadModuleContent() {
        const content = this.getModuleContent(this.currentModule);
        const contentContainer = document.getElementById('module-content');
        if (contentContainer) {
            contentContainer.innerHTML = content;
        }
    }

    getModuleContent(module) {
        const modules = {
            'module1': {
                title: 'Essential Ratios - The Foundation',
                content: `
                    <div class="module-header">
                        <h3>Module 1: Essential Ratios</h3>
                        <p>Learn the fundamental ratios every business student needs to know</p>
                    </div>

                    <div class="ratio-lessons">
                        <div class="lesson-card" onclick="ratioApp.openTutorial('current-ratio')">
                            <div class="lesson-icon">💧</div>
                            <h4>Current Ratio</h4>
                            <p><strong>Question:</strong> Can the company pay its bills?</p>
                            <div class="formula">
                                <span class="formula-text">Current Assets ÷ Current Liabilities</span>
                            </div>
                            <div class="lesson-status">
                                <span class="status-indicator" id="current-ratio-status">Not Started</span>
                            </div>
                        </div>

                        <div class="lesson-card" onclick="ratioApp.openTutorial('gross-profit-margin')">
                            <div class="lesson-icon">📈</div>
                            <h4>Gross Profit Margin</h4>
                            <p><strong>Question:</strong> How much profit on each sale?</p>
                            <div class="formula">
                                <span class="formula-text">Gross Profit ÷ Revenue × 100</span>
                            </div>
                            <div class="lesson-status">
                                <span class="status-indicator" id="gross-profit-status">Not Started</span>
                            </div>
                        </div>

                        <div class="lesson-card" onclick="ratioApp.openTutorial('net-profit-margin')">
                            <div class="lesson-icon">💰</div>
                            <h4>Net Profit Margin</h4>
                            <p><strong>Question:</strong> How much money does the company keep?</p>
                            <div class="formula">
                                <span class="formula-text">Net Income ÷ Revenue × 100</span>
                            </div>
                            <div class="lesson-status">
                                <span class="status-indicator" id="net-profit-status">Not Started</span>
                            </div>
                        </div>

                        <div class="lesson-card" onclick="ratioApp.openTutorial('debt-to-equity')">
                            <div class="lesson-icon">⚖️</div>
                            <h4>Debt-to-Equity</h4>
                            <p><strong>Question:</strong> How much does the company owe vs. own?</p>
                            <div class="formula">
                                <span class="formula-text">Total Debt ÷ Total Equity</span>
                            </div>
                            <div class="lesson-status">
                                <span class="status-indicator" id="debt-equity-status">Not Started</span>
                            </div>
                        </div>
                    </div>

                    <div class="module-summary">
                        <h4>🎯 Learning Objectives</h4>
                        <ul>
                            <li>Understand what each ratio measures and why it's important</li>
                            <li>Learn to interpret ratio values in business context</li>
                            <li>Practice calculating ratios with real examples</li>
                            <li>Recognize good vs. concerning ratio values</li>
                        </ul>
                        
                        <div class="module-actions">
                            <button class="primary-btn" onclick="ratioApp.startModuleQuiz('module1')">
                                📝 Take Module Quiz
                            </button>
                            <button class="secondary-btn" onclick="ratioApp.openCalculator('module1')">
                                🧮 Practice Calculator
                            </button>
                        </div>
                    </div>
                `
            },
            'module2': {
                title: 'Efficiency Ratios - How Well Resources Are Used',
                content: `
                    <div class="module-header">
                        <h3>Module 2: Efficiency Ratios</h3>
                        <p>Discover how effectively companies use their resources</p>
                    </div>

                    <div class="ratio-lessons">
                        <div class="lesson-card" onclick="ratioApp.openTutorial('inventory-turnover')">
                            <div class="lesson-icon">📦</div>
                            <h4>Inventory Turnover</h4>
                            <p><strong>Question:</strong> How fast does inventory sell?</p>
                            <div class="formula">
                                <span class="formula-text">Cost of Goods Sold ÷ Average Inventory</span>
                            </div>
                            <div class="lesson-status">
                                <span class="status-indicator" id="inventory-turnover-status">Not Started</span>
                            </div>
                        </div>

                        <div class="lesson-card" onclick="ratioApp.openTutorial('asset-turnover')">
                            <div class="lesson-icon">🔄</div>
                            <h4>Total Asset Turnover</h4>
                            <p><strong>Question:</strong> How well are assets being used?</p>
                            <div class="formula">
                                <span class="formula-text">Revenue ÷ Average Total Assets</span>
                            </div>
                            <div class="lesson-status">
                                <span class="status-indicator" id="asset-turnover-status">Not Started</span>
                            </div>
                        </div>

                        <div class="lesson-card" onclick="ratioApp.openTutorial('roa')">
                            <div class="lesson-icon">🎯</div>
                            <h4>Return on Assets (ROA)</h4>
                            <p><strong>Question:</strong> How profitable are the company's assets?</p>
                            <div class="formula">
                                <span class="formula-text">Net Income ÷ Average Total Assets × 100</span>
                            </div>
                            <div class="lesson-status">
                                <span class="status-indicator" id="roa-status">Not Started</span>
                            </div>
                        </div>
                    </div>

                    <div class="module-summary">
                        <h4>🎯 Learning Objectives</h4>
                        <ul>
                            <li>Understand how efficiency ratios measure resource utilization</li>
                            <li>Learn the connection between turnover and profitability</li>
                            <li>Compare efficiency across different industries</li>
                            <li>Identify opportunities for operational improvement</li>
                        </ul>
                        
                        <div class="module-actions">
                            <button class="primary-btn" onclick="ratioApp.startModuleQuiz('module2')">
                                📝 Take Module Quiz
                            </button>
                            <button class="secondary-btn" onclick="ratioApp.openCalculator('module2')">
                                🧮 Practice Calculator
                            </button>
                        </div>
                    </div>
                `
            },
            'module3': {
                title: 'Investment Analysis - Making Smart Decisions',
                content: `
                    <div class="module-header">
                        <h3>Module 3: Investment Analysis</h3>
                        <p>Learn to evaluate investment opportunities like a pro</p>
                    </div>

                    <div class="ratio-lessons">
                        <div class="lesson-card" onclick="ratioApp.openTutorial('roe')">
                            <div class="lesson-icon">👑</div>
                            <h4>Return on Equity (ROE)</h4>
                            <p><strong>Question:</strong> How profitable for the owners?</p>
                            <div class="formula">
                                <span class="formula-text">Net Income ÷ Average Total Equity × 100</span>
                            </div>
                            <div class="lesson-status">
                                <span class="status-indicator" id="roe-status">Not Started</span>
                            </div>
                        </div>

                        <div class="lesson-card" onclick="ratioApp.openTutorial('times-interest-earned')">
                            <div class="lesson-icon">🛡️</div>
                            <h4>Times Interest Earned</h4>
                            <p><strong>Question:</strong> Can the company afford its debt?</p>
                            <div class="formula">
                                <span class="formula-text">Operating Income ÷ Interest Expense</span>
                            </div>
                            <div class="lesson-status">
                                <span class="status-indicator" id="times-interest-status">Not Started</span>
                            </div>
                        </div>

                        <div class="lesson-card" onclick="ratioApp.openTutorial('quick-ratio')">
                            <div class="lesson-icon">⚡</div>
                            <h4>Quick Ratio</h4>
                            <p><strong>Question:</strong> Can bills be paid without selling inventory?</p>
                            <div class="formula">
                                <span class="formula-text">(Current Assets - Inventory) ÷ Current Liabilities</span>
                            </div>
                            <div class="lesson-status">
                                <span class="status-indicator" id="quick-ratio-status">Not Started</span>
                            </div>
                        </div>
                    </div>

                    <div class="module-summary">
                        <h4>🎯 Learning Objectives</h4>
                        <ul>
                            <li>Evaluate companies from an investor's perspective</li>
                            <li>Assess financial risk and return potential</li>
                            <li>Make informed investment recommendations</li>
                            <li>Understand the relationship between risk and reward</li>
                        </ul>
                        
                        <div class="module-actions">
                            <button class="primary-btn" onclick="ratioApp.startModuleQuiz('module3')">
                                📝 Take Module Quiz
                            </button>
                            <button class="secondary-btn" onclick="ratioApp.openCalculator('module3')">
                                🧮 Practice Calculator
                            </button>
                        </div>
                    </div>
                `
            }
        };

        return modules[module] ? modules[module].content : '<p>Module content not found.</p>';
    }

    updateBalanceCheck() {
        const cash = parseFloat(document.getElementById('cash').value) || 0;
        const ar = parseFloat(document.getElementById('accounts-receivable').value) || 0;
        const inventory = parseFloat(document.getElementById('inventory').value) || 0;
        const ppe = parseFloat(document.getElementById('ppe').value) || 0;
        
        const ap = parseFloat(document.getElementById('accounts-payable').value) || 0;
        const std = parseFloat(document.getElementById('short-term-debt').value) || 0;
        const ltd = parseFloat(document.getElementById('long-term-debt').value) || 0;
        const equity = parseFloat(document.getElementById('equity').value) || 0;
        
        const totalAssets = cash + ar + inventory + ppe;
        const totalLiabEquity = ap + std + ltd + equity;
        
        document.getElementById('total-assets').textContent = this.formatCurrency(totalAssets);
        document.getElementById('total-liab-equity').textContent = this.formatCurrency(totalLiabEquity);
        
        const balanceStatus = document.getElementById('balance-status');
        const difference = Math.abs(totalAssets - totalLiabEquity);
        
        if (difference < 1) {
            balanceStatus.textContent = '✅ Perfect! Assets = Liabilities + Equity';
            balanceStatus.className = 'check-status balanced';
        } else if (difference < 1000) {
            balanceStatus.textContent = '⚠️ Close! Small rounding difference';
            balanceStatus.className = 'check-status';
        } else {
            balanceStatus.textContent = '❌ Not balanced. Check your numbers';
            balanceStatus.className = 'check-status unbalanced';
        }
    }

    updateIncomeStatement() {
        const revenue = parseFloat(document.getElementById('revenue').value) || 0;
        const cogs = parseFloat(document.getElementById('cogs').value) || 0;
        const opex = parseFloat(document.getElementById('operating-expenses').value) || 0;
        const interest = parseFloat(document.getElementById('interest-expense').value) || 0;
        
        const grossProfit = revenue - cogs;
        const operatingIncome = grossProfit - opex;
        const netIncome = operatingIncome - interest;
        
        document.getElementById('gross-profit').textContent = this.formatCurrency(grossProfit);
        document.getElementById('operating-income').textContent = this.formatCurrency(operatingIncome);
        document.getElementById('net-income').textContent = this.formatCurrency(netIncome);
    }

    saveFinancialData() {
        const data = {
            companyInfo: {
                name: document.getElementById('company-name').value,
                industry: document.getElementById('company-industry').value
            },
            balanceSheet: {
                cash: parseFloat(document.getElementById('cash').value) || 0,
                accountsReceivable: parseFloat(document.getElementById('accounts-receivable').value) || 0,
                inventory: parseFloat(document.getElementById('inventory').value) || 0,
                ppe: parseFloat(document.getElementById('ppe').value) || 0,
                accountsPayable: parseFloat(document.getElementById('accounts-payable').value) || 0,
                shortTermDebt: parseFloat(document.getElementById('short-term-debt').value) || 0,
                longTermDebt: parseFloat(document.getElementById('long-term-debt').value) || 0,
                equity: parseFloat(document.getElementById('equity').value) || 0
            },
            incomeStatement: {
                revenue: parseFloat(document.getElementById('revenue').value) || 0,
                cogs: parseFloat(document.getElementById('cogs').value) || 0,
                operatingExpenses: parseFloat(document.getElementById('operating-expenses').value) || 0,
                interestExpense: parseFloat(document.getElementById('interest-expense').value) || 0
            }
        };
        
        this.financialData = data;
        localStorage.setItem('ratioAnalysisData', JSON.stringify(data));
        this.calculateAllRatios();
    }

    loadDemoData() {
        const demoData = {
            companyInfo: {
                name: 'ABC Retail Store',
                industry: 'retail'
            },
            balanceSheet: {
                cash: 50000,
                accountsReceivable: 30000,
                inventory: 80000,
                ppe: 200000,
                accountsPayable: 25000,
                shortTermDebt: 15000,
                longTermDebt: 100000,
                equity: 220000
            },
            incomeStatement: {
                revenue: 500000,
                cogs: 300000,
                operatingExpenses: 150000,
                interestExpense: 8000
            }
        };
        
        this.loadDataIntoForm(demoData);
        this.financialData = demoData;
        this.calculateAllRatios();
        this.switchSection('learn');
    }

    loadExampleData() {
        const examples = {
            retail: {
                companyInfo: { name: 'Fashion Forward Store', industry: 'retail' },
                balanceSheet: { cash: 45000, accountsReceivable: 35000, inventory: 120000, ppe: 180000, 
                              accountsPayable: 40000, shortTermDebt: 20000, longTermDebt: 80000, equity: 240000 },
                incomeStatement: { revenue: 600000, cogs: 360000, operatingExpenses: 180000, interestExpense: 6000 }
            },
            manufacturing: {
                companyInfo: { name: 'Quality Manufacturing Co', industry: 'manufacturing' },
                balanceSheet: { cash: 60000, accountsReceivable: 80000, inventory: 150000, ppe: 400000, 
                              accountsPayable: 50000, shortTermDebt: 30000, longTermDebt: 200000, equity: 410000 },
                incomeStatement: { revenue: 800000, cogs: 480000, operatingExpenses: 200000, interestExpense: 15000 }
            },
            service: {
                companyInfo: { name: 'Professional Services LLC', industry: 'service' },
                balanceSheet: { cash: 80000, accountsReceivable: 60000, inventory: 5000, ppe: 100000, 
                              accountsPayable: 20000, shortTermDebt: 10000, longTermDebt: 50000, equity: 165000 },
                incomeStatement: { revenue: 400000, cogs: 120000, operatingExpenses: 200000, interestExpense: 4000 }
            }
        };
        
        const industry = document.getElementById('company-industry').value || 'retail';
        const exampleData = examples[industry];
        
        this.loadDataIntoForm(exampleData);
        this.financialData = exampleData;
        this.calculateAllRatios();
    }

    loadDataIntoForm(data) {
        // Company info
        document.getElementById('company-name').value = data.companyInfo.name;
        document.getElementById('company-industry').value = data.companyInfo.industry;
        
        // Balance sheet
        Object.entries(data.balanceSheet).forEach(([key, value]) => {
            const input = document.getElementById(this.camelToKebab(key));
            if (input) input.value = value;
        });
        
        // Income statement
        Object.entries(data.incomeStatement).forEach(([key, value]) => {
            const input = document.getElementById(this.camelToKebab(key));
            if (input) input.value = value;
        });
        
        this.updateBalanceCheck();
        this.updateIncomeStatement();
    }

    camelToKebab(str) {
        return str.replace(/([A-Z])/g, '-$1').toLowerCase();
    }

    saveDataAndProceed() {
        this.saveFinancialData();
        
        // Validate that we have some data
        if (!this.financialData.balanceSheet || !this.financialData.incomeStatement) {
            alert('Please enter some financial data first!');
            return;
        }
        
        // Check if balance sheet balances
        const bs = this.financialData.balanceSheet;
        const totalAssets = bs.cash + bs.accountsReceivable + bs.inventory + bs.ppe;
        const totalLiabEquity = bs.accountsPayable + bs.shortTermDebt + bs.longTermDebt + bs.equity;
        
        if (Math.abs(totalAssets - totalLiabEquity) > 1000) {
            const proceed = confirm('Your balance sheet doesn\'t balance perfectly. Would you like to continue anyway?');
            if (!proceed) return;
        }
        
        this.showFeedback('✅ Success!', 'Financial data saved successfully! Now let\'s learn about ratios.');
        setTimeout(() => {
            this.switchSection('learn');
        }, 2000);
    }

    calculateAllRatios() {
        if (!this.financialData.balanceSheet || !this.financialData.incomeStatement) {
            return;
        }
        
        const bs = this.financialData.balanceSheet;
        const is = this.financialData.incomeStatement;
        
        // Calculate derived values
        const currentAssets = bs.cash + bs.accountsReceivable + bs.inventory;
        const currentLiabilities = bs.accountsPayable + bs.shortTermDebt;
        const totalAssets = bs.cash + bs.accountsReceivable + bs.inventory + bs.ppe;
        const totalDebt = bs.shortTermDebt + bs.longTermDebt;
        const grossProfit = is.revenue - is.cogs;
        const operatingIncome = grossProfit - is.operatingExpenses;
        const netIncome = operatingIncome - is.interestExpense;
        
        // Calculate ratios
        this.calculatedRatios = {
            // Module 1: Essential Ratios
            currentRatio: currentLiabilities > 0 ? currentAssets / currentLiabilities : 0,
            grossProfitMargin: is.revenue > 0 ? (grossProfit / is.revenue) * 100 : 0,
            netProfitMargin: is.revenue > 0 ? (netIncome / is.revenue) * 100 : 0,
            debtToEquity: bs.equity > 0 ? totalDebt / bs.equity : 0,
            
            // Module 2: Efficiency Ratios
            inventoryTurnover: bs.inventory > 0 ? is.cogs / bs.inventory : 0,
            assetTurnover: totalAssets > 0 ? is.revenue / totalAssets : 0,
            returnOnAssets: totalAssets > 0 ? (netIncome / totalAssets) * 100 : 0,
            
            // Module 3: Investment Analysis
            returnOnEquity: bs.equity > 0 ? (netIncome / bs.equity) * 100 : 0,
            timesInterestEarned: is.interestExpense > 0 ? operatingIncome / is.interestExpense : 0,
            quickRatio: currentLiabilities > 0 ? (currentAssets - bs.inventory) / currentLiabilities : 0,
            
            // Additional calculated values for reference
            totalAssets,
            currentAssets,
            currentLiabilities,
            totalDebt,
            grossProfit,
            operatingIncome,
            netIncome
        };
        
        this.updateAnalysisView();
    }

    loadAnalysisView() {
        if (!this.calculatedRatios || Object.keys(this.calculatedRatios).length === 0) {
            document.getElementById('ratio-cards').innerHTML = `
                <div class="no-data-message">
                    <h3>📊 No Data Yet</h3>
                    <p>Please enter your financial data first to see ratio analysis.</p>
                    <button class="primary-btn" onclick="ratioApp.switchSection('data-input')">
                        Enter Financial Data
                    </button>
                </div>
            `;
            return;
        }
        
        this.updateRatioCards();
        this.updateChart();
        this.updateInsights();
    }

    updateAnalysisView() {
        if (this.currentSection === 'analyze') {
            this.updateRatioCards();
            this.updateChart();
            this.updateInsights();
        }
    }

    updateRatioCards() {
        const ratioCards = document.getElementById('ratio-cards');
        if (!ratioCards) return;
        
        const ratios = [
            { name: 'Current Ratio', value: this.calculatedRatios.currentRatio, format: 'decimal', good: 1.5 },
            { name: 'Gross Profit Margin', value: this.calculatedRatios.grossProfitMargin, format: 'percent', good: 30 },
            { name: 'Net Profit Margin', value: this.calculatedRatios.netProfitMargin, format: 'percent', good: 10 },
            { name: 'Debt-to-Equity', value: this.calculatedRatios.debtToEquity, format: 'decimal', good: 0.5, reverse: true },
            { name: 'Return on Assets', value: this.calculatedRatios.returnOnAssets, format: 'percent', good: 15 },
            { name: 'Return on Equity', value: this.calculatedRatios.returnOnEquity, format: 'percent', good: 20 }
        ];
        
        ratioCards.innerHTML = ratios.map(ratio => {
            const status = this.getRatioStatus(ratio.value, ratio.good, ratio.reverse);
            return `
                <div class="ratio-card">
                    <div class="ratio-name">${ratio.name}</div>
                    <div class="ratio-value" style="color: ${this.getStatusColor(status)}">
                        ${this.formatRatio(ratio.value, ratio.format)}
                    </div>
                    <div class="ratio-status ${status.toLowerCase().replace(' ', '-')}">${status}</div>
                </div>
            `;
        }).join('');
    }

    getRatioStatus(value, goodThreshold, reverse = false) {
        if (value === 0) return 'No Data';
        
        if (reverse) {
            if (value <= goodThreshold) return 'Good';
            if (value <= goodThreshold * 1.5) return 'Acceptable';
            return 'Needs Improvement';
        } else {
            if (value >= goodThreshold) return 'Good';
            if (value >= goodThreshold * 0.7) return 'Acceptable';
            return 'Needs Improvement';
        }
    }

    getStatusColor(status) {
        switch(status.toLowerCase()) {
            case 'good': return 'var(--success-green)';
            case 'acceptable': return 'var(--warning-yellow)';
            case 'needs improvement': return 'var(--error-red)';
            default: return 'var(--gray-500)';
        }
    }

    formatRatio(value, format) {
        if (value === 0) return '--';
        
        switch(format) {
            case 'percent':
                return `${value.toFixed(1)}%`;
            case 'decimal':
                return value.toFixed(2);
            default:
                return value.toFixed(2);
        }
    }

    updateChart() {
        // This is a placeholder for chart functionality
        // In a real implementation, you would use Chart.js here
        const canvas = document.getElementById('ratio-chart');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        
        // Destroy existing chart
        if (this.chart) {
            this.chart.destroy();
        }
        
        // Create sample data for demonstration
        const data = {
            labels: ['Current Ratio', 'Gross Profit %', 'Net Profit %', 'ROA %', 'ROE %'],
            datasets: [{
                label: 'Your Company',
                data: [
                    this.calculatedRatios.currentRatio,
                    this.calculatedRatios.grossProfitMargin,
                    this.calculatedRatios.netProfitMargin,
                    this.calculatedRatios.returnOnAssets,
                    this.calculatedRatios.returnOnEquity
                ],
                backgroundColor: 'rgba(59, 130, 246, 0.5)',
                borderColor: 'rgba(59, 130, 246, 1)',
                borderWidth: 2
            }, {
                label: 'Industry Average',
                data: [2.0, 35, 12, 18, 22], // Sample industry averages
                backgroundColor: 'rgba(16, 185, 129, 0.5)',
                borderColor: 'rgba(16, 185, 129, 1)',
                borderWidth: 2
            }]
        };
        
        this.chart = new Chart(ctx, {
            type: 'radar',
            data: data,
            options: {
                responsive: true,
                plugins: {
                    title: {
                        display: true,
                        text: 'Financial Ratio Comparison'
                    }
                },
                scales: {
                    r: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    updateInsights() {
        const insights = [];
        const ratios = this.calculatedRatios;
        
        if (ratios.currentRatio < 1) {
            insights.push('⚠️ Current ratio below 1.0 suggests potential liquidity issues.');
        } else if (ratios.currentRatio > 3) {
            insights.push('💡 High current ratio - company may have too much cash sitting idle.');
        }
        
        if (ratios.grossProfitMargin < 20) {
            insights.push('📈 Gross profit margin could be improved through better pricing or cost control.');
        }
        
        if (ratios.debtToEquity > 1) {
            insights.push('⚖️ Debt-to-equity ratio above 1.0 indicates high financial leverage.');
        }
        
        if (ratios.returnOnEquity > 20) {
            insights.push('🎯 Excellent return on equity - very attractive for investors!');
        }
        
        if (insights.length === 0) {
            insights.push('✅ Overall financial health appears balanced.');
        }
        
        document.getElementById('insights-content').innerHTML = insights.map(insight => `<p>${insight}</p>`).join('');
    }

    loadPracticeContent() {
        const content = this.getPracticeContent(this.currentDifficulty);
        document.getElementById('practice-content').innerHTML = content;
    }

    getPracticeContent(level) {
        const problems = {
            beginner: `
                <div class="practice-problem">
                    <h3>🌱 Beginner Level: Interpretation Focus</h3>
                    <p>For this level, we'll provide the calculated ratios and focus on understanding what they mean.</p>
                    
                    <div class="problem-scenario">
                        <h4>Scenario: TechStart Company</h4>
                        <p>Here are TechStart's key financial ratios:</p>
                        <ul>
                            <li>Current Ratio: 2.3</li>
                            <li>Gross Profit Margin: 45%</li>
                            <li>Net Profit Margin: 8%</li>
                            <li>Debt-to-Equity: 0.4</li>
                        </ul>
                    </div>
                    
                    <div class="practice-question">
                        <h4>Question 1:</h4>
                        <p>What does a current ratio of 2.3 tell you about TechStart's ability to pay short-term debts?</p>
                        <div class="answer-options">
                            <button class="answer-btn" onclick="ratioApp.checkAnswer(1, 'correct')">
                                The company can easily pay its short-term debts
                            </button>
                            <button class="answer-btn" onclick="ratioApp.checkAnswer(1, 'incorrect')">
                                The company cannot pay its short-term debts
                            </button>
                            <button class="answer-btn" onclick="ratioApp.checkAnswer(1, 'incorrect')">
                                The company has too much debt
                            </button>
                        </div>
                    </div>
                    
                    <div id="feedback-1" class="practice-feedback"></div>
                </div>
            `,
            intermediate: `
                <div class="practice-problem">
                    <h3>🌿 Intermediate Level: Guided Calculation</h3>
                    <p>Calculate ratios step by step with helpful prompts.</p>
                    
                    <div class="problem-scenario">
                        <h4>Scenario: GrowthCorp Financial Data</h4>
                        <div class="financial-data">
                            <div class="data-column">
                                <h5>Balance Sheet</h5>
                                <p>Current Assets: $180,000</p>
                                <p>Total Assets: $400,000</p>
                                <p>Current Liabilities: $90,000</p>
                                <p>Total Equity: $250,000</p>
                            </div>
                            <div class="data-column">
                                <h5>Income Statement</h5>
                                <p>Revenue: $600,000</p>
                                <p>Gross Profit: $240,000</p>
                                <p>Net Income: $48,000</p>
                            </div>
                        </div>
                    </div>
                    
                    <div class="calculation-steps">
                        <h4>Calculate Current Ratio</h4>
                        <p>Formula: Current Assets ÷ Current Liabilities</p>
                        <div class="calc-input">
                            <input type="number" id="current-assets-calc" placeholder="Current Assets">
                            <span>÷</span>
                            <input type="number" id="current-liab-calc" placeholder="Current Liabilities">
                            <span>=</span>
                            <span id="current-ratio-result">?</span>
                        </div>
                        <button class="primary-btn" onclick="ratioApp.calculatePracticeRatio('current')">
                            Calculate
                        </button>
                    </div>
                </div>
            `,
            advanced: `
                <div class="practice-problem">
                    <h3>🌳 Advanced Level: Independent Analysis</h3>
                    <p>Analyze complete financial statements and make business recommendations.</p>
                    
                    <div class="problem-scenario">
                        <h4>Case Study: Restaurant Chain Comparison</h4>
                        <p>You're considering investing in one of two restaurant chains. Analyze their financial ratios and make a recommendation.</p>
                        
                        <div class="company-comparison">
                            <div class="company-data">
                                <h5>FastFood Inc.</h5>
                                <p>Current Ratio: 0.8</p>
                                <p>Gross Margin: 28%</p>
                                <p>ROE: 35%</p>
                                <p>Debt-to-Equity: 1.2</p>
                            </div>
                            <div class="company-data">
                                <h5>Quality Dining Co.</h5>
                                <p>Current Ratio: 1.5</p>
                                <p>Gross Margin: 22%</p>
                                <p>ROE: 18%</p>
                                <p>Debt-to-Equity: 0.6</p>
                            </div>
                        </div>
                    </div>
                    
                    <div class="analysis-questions">
                        <h4>Your Analysis:</h4>
                        <textarea id="investment-analysis" placeholder="Write your analysis comparing both companies. Consider liquidity, profitability, and financial risk. Which would you recommend and why?"></textarea>
                        <button class="primary-btn" onclick="ratioApp.submitAnalysis()">
                            Submit Analysis
                        </button>
                    </div>
                </div>
            `
        };
        
        return problems[level] || '<p>Practice content loading...</p>';
    }

    checkAnswer(questionId, result) {
        const feedbackEl = document.getElementById(`feedback-${questionId}`);
        const buttons = document.querySelectorAll(`#practice-content .answer-btn`);
        
        // Disable all buttons
        buttons.forEach(btn => btn.disabled = true);
        
        if (result === 'correct') {
            feedbackEl.innerHTML = `
                <div class="feedback correct">
                    <h4>✅ Correct!</h4>
                    <p>A current ratio of 2.3 means the company has $2.30 in current assets for every $1.00 of current liabilities. This indicates strong liquidity and the ability to easily meet short-term obligations.</p>
                </div>
            `;
            this.masteredRatios.add('current-ratio-interpretation');
        } else {
            feedbackEl.innerHTML = `
                <div class="feedback incorrect">
                    <h4>❌ Not quite right</h4>
                    <p>Remember: A current ratio above 1.0 means more current assets than current liabilities. The higher the ratio, the better the company's ability to pay short-term debts.</p>
                </div>
            `;
        }
        
        this.updateProgress();
    }

    openTutorial(ratioType) {
        const tutorials = {
            'current-ratio': {
                title: 'Current Ratio Tutorial',
                content: `
                    <div class="tutorial-content">
                        <h4>What is the Current Ratio?</h4>
                        <p>The current ratio measures a company's ability to pay short-term debts with short-term assets.</p>
                        
                        <div class="formula-explanation">
                            <div class="formula-box">
                                <h5>Formula:</h5>
                                <div class="formula">Current Assets ÷ Current Liabilities</div>
                            </div>
                        </div>
                        
                        <h4>Why It Matters:</h4>
                        <ul>
                            <li>Shows liquidity - can the company pay its bills?</li>
                            <li>Values above 1.0 are generally good</li>
                            <li>Values above 3.0 might indicate too much idle cash</li>
                        </ul>
                        
                        <div class="example-calc">
                            <h5>Example:</h5>
                            <p>If a company has $150,000 in current assets and $100,000 in current liabilities:</p>
                            <p>Current Ratio = $150,000 ÷ $100,000 = 1.5</p>
                            <p>This means they have $1.50 in current assets for every $1.00 of current debt.</p>
                        </div>
                    </div>
                `
            }
            // Add more tutorials for other ratios...
        };
        
        const tutorial = tutorials[ratioType];
        if (tutorial) {
            document.getElementById('tutorial-title').textContent = tutorial.title;
            document.getElementById('tutorial-content').innerHTML = tutorial.content;
            document.getElementById('tutorial-modal').style.display = 'block';
        }
    }

    showFeedback(title, content) {
        document.getElementById('feedback-title').textContent = title;
        document.getElementById('feedback-content').innerHTML = `<p>${content}</p>`;
        document.getElementById('feedback-modal').style.display = 'block';
    }

    closeFeedback() {
        document.getElementById('feedback-modal').style.display = 'none';
    }

    showHelp() {
        this.showFeedback('💡 Help & Tips', `
            <h4>Getting Started:</h4>
            <ul>
                <li><strong>New to ratios?</strong> Start with the demo data and explore the learning modules</li>
                <li><strong>Have your own data?</strong> Use the Data Input section to enter your company's information</li>
                <li><strong>Want to practice?</strong> Try the Practice section with different difficulty levels</li>
            </ul>
            <h4>Navigation Tips:</h4>
            <ul>
                <li>Use the top navigation to move between sections</li>
                <li>Your progress is automatically saved</li>
                <li>Click on ratio cards for detailed explanations</li>
            </ul>
        `);
    }

    generateAnalysisSummary() {
        if (!this.calculatedRatios || Object.keys(this.calculatedRatios).length === 0) {
            this.showFeedback('No Data', 'Please enter financial data first to generate an analysis report.');
            return;
        }
        
        const report = `
            <div class="analysis-report">
                <h3>Financial Ratio Analysis Summary</h3>
                <p><strong>Company:</strong> ${this.financialData.companyInfo?.name || 'Unknown'}</p>
                <p><strong>Industry:</strong> ${this.financialData.companyInfo?.industry || 'Unknown'}</p>
                
                <h4>Key Ratios:</h4>
                <table class="ratio-table">
                    <tr><td>Current Ratio</td><td>${this.formatRatio(this.calculatedRatios.currentRatio, 'decimal')}</td></tr>
                    <tr><td>Gross Profit Margin</td><td>${this.formatRatio(this.calculatedRatios.grossProfitMargin, 'percent')}</td></tr>
                    <tr><td>Net Profit Margin</td><td>${this.formatRatio(this.calculatedRatios.netProfitMargin, 'percent')}</td></tr>
                    <tr><td>Return on Assets</td><td>${this.formatRatio(this.calculatedRatios.returnOnAssets, 'percent')}</td></tr>
                    <tr><td>Return on Equity</td><td>${this.formatRatio(this.calculatedRatios.returnOnEquity, 'percent')}</td></tr>
                </table>
                
                <h4>Analysis Summary:</h4>
                <div id="auto-insights"></div>
                
                <p><em>Generated on ${new Date().toLocaleDateString()}</em></p>
            </div>
        `;
        
        document.getElementById('report-preview').innerHTML = report;
        
        // Add insights
        this.updateInsights();
        const insights = document.getElementById('insights-content').innerHTML;
        document.getElementById('auto-insights').innerHTML = insights;
    }

    generateStudyGuide() {
        const studyGuide = `
            <div class="study-guide">
                <h3>📚 Financial Ratios Study Guide</h3>
                
                <h4>Essential Ratios (Module 1):</h4>
                <div class="formula-card">
                    <h5>Current Ratio</h5>
                    <p><strong>Formula:</strong> Current Assets ÷ Current Liabilities</p>
                    <p><strong>What it measures:</strong> Short-term liquidity</p>
                    <p><strong>Good range:</strong> 1.5 - 3.0</p>
                </div>
                
                <div class="formula-card">
                    <h5>Gross Profit Margin</h5>
                    <p><strong>Formula:</strong> (Gross Profit ÷ Revenue) × 100</p>
                    <p><strong>What it measures:</strong> Profitability before operating expenses</p>
                    <p><strong>Good range:</strong> 30%+ (varies by industry)</p>
                </div>
                
                <div class="formula-card">
                    <h5>Net Profit Margin</h5>
                    <p><strong>Formula:</strong> (Net Income ÷ Revenue) × 100</p>
                    <p><strong>What it measures:</strong> Overall profitability</p>
                    <p><strong>Good range:</strong> 10%+ (varies by industry)</p>
                </div>
                
                <h4>Key Concepts to Remember:</h4>
                <ul>
                    <li>Higher liquidity ratios are generally better (but not too high)</li>
                    <li>Profitability ratios should be compared to industry averages</li>
                    <li>Consider trends over time, not just single-period ratios</li>
                    <li>No single ratio tells the complete story</li>
                </ul>
                
                <p><em>Study guide generated on ${new Date().toLocaleDateString()}</em></p>
            </div>
        `;
        
        document.getElementById('report-preview').innerHTML = studyGuide;
    }

    generateCertificate() {
        const completedCount = this.completedModules.size;
        const totalModules = 3;
        
        if (completedCount === 0) {
            this.showFeedback('Keep Learning!', 'Complete at least one module to earn your certificate.');
            return;
        }
        
        const certificate = `
            <div class="certificate">
                <div class="certificate-border">
                    <h2>🏆 Certificate of Achievement</h2>
                    <p class="certificate-text">This certifies that</p>
                    <h3 class="student-name">Student</h3>
                    <p class="certificate-text">has successfully completed</p>
                    <h4>${completedCount} of ${totalModules} modules</h4>
                    <p class="certificate-text">in the</p>
                    <h3>Financial Ratio Analysis Learning Lab</h3>
                    <div class="achievement-details">
                        <p>Modules Completed: ${Array.from(this.completedModules).join(', ')}</p>
                        <p>Ratios Mastered: ${this.masteredRatios.size}</p>
                    </div>
                    <div class="certificate-date">
                        <p>Awarded on ${new Date().toLocaleDateString()}</p>
                    </div>
                </div>
            </div>
        `;
        
        document.getElementById('report-preview').innerHTML = certificate;
    }

    updateProgress() {
        const totalPossiblePoints = 30; // 3 modules × 10 points each
        const currentPoints = this.completedModules.size * 10;
        const progressPercent = Math.round((currentPoints / totalPossiblePoints) * 100);
        
        document.getElementById('main-progress').style.width = `${progressPercent}%`;
        document.getElementById('progress-percent').textContent = progressPercent;
        document.getElementById('completed-modules').textContent = this.completedModules.size;
        document.getElementById('mastered-ratios').textContent = this.masteredRatios.size;
    }

    loadFromStorage() {
        const saved = localStorage.getItem('ratioAnalysisData');
        if (saved) {
            try {
                this.financialData = JSON.parse(saved);
                this.loadDataIntoForm(this.financialData);
                this.calculateAllRatios();
            } catch (e) {
                console.log('Could not load saved data');
            }
        }
        
        const savedProgress = localStorage.getItem('ratioAnalysisProgress');
        if (savedProgress) {
            try {
                const progress = JSON.parse(savedProgress);
                this.completedModules = new Set(progress.completedModules || []);
                this.masteredRatios = new Set(progress.masteredRatios || []);
            } catch (e) {
                console.log('Could not load saved progress');
            }
        }
    }

    saveProgress() {
        const progress = {
            completedModules: Array.from(this.completedModules),
            masteredRatios: Array.from(this.masteredRatios)
        };
        localStorage.setItem('ratioAnalysisProgress', JSON.stringify(progress));
    }

    formatCurrency(amount) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    }

    switchChart(chartType) {
        document.querySelectorAll('.chart-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-chart="${chartType}"]`).classList.add('active');
        
        // Update chart based on type - placeholder for now
        console.log(`Switching to ${chartType} chart`);
    }
}

// Initialize the application
const ratioApp = new RatioAnalysisApp();

// Make app globally accessible
window.ratioApp = ratioApp;