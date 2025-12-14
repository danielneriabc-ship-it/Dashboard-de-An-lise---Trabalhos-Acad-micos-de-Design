// Variáveis globais
let allData = null;
let filteredData = null;
let charts = {};

// Cores para os gráficos
const chartColors = {
    primary: '#3b82f6',
    secondary: '#8b5cf6',
    success: '#10b981',
    warning: '#f59e0b',
    danger: '#ef4444',
    info: '#06b6d4',
    purple: '#a855f7',
    pink: '#ec4899',
    gradient: [
        '#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444',
        '#06b6d4', '#a855f7', '#ec4899', '#14b8a6', '#f97316'
    ]
};

// Configuração padrão dos gráficos
Chart.defaults.color = '#9ca3af';
Chart.defaults.borderColor = '#374151';
Chart.defaults.font.family = "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";

// Carregar dados
async function loadData() {
    try {
        const response = await fetch('data.json');
        allData = await response.json();
        filteredData = allData.trabalhos;
        
        initializeFilters();
        updateDashboard();
    } catch (error) {
        console.error('Erro ao carregar dados:', error);
        alert('Erro ao carregar os dados. Por favor, recarregue a página.');
    }
}

// Inicializar filtros
function initializeFilters() {
    // Filtro de anos
    const yearSelect = document.getElementById('filterYear');
    const years = Object.keys(allData.anos).sort();
    years.forEach(year => {
        const option = document.createElement('option');
        option.value = year;
        option.textContent = year;
        yearSelect.appendChild(option);
    });
    
    // Filtro de vertentes
    const vertenteSelect = document.getElementById('filterVertente');
    const vertentes = Object.keys(allData.vertentes).sort();
    vertentes.forEach(vertente => {
        const option = document.createElement('option');
        option.value = vertente;
        option.textContent = vertente;
        vertenteSelect.appendChild(option);
    });
    
    // Filtro de orientadores
    const orientadorSelect = document.getElementById('filterOrientador');
    const orientadores = Object.keys(allData.orientadores).sort();
    orientadores.forEach(orientador => {
        const option = document.createElement('option');
        option.value = orientador;
        option.textContent = orientador;
        orientadorSelect.appendChild(option);
    });
    
    // Event listeners
    yearSelect.addEventListener('change', applyFilters);
    vertenteSelect.addEventListener('change', applyFilters);
    orientadorSelect.addEventListener('change', applyFilters);
    document.getElementById('searchInput').addEventListener('input', applyFilters);
    document.getElementById('resetFilters').addEventListener('click', resetFilters);
}

// Aplicar filtros
function applyFilters() {
    const yearFilter = document.getElementById('filterYear').value;
    const vertenteFilter = document.getElementById('filterVertente').value;
    const orientadorFilter = document.getElementById('filterOrientador').value;
    const searchFilter = document.getElementById('searchInput').value.toLowerCase();
    
    filteredData = allData.trabalhos.filter(trabalho => {
        // Filtro de ano
        if (yearFilter !== 'all' && trabalho.Data.toString() !== yearFilter) {
            return false;
        }
        
        // Filtro de vertente
        if (vertenteFilter !== 'all' && trabalho['Vertente do Design (Keywords)'] !== vertenteFilter) {
            return false;
        }
        
        // Filtro de orientador
        if (orientadorFilter !== 'all' && trabalho.Orientador !== orientadorFilter) {
            return false;
        }
        
        // Filtro de busca
        if (searchFilter) {
            const searchText = [
                trabalho.Título,
                trabalho.Autor,
                trabalho['Palavras-chave'],
                trabalho.Resumo
            ].join(' ').toLowerCase();
            
            if (!searchText.includes(searchFilter)) {
                return false;
            }
        }
        
        return true;
    });
    
    updateDashboard();
}

// Resetar filtros
function resetFilters() {
    document.getElementById('filterYear').value = 'all';
    document.getElementById('filterVertente').value = 'all';
    document.getElementById('filterOrientador').value = 'all';
    document.getElementById('searchInput').value = '';
    
    filteredData = allData.trabalhos;
    updateDashboard();
}

