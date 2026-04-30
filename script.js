
        let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
        let savingsGoal = parseFloat(localStorage.getItem('savingsGoal')) || 2000;
        let ratioChart = null;

        const list = document.getElementById('list');
        const form = document.getElementById('finance-form');

        function updateValues() {
            const amounts = transactions.map(t => t.amount);
            const total = amounts.reduce((acc, item) => (acc += item), 0);
            const income = amounts.filter(i => i > 0).reduce((acc, item) => (acc += item), 0);
            const expense = amounts.filter(i => i < 0).reduce((acc, item) => (acc += item), 0);

            document.getElementById('balance').innerText = `$${total.toFixed(2)}`;
            document.getElementById('income-total').innerText = `$${income.toFixed(2)}`;
            document.getElementById('expense-total').innerText = `$${Math.abs(expense).toFixed(2)}`;

            updateGoalUI(total);
            updateChart(income, Math.abs(expense));
        }

        function updateGoalUI(currentBalance) {
            const target = Number(savingsGoal);
            document.getElementById('goal-target').innerText = `$${target.toLocaleString()}`;
            
            let percentage = (currentBalance / target) * 100;
            percentage = Math.min(Math.max(percentage, 0), 100);
            
            document.getElementById('goal-progress').style.width = `${percentage}%`;
            document.getElementById('goal-text').innerText = `${Math.round(percentage)}% of target reached`;
        }

        function setGoal() {
            const current = localStorage.getItem('savingsGoal') || 2000;
            const res = prompt("Enter new savings goal amount:", current);
            
            if (res !== null && !isNaN(parseFloat(res)) && parseFloat(res) > 0) {
                savingsGoal = parseFloat(res);
                localStorage.setItem('savingsGoal', savingsGoal);
                updateValues();
                showToast("Goal updated!");
            }
        }

        function addTransaction(e) {
            e.preventDefault();
            const text = document.getElementById('text').value;
            const amount = parseFloat(document.getElementById('amount').value);
            const type = document.getElementById('type').value;

            const transaction = {
                id: Date.now(),
                text,
                category: document.getElementById('category').value,
                amount: type === 'expense' ? -Math.abs(amount) : Math.abs(amount),
                date: new Date().toLocaleDateString()
            };

            transactions.push(transaction);
            localStorage.setItem('transactions', JSON.stringify(transactions));
            init();
            form.reset();
            showToast("Added!");
        }

        function removeTransaction(id) {
            transactions = transactions.filter(t => t.id !== id);
            localStorage.setItem('transactions', JSON.stringify(transactions));
            init();
        }

        function updateChart(inc, exp) {
            if (!ratioChart) {
                const ctx = document.getElementById('ratioChart').getContext('2d');
                ratioChart = new Chart(ctx, {
                    type: 'doughnut',
                    data: {
                        labels: ['Income', 'Expense'],
                        datasets: [{ data: [inc, exp], backgroundColor: ['#10b981', '#ef4444'], borderWidth: 0 }]
                    },
                    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }
                });
            } else {
                ratioChart.data.datasets[0].data = [inc, exp];
                ratioChart.update();
            }
        }

        function init() {
            list.innerHTML = '';
            transactions.forEach(t => {
                const li = document.createElement('li');
                li.className = 'transaction-item';
                li.innerHTML = `
                    <div>
                        <strong>${t.text}</strong><br><span class="category-badge">${t.category}</span>
                    </div>
                    <div style="text-align:right">
                        <span class="${t.amount < 0 ? 'amount-minus' : 'amount-plus'}">${t.amount < 0 ? '-' : '+'}$${Math.abs(t.amount).toFixed(2)}</span>
                        <br><button onclick="removeTransaction(${t.id})" style="border:none; background:none; color:#94a3b8; font-size:0.7rem; cursor:pointer; text-decoration:underline;">Delete</button>
                    </div>
                `;
                list.prepend(li);
            });
            updateValues();
        }

        function exportCSV() {
            let csv = "Date,Description,Amount\n";
            transactions.forEach(t => csv += `${t.date},${t.text},${t.amount}\n`);
            const blob = new Blob([csv], { type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.setAttribute('href', url);
            a.setAttribute('download', 'report.csv');
            a.click();
        }

        function showToast(m) {
            const t = document.getElementById('toast');
            t.innerText = m; t.style.display = 'block';
            setTimeout(() => t.style.display = 'none', 2000);
        }

        function openModal() { document.getElementById('modalOverlay').style.display = 'flex'; }
        function closeModal() { document.getElementById('modalOverlay').style.display = 'none'; }
        function clearData() {
            transactions = [];
            savingsGoal = 2000;
            localStorage.clear();
            init();
            closeModal();
            showToast("Reset!");
        }

        document.addEventListener('DOMContentLoaded', init);
        form.addEventListener('submit', addTransaction);
    