// Atualizar dashboard
function updateDashboard() {
    updateKPIs();
    updateCharts();
    updateTable();
}

// Atualizar KPIs
function updateKPIs() {
    // Total de trabalhos
    document.getElementById('totalTrabalhos').textContent = filteredData.length;
    
    // Período de análise
    const anos = filteredData.map(t => t.Data).sort();
    const periodoInicio = Math.min(...anos);
    const periodoFim = Math.max(...anos);
    document.getElementById('periodoAnalise').textContent = `${periodoInicio} - ${periodoFim}`;
    
    // Total de vertentes
    const vertentesUnicas = new Set(filteredData.map(t => t['Vertente do Design (Keywords)']));
    document.getElementById('totalVertentes').textContent = vertentesUnicas.size;
    
    // Total de orientadores
    const orientadoresUnicos = new Set(filteredData.map(t => t.Orientador).filter(o => o));
    document.getElementById('totalOrientadores').textContent = orientadoresUnicos.size;
}

// Atualizar gráficos
function updateCharts() {
    updateChartAnos();
    updateChartVertentes();
    updateChartOrientadores();
    updateChartKeywords();
}

// Gráfico de evolução temporal
function updateChartAnos() {
    const ctx = document.getElementById('chartAnos').getContext('2d');
    
    // Contar trabalhos por ano
    const anosCounts = {};
    filteredData.forEach(trabalho => {
        const ano = trabalho.Data;
        anosCounts[ano] = (anosCounts[ano] || 0) + 1;
    });
    
    const anos = Object.keys(anosCounts).sort();
    const counts = anos.map(ano => anosCounts[ano]);
    
    if (charts.anos) {
        charts.anos.destroy();
    }
    
    charts.anos = new Chart(ctx, {
        type: 'line',
        data: {
            labels: anos,
            datasets: [{
                label: 'Número de Trabalhos',
                data: counts,
                borderColor: chartColors.primary,
                backgroundColor: chartColors.primary + '20',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointRadius: 5,
                pointHoverRadius: 7,
                pointBackgroundColor: chartColors.primary,
                pointBorderColor: '#fff',
                pointBorderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: '#1e2533',
                    titleColor: '#e5e7eb',
                    bodyColor: '#e5e7eb',
                    borderColor: '#374151',
                    borderWidth: 1,
                    padding: 12,
                    displayColors: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    },
                    grid: {
                        color: '#374151'
                    }
                },
                x: {
                    grid: {
                        color: '#374151'
                    }
                }
            }
        }
    });
}

// Gráfico de vertentes
function updateChartVertentes() {
    const ctx = document.getElementById('chartVertentes').getContext('2d');
    
    // Contar trabalhos por vertente
    const vertentesCounts = {};
    filteredData.forEach(trabalho => {
        const vertente = trabalho['Vertente do Design (Keywords)'];
        vertentesCounts[vertente] = (vertentesCounts[vertente] || 0) + 1;
    });
    
    // Ordenar e pegar top 10
    const sortedVertentes = Object.entries(vertentesCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10);
    
    const labels = sortedVertentes.map(v => v[0]);
    const counts = sortedVertentes.map(v => v[1]);
    
    if (charts.vertentes) {
        charts.vertentes.destroy();
    }
    
    charts.vertentes = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Número de Trabalhos',
                data: counts,
                backgroundColor: chartColors.gradient.slice(0, labels.length),
                borderColor: chartColors.gradient.slice(0, labels.length),
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            indexAxis: 'y',
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: '#1e2533',
                    titleColor: '#e5e7eb',
                    bodyColor: '#e5e7eb',
                    borderColor: '#374151',
                    borderWidth: 1,
                    padding: 12,
                    displayColors: false
                }
            },
            scales: {
                x: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    },
                    grid: {
                        color: '#374151'
                    }
                },
                y: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

// Gráfico de orientadores
function updateChartOrientadores() {
    const ctx = document.getElementById('chartOrientadores').getContext('2d');
    
    // Contar trabalhos por orientador
    const orientadoresCounts = {};
    filteredData.forEach(trabalho => {
        const orientador = trabalho.Orientador;
        if (orientador) {
            orientadoresCounts[orientador] = (orientadoresCounts[orientador] || 0) + 1;
        }
    });
    
    // Ordenar e pegar top 10
    const sortedOrientadores = Object.entries(orientadoresCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10);
    
    const labels = sortedOrientadores.map(o => o[0]);
    const counts = sortedOrientadores.map(o => o[1]);
    
    if (charts.orientadores) {
        charts.orientadores.destroy();
    }
    
    charts.orientadores = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Número de Orientações',
                data: counts,
                backgroundColor: chartColors.secondary,
                borderColor: chartColors.secondary,
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: '#1e2533',
                    titleColor: '#e5e7eb',
                    bodyColor: '#e5e7eb',
                    borderColor: '#374151',
                    borderWidth: 1,
                    padding: 12,
                    displayColors: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    },
                    grid: {
                        color: '#374151'
                    }
                },
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        maxRotation: 45,
                        minRotation: 45
                    }
                }
            }
        }
    });
}

// Gráfico de palavras-chave
function updateChartKeywords() {
    const ctx = document.getElementById('chartKeywords').getContext('2d');
    
    // Contar palavras-chave
    const keywordsCounts = {};
    filteredData.forEach(trabalho => {
        const keywords = trabalho['Palavras-chave'];
        if (keywords) {
            const keywordsList = keywords.split(/[,;]+/).map(k => k.trim());
            keywordsList.forEach(keyword => {
                if (keyword) {
                    keywordsCounts[keyword] = (keywordsCounts[keyword] || 0) + 1;
                }
            });
        }
    });
    
    // Ordenar e pegar top 15
    const sortedKeywords = Object.entries(keywordsCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 22);
    
    const labels = sortedKeywords.map(k => k[0]);
    const counts = sortedKeywords.map(k => k[1]);
    
    if (charts.keywords) {
        charts.keywords.destroy();
    }
    
    charts.keywords = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: counts,
                backgroundColor: chartColors.gradient,
                borderColor: '#1e2533',
                borderWidth: 2
            }]
        },
        options: {
             cutout: '45%',   // ← buraco interno (pode ajustar)
            radius: '95%', 
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
    position: 'right',
    align: 'center',
    labels: {
        padding: 15,
        boxWidth: 12,
        boxHeight: 12,
        textAlign: 'left',
        color: '#e5e7eb',
        font: {
            size: 11,
            family: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif"
        },
        generateLabels: function(chart) {
            const data = chart.data;
            if (data.labels.length && data.datasets.length) {
                return data.labels.map((label, i) => {
                    const value = data.datasets[0].data[i];
                    return {
                        text: `${label} (${value})`,
                        fillStyle: data.datasets[0].backgroundColor[i],
                        fontColor: '#9ca3af',
                        hidden: false,
                        index: i
                    };
                });
            }
            return [];
        }
    }
},
layout: {
    padding: {
        right: 40
    }
},
                tooltip: {
                    backgroundColor: '#1e2533',
                    titleColor: '#e5e7eb',
                    bodyColor: '#e5e7eb',
                    borderColor: '#374151',
                    borderWidth: 1,
                    padding: 12
                }
            }
        }
    });
}

// Atualizar tabela
function updateTable() {
    const tbody = document.getElementById('trabalhosTableBody');
    tbody.innerHTML = '';
    
    // Atualizar contador
    document.getElementById('tableCount').textContent = 
        `${filteredData.length} trabalho${filteredData.length !== 1 ? 's' : ''} encontrado${filteredData.length !== 1 ? 's' : ''}`;
    
    // Adicionar linhas
    filteredData.forEach(trabalho => {
        const row = document.createElement('tr');
        
        row.innerHTML = `
            <td>${trabalho.Data}</td>
            <td><strong>${trabalho.Título}</strong></td>
            <td>${trabalho.Autor}</td>
            <td>${trabalho.Orientador || '-'}</td>
            <td>${trabalho['Vertente do Design (Keywords)']}</td>
            <td>${trabalho['Palavras-chave'] || '-'}</td>
        `;
        
        tbody.appendChild(row);
    });
}

// Inicializar quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', loadData);